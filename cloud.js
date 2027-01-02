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
function use(id,r){token=r.idToken;until=Date.now()+(+r.expiresIn-120)*1000;const o=CLOUD.user?.uid===r.localId?CLOUD.user:{};CLOUD.user={uid:r.localId,id,rt:r.refreshToken,mail:o.mail,role:o.role,joined:o.joined,fresh:o.fresh};keep()}
/* 아이가 쓴 비밀번호 대신, 거기서 만든 긴 글자를 보냅니다. 관리자가 저장된 내용을 봐도 원래 비밀번호는 보이지 않습니다 */
const hard=async(id,pw)=>'v2-'+hex(await stretch(pw,'my-island-pw:'+id,256));
/* 예전에 만든 아이디는 비밀번호를 그대로 보냈으므로 두 가지를 차례로 해 봅니다 */
async function me(id,pw){const h=await hard(id,pw);try{return{h,r:await sign('signInWithPassword',mail(id),h)}}catch(e){if(!wrong(e))throw e}return{h,old:true,r:await sign('signInWithPassword',mail(id),pw)}}
CLOUD.signup=async(id,pw)=>{use(id,await sign('signUp',mail(id),await hard(id,pw)));CLOUD.user.fresh=1;keep()};
CLOUD.login=async(id,pw)=>use(id,(await me(id,pw)).r);
/* 이메일로 찾기: links/{uid}에 이메일과 아이디를 적어 둡니다. 그 이메일의 메일을 열어 본 사람만 읽을 수 있습니다(firestore.rules).
   메일 주소로 된 계정은 메일 확인에만 쓰고, 형제가 부모님 이메일 하나를 같이 쓸 수 있습니다. */
const DOCS=`https://firestore.googleapis.com/v1/projects/${CLOUD_CONFIG.projectId}/databases/(default)/documents`,bear=t=>({Authorization:'Bearer '+t,'Content-Type':'application/json'});
const link=(r,id,email,pws)=>call(`${DOCS}/links/${r.localId}`,{method:'PATCH',headers:bear(r.idToken),body:JSON.stringify({fields:{id:{stringValue:id},email:{stringValue:email},pws:{arrayValue:{values:pws.map(p=>({stringValue:p}))}}}})});
const shift=async(id,r,h)=>{await post(AUTH('update'),{idToken:r.idToken,password:h,returnSecureToken:true});const n=await sign('signInWithPassword',mail(id),h);return n};
const turn=async(id,r,h)=>{const n=await shift(id,r,h);use(id,n);return n};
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
/* ---------- 관리자 (부모님·선생님) ----------
   groups/{관리자 uid}: 모임 이름과 규칙. members/{아이 uid}: 어느 관리자의 아이인지. 아이의 비밀번호를 아는 사람만 연결할 수 있습니다. */
