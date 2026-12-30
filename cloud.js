/* 로그인과 인터넷 저장 (Firebase Authentication, Firestore REST). 화면은 game.js에 있습니다. */
const CLOUD={on:!!(CLOUD_CONFIG.apiKey&&CLOUD_CONFIG.projectId),user:null};
{
const SES='my-island-session',K=encodeURIComponent(CLOUD_CONFIG.apiKey);let token='',until=0,refreshing=null;
const fail=(code,x)=>Object.assign(Error(code),{code,...x});
async function call(url,o={}){
  let r;try{r=await fetch(url,{signal:AbortSignal.timeout(9000),...o})}catch(e){throw fail('OFFLINE')}
  const j=await r.json().catch(()=>null);if(r.ok)return j;
  throw fail(String(j?.error?.message||'HTTP').split(' ')[0],{http:r.status,status:j?.error?.status});
}
const post=(url,b)=>call(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
/* 이메일 대신 아이디를 씁니다. 실제로 메일을 받을 수 없는 .invalid 주소로 바꿔 보냅니다 */
const mail=id=>(/^[a-z0-9]+$/.test(id)?id:'x-'+[...new TextEncoder().encode(id)].map(b=>b.toString(16).padStart(2,'0')).join(''))+'@my-island.invalid';
CLOUD.tidy=v=>v.trim().normalize('NFC').toLowerCase();
CLOUD.okId=id=>/^[a-z0-9가-힣]{2,10}$/.test(id);
const keep=()=>localStorage.setItem(SES,JSON.stringify(CLOUD.user));
if(CLOUD.on)try{const u=JSON.parse(localStorage.getItem(SES)||'null');if(u&&u.uid&&u.rt)CLOUD.user=u}catch(e){}

const AUTH=k=>`https://identitytoolkit.googleapis.com/v1/accounts:${k}?key=${K}`,hex=a=>[...a].map(b=>b.toString(16).padStart(2,'0')).join('');
const utf=s=>new TextEncoder().encode(s);
const stretch=async(s,salt,n)=>new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:utf(salt),iterations:200000},await crypto.subtle.importKey('raw',utf(s),'PBKDF2',false,['deriveBits']),n));
const sign=(kind,email,password)=>post(AUTH(kind),{email,password,returnSecureToken:true}),wrong=e=>/CREDENTIALS|NOT_FOUND|INVALID_PASSWORD/.test(e.code);
function use(id,r){token=r.idToken;until=Date.now()+(+r.expiresIn-120)*1000;const mail=CLOUD.user?.uid===r.localId?CLOUD.user.mail:undefined;CLOUD.user={uid:r.localId,id,rt:r.refreshToken,mail};keep()}
/* 아이가 쓴 비밀번호 대신, 거기서 만든 긴 글자를 보냅니다. 관리자가 저장된 내용을 봐도 원래 비밀번호는 보이지 않습니다 */
const hard=async(id,pw)=>'v2-'+hex(await stretch(pw,'my-island-pw:'+id,256));
/* 예전에 만든 아이디는 비밀번호를 그대로 보냈으므로 두 가지를 차례로 해 봅니다 */
async function me(id,pw){const h=await hard(id,pw);try{return{h,r:await sign('signInWithPassword',mail(id),h)}}catch(e){if(!wrong(e))throw e}return{h,old:true,r:await sign('signInWithPassword',mail(id),pw)}}
CLOUD.signup=async(id,pw)=>use(id,await sign('signUp',mail(id),await hard(id,pw)));
CLOUD.login=async(id,pw)=>use(id,(await me(id,pw)).r);
/* 이메일로 찾기: links/{uid}에 이메일과 아이디를 적어 둡니다. 그 이메일의 메일을 열어 본 사람만 읽을 수 있습니다(firestore.rules).
   메일 주소로 된 계정은 메일 확인에만 쓰고, 형제가 부모님 이메일 하나를 같이 쓸 수 있습니다. */
