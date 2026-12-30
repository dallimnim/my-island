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