const enc=o=>({fields:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==='number'?{integerValue:String(v)}:{stringValue:v}]))}),dec=d=>Object.fromEntries(Object.entries(d.fields).map(([k,v])=>[k,'integerValue'in v?+v.integerValue:v.stringValue]));
const read=async(path,t)=>{try{return await call(`${DOCS}/${path}`,{headers:bear(t)})}catch(e){if(e.http===404)return null;throw e}};
const write=(path,o,t)=>call(`${DOCS}/${path}`,{method:'PATCH',headers:bear(t),body:JSON.stringify(enc(o))});
CLOUD.role=v=>{CLOUD.user.role=v;keep()};
CLOUD.group=async()=>{const d=await read('groups/'+CLOUD.user.uid,await auth());return d&&dec(d)};
CLOUD.setGroup=async g=>write('groups/'+CLOUD.user.uid,g,await auth());
/* 아이에게 적용되는 규칙. 관리자가 없으면 null */
CLOUD.rule=async()=>{const t=await auth(),m=await read('members/'+CLOUD.user.uid,t);if(!m)return null;const admin=dec(m).admin,g=await read('groups/'+admin,t);return g&&{...dec(g),admin}};
/* 편지함: mail/{아이 uid}. 관리자가 쓰고 아이는 읽기만 합니다. 읽음과 달성 기록은 아이의 섬에 저장됩니다 */
const MAX_MAIL=50,letters=(d,admin)=>{if(!d)return[];const o=dec(d);if(o.admin!==admin)return[];try{const l=JSON.parse(o.data);return Array.isArray(l)?l:[]}catch(e){return[]}};
CLOUD.letters=async(uid,admin)=>letters(await read('mail/'+uid,await auth()),admin);
/* change: 지금 편지 목록을 받아 새 목록을 돌려주는 함수. 그사이 다른 기기에서 바꿨으면 다시 읽고 한 번 더 합니다 */
const edit=async(path,change)=>{
  const t=await auth(),admin=CLOUD.user.uid;
  for(let n=0;;n++){
    const d=await read(path,t),l=change(d,admin);
    try{await write(path+'?'+(d?'currentDocument.updateTime='+encodeURIComponent(d.updateTime):'currentDocument.exists=false'),{admin,data:JSON.stringify(l)},t);return l}
    catch(e){if(n>1||!(e.http===409||e.http===404||e.status==='FAILED_PRECONDITION'))throw e}
  }
};
CLOUD.setLetters=(uid,change)=>edit('mail/'+uid,(d,admin)=>change(letters(d,admin)).slice(-MAX_MAIL));
/* 관리자가 대신 한 체크: checks/{아이 uid}. {d:{날짜:{목표 id:[1 또는 0,시각]}},q:{챌린지 id:[1 또는 0,시각]}} */
const checks=(d,admin)=>{const e={d:{},q:{}};if(!d)return e;const o=dec(d);if(o.admin!==admin)return e;try{const c=JSON.parse(o.data);return{d:c.d||{},q:c.q||{}}}catch(x){return e}};
CLOUD.checks=async(uid,admin)=>checks(await read('checks/'+uid,await auth()),admin);
CLOUD.setChecks=(uid,change)=>edit('checks/'+uid,(d,admin)=>change(checks(d,admin)));
/* 확인 비밀번호(숫자 4자리)는 그대로 두지 않고 바꿔서 저장합니다 */
CLOUD.pin=async(pin,admin)=>hex(await stretch(pin,'my-island-pin:'+admin,128));
CLOUD.island=async uid=>{const d=await read('islands/'+uid,await auth());return d&&{data:d.fields.data.stringValue,rev:d.updateTime}};
CLOUD.kids=async()=>{
  const t=await auth(),q=await call(`${DOCS}:runQuery`,{method:'POST',headers:bear(t),body:JSON.stringify({structuredQuery:{from:[{collectionId:'members'}],where:{fieldFilter:{field:{fieldPath:'admin'},op:'EQUAL',value:{stringValue:CLOUD.user.uid}}}}})});
  return Promise.all(q.filter(x=>x.document).map(async({document:d})=>{const k={uid:d.name.split('/').pop(),id:dec(d).id};await Promise.all([CLOUD.island(k.uid).then(r=>k.isle=r,()=>k.bad=true),CLOUD.letters(k.uid,CLOUD.user.uid).then(l=>k.mail=l,()=>{k.mail=[];k.noMail=true}),CLOUD.play(k.uid).then(p=>k.play=p,()=>{}),CLOUD.checks(k.uid,CLOUD.user.uid).then(c=>k.chk=c,()=>k.noChk=true)]);return k}));
};
/* 가입 명부: joins/{uid}. 가입한 날(명부가 생기기 전에 가입했으면 빈칸)과 관리자인지만 적습니다. 사이트 주인만 세어 볼 수 있습니다 */
const enlist=async(uid,o,t)=>{try{await write(`joins/${uid}?currentDocument.exists=false`,o,t)}catch(e){if(e.http!==409&&e.status!=='FAILED_PRECONDITION')throw e}};
CLOUD.enlist=async(d,boss)=>{const u=CLOUD.user;if(!u||u.joined)return;await enlist(u.uid,{d:u.fresh?d:'',boss},await auth());if(CLOUD.user===u){u.joined=1;delete u.fresh;keep()}};
const count=async(t,w)=>{const r=await call(`${DOCS}:runAggregationQuery`,{method:'POST',headers:bear(t),body:JSON.stringify({structuredAggregationQuery:{aggregations:[{alias:'n',count:{}}],structuredQuery:{from:[{collectionId:'joins'}],...(w?{where:{fieldFilter:{field:{fieldPath:w[0]},op:w[1],value:w[2]}}}:{})}}})});return+r[0].result.aggregateFields.n.integerValue};
CLOUD.joins=async(day,week)=>{const t=await auth(),[all,boss,now,seven]=await Promise.all([count(t),count(t,['boss','EQUAL',{integerValue:'1'}]),count(t,['d','EQUAL',{stringValue:day}]),count(t,['d','GREATER_THAN_OR_EQUAL',{stringValue:week}])]);return{all,boss,now,seven}};
/* 문의: asks/{보낸 uid}_{0~9}. 한 아이디가 열 개까지 보낼 수 있고, 사이트 주인이 읽고 지우면 자리가 다시 납니다 */
CLOUD.ask=async o=>{
  const t=await auth(),u=CLOUD.user.uid;
  for(let i=0;i<10;i++){const p=`asks/${u}_${i}`;if(await read(p,t))continue;await write(p+'?currentDocument.exists=false',o,t);return}
  throw fail('ASK_FULL');
};
CLOUD.asks=async()=>{const r=await call(`${DOCS}/asks?pageSize=300`,{headers:bear(await auth())});return(r.documents||[]).map(d=>({...dec(d),key:d.name.split('/').pop(),at:d.createTime})).sort((a,b)=>b.at.localeCompare(a.at))};
CLOUD.askDel=async key=>call(`${DOCS}/asks/${key}`,{method:'DELETE',headers:bear(await auth())});
const join=async(id,r)=>{
  const m=await read('members/'+r.localId,r.idToken);if(m)throw fail(dec(m).admin===CLOUD.user.uid?'ALREADY':'TAKEN');
  await write('members/'+r.localId,{admin:CLOUD.user.uid,id},r.idToken);
};
CLOUD.makeKid=async(id,pw,d)=>{const h=await hard(id,pw),r=await sign('signUp',mail(id),h);await link(r,id,'',[h]);await join(id,r);enlist(r.localId,{d,boss:0},r.idToken).catch(e=>console.warn(e.code))};
CLOUD.addKid=async(id,pw)=>{
  const m=await me(id,pw);if(m.r.localId===CLOUD.user.uid||await read('groups/'+m.r.localId,m.r.idToken))throw fail('IS_BOSS');
  const r=m.old?await shift(id,m.r,m.h):m.r,l=await read('links/'+r.localId,r.idToken);await link(r,id,l?.fields.email.stringValue||'',[m.h]);await join(id,r);
};
CLOUD.kidPw=async(k,pw)=>{
  const l=await read('links/'+k.uid,await auth());if(!l)throw fail('OLD_KEY');let m,old;
  for(old of l.fields.pws.arrayValue.values.map(v=>v.stringValue)){try{m=await sign('signInWithPassword',mail(k.id),old);break}catch(e){if(!wrong(e))throw e}}
  if(!m)throw fail('OLD_KEY');const h=await hard(k.id,pw);await link(m,k.id,l.fields.email.stringValue,[h,old]);await shift(k.id,m,h);
};
CLOUD.dropKid=async uid=>{const t=await auth();for(const c of['mail','checks'])try{await call(`${DOCS}/${c}/${uid}`,{method:'DELETE',headers:bear(t)})}catch(e){console.warn(e.code)}return call(`${DOCS}/members/${uid}`,{method:'DELETE',headers:bear(t)})};
/* 친구에게 보여 주는 섬: shows/{아이디에서 만든 주소}. 꾸민 모습만 있고, 그 아이디로 로그인한 사람만 쓸 수 있습니다 */
const showOf=id=>'shows/'+mail(id).split('@')[0];
CLOUD.show=async data=>write(showOf(CLOUD.user.id),{data},await auth());
CLOUD.hide=async()=>call(`${DOCS}/${showOf(CLOUD.user.id)}`,{method:'DELETE',headers:bear(await auth())});
CLOUD.friend=async id=>{const d=await read(showOf(id),await auth());return d&&dec(d).data};
/* 오늘 앱을 쓴 시간(초): plays/{아이 uid} */
CLOUD.play=async uid=>{const d=await read('plays/'+uid,await auth());return d&&dec(d)};
CLOUD.setPlay=async(d,s)=>write('plays/'+CLOUD.user.uid,{d,s},await auth());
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