const DOCS=`https://firestore.googleapis.com/v1/projects/${CLOUD_CONFIG.projectId}/databases/(default)/documents`,bear=t=>({Authorization:'Bearer '+t,'Content-Type':'application/json'});
const link=(r,id,email,pws)=>call(`${DOCS}/links/${r.localId}`,{method:'PATCH',headers:bear(r.idToken),body:JSON.stringify({fields:{id:{stringValue:id},email:{stringValue:email},pws:{arrayValue:{values:pws.map(p=>({stringValue:p}))}}}})});
const turn=async(id,r,h)=>{await post(AUTH('update'),{idToken:r.idToken,password:h,returnSecureToken:true});const n=await sign('signInWithPassword',mail(id),h);use(id,n);return n};
CLOUD.okMail=m=>/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(m)&&m.length<=100;
CLOUD.setMail=async(pw,email)=>{
  const id=CLOUD.user.id,m=await me(id,pw),r=m.old?await turn(id,m.r,m.h):m.r;use(id,r);
  await link(r,id,email,[m.h]);CLOUD.user.mail=email;keep();
};
/* 새 비밀번호를 먼저 적어 두고 바꿉니다. 중간에 끊겨도 메일로 다시 찾을 수 있습니다 */
CLOUD.changePw=async(now,pw)=>{
  const id=CLOUD.user.id,m=await me(id,now),h=await hard(id,pw);let d;
  try{d=await call(`${DOCS}/links/${m.r.localId}`,{headers:bear(m.r.idToken)})}catch(e){if(e.http!==404)throw e}
  if(d)await link(m.r,id,d.fields.email.stringValue,[h,m.old?now:m.h]);await turn(id,m.r,h);
};
CLOUD.askMail=async email=>{
  try{await sign('signUp',email,hex(crypto.getRandomValues(new Uint8Array(20))))}catch(e){if(!/EMAIL_EXISTS|ADMIN_ONLY/.test(e.code))throw e}
  await call(AUTH('sendOobCode'),{method:'POST',headers:{'Content-Type':'application/json','X-Firebase-Locale':'ko'},body:JSON.stringify({requestType:'PASSWORD_RESET',email})});
};
CLOUD.openMail=async(email,pw)=>{
  let r;try{r=await sign('signInWithPassword',email,pw)}catch(e){throw wrong(e)?fail('MAIL_PW'):e}
  let q;try{q=await call(`${DOCS}:runQuery`,{method:'POST',headers:bear(r.idToken),body:JSON.stringify({structuredQuery:{from:[{collectionId:'links'}],where:{fieldFilter:{field:{fieldPath:'email'},op:'EQUAL',value:{stringValue:email}}}}})})}catch(e){throw e.http===403?fail('MAIL_PW'):e}
  const list=q.filter(x=>x.document).map(({document:{fields:f}})=>({id:f.id.stringValue,pws:f.pws.arrayValue.values.map(v=>v.stringValue)}));
  if(!list.length)throw fail('NO_MAIL');return{email,pw,list};
};
CLOUD.reset=async(f,x)=>{
  let m,old;for(old of x.pws){try{m=await sign('signInWithPassword',mail(x.id),old);break}catch(e){if(!wrong(e))throw e}}
  if(!m)throw fail('OLD_KEY');const h=await hard(x.id,f.pw);await link(m,x.id,f.email,[h,old]);await turn(x.id,m,h);CLOUD.user.mail=f.email;keep();
};CLOUD.forget=()=>{CLOUD.user=null;token='';localStorage.removeItem(SES)};
async function auth(){
  if(token&&Date.now()<until)return token;
  refreshing??=(async()=>{try{
    const r=await call(`https://securetoken.googleapis.com/v1/token?key=${K}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(CLOUD.user.rt)});
    token=r.id_token;until=Date.now()+(+r.expires_in-120)*1000;CLOUD.user.rt=r.refresh_token;keep();return token;
  }catch(e){throw /TOKEN|USER/.test(e.code)?fail('LOGIN_AGAIN'):e}finally{refreshing=null}})();
  return refreshing;
}
const doc=()=>`https://firestore.googleapis.com/v1/projects/${CLOUD_CONFIG.projectId}/databases/(default)/documents/islands/${CLOUD.user.uid}`;
/* 저장된 섬: {data, rev} 또는 없으면 null */
CLOUD.get=async()=>{
  const t=await auth();try{const r=await call(doc(),{headers:{Authorization:'Bearer '+t}});return{data:r.fields.data.stringValue,rev:r.updateTime}}catch(e){if(e.http===404)return null;throw e}
};
/* rev가 그대로일 때만 저장합니다. 그사이 다른 태블릿이 저장했으면 CONFLICT */
CLOUD.put=async(data,rev)=>{
  const t=await auth(),body=JSON.stringify({fields:{id:{stringValue:CLOUD.user.id},data:{stringValue:data}}});
  try{const r=await call(doc()+'?'+(rev?'currentDocument.updateTime='+encodeURIComponent(rev):'currentDocument.exists=false'),{method:'PATCH',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body,keepalive:new Blob([body]).size<60000});return r.updateTime}
  catch(e){throw e.http===409||e.http===404||e.status==='FAILED_PRECONDITION'?fail('CONFLICT'):e}
};
}
