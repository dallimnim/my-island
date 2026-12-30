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

async function enter(kind,id,password){
  const r=await post(`https://identitytoolkit.googleapis.com/v1/accounts:${kind}?key=${K}`,{email:mail(id),password,returnSecureToken:true});
  token=r.idToken;until=Date.now()+(+r.expiresIn-120)*1000;CLOUD.user={uid:r.localId,id,rt:r.refreshToken};keep();
}
CLOUD.signup=(id,pw)=>enter('signUp',id,pw);
CLOUD.login=(id,pw)=>enter('signInWithPassword',id,pw);
/* 찾기 번호: 이메일 대신 쓰는 12자리 숫자. 번호로만 열리는 계정을 하나 더 만들고, 그 안에 번호로 잠근 아이디와 비밀번호를 넣어 둡니다.
   번호 자체는 서버에 보내지 않으므로 번호를 모르면 관리자도 열 수 없습니다. */
const AUTH=k=>`https://identitytoolkit.googleapis.com/v1/accounts:${k}?key=${K}`,hex=a=>[...a].map(b=>b.toString(16).padStart(2,'0')).join('');
const b64=a=>btoa(String.fromCharCode(...a)),un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function unlock(code){
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']),b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode('my-island-finder'),iterations:200000},base,512));
  return{email:'k-'+hex(b.slice(0,16))+'@my-island.invalid',password:hex(b.slice(16,32)),lock:await crypto.subtle.importKey('raw',b.slice(32),'AES-GCM',false,['encrypt','decrypt'])};
}
const box=uid=>`https://firestore.googleapis.com/v1/projects/${CLOUD_CONFIG.projectId}/databases/(default)/documents/islands/${uid}`;
async function stash(u,uid,t,o){
  const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},u.lock,new TextEncoder().encode(JSON.stringify(o))));
  await call(box(uid),{method:'PATCH',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({fields:{id:{stringValue:'finder'},data:{stringValue:b64(iv)+'.'+b64(d)}}})});
}
CLOUD.makeFinder=async pw=>{
  const id=CLOUD.user.id;await post(AUTH('signInWithPassword'),{email:mail(id),password:pw,returnSecureToken:true});
  let code='';while(code.length<12){const n=crypto.getRandomValues(new Uint8Array(1))[0];if(n<250)code+=n%10}
  const u=await unlock(code),r=await post(AUTH('signUp'),{email:u.email,password:u.password,returnSecureToken:true});
  await stash(u,r.localId,r.idToken,{id,pws:[pw]});CLOUD.user.key=code;keep();
};
CLOUD.find=async code=>{
  const u=await unlock(code);let r;try{r=await post(AUTH('signInWithPassword'),{email:u.email,password:u.password,returnSecureToken:true})}catch(e){throw /CREDENTIALS|NOT_FOUND|INVALID_PASSWORD/.test(e.code)?fail('NO_KEY'):e}
  const d=await call(box(r.localId),{headers:{Authorization:'Bearer '+r.idToken}}),[iv,x]=d.fields.data.stringValue.split('.').map(un64);
  return{code,u,uid:r.localId,t:r.idToken,...JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},u.lock,x)))};
};
/* 새 비밀번호를 먼저 적어 두고 바꿉니다. 중간에 끊겨도 번호로 다시 찾을 수 있습니다 */
CLOUD.reset=async(f,pw)=>{
  let m,old;for(old of f.pws){try{m=await post(AUTH('signInWithPassword'),{email:mail(f.id),password:old,returnSecureToken:true});break}catch(e){if(!/CREDENTIALS|INVALID_PASSWORD/.test(e.code))throw e}}
  if(!m)throw fail('OLD_KEY');await stash(f.u,f.uid,f.t,{id:f.id,pws:[pw,old]});
  await post(AUTH('update'),{idToken:m.idToken,password:pw,returnSecureToken:true});await enter('signInWithPassword',f.id,pw);CLOUD.user.key=f.code;keep();
};
CLOUD.forget=()=>{CLOUD.user=null;token='';localStorage.removeItem(SES)};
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
