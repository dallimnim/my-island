/* 게임 규칙과 화면. 섬 그림은 world.js에 있습니다. */
{
const KEY='my-island-v1',OLD='egg-explorers-v1',$=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),D8=k=>new Date(k+'T12:00:00');
const today=()=>key(new Date()),plus=(k,n)=>{const d=D8(k);d.setDate(d.getDate()+n);return key(d)},wd=k=>D8(k).getDay(),DAY='일월화수목금토';
const sunday=k=>plus(k,(7-wd(k))%7),gap=(a,b)=>Math.round((D8(b)-D8(a))/864e5);

/* 바꿔도 되는 숫자들 */
const MAXG=10,PAY=100,BONUS=100,START_COINS=0,ALLG=20,BASE_R=27,GROW_EVERY=10,GROW_BY=.9,MAX_R=45,MONTH_DAYS=12,KID_AT=5,CAPTAIN_AT=15,MAX_PLACED=1200,EGG_DAYS=3,HABIT_DAYS=30; /* EGG_DAYS: at least this many mission days in a week for an egg */
const SP=['초록공룡','치즈냥','구름토끼','꼬마용','얼음펭귄','노을여우','꿀곰','별유니콘','숲부엉이','연못개구리','해님사자','바다용'];
const STAGE=['알','아기','어린이','탐험대장'];
const PRE=[['📚','책 읽기 20분'],['✏️','문제집 2쪽'],['🏃','줄넘기 100개'],['🧹','내 방 정리'],['🎹','악기 연습 20분'],['🔤','영어 듣기 15분'],['📝','일기 쓰기'],['🛏️','이불 개기'],['🍽️','식사 정리 돕기'],['😴','10시 전에 잠자기']];
/* 쓰는 사람: 0 어린이, 1 중고등학생, 2 대학생과 어른. 섬과 물건은 같고 말투와 추천 목표, 체크 방식이 달라요 */
const AGE=['어린이','중고등학생','대학생 · 어른'],adult=()=>S.age>0,say=(a,b)=>adult()?b:a;
const PRES=[PRE,
  [['📐','수학 문제 10개'],['🔤','영어 단어 30개'],['📚','책 읽기 20분'],['✏️','오늘 배운 것 복습'],['📝','오답 노트 쓰기'],['🏃','운동 30분'],['📵','공부할 때 폰 멀리 두기'],['🧹','책상 정리'],['💧','물 6잔 마시기'],['😴','12시 전에 잠자기']],
  [['💪','운동 30분'],['🚶','7천 걸음 걷기'],['💧','물 2L 마시기'],['📚','책 10쪽 읽기'],['🔤','영어 공부 20분'],['💻','과제 · 공부 1시간'],['💊','영양제 챙기기'],['💰','가계부 쓰기'],['🧘','스트레칭 10분'],['😴','12시 전에 잠자기']]];
const TALK2=['오늘도 수고 많았어!','잠깐 쉬어 가도 괜찮아.','천천히 해도 돼. 나는 여기 있을게.','바닷바람 쐬면서 한숨 돌려!','어제보다 조금 더 왔네!','물 한 잔 마셨어?','이 섬, 네가 다 만든 거야.','오늘 하루는 어땠어?'];
const ICON=['⭐','📚','✏️','🏃','🧹','🎹','🔤','📝','🎨','⚽','🥦','💧','🐶','😴','💪','🚶','💊','💰','💻','🧘'];
const TALK=['오늘도 만나서 반가워!','우리 섬 정말 예쁘다!','오늘은 어떤 선물을 받았어?','여기서 놀면 시간 가는 줄 몰라!','너랑 친구라서 좋아!','꽃을 더 심으면 어떨까?','바닷바람이 시원해!','나도 너처럼 부지런해질래!'];
const room0=()=>({wall:0,floor:0,placed:[]});
const fresh=()=>({age:0,own:{wall:[0,1],floor:[0,1]},mail:{},owe:0,chk:{},plans:{},planN:0,habits:{},land:3,coins:START_COINS,room:room0(),months:{},v:2,kid:'',isle:'',look:{...NEWLOOK},goals:[],start:today(),days:{},bag:{},placed:[],friends:[],eggs:[],weeks:{},promise:'',sound:true,music:true});
/* 관리자가 있으면 관리자가 정한 규칙, 없으면 기본 규칙 */
const SOLO={name:'',max:MAXG,pay:PAY,bonus:BONUS,mins:0,visit:1,how:0,pin:'',admin:''};let RULE=SOLO,watch=null; /* watch: 관리자가 둘러보는 아이 */
let S=fresh(),sheet='',sel='',cal=0,first=true,shown=today();
function clean(o){
  if(!o||o.v!==2||!Array.isArray(o.goals)||!Array.isArray(o.placed)||!Array.isArray(o.friends)||!Array.isArray(o.eggs)||typeof o.days!=='object'||!o.days)throw Error('format');
  const ok=f=>Number.isInteger(f.sp)&&f.sp>=0&&f.sp<12;if(!o.friends.every(ok)||!o.eggs.every(ok)||!o.goals.every(g=>Array.isArray(g.days))||!/^\d{4}-\d\d-\d\d$/.test(o.start))throw Error('data');
  for(const r of Object.values(o.days)){if(!Array.isArray(r.list)||!Array.isArray(r.done))throw Error('day');r.got??={}}
  const look={...NEWLOOK};for(const k in look)if(LOOK[k]&&LOOK[k][o.look?.[k]]!==undefined)look[k]=o.look[k];
  const bag={};for(const k in o.bag||{})if(ITEMS[k]&&o.bag[k]>0)bag[k]=Math.floor(o.bag[k]);
  /* in: 건물 안쪽. 섬에 놓은 건물에만 있습니다 */
  const items=(l,deep)=>l.filter(p=>ITEMS[p.k]&&Number.isFinite(p.x)&&Number.isFinite(p.z)).map(({k,x,z,r,h,in:n})=>({k,x,z,r:(r|0)%4,...(k==='habit'&&typeof h==='string'?{h}:{}),...(deep&&insideOf(k)&&Array.isArray(n?.placed)?{in:{wall:ROOM.wall[n.wall]?n.wall:0,floor:ROOM.floor[n.floor]?n.floor:0,placed:items(n.placed)}}:{})})),placed=items(o.placed,true),rm=o.room&&Array.isArray(o.room.placed)?{wall:ROOM.wall[o.room.wall]?o.room.wall:0,floor:ROOM.floor[o.room.floor]?o.room.floor:0,placed:items(o.room.placed)}:room0();
  /* 처음에는 벽지와 바닥을 두 가지씩만 가집니다. 전부터 쓰고 있던 것은 그대로 가집니다 */
  const own={};for(const k in PAPER)own[k]=PAPER[k].map((_,i)=>i).filter(i=>!PAPER[k][i]||rm[k]===i||(Array.isArray(o.own?.[k])&&o.own[k].includes(i)));
  const out={...fresh(),...o,age:[1,2].includes(o.age)?o.age:0,look,bag,room:rm,own,mail:o.mail&&typeof o.mail==='object'&&!Array.isArray(o.mail)?o.mail:{},months:o.months&&typeof o.months==='object'?o.months:{},land:3,placed,coins:Number.isFinite(o.coins)?Math.max(0,Math.floor(o.coins)):START_COINS,owe:Math.max(0,Math.floor(+o.owe)||0),chk:o.chk&&typeof o.chk==='object'?o.chk:{},plans:Object.fromEntries(Object.entries(o.plans&&typeof o.plans==='object'?o.plans:{}).filter(([,p])=>p&&Array.isArray(p.o)&&p.w&&typeof p.w==='object')),planN:Math.max(0,Math.floor(+o.planN)||0),habits:Object.fromEntries(Object.entries(o.habits&&typeof o.habits==='object'?o.habits:{}).filter(([,h])=>h&&h.name&&h.d))};
  /* 상점이 생기기 전 기록: 섬과 방을 비우고, 미션으로 받은 아이템은 모두 가방에 돌려줍니다 */
  if(o.land!==3){out.placed=[];out.room={...rm,placed:[]};out.bag={};for(const r of Object.values(o.days))for(const k of Object.values(r.got))if(ITEMS[k])out.bag[k]=(out.bag[k]||0)+1}
  return out;
}
/* 로그인했으면 아이디마다 따로 저장합니다 */
const skey=()=>CLOUD.user?KEY+':'+CLOUD.user.uid:KEY;
function load(k){try{const raw=localStorage.getItem(k);if(raw)try{return clean(JSON.parse(raw))}catch(e){localStorage.setItem(k+'-broken',raw)}}catch(e){}return null}
{const o=load(skey());if(o)S=o;else if(!CLOUD.user)try{const o=JSON.parse(localStorage.getItem(OLD)||'null');if(o&&Array.isArray(o.goals)){S.kid=String(o.kid||'');S.goals=o.goals.slice(0,MAXG).map(g=>({...g,from:today()}));S.promise=String(o.promise||'')}}catch(e){}}
/* quiet: 날짜 정리처럼 아이가 한 일이 아닌 변경은 인터넷에 올리지 않고 다음 저장 때 함께 올립니다 */
const isBoss=()=>CLOUD.user?.role==='boss';
function save(quiet){if(watch||isBoss())return true;try{localStorage.setItem(skey(),JSON.stringify(S));if(!quiet&&CLOUD.user)touch();return true}catch(e){toast('기록이 저장되지 않아요.'+say(' 어른에게 알려 주세요.',' 기기의 저장 공간을 확인해 주세요.'));return false}}

/* ---------- 인터넷 저장 ---------- */
const syncState=v=>{const k=skey()+':sync';if(v)localStorage.setItem(k,JSON.stringify(v));else try{return JSON.parse(localStorage.getItem(k))||{rev:'',dirty:false}}catch(e){return{rev:'',dirty:false}}};
let pushT,busy=false,edits=0,net='';
const ruleOf=g=>({name:String(g.name||''),max:Math.min(10,Math.max(1,g.max|0)),pay:Math.min(1000,Math.max(1,g.pay|0)),bonus:Math.min(1000,Math.max(0,g.bonus|0)),mins:Math.min(1440,Math.max(0,g.mins|0)),visit:g.visit===0?0:1,how:g.how===2||g.how===1&&g.pin?g.how:0,pin:String(g.pin||''),admin:String(g.admin||''),on:true});
/* MAIL: 관리자가 보낸 편지. 읽음과 달성은 S.mail에 {편지 id: 1 또는 {d:날짜,p:받은 코인}}으로 적습니다 */
let MAIL=[];
const loadRule=()=>{RULE=SOLO;MAIL=[];if(CLOUD.user)try{const g=JSON.parse(localStorage.getItem(skey()+':rule'));if(g){RULE=ruleOf(g);MAIL=JSON.parse(localStorage.getItem(skey()+':mail'))||[]}}catch(e){}};
const unread=()=>MAIL.filter(l=>!S.mail[l.id]);
async function pullRule(){
  if(!CLOUD.user||isBoss()||watch)return;
  try{const id=CLOUD.user.uid,g=await CLOUD.rule();let l=g?null:[];if(g)try{l=await CLOUD.letters(id,g.admin)}catch(e){console.warn(e.code||e)}
    if(g)try{const t=await CLOUD.play(id);if(t&&t.d===today()&&CLOUD.user?.uid===id){playLoad();played=Math.max(played,t.s)}}catch(e){console.warn(e.code||e)}
    if(CLOUD.user?.uid!==id||watch)return;const was=JSON.stringify([RULE,MAIL]),had=new Set(MAIL.map(l=>l.id));if(l)localStorage.setItem(skey()+':mail',JSON.stringify(l));g?localStorage.setItem(skey()+':rule',JSON.stringify(g)):localStorage.removeItem(skey()+':rule');loadRule();if(was!==JSON.stringify([RULE,MAIL])&&!first){if(unread().some(l=>!had.has(l.id))&&sheet!=='mail'&&$('#home').hidden){toast('새 편지가 왔어요!');tune([784,988])}if(sheet&&!D.open)open(sheet);hud()}
    if(g)try{marks=await CLOUD.checks(id,g.admin);if(CLOUD.user?.uid===id)useMarks()}catch(e){console.warn(e.code||e)}
    if(!first){timeUp();publish()}}catch(e){console.warn(e.code||e)}
}
function touch(){edits++;const s=syncState();if(!s.dirty)syncState({...s,dirty:true});clearTimeout(pushT);pushT=setTimeout(push,2500)}
const again=()=>{net='다시 로그인해 주세요';CLOUD.forget();if(decoOn){settle();ACT.decoEnd()}S=fresh();first=true;gate('login','로그인한 지 오래됐어요. 다시 로그인해 주세요.')};
async function push(){
  if(watch||!CLOUD.user||busy||first)return;let s=syncState();if(!s.dirty)return;busy=true;const n=edits;S.saveId=Math.random().toString(36).slice(2);syncState({...s,sent:S.saveId}); /* sent: 저장됐는데 답을 못 받은 경우를 알아보는 표시 */
  try{const rev=await CLOUD.put(JSON.stringify(S),s.rev);syncState({rev,dirty:n!==edits});net='저장됐어요';publish();if(n!==edits)pushT=setTimeout(push,2500)}
  catch(e){net=e.code==='OFFLINE'?'인터넷이 연결되면 저장해요':'아직 저장하지 못했어요';if(e.code==='LOGIN_AGAIN')again();else if(e.code==='CONFLICT'){busy=false;await pull()}else console.warn(e.code)}
  busy=false;
}
/* 다른 태블릿에서 저장한 섬이 있으면 가져옵니다 */
async function pull(force){
  if(watch||!CLOUD.user||busy)return'';busy=true;
  try{
    const r=await CLOUD.get(),s=syncState();net='저장됐어요';
    if(!r){if(!first){syncState({rev:'',dirty:true});setTimeout(push,0)}return''}
    if(r.rev===s.rev&&!first){if(s.dirty)setTimeout(push,0);return''}
    if(!force&&(D.open||decoOn)){setTimeout(pull,5000);return''}
    const o=clean(JSON.parse(r.data));
    if(s.sent&&o.saveId===s.sent&&!first){syncState({rev:r.rev,dirty:s.dirty});if(s.dirty)setTimeout(push,0);return''}
    if(s.dirty&&!first){choose(o,r.rev);return'choose'}
    syncState({rev:r.rev,dirty:false});show(o);return'';
  }catch(e){net=e.code==='OFFLINE'?'인터넷이 연결되면 저장해요':'인터넷 저장에 문제가 있어요';if(e.code==='LOGIN_AGAIN'){again();return'login'}return'error'}
  finally{busy=false}
}
let other;
const sum=o=>`미션 ${Object.values(o.days).reduce((a,r)=>a+r.done.length,0)}개, 코인 ${o.coins.toLocaleString('ko-KR')}, 친구 ${o.friends.length}`;
function choose(o,rev){other={o,rev};ask(`<h2>섬이 두 개예요</h2><p>두 태블릿에서 따로 놀았어요. 어느 섬으로 계속할까요?</p><div class="note"><b>이 태블릿의 섬</b><br>${sum(S)}<br><button class="main" data-a="keepMine" style="margin-top:8px">이 섬으로</button></div><div class="note"><b>다른 태블릿의 섬</b><br>${sum(o)}<br><button class="main" data-a="keepOther" style="margin-top:8px">저 섬으로</button></div><p class="soft">고르지 않은 섬은 사라져요.${say(' 잘 모르겠으면 부모님께 물어보세요.','')}</p>`,false,true)}
function show(o){if(decoOn){settle();ACT.decoEnd()}go(false);S=o;BGM.set(S.music);first=!S.isle;if(!first)freeze();save(true);lastR=0;W.setHero(S.look);sync();open('')}
let tt;function toast(m){$('#toast').textContent=m;clearTimeout(tt);tt=setTimeout(()=>$('#toast').textContent='',3200)}

/* ---------- 날짜와 한 주 ---------- */
const plan=k=>S.goals.filter(g=>g.days.includes(wd(k))&&g.from<=k).slice(0,RULE.max).map(({id,icon,name})=>({id,icon,name}));
const rec=k=>{const r=S.days[k];return r&&(k<today()||r.done.length||Object.keys(r.got).length)?r:{list:plan(k),done:[],got:{}}};
const full=r=>r.list.length>0&&r.done.length>=r.list.length;
/* 지난 날의 미션은 그날 모습대로 고정 */
function freeze(){let k=S.start,n=0;const t=today();while(k<t&&n++<4000){S.days[k]??={list:plan(k),done:[],got:{}};k=plus(k,1)}}
/* 한 주는 월~일. 첫 주가 3일보다 짧으면 다음 일요일까지 이어집니다 */
function week(k){let e=sunday(S.start);if(gap(S.start,e)<2)e=plus(e,7);if(k<=e)return{from:S.start,to:e};const to=sunday(k);return{from:plus(to,-6),to}}
function weekInfo(k=today()){const w=week(k),days=[];for(let d=w.from;d<=w.to;d=plus(d,1))days.push([d,rec(d)]);const all=days.reduce((a,[,r])=>a+r.list.length,0),done=days.reduce((a,[,r])=>a+Math.min(r.done.length,r.list.length),0);return{...w,days,all,done,win:days.filter(([,r])=>r.list.length).length>=EGG_DAYS&&days.every(([,r])=>!r.list.length||full(r))}}
/* 한 달은 1일~말일. 시작한 달이 2주보다 짧게 남았으면 다음 달 말일까지 이어집니다 */
const monthEnd=k=>key(new Date(+k.slice(0,4),+k.slice(5,7),0,12));
function monthInfo(k=today()){
  let e=monthEnd(S.start),from=S.start,to=e;if(gap(S.start,e)<13)to=e=monthEnd(plus(e,1));if(k>e){from=k.slice(0,8)+'01';to=monthEnd(k)}
  const days=[];for(let d=from;d<=to;d=plus(d,1)){const r=rec(d);if(r.list.length)days.push([d,r])}
  return{from,to,all:days.length,done:days.filter(([,r])=>full(r)).length,missed:days.some(([d,r])=>d<today()&&!full(r)&&!canTouch(d)),win:days.length>=MONTH_DAYS&&days.every(([,r])=>full(r))};
}
const canTouch=k=>k>=S.start&&k<=today()&&(k>=week(today()).from||k===plus(today(),-1));
const gifts=()=>Object.values(S.days).reduce((a,r)=>a+Object.keys(r.got).length,0);
const radius=()=>S.showR||Math.min(MAX_R,BASE_R+Math.floor(gifts()/GROW_EVERY)*GROW_BY);
const grown=f=>{if(f.st)return f.st;const n=Object.entries(S.days).filter(([k,r])=>k>=f.born&&full(r)).length;return n>=CAPTAIN_AT?3:n>=KID_AT?2:1};

/* ---------- 체크와 코인 ----------
   체크하면 코인을 받고, 취소하면 받은 만큼 돌려줍니다. 이미 써 버려서 모자란 만큼은 S.owe에 적어 두고 다음 미션 코인에서 뺍니다 */
const pay=n=>{const d=Math.min(S.owe||0,n);S.owe=(S.owe||0)-d;S.coins+=n-d;return n-d};
const back=n=>{const t=Math.min(S.coins,n);S.coins-=t;S.owe=(S.owe||0)+n-t;return n};
function mark(day,v,on){ /* 바뀐 것이 없으면 null, 아니면 {n:코인(취소는 음수), got:실제로 늘어난 코인, bonus, full} */
  const r=structuredClone(rec(day)),i=r.done.indexOf(v);if(!r.list.some(g=>g.id===v)||i>=0===on)return null;let n=0,bonus=0;
  if(on){r.done.push(v);if(!r.got[v]){r.got[v]=RULE.pay;n+=RULE.pay}if(full(r)&&!r.bonus){r.bonus=1;r.bp=bonus=RULE.bonus;n+=bonus}S.days[day]=r;return{n,got:pay(n),bonus,full:full(r)}}
  r.done.splice(i,1);if(typeof r.got[v]==='number'){n+=r.got[v];delete r.got[v]}if(r.bonus){n+=r.bp??RULE.bonus;delete r.bonus;delete r.bp}S.days[day]=r;back(n);return{n:-n,got:-n,full:false};
}
const quest=(l,on)=>{const s=S.mail[l.id];if(!!s?.d===on)return null;if(on){S.mail[l.id]={d:today(),p:l.pay};return{n:l.pay,got:pay(l.pay)}}S.mail[l.id]=1;back(s.p||0);return{n:-(s.p||0),got:-(s.p||0)}};
/* 관리자가 한 체크를 섬에 반영합니다. 한 번 반영한 것은 S.chk에 적어 두고 다시 하지 않습니다 */
let marks=null,lastAsk=0;
function applyMarks(c,mail){
  const out=[];let seen=false;const take=(k,ts)=>{if((S.chk[k]||0)>=ts)return false;S.chk[k]=ts;return seen=true};
  for(const[d,o]of Object.entries(c.d))if(d>=S.start&&d<=today())for(const[g,[on,ts]]of Object.entries(o))if(take(d+':'+g,ts)){const r=mark(d,g,!!on);r&&out.push(r)}
  for(const l of mail)if(c.q[l.id]&&take('q:'+l.id,c.q[l.id][1])){const r=quest(l,!!c.q[l.id][0]);r&&out.push(r)}
  const old=plus(today(),-40);for(const k in S.chk)if(k[0]!=='q'&&k<old)delete S.chk[k];return{out,seen};
}
function useMarks(){
  if(!marks||first||watch||!CLOUD.user||isBoss())return;if(D.open||decoOn||busy)return void setTimeout(useMarks,3000);
  const c=marks;marks=null;const{out,seen}=applyMarks(c,MAIL);if(!seen)return;save();if(!out.length)return;sync();if(sheet)open(sheet);hud();
  const n=out.reduce((a,r)=>a+r.n,0),cut=n-out.reduce((a,r)=>a+r.got,0),ok=out.filter(r=>r.n>0).length;if(ok)learn('check');
  if(n>0){W.cheer();tune([523,659,784,1047]);party();ask(`<h2>부모님이나 선생님이 확인했어요!</h2><i class="coin bigcoin"></i><h1>${n.toLocaleString('ko-KR')}코인을 받았어요</h1><p>${ok}개를 해냈다고 체크해 주셨어요. ${cut>0?`전에 취소한 ${cut.toLocaleString('ko-KR')}코인을 뺐어요. `:''}지금 모두 ${S.coins.toLocaleString('ko-KR')}코인이 있어요.</p><div class="row"><button class="main" data-a="close">좋아요!</button></div>`)}
  else toast(n<0?`부모님이나 선생님이 체크를 고쳤어요. ${(-n).toLocaleString('ko-KR')}코인이 돌아갔어요`:'부모님이나 선생님이 체크를 고쳤어요');
}
/* 확인 비밀번호: 맞으면 이어서 합니다. 다섯 번 틀리면 1분 쉽니다 */
let pinDo=null;const pinKey=()=>skey()+':pin',pinTry=()=>{try{return JSON.parse(localStorage.getItem(pinKey()))||{n:0,t:0}}catch(e){return{n:0,t:0}}};
function pinAsk(name,f){pinDo=f;ask(`<h2>부모님이나 선생님께 보여 주세요</h2><div class="note"><b>${esc(name)}</b></div><label for="pin">확인 비밀번호 (숫자 4자리)</label><input type="text" id="pin" class="pin" inputmode="numeric" maxlength="4" autocomplete="off"><p class="err" id="err" role="alert"></p><div class="row"><button class="main" data-a="pinOk">확인</button><button data-a="close">취소</button></div>`,true);$('#pin').focus()}

/* ---------- 오늘의 계획 ----------
   할 일마다 언제 할지와 순서를 아이가 정합니다. S.plans[날짜]={w:{목표 id:때},o:[목표 id 순서],p:받은 코인}
   때를 고르지 않은 것은 '틈날 때'로 맨 뒤에 둡니다. 시간을 지켰는지는 검사하지 않습니다 */
const WHEN=[['m','🌅','아침에'],['l','🍚','점심 먹고'],['d','🌆','저녁 먹고'],['n','🌙','자기 전에']],FREE=['','🍀','틈날 때'],PLAN_KEEP=40;
const planPay=()=>Math.max(1,Math.round(RULE.pay*.2)),slotOf=(p,id)=>WHEN.find(w=>w[0]===p?.w[id])||FREE,slotNo=(p,id)=>(WHEN.indexOf(slotOf(p,id))+1||9);
const inPlan=(list,p)=>!p?list:[...list].sort((a,b)=>{const i=g=>{const n=p.o.indexOf(g.id);return n<0?99:n};return slotNo(p,a.id)-slotNo(p,b.id)||i(a)-i(b)});
const nextUp=()=>{const p=S.plans[today()],r=rec(today());return p&&inPlan(r.list,p).find(g=>!r.done.includes(g.id))};
const canPlan=()=>{const r=rec(today());return r.list.length>0&&!full(r)};
/* 미션 목록. 계획이 있으면 때마다 묶어서 보여 줍니다 */
function byPlan(list,p,row){let was=null;return inPlan(list,p).map(g=>{const s=slotOf(p,g.id),h=p&&s!==was?`<h3 class="when">${s[1]} ${s[2]}</h3>`:'';was=s;return h+row(g)}).join('')}
const planCard=()=>!canPlan()?'':S.plans[today()]?'<p><button data-a="planNew">계획 바꾸기</button></p>':`<div class="letter quest"><b class="lt">오늘은 무엇부터 할까요?</b><p>언제, 어떤 순서로 할지 내가 정해요.</p><div class="row"><span class="money">${coin(planPay())}</span><button class="main" data-a="planNew">계획 세우기</button></div></div>`;
let pl=null;
function planNew(){
  if(!canPlan()||watch)return close();const d=today(),r=rec(d),last=S.plans[d]||S.plans[Object.keys(S.plans).filter(k=>k<d).sort().pop()],w={};
  for(const g of r.list){const s=last?.w[g.id];if(s)w[g.id]=s}
  pl={d,w,o:inPlan(r.list,last).map(g=>g.id),old:!!last};planWhen();
}
const planLeft=()=>{const r=rec(pl.d);return r.list.filter(g=>!r.done.includes(g.id))};
function planWhen(){
  ask(top2('h1','언제 할까요?')+`<p>할 일마다 하고 싶은 때를 골라요.${pl.old?' 지난번에 고른 때를 눌러 두었어요. 오늘은 바꿔도 돼요.':''}</p>${planLeft().map(g=>`<div class="pg"><b>${esc(g.icon)} ${esc(g.name)}</b><div class="sw" role="group" aria-label="${esc(g.name)}">${WHEN.map(s=>`<button data-a="planAt" data-v="${esc(g.id)}|${s[0]}" aria-pressed="${pl.w[g.id]===s[0]}">${s[1]} ${s[2]}</button>`).join('')}</div></div>`).join('')}<p class="soft">고르지 않은 것은 '틈날 때'로 넣어 둘게요.</p><p class="err" id="err" role="alert"></p><button class="main" data-a="planStep">다음</button>`,true);
}
function planOrder(){
  const l=inPlan(planLeft(),pl);let was=null,n=0;
  ask(top2('h1','이 순서로 할까요?')+`<p>먼저 하고 싶은 것을 위로 올려요.</p>${l.map((g,i)=>{const s=slotOf(pl,g.id),h=s!==was?`<h3 class="when">${s[1]} ${s[2]}</h3>`:'',up=s===was;was=s;return`${h}<div class="gl"><i class="no">${++n}</i><div>${esc(g.icon)} ${esc(g.name)}</div>${up?`<button data-a="planUp" data-v="${esc(g.id)}" aria-label="${esc(g.name)} 위로 올리기">▲ 위로</button>`:''}</div>`}).join('')}<div class="row"><button class="main" data-a="planOk">${say('이대로 할래요!','이 순서로 하기')}</button><button data-a="planBack">다시 고르기</button></div>`,true);
}
/* 하루에 한 번, 앱을 열었을 때 계획을 세울지 물어봅니다 */
function planAsk(){
  const k=skey()+':plan';if(first||watch||isBoss()||CLOUD.on&&!CLOUD.user||!$('#home').hidden||locked()||!canPlan()||S.plans[today()]||rec(today()).done.length||localStorage.getItem(k)===today())return;
  if(D.open||decoOn||sheet)return void setTimeout(planAsk,3000);localStorage.setItem(k,today());
  const l=rec(today()).list;ask(`<h2>오늘은 무엇부터 할까요?</h2><div class="note">${l.map(g=>`${esc(g.icon)} ${esc(g.name)}`).join('<br>')}</div><p>언제, 어떤 순서로 할지 내가 정해 봐요. 계획을 세우면 ${planPay()}코인을 받아요.</p><div class="row"><button class="main" data-a="planNew">계획 세우기</button><button data-a="close">나중에</button></div>`);
}

/* ---------- 섬에 반영 ---------- */
let lastR=0,inRoom=false;
/* bld: 들어가 있는 건물(놓인 물건). 내 방이나 섬에 있으면 null */
let bld=null;const roomNow=()=>bld?bld.in:S.room,cur=()=>inRoom?roomNow().placed:S.placed,openAir=()=>!!bld&&insideOf(bld.k).kind==='park';
const paperRoom=()=>openAir()?S.room:roomNow(),place=(no='내 방')=>bld?ITEMS[bld.k][0]:no;
function go(v,b=null){
  if(v===inRoom||v&&locked())return;const f=$('#fade');f.classList.add('on');setTimeout(()=>f.classList.remove('on'),260);
  sheet='';$('#sheet').hidden=true;$('#bubble').hidden=true;bub=-1;if(decoOn){settle();decoOn=false;$('#deco').hidden=true;W.deco(false)}
  const from=bld;bld=v?b:null;if(bld)bld.in??=room0();
  inRoom=v;BGM.play(v&&!openAir()?'room':'isle');W.enter(v,roomNow().wall,roomNow().floor,bld&&insideOf(bld.k),from);W.setPlaced(cur());tune(v?[523,659]:[659,523]);inset();hud();if(v&&!bld)learn('room');
}
function sync(){const r=radius();if(r!==lastR){if(lastR&&r>lastR)setTimeout(()=>toast('섬이 더 넓어졌어요!'),600);lastR=r;W.setIsland(r)}W.setPlaced(cur());W.setFriends(S.friends.map(f=>({...f,stage:grown(f)})));W.setEggs(S.eggs)}
const pic=(st,sp,sh,c='')=>`<img src="${ART[st+'-'+sp]}" alt="" class="${sh?'gold ':''}${c}">`;
const thumb=(k,c='')=>`<img src="${W.thumb?.(k)||'img/i-5.png'}" alt="" class="${c}">`;
/* 상점 그림은 화면이 멈추지 않게 조금씩 채웁니다 */
const lazy=k=>W.thumbs[k]?thumb(k):`<img data-t="${k}" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="">`;
let fillNo=0;function fill(){const id=++fillNo,l=[...document.querySelectorAll('img[data-t]')];const step=()=>{if(id!==fillNo)return;const t=performance.now();while(l.length&&performance.now()-t<14){const e=l.shift();e.src=W.thumb?.(e.dataset.t)||'img/i-5.png';e.removeAttribute('data-t')}if(l.length)setTimeout(step,0)};step()}
const coin=n=>`<i class="coin"></i>${n.toLocaleString('ko-KR')}`;
let shopCat='tree';
const PNAME={wall:'벽지',floor:'바닥'},paper=(k,i,c='')=>`<img src="${W.swatch(k,i)||'img/i-5.png'}" alt="" class="sws ${c}">`;

/* ---------- 사용법 챌린지 ----------
   모든 아이의 편지함에 있고, 직접 해 보면 저절로 코인을 받습니다. S.mail['t-번호']에 적습니다 */
const LEARN_PAY=50,LEARN=[
  ['wear','나를 꾸며 보기','옷장에서 머리 모양이나 옷을 골라 보세요.','👕'],
  ['walk','섬 걸어 다니기','가고 싶은 땅을 톡 누르면 걸어가요. 화면을 밀면 빙 둘러볼 수 있고, 두 손가락으로 크게 볼 수 있어요.','👣'],
  ['goal','목표 정하기','미션에서 목표 추가를 눌러 매일 할 일을 하나 정해요.','✏️'],
  ['plan','오늘의 계획 세우기','미션에서 계획 세우기를 눌러 언제, 무엇부터 할지 정해요.','🗓️'],
  ['check','미션 체크하기','할 일을 해내고 미션에서 체크하거나 부모님께 확인받아요. 코인을 받아요!','✅'],
  ['buy','상점에서 물건 사기','모은 코인으로 마음에 드는 물건을 하나 사요. 10코인짜리 풀도 있어요.','🛒'],
  ['put','물건 놓아 보기','산 물건을 원하는 자리에 놓아요. 돌리기를 누르면 방향이 바뀌어요.','🌱'],
  ['room','내 방 가 보기','집을 톡 누르거나 위의 내 방 가기를 눌러요. 방 안도 꾸밀 수 있어요.','🏠'],
  ['use','앉거나 타 보기','의자, 그루터기, 침대나 탈것을 놓고 톡 눌러 보세요. 그루터기는 상점의 나무 칸에 있어요.','🪑'],
  ['friends','섬 친구 알아보기','일주일 미션을 모두 해내면 알이 와요. 친구 화면에서 누가 있는지 구경해요.','🥚'],
  ['log','기록 살펴보기','기록 화면에서 내가 해낸 날을 달력으로 볼 수 있어요.','📅']];
const learned=()=>LEARN.filter(([k])=>S.mail['t-'+k]?.d).length;
function learn(k){
  if(watch||first||isBoss()||S.mail['t-'+k]?.d)return;S.mail['t-'+k]={d:today(),p:LEARN_PAY};S.coins+=LEARN_PAY;save();hud();if(sheet==='mail')open('mail');
  const all=learned()===LEARN.length,say=()=>{if(D.open)return setTimeout(say,400);toast(all?`사용법을 모두 익혔어요! ${LEARN_PAY}코인을 받았어요`:`사용법 챌린지 성공! ${LEARN_PAY}코인을 받았어요`);tune([659,784,988]);if(all)party()};setTimeout(say,250);
}
const learnBox=()=>{
  const n=learned(),next=LEARN.find(([k])=>!S.mail['t-'+k]?.d);if(!next)return`<div class="letter did"><small>사용법 챌린지</small><b class="lt">사용법을 모두 익혔어요!</b><p class="ok">✓ ${(LEARN.length*LEARN_PAY).toLocaleString('ko-KR')}코인을 받았어요</p></div>`;
  return`<h3>사용법 챌린지 ${n} / ${LEARN.length}</h3><p class="soft">직접 해 보면 하나마다 ${LEARN_PAY}코인을 받아요.</p>${LEARN.map(([k,t,d,i])=>{const done=S.mail['t-'+k]?.d;return k===next[0]?`<div class="letter quest"><b class="lt">${i} ${t}</b><p>${k==='check'?say(d,'할 일을 마치고 미션에서 누르면 바로 체크돼요. 코인을 받아요!'):d}</p><div class="row"><span class="money">${coin(LEARN_PAY)}</span><button class="main" data-a="tryIt" data-v="${k}">해 보기</button></div></div>`:`<button class="step1 ${done?'did':''}" data-a="tryIt" data-v="${k}"><span>${done?'✓':i}</span><b>${t}</b><small>${done?'받았어요':coin(LEARN_PAY)}</small></button>`}).join('')}`;
};

/* ---------- 친구 섬 놀러 가기 ----------
   친구에게는 꾸민 모습만 보여 줍니다. 목표, 기록, 코인, 편지는 넣지 않습니다 */
const snap=()=>({v:2,land:3,kid:S.kid,isle:S.isle,look:S.look,goals:[],eggs:[],days:{},start:today().slice(0,4)+'-01-01',placed:S.placed.map(({k,x,z,r,in:n})=>({k,x,z,r,...(n?{in:{wall:n.wall,floor:n.floor,placed:n.placed.map(({k,x,z,r})=>({k,x,z,r}))}}:{})})),room:{wall:S.room.wall,floor:S.room.floor,placed:S.room.placed.map(({k,x,z,r})=>({k,x,z,r}))},friends:S.friends.map(f=>({sp:f.sp,shiny:!!f.shiny,name:f.name,born:f.born,st:grown(f)})),showR:radius()});
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return s.length+'.'+h};
async function publish(){
  if(!CLOUD.user||isBoss()||watch||first)return;const on=RULE.visit&&S.show!==false,d=on?JSON.stringify(snap()):'',k=skey()+':show',h=hash(d);if(localStorage.getItem(k)===h)return;
  try{on?await CLOUD.show(d):await CLOUD.hide();localStorage.setItem(k,h)}catch(e){console.warn(e.code||e)}
}
const friendBox=()=>{
  if(!CLOUD.user)return'<div class="note">로그인하면 친구 섬에 놀러 갈 수 있어요.</div>';
  if(!RULE.visit)return'<div class="note">부모님이나 선생님이 꺼 두었어요.</div>';
  const l=Array.isArray(S.pals)?S.pals:[];return`<p><label for="pal">친구 아이디를 넣으면 그 섬으로 놀러 가요.</label></p><div class="row"><input type="text" id="pal" maxlength="10" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="친구 아이디" style="flex:1 1 150px"><button class="main" data-a="pal">놀러 가기</button></div><p class="err" id="palerr" role="alert"></p>
  ${l.length?`<p class="soft">다녀온 섬</p><div class="sw">${l.map(p=>`<button data-a="palGo" data-v="${esc(p.id)}">${esc(p.name)} <small class="soft">${esc(p.id)}</small></button>`).join('')}</div>`:''}
  <p class="soft">내 아이디는 <b>${esc(CLOUD.user.id)}</b>예요. 친구에게 알려 주면 내 섬에 놀러 올 수 있어요. 비밀번호는 절대 알려 주지 않아요!</p><button data-a="showMe">${S.show===false?'내 섬 보여 주기 켜기':'내 섬 보여 주기 끄기'}</button>`};
let going=false;
async function palGo(v){
  const id=CLOUD.tidy(v),er=t=>{const e=$('#palerr');e?e.textContent=t:toast(t)};if(going||watch||locked())return;
  if(!CLOUD.okId(id))return er('아이디는 한글, 영어, 숫자로 2~10글자예요.');if(id===CLOUD.user.id)return er('내 아이디예요. 친구 아이디를 적어 주세요.');
  going=true;er('섬을 찾고 있어요.');
  try{
    const raw=await CLOUD.friend(id);if(!raw)return er('섬을 찾지 못했어요. 아이디가 맞는지, 친구가 요즘 앱에 들어왔는지 확인해 주세요.');
    const o=clean(JSON.parse(raw));o.kid=String(o.kid||id).slice(0,10);o.showR=Math.min(MAX_R,Math.max(BASE_R,+o.showR||BASE_R));o.placed=o.placed.slice(0,MAX_PLACED);for(const p of o.placed)if(p.in)p.in.placed=p.in.placed.slice(0,MAX_PLACED);o.room.placed=o.room.placed.slice(0,MAX_PLACED);o.friends=o.friends.slice(0,100).map(f=>({sp:f.sp,shiny:!!f.shiny,name:String(f.name||SP[f.sp]).slice(0,10),born:today(),st:[1,2,3].includes(f.st)?f.st:1}));o.eggs=[];
    S.pals=[{id,name:o.kid},...(Array.isArray(S.pals)?S.pals:[]).filter(p=>p.id!==id)].slice(0,12);save();clearTimeout(pushT);await push();if(locked()||!CLOUD.user||D.open)return er('');
    go(false);open('');W.up(true);const {sound,music}=S;watch={friend:true,id,name:o.kid};first=true;S=Object.assign(o,{sound,music});lastR=0;W.setHero(S.look);sync();W.enter(false);hud();tune([523,659,784]);toast(`${o.kid}의 섬에 놀러 왔어요!`);
  }catch(e){console.warn(e.code||e);er(WHY[e.code]||'지금은 갈 수 없어요. 조금 뒤에 다시 해 주세요.')}finally{going=false}
}
function goHome(){if(!watch?.friend)return;W.up(true);go(false);watch=null;mine();loadRule();W.enter(false);hud();if(syncState().dirty)touch();pullRule();setTimeout(eggCheck,800)}

/* ---------- 하루 이용 시간 ----------
   화면을 보고 있는 동안만 셉니다. 시간이 끝나면 놀이는 멈추고 미션, 편지함, 기록만 쓸 수 있습니다 */
let played=0,playDay='',playSent=0,playAt=Date.now(),wasUp=false;
const playLoad=()=>{const d=today(),k=skey();if(playDay===d+k)return;playDay=d+k;played=0;playSent=0;try{const p=JSON.parse(localStorage.getItem(k+':play'));if(p?.d===d)played=playSent=p.s|0}catch(e){}};
const locked=()=>!!CLOUD.user&&!isBoss()&&RULE.mins>0&&playDay===today()+skey()&&played>=RULE.mins*60;
function timeBox(){ /* 편지함 옆의 남은 시간 */
  const e=$('#time'),m=Math.max(0,Math.ceil((RULE.mins*60-played)/60));e.hidden=!RULE.mins||!CLOUD.user||isBoss()||locked()||first&&!watch?.friend||!$('#home').hidden;
  e.classList.toggle('few',m<=5);e.setAttribute('aria-label',`오늘 남은 시간 ${m}분`);$('#time b').textContent=m+'분';
}
async function playSend(){if(!CLOUD.user||isBoss()||!RULE.on||played-playSent<5)return;const s=Math.floor(played);playSent=s;try{await CLOUD.setPlay(today(),s)}catch(e){console.warn(e.code||e)}}
function timeUp(){
  const up=locked()&&$('#home').hidden;$('#stop').hidden=!up;if(up===wasUp)return;wasUp=up;
  if(up){if(watch?.friend)goHome();if(decoOn){settle();ACT.decoEnd()}W.up(true);go(false);open('');BGM.set(false);playSend()}else BGM.set(S.music);hud();
}
function playTick(){
  const t=Date.now(),dt=Math.min(15,(t-playAt)/1000);playAt=t;if(!CLOUD.user||isBoss()||!$('#home').hidden)return;playLoad();
  if(!document.hidden&&(!first||watch?.friend)&&!locked()){
    const lim=RULE.mins*60,a=lim-played;played+=dt;const b=lim-played;localStorage.setItem(skey()+':play',JSON.stringify({d:today(),s:Math.floor(played)}));
    if(lim)for(const m of[5,1])if(a>m*60&&b<=m*60)toast(`오늘 놀 수 있는 시간이 ${m}분 남았어요.`);
    if(lim&&Math.ceil(a/60)!==Math.ceil(b/60))hud();if(played-playSent>=120)playSend();
  }timeUp();
}
setInterval(playTick,5000);

/* ---------- 늘 보이는 화면 ---------- */
const dayCell=([k,r],btn)=>{const c=full(r)?'ok':r.done.length?'part':'',t=full(r)?'★':r.list.length?(k>today()?'·':r.done.length+'/'+r.list.length):'쉼',cls=`day ${c} ${k===today()?'now':''} ${btn&&k===sel?'sel':''}`;return btn?`<button class="${cls}" data-a="day" data-v="${k}" ${canTouch(k)?'':'disabled'}>${DAY[wd(k)]}<i>${t}</i></button>`:`<div class="${cls}">${DAY[wd(k)]}<i>${t}</i></div>`};
function hud(){WHEN[1][2]=say('점심 먹고','점심에');WHEN[2][2]=say('저녁 먹고','저녁에');
  timeBox();const go=$('#visit');go.hidden=!!watch||first||locked()||!$('#home').hidden||isBoss()||!RULE.visit;go.setAttribute('aria-pressed',sheet==='visit');document.body.classList.toggle('two',$('#time').hidden!==go.hidden);document.body.classList.toggle('three',!$('#time').hidden&&!go.hidden);
  if(watch?.friend){$('#dock').hidden=$('#mail').hidden=true;document.body.classList.remove('open');$('#hud').hidden=false;$('#hud').innerHTML=`<div class="where"><b>${esc(watch.name)}의 ${inRoom?place('방'):'섬'}</b></div><div class="row" style="margin-top:8px"><button data-a="${inRoom?'leave':'enter'}">${inRoom?'밖으로 나가기':'방 구경하기'}</button><button class="main" data-a="goHome">내 섬으로</button></div>`;return}
  const n=unread().length+(S.mail.tut?0:1);$('#mail').hidden=!!watch||first||!$('#home').hidden;$('#mail').setAttribute('aria-pressed',sheet==='mail');$('#mail').setAttribute('aria-label',n?`편지함, 새 편지 ${n}통`:'편지함');$('#mail span').textContent=n||'';
  if(watch){$('#hud').hidden=false;$('#hud').innerHTML=`<div class="where"><b>${esc(watch.name)}의 ${inRoom?place('방'):'섬'}</b><span class="money">${coin(S.coins)}</span></div><div class="row" style="margin-top:8px"><button data-a="${inRoom?'leave':'enter'}">${inRoom?'밖으로 나가기':'방 구경하기'}</button><a class="btn" href="./">관리자 페이지로</a></div>`;return}
  if(first||!$('#home').hidden)return;const r=rec(today()),left=r.list.filter(g=>!r.done.includes(g.id)).length,w=weekInfo(),up=nextUp();
  $('#hud').hidden=decoOn||sheet==='closet';$('#hud').innerHTML=`<div class="where"><b>${inRoom?place():esc(S.isle)}</b><span class="money" aria-label="코인 ${S.coins}">${coin(S.coins)}</span>${inRoom?'<button data-a="open" data-v="deco">꾸미기</button>':''}<button data-a="${inRoom?'leave':'enter'}">${inRoom?'나가기':'내 방 가기'}</button></div><div class="week" aria-label="이번 주 미션">${w.days.map(d=>dayCell(d)).join('')}</div>${up&&!inRoom?`<button class="next" data-a="open" data-v="mission"><small>다음 · ${slotOf(S.plans[today()],up.id)[2]}</small> ${esc(up.icon)} ${esc(up.name)}</button>`:''}`;
  $('#dock').hidden=decoOn||locked();document.body.classList.toggle('open',!!sheet);
  $('#dock').innerHTML=[['mission','<img src="img/i-4.png" alt="">','미션',left||''],['shop',thumb('shopstall'),'상점',Object.values(S.bag).reduce((a,b)=>a+b,0)||''],['closet',`<img src="${W.face||'img/i-8.png'}" alt="">`,'옷장',''],['friends',S.friends.length?pic(grown(S.friends[0]),S.friends[0].sp,S.friends[0].shiny):'<img src="img/i-0.png" alt="">','친구',S.eggs.length||''],['log','<img src="img/i-3.png" alt="">','기록','']].map(([k,i,n,b])=>`<button data-a="open" data-v="${k}" aria-pressed="${sheet===k}">${i}${n}${b?`<span class="badge">${b}</span>`:''}</button>`).join('');
}
/* 편지함을 열면 모두 읽은 것으로 적습니다. newMail: 이번에 처음 본 편지 */
let newMail=new Set();
function readMail(){const l=unread();if(!l.length&&S.mail.tut)return;S.mail.tut=1;for(const x of l){S.mail[x.id]=1;newMail.add(x.id)}save()}
const wide=()=>innerWidth>=760&&innerWidth>innerHeight;
function open(k){
  if(k&&locked()&&!['mission','log','mail'].includes(k))k='';
  if(k==='deco')return decoStart();const was=sheet;sheet=k;$('#bubble').hidden=true;const e=$('#sheet');e.hidden=!k;
  if(k){if(k!==was){e.scrollTop=0;if(k==='mission')sel=today();newMail=new Set()}if(k==='mail')readMail();const y=e.scrollTop;e.innerHTML=SHEET[k]();e.scrollTop=y;fill()}
  if(k==='friends'||k==='log')learn(k);
  W.closet(k==='closet');inset();hud();
}
function inset(){const e=$('#sheet');decoOn?W.inset(0,$('#deco').offsetHeight*.8):sheet?(wide()?W.inset(e.offsetWidth,0):W.inset(0,e.offsetHeight)):W.inset(0,0)}
addEventListener('resize',inset);
const head=t=>`<div class="top"><h2>${t}</h2><button class="x" data-a="open" data-v="" aria-label="닫기">✕</button></div>`;
const dayText=d=>d.length===7?'매일':d.length===5&&!d.includes(0)&&!d.includes(6)?'평일':[1,2,3,4,5,6,0].filter(x=>d.includes(x)).map(x=>DAY[x]).join(' · ');
const onDay=(d,no)=>S.goals.filter(g=>g.id!==no&&g.days.includes(d)).length,over=()=>[0,1,2,3,4,5,6].some(d=>onDay(d)>RULE.max);
const habitText=id=>S.habits[id]?`🏆 습관이 됐어요 (${daysOf(id)}일)`:`습관까지 ${daysOf(id)} / ${HABIT_DAYS}일`;
const SHEET={
shop(){
  const own=Object.entries(S.bag).filter(([k,n])=>n>0&&ITEMS[k]),l=KEYS.filter(k=>SHOP[k][0]===shopCat).sort((a,b)=>SHOP[a][1]-SHOP[b][1]);
  return head('상점')+`<div class="top"><span class="money" style="font-size:24px">${coin(S.coins)}</span><button data-a="open" data-v="deco">놓은 물건 옮기기</button></div>
  <div class="cats"><button data-a="cat" data-v="bag" aria-pressed="${shopCat==='bag'}">내 가방 ${own.reduce((a,[,n])=>a+n,0)}</button>${Object.entries(CATS).map(([c,n])=>`<button data-a="cat" data-v="${c}" aria-pressed="${shopCat===c}">${n}</button>`).join('')}</div>
  ${shopCat==='bag'?(own.length?`<div class="goods">${own.map(([k,n])=>`<button data-a="useBag" data-v="${k}">${lazy(k)}<span>${ITEMS[k][0]}</span>${n>1?`<span class="badge">${n}</span>`:''}<span class="pr">놓기</span></button>`).join('')}</div>`:'<div class="note">가방이 비었어요. 마음에 드는 물건을 사 볼까요?</div>')
  :shopCat==='paper'?Object.keys(PAPER).map(k=>`<h3>${PNAME[k]}</h3><div class="goods">${ROOM[k].map((n,i)=>{const has=S.own[k].includes(i);return`<button data-a="${has?'hang':'paper'}" data-v="${k}:${i}" aria-pressed="${paperRoom()[k]===i}">${paper(k,i)}<span>${n}</span><span class="pr ${!has&&PAPER[k][i]>S.coins?'far':''}">${paperRoom()[k]===i?'쓰는 중':has?'바꾸기':coin(PAPER[k][i])}</span></button>`}).join('')}</div>`).join('')
  :`<div class="goods">${l.map(k=>`<button data-a="item" data-v="${k}">${lazy(k)}<span>${ITEMS[k][0]}</span><span class="pr ${SHOP[k][1]>S.coins?'far':''}">${coin(SHOP[k][1])}</span></button>`).join('')}</div>`}
  <p class="soft">물건은 모두 ${KEYS.length+Object.values(PAPER).flat().filter(Boolean).length}가지예요. 미션 하나를 하면 ${RULE.pay}코인${RULE.bonus?`, 하루 미션을 다 하면 ${RULE.bonus}코인을 더`:''} 받아요.</p>`},
mission(){
  if(!canTouch(sel))sel=today();const r=rec(sel),w=weekInfo(sel),t=sel===today(),yd=plus(today(),-1);
  return head(t?'오늘의 미션':`${+sel.slice(5,7)}월 ${+sel.slice(8)}일 미션`)+`<div class="week" style="margin-bottom:14px">${w.days.map(d=>dayCell(d,true)).join('')}</div>${t?(yd<w.from&&canTouch(yd)?`<p><button data-a="day" data-v="${yd}">어제 미션 보기</button></p>`:''):`<p><button data-a="day" data-v="${today()}">오늘로 돌아가기</button></p>`}
  ${t?planCard():''}${byPlan(r.list,S.plans[sel],g=>{const on=r.done.includes(g.id),k=r.got[g.id];return`<button class="goal ${on?'on':''}" data-a="check" data-v="${esc(g.id)}" aria-pressed="${on}"><span class="ic">${esc(g.icon)}</span><span class="t">${esc(g.name)}<small>${k?(ITEMS[k]?'선물: '+ITEMS[k][0]:(typeof k==='number'?k:PAY)+'코인을 받았어요'):RULE.how===2?`부모님이 확인하면 ${RULE.pay}코인`:`해내면 ${RULE.pay}코인`}</small></span><span class="ck">${on?'✓':'<i class="coin"></i>'}</span></button>`})||`<div class="note">${S.goals.length?'이날은 쉬는 날이에요. 섬에서 신나게 놀아요!':'아직 미션이 없어요. 매일 할 일을 정해 볼까요?'}</div>`}
  <div class="note egg"><img src="img/i-0.png" alt=""><div style="flex:1">${S.weeks[w.from]?'이번 주 알을 받았어요!':w.win?'한 주를 모두 해냈어요!':`이번 주 미션을 모두 하면 새 친구의 알이 와요.`}${w.days.filter(([,r])=>r.list.length).length<EGG_DAYS?` 미션 하는 날이 일주일에 ${EGG_DAYS}일은 있어야 해요.`:''}<div class="bar"><i style="width:${w.all?w.done/w.all*100:0}%"></i></div></div></div>
  <p class="soft">못 한 날이 있어도 괜찮아요. 위의 요일을 눌러 이번 주 안에 채울 수 있어요.</p>
  <h3>내가 정한 목표</h3>${S.goals.map(g=>`<div class="gl"><span>${esc(g.icon)}</span><div>${esc(g.name)}<br><small class="soft">${dayText(g.days)} · ${habitText(g.id)}</small></div><button data-a="edit" data-v="${esc(g.id)}">고치기</button></div>`).join('')}
  ${over()?`<div class="note">하루에 ${RULE.max}개까지만 미션에 나와요. 목표를 지우거나 요일을 나눠 보세요.</div>`:''}<button class="main" data-a="edit" ${S.goals.length>=ALLG||[0,1,2,3,4,5,6].every(d=>onDay(d)>=RULE.max)?'disabled':''}>목표 추가</button><p class="soft">하루에 ${RULE.max}개까지 할 수 있어요.${RULE.on?' 부모님이나 선생님이 정했어요.':''}</p><p class="soft">오늘 미션을 시작한 뒤에 바꾼 목표는 내일부터 나와요.</p>`},
closet(){
  const l=S.look,opt=(k,t)=>`<h3>${t}</h3><div class="sw">${LOOK[k].map((v,i)=>v[0]==='#'?`<button class="c" style="background:${v}" data-a="wear" data-v="${k}:${i}" aria-label="${t} ${i+1}" aria-pressed="${l[k]===i}"></button>`:`<button data-a="wear" data-v="${k}:${i}" aria-pressed="${l[k]===i}">${v}</button>`).join('')}</div>`;
  return head('옷장')+`<button data-a="shuffle">아무거나 입어 보기</button>`+opt('build','몸')+opt('hair','머리 모양')+opt('hairColor','머리 색')+opt('skin','피부색')+opt('hat','모자')+opt('glasses','안경')+opt('top','윗옷 색')+opt('pattern','윗옷 무늬')+opt('bottomType','아래옷')+opt('bottom','아래옷 색')+opt('bag','등에 메기')+opt('roof','우리 집 지붕 색')},
friends(){
  return head('섬 친구들')+`${S.eggs.map((e,i)=>`<div class="note egg">${pic(0,e.sp,e.shiny)}<div style="flex:1">알이 꿈틀거려요!</div><button class="main" data-a="knock" data-v="${i}">톡톡</button></div>`).join('')}
  ${S.friends.length?`<div class="fr">${S.friends.map((f,i)=>`<button data-a="visit" data-v="${i}">${pic(grown(f),f.sp,f.shiny)}${esc(f.name)}<small>${STAGE[grown(f)]}</small></button>`).join('')}</div>`:'<div class="note">아직 친구가 없어요. 일주일 미션을 모두 해내면 알이 하나 찾아와요.</div>'}
  <p class="soft">친구는 하루 미션을 모두 끝낸 날이 쌓이면 자라요. (${KID_AT}일: 어린이, ${CAPTAIN_AT}일: 탐험대장)</p>
  <h3>아직 못 만난 친구</h3><div class="fr">${SP.map((n,i)=>S.friends.some(f=>f.sp===i)?'':`<div class="no">${pic(2,i)}???</div>`).join('')||'<p>모두 만났어요!</p>'}</div>`},
visit(){return head('친구 섬 놀러 가기')+friendBox()},
mail(){
  const row=l=>{const q=l.kind==='quest',s=S.mail[l.id],done=s&&s.d;return`<div class="letter ${q?'quest':''} ${done?'did':''}"><small>${q?'챌린지':'공지'} · ${+l.at.slice(5,7)}월 ${+l.at.slice(8,10)}일${newMail.has(l.id)?' <b class="new">새 편지</b>':''}</small><b class="lt">${esc(l.title)}</b>${l.text?`<p>${esc(l.text)}</p>`:''}${q?done?`<p class="ok">✓ 해냈어요! ${(s.p||0).toLocaleString('ko-KR')}코인을 받았어요</p>`:RULE.how===2?`<div class="row"><span class="money">${coin(l.pay)}</span><small>부모님이 확인하면 받아요</small></div>`:`<div class="row"><span class="money">${coin(l.pay)}</span><button class="main" data-a="quest" data-v="${esc(l.id)}">해냈어요!</button></div>`:''}</div>`};
  const l=[...MAIL].reverse(),open=l.filter(x=>x.kind==='quest'&&!S.mail[x.id]?.d);
  const quests=open.length?`<h3>도전할 챌린지 ${open.length}개</h3>${open.map(row).join('')}`:'',all=learned()===LEARN.length;
  return head('편지함')+quests+(all?'':learnBox())+(l.length?(l.length>open.length?`<h3>${open.length?'다른 편지':'받은 편지'}</h3>${l.filter(x=>!open.includes(x)).map(row).join('')}`:''):`<div class="note">${RULE.on?'아직 받은 편지가 없어요. 부모님이나 선생님이 편지를 보내면 여기에 와요.':''+say('부모님이나 선생님과 연결되면 공지와 챌린지가 여기로 와요.','아직 받은 편지가 없어요.')}</div>`)+(all?learnBox():'')},
log(){
  const b=new Date();b.setDate(1);b.setHours(12);b.setMonth(b.getMonth()+cal);const y=b.getFullYear(),m=b.getMonth(),n=new Date(y,m+1,0).getDate(),R=Object.values(S.days);let c='<i></i>'.repeat(b.getDay());
  for(let d=1;d<=n;d++){const k=`${y}-${pad(m+1)}-${pad(d)}`,r=S.days[k];c+=`<span class="${r&&r.done.length?(full(r)?'ok':'part'):''} ${k===today()?'now':''}">${d}</span>`}
  return head('기록')+`<div class="stats"><div><strong>${R.reduce((a,r)=>a+r.done.length,0)}</strong>해낸 미션</div><div><strong>${R.filter(full).length}</strong>모두 끝낸 날</div><div><strong>${Object.keys(S.weeks).length}</strong>모두 끝낸 주</div></div>
  ${S.planN?`<p>🗓️ 스스로 계획을 세운 날이 <b>${S.planN}일</b>이에요!</p>`:''}  <div class="top"><button data-a="cal" data-v="-1">이전</button><b>${y}년 ${m+1}월</b><button data-a="cal" data-v="1" ${cal>=0?'disabled':''}>다음</button></div><div class="cal">${[...DAY].map(d=>`<b>${d}</b>`).join('')}${c}</div>
  <h3><label for="promise">${say('한 달을 다 해내면 받을 약속','한 달을 다 해내면 나에게 줄 선물')}</label></h3>${(()=>{const i=monthInfo();return`<div class="note">${S.months[i.from]?say('이번 약속을 이뤘어요!','이번 달 목표를 이뤘어요!'):i.missed?'이번에는 빠진 날이 있어요. 다음 달에 다시 도전해요!':`${+i.to.slice(5,7)}월 ${+i.to.slice(8)}일까지 모두 해내면 ${say('약속을 받아요.','나에게 선물해요.')}`}<br>${i.all}일 중 ${i.done}일 완료<div class="bar"><i style="width:${i.all?i.done/i.all*100:0}%"></i></div></div>`})()}<p class="soft">${say('부모님과 함께 정해요. ','')}한 달을 모두 해낸 날 화면에 나와요.</p><div class="row"><input type="text" id="promise" maxlength="40" value="${esc(S.promise)}" placeholder="${say('예: 가족 영화 내가 고르기','예: 갖고 싶던 운동화 사기')}" style="flex:1 1 180px"><button data-a="promise">저장</button></div>
  <h3>설정</h3><div class="sw"><button data-a="sound">효과음 ${S.sound?'끄기':'켜기'}</button><button data-a="music">배경음악 ${S.music?'끄기':'켜기'}</button><button data-a="names">이름 바꾸기</button></div><div class="gl"><div>쓰는 사람<br><small class="soft">${AGE[S.age]}에게 맞춘 화면이에요</small></div><button data-a="ageForm">바꾸기</button></div>
  ${CLOUD.user?`<h3>내 아이디</h3><div class="gl"><div>${esc(CLOUD.user.id)}<br><small class="soft">${syncState().dirty?(net&&net!=='저장됐어요'?net:'저장하고 있어요'):'인터넷에 저장됐어요'}</small></div><button data-a="logout">로그아웃</button></div><div class="gl"><div>찾기용 이메일<br><small class="soft">${esc(CLOUD.user.mail)||(S.finder===3?'등록했어요':'비밀번호를 잊을 때를 대비해 등록해 두세요')}</small></div><button data-a="mailForm">${S.finder===3?'바꾸기':'등록하기'}</button></div><div class="gl"><div>비밀번호</div><button data-a="pwForm">바꾸기</button></div>${appRow()}${RULE.on?`<p class="soft">${RULE.name?`<b>${esc(RULE.name)}</b>에 들어 있어요. `:''}부모님이나 선생님이 목표와 기록, 섬을 볼 수 있어요.</p>`:''}`:''}
  ${askRow()}<h3>${say('보호자용','백업')}</h3><p class="soft">${CLOUD.user?'비밀번호를 잊으면 등록한 이메일로 찾을 수 있어요. 백업 파일이 있으면 새 아이디로 옮길 수도 있어요.':'기록은 이 태블릿에만 저장돼요. 가끔 백업 파일을 저장해 두세요.'}</p><div class="sw"><button data-a="export">백업 파일 저장</button><button data-a="import">백업 불러오기</button></div>`}
};

/* ---------- 꾸미기 ---------- */
let decoOn=false,hold=null; /* hold: {k, from: 놓여 있던 번호 또는 -1} */
function decoStart(k){if(locked())return;sheet='';$('#sheet').hidden=true;$('#bubble').hidden=true;decoOn=true;W.closet(false);W.deco(true);hold=null;hud();if(k)pickBag(k);else decoDraw()}
function decoDraw(ok=true){
  const e=$('#deco');e.hidden=!decoOn;if(!decoOn)return;
  if(hold)e.innerHTML=`<div class="top"><h2>${ITEMS[hold.k][0]}</h2><span class="soft" id="okmsg">${ok?'바닥을 눌러 자리를 정해요':'여기에는 놓을 수 없어요'}</span></div><div class="row"><button class="main" id="put" data-a="put" ${ok?'':'disabled'}>여기에 놓기</button><button data-a="turn">돌리기</button><button data-a="stow">가방에 넣기</button></div>`;
  else{const b=Object.entries(S.bag).filter(([,n])=>n>0);e.innerHTML=`<div class="top"><h2>${inRoom?place()+' 꾸미기':'섬 꾸미기'}</h2><div class="row"><button data-a="toShop">상점 가기</button><button class="main" data-a="decoEnd">다 했어요</button></div></div>${b.length?`<div class="bag">${b.map(([k,n])=>`<button data-a="bag" data-v="${k}">${thumb(k)}${ITEMS[k][0]}${n>1?`<span class="badge">${n}</span>`:''}</button>`).join('')}</div>`:'<p>가방이 비었어요. 상점에서 물건을 살 수 있어요.</p>'}${inRoom&&!openAir()?styles('wall','벽지')+styles('floor','바닥'):''}<p class="soft">놓여 있는 물건을 누르면 옮기거나 가방에 넣을 수 있어요.</p>`}
  inset();
}
const styles=(k,t)=>`<div class="styles"><span>${t}</span>${S.own[k].map(i=>`<button data-a="style" data-v="${k}:${i}" aria-pressed="${roomNow()[k]===i}">${ROOM[k][i]}</button>`).join('')}<button data-a="morePaper">+ 더 사기</button></div>`;
function pickBag(k){if(!S.bag[k])return;if(cur().length>=MAX_PLACED||bld&&S.placed.reduce((a,p)=>a+(p.in?.placed.length||0),0)>=5000)return toast('자리가 꽉 찼어요. 물건을 조금 치워 볼까요?');const n=W.near(k,-1);if(!n){toast('놓을 자리가 없어요. 물건을 조금 옮겨 볼까요?');return decoDraw()}hold={k,from:-1};W.ghost(k,n[0],n[1],0);decoDraw(true)}
/* 앉기와 타기 */
const seatBar=()=>{const s=W.sitting();$('#seat').hidden=!s;if(s)$('#seat').textContent=s.m==='sit'||s.m==='lie'?'일어나기':'내리기'};
W.on.walk=()=>learn('walk');
W.on.ask=(k,yes)=>{if(D.open||decoOn)return;ride=yes;ask(`<h2>${esc(ITEMS[k][0])}</h2>${thumb(k,'big')}<p>한번 타 볼까요?</p><div class="row"><button class="main" data-a="ride">탈래요!</button><button data-a="close">안 탈래요</button></div>`)};
W.on.use=(k,m)=>{seatBar();tune(m==='lie'?[523,392]:m==='sit'?[494,587]:[523,659,784]);if(m==='drive')toast('가고 싶은 곳을 톡 누르면 타고 가요!');learn('use')};
W.on.up=(k,m,quiet)=>{seatBar();if(m==='drive'&&!quiet)toast('재미있었어요! 탈것은 제자리로 돌아갔어요.')};
let ride=null;
W.on.house=()=>go(true);W.on.inside=p=>{if(D.open||decoOn||!S.placed.includes(p))return;go(true,p);if(bld&&!bld.in.placed.length&&!watch)setTimeout(()=>toast(openAir()?'넓은 야구장이에요! 꾸미기를 눌러 물건을 놓아 보세요.':'안이 텅 비어 있어요. 꾸미기를 눌러 마음껏 꾸며 보세요!'),500)};W.on.exit=()=>go(false);
W.on.pick=i=>{const p=cur()[i];if(!p||hold)return;hold={k:p.k,from:i};p.hide=true;W.setPlaced(cur());W.ghost(p.k,p.x,p.z,p.r,i);decoDraw(true)};
W.on.ghost=ok=>{const b=$('#put');if(b&&b.disabled===ok){b.disabled=!ok;$('#okmsg').textContent=ok?'바닥을 눌러 자리를 정해요':'여기에는 놓을 수 없어요'}};
const settle=()=>{hold=null;W.ghost(null);cur().forEach(p=>delete p.hide);W.setPlaced(cur());save();decoDraw()};

/* ---------- 대화상자 ---------- */
const D=$('#dlg');let must=false,after=null,ed,pick;
D.addEventListener('cancel',e=>{if(must)e.preventDefault()});
D.addEventListener('close',()=>{const f=after;after=null;setTimeout(()=>f?f():eggCheck(),200)});
function ask(html,form=false,lock=false){must=lock;D.className=form?'form':'';D.innerHTML=html;if(!D.open)D.showModal()}
const close=()=>{must=false;if(D.open)D.close()};
function editGoal(id){
  const g=S.goals.find(g=>g.id===id);ed={id,icon:g?.icon||'⭐',days:[...(g?.days||[0,1,2,3,4,5,6])]};
  ask(`<h2>${g?'목표 고치기':'새 목표 만들기'}</h2>${g?'':`<div class="sw" style="margin:12px 0">${PRES[S.age].map((p,i)=>`<button data-a="preset" data-v="${i}">${p[0]} ${p[1]}</button>`).join('')}</div>`}<label for="gname">무엇을 할까요?</label><input type="text" id="gname" maxlength="24" value="${esc(g?.name)}" placeholder="직접 써도 좋아요"><p>그림</p><div class="sw" id="icons">${ICON.map(i=>`<button data-a="icon" data-v="${i}" aria-pressed="${i===ed.icon}">${i}</button>`).join('')}</div><p>언제 할까요?</p><div class="sw" id="wd">${[1,2,3,4,5,6,0].map(d=>`<button data-a="wd" data-v="${d}" aria-pressed="${ed.days.includes(d)}">${DAY[d]}</button>`).join('')}</div><p class="err" id="err"></p><div class="row"><button class="main" data-a="saveGoal">저장</button><button data-a="close">취소</button>${g?'<button data-a="delGoal">지우기</button>':''}</div>`,true);
}
const ageBox=()=>`<p id="agel"><b>누가 쓰나요?</b></p><div class="sw ages" role="group" aria-labelledby="agel">${AGE.map((n,i)=>`<button data-a="age" data-v="${i}" aria-pressed="${S.age===i}">${['🧒','🎒','☕'][i]} ${n}</button>`).join('')}</div>`;
const nameForm=(t,b,a)=>`<h1>${t}</h1>${first?ageBox():''}<label for="kname">내 이름</label><input type="text" id="kname" maxlength="10" value="${esc(S.kid)}" placeholder="이름이나 별명"><p></p><label for="iname">섬 이름</label><input type="text" id="iname" maxlength="12" value="${esc(S.isle)}" placeholder="예: 반짝반짝 섬"><p class="err" id="err"></p><div class="row"><button class="main" data-a="${a}">${b}</button>${first?'<button data-a="import">백업 불러오기</button>':'<button data-a="close">취소</button>'}</div>`;
function readNames(){const a=$('#kname').value.trim(),b=$('#iname').value.trim();if(!a){$('#err').textContent='이름을 적어 주세요.';$('#kname').focus();return false}S.kid=a;S.isle=b||a+'의 섬';return true}

/* ---------- 아이디와 로그인 ---------- */
const WHY={EMAIL_EXISTS:'이미 있는 아이디예요. 다른 아이디를 써 볼까요?',INVALID_LOGIN_CREDENTIALS:'아이디나 비밀번호가 달라요.',EMAIL_NOT_FOUND:'아이디나 비밀번호가 달라요.',INVALID_PASSWORD:'아이디나 비밀번호가 달라요.',WEAK_PASSWORD:'비밀번호는 6글자 이상이에요.',TOO_MANY_ATTEMPTS_TRY_LATER:'여러 번 틀렸어요. 조금 뒤에 다시 해 주세요.',OFFLINE:'인터넷에 연결되지 않았어요.',ADMIN_ONLY_OPERATION:'지금은 새 가입이 꺼져 있어요. 부모님께 물어보세요.',NO_MAIL:'이 이메일로 등록한 아이디가 없어요. 다른 이메일로 등록했는지 확인해 주세요.',MAIL_PW:'메일의 링크에서 정한 비밀번호와 달라요. 다시 확인해 주세요.',INVALID_EMAIL:'이메일 주소를 다시 확인해 주세요.',RESET_PASSWORD_EXCEED_LIMIT:'메일을 너무 많이 보냈어요. 조금 뒤에 다시 해 주세요.',QUOTA_EXCEEDED:'오늘 보낼 수 있는 메일을 다 썼어요. 내일 다시 해 주세요.',OLD_KEY:'이 아이디의 비밀번호를 바꿀 수 없어요. 어른에게 알려 주세요.',NOT_BOSS:"아이가 쓰는 아이디예요. 창을 닫고 '내 섬으로 가기'를 눌러 주세요.",ALREADY:'이미 목록에 있는 아이예요.',TAKEN:'이미 다른 관리자와 연결된 아이디예요.',IS_BOSS:'관리자 아이디는 아이로 연결할 수 없어요.',PERMISSION_DENIED:'저장할 권한이 없어요. Firebase 규칙을 확인해 주세요.',Missing:'저장할 권한이 없어요. Firebase 규칙을 확인해 주세요.',USER_DISABLED:'지금은 쓸 수 없는 아이디예요.'};
let mode='signup',who='kid',found=null;
const seen=()=>{try{return JSON.parse(localStorage.getItem('my-island-ids'))||[]}catch(e){return[]}},remember=()=>localStorage.setItem('my-island-ids',JSON.stringify([...new Set([CLOUD.user.id,...seen()])].slice(0,8)));
function home(v){appBtn();$('#home').hidden=!v;if(v){$('#stop').hidden=true;wasUp=false;$('#hud').hidden=$('#dock').hidden=$('#mail').hidden=$('#time').hidden=$('#visit').hidden=true;BGM.play('isle')}}
const authBox=h=>{ask(h,true);D.classList.add('auth')},pwBox=(up,ph='',id='upw')=>`<div class="pw"><input type="password" id="${id}" maxlength="40" autocomplete="${up?'new-password':'current-password'}" placeholder="${ph}"><button data-a="peek">보기</button></div>`;
/* 새 비밀번호는 두 번 받아서 같은지 봅니다 */
const pwTwice=t=>`<label for="upw">${t}</label>${pwBox(true,'6글자 이상')}<label for="upw2">${t} 한 번 더</label>${pwBox(true,'똑같이 한 번 더 써 주세요','upw2')}`;
const oops=(q,t)=>{$('#err').textContent=t;$(q).focus();return false};
const pwOk=()=>$('#upw').value.length<6?oops('#upw','비밀번호는 6글자 이상이에요.'):$('#upw2')&&$('#upw').value!==$('#upw2').value?oops('#upw2','비밀번호 두 개가 서로 달라요. 다시 써 주세요.'):true;
const email=()=>$('#umail').value.trim().toLowerCase(),mailOk=()=>CLOUD.okMail(email())||oops('#umail','이메일 주소를 다시 확인해 주세요.');
const mailBox=(t,v='')=>`<label for="umail">이메일</label><input type="text" id="umail" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="100" value="${esc(v)}" placeholder="name@example.com"><p class="soft">${t}</p>`;
const MAILTIP='아이디나 비밀번호를 잊었을 때만 써요. 어린이는 부모님 이메일을 추천해요. 가족끼리 같은 이메일을 써도 돼요.';
/* ---------- 홈 화면에 추가 ----------
   바로 설치할 수 있는 브라우저는 설치 창을 띄우고, 아니면 기기에 맞는 순서를 알려 줍니다 */
let install=null;
const asApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,appBtn=()=>$('#addapp').hidden=asApp();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e});
addEventListener('appinstalled',()=>{install=null;$('#addapp').hidden=true;if(D.open&&D.querySelector('.steps'))close();toast('홈 화면에 추가했어요. 이제 아이콘을 눌러 들어오세요.')});
const LINK='https://dallimnim.github.io/mycozyworld/';
function device(u=navigator.userAgent){
  const ios=/iPhone|iPad|iPod/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1;
  if(/KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|DaumApps|\bLine\//i.test(u))return ios?'inIos':'inApp';
  return ios?'ios':/SamsungBrowser/.test(u)?'samsung':/Android/.test(u)?'android':'pc';
}
const STEPS={
  ios:['<b>공유 버튼</b>(네모에 위쪽 화살표)을 눌러요. 안 보이면 <b>점 세 개(⋯)</b>를 먼저 눌러요.','목록을 내려 <b>홈 화면에 추가</b>를 눌러요.','<b>추가</b>를 누르면 끝!'],
  samsung:['화면 아래의 <b>줄 세 개(☰)</b>를 눌러요.','<b>현재 페이지 추가</b>를 누르고 <b>홈 화면</b>을 골라요.','<b>추가</b>를 누르면 끝!'],
  android:['화면 오른쪽 위의 <b>점 세 개(⋮)</b>를 눌러요.','<b>홈 화면에 추가</b>나 <b>앱 설치</b>를 눌러요.','<b>추가</b>나 <b>설치</b>를 누르면 끝!'],
  pc:['크롬이나 엣지에서 주소창 오른쪽의 <b>설치 아이콘</b>을 눌러요.','<b>설치</b>를 누르면 끝!','아이콘이 없으면 <b>별표(☆)</b>를 눌러 즐겨찾기에 넣어 두세요.']
};
function appGuide(){
  const d=device(),b=d==='inIos'?'사파리':'크롬';
  ask(top2('h1','홈 화면에 추가하기')+(/^in/.test(d)?`<p>지금은 다른 앱 안에서 열려 있어서 추가할 수 없어요. <b>${b}</b>에서 다시 열어 주세요.</p><ol class="steps"><li>아래 <b>주소 복사하기</b>를 눌러요.</li><li><b>${b}</b>${b==='크롬'?'을':'를'} 열고 주소창에 붙여 넣어요.</li><li><b>홈 화면에 추가하기</b>를 다시 눌러요.</li></ol><p class="uid">${LINK}</p><p class="soft" id="copied" role="status"></p><button class="main" data-a="copyLink">주소 복사하기</button>`
  :`<p>아이콘을 만들어 두면 어플처럼 바로 열 수 있어요.</p><ol class="steps">${STEPS[d].map(t=>`<li>${t}</li>`).join('')}</ol><p class="soft">${d==='ios'?'새로 생긴 아이콘으로 처음 들어가면 한 번 더 로그인해 주세요. ':''}꾸민 섬은 아이디에 저장되어 있어서 그대로예요.</p><button class="main" data-a="close">알겠어요</button>`),true);
}
/* ---------- 문의하기 ----------
   asks에 적어 두면 사이트 주인의 관리자 페이지에만 보입니다 */
const ASK=[['idea','💡','제안','이런 기능이 있으면 좋겠어요'],['bug','🔧','오류','어떤 화면에서 무엇을 눌렀을 때 그랬는지 적어 주세요'],['etc','💬','그 밖의 문의','궁금한 점을 적어 주세요']];
let note={k:'idea',t:''};
const askRow=()=>CLOUD.user&&!watch?'<h3>문의하기</h3><div class="gl"><div>만든 사람에게 알려 주기<br><small class="soft">제안이나 오류를 보내 주세요</small></div><button data-a="contact">문의하기</button></div>':'';
const DEV={ios:'아이폰 · 아이패드',inIos:'아이폰 · 아이패드(다른 앱 안)',samsung:'삼성 인터넷',android:'안드로이드',inApp:'안드로이드(다른 앱 안)',pc:'컴퓨터'};
const askInfo=()=>`${isBoss()?'부모님 · 선생님':AGE[S.age]} / ${DEV[device()]} / 화면 ${innerWidth}×${innerHeight} / 버전 ${document.querySelector('script[src*="game.js"]')?.src.split('v=')[1]||'-'}`;
function contact(){
  const a=ASK.find(a=>a[0]===note.k),kid=!isBoss()&&!adult();
  ask(top2('h1','문의하기')+`<p>마이 코지월드를 만든 달림쌤에게 전해져요.</p><div class="sw" role="group" aria-label="문의 종류">${ASK.map(([k,i,n])=>`<button data-a="askKind" data-v="${k}" aria-pressed="${k===note.k}">${i} ${n}</button>`).join('')}</div>
  <label for="ctext">내용</label><textarea id="ctext" maxlength="800" rows="5" placeholder="${a[3]}">${esc(note.t)}</textarea>
  <p class="soft">${kid?'이름, 학교, 전화번호는 적지 마세요. 어려우면 부모님과 함께 써요.':'전화번호 같은 개인정보는 적지 마세요.'}</p>
  <p class="soft">함께 전해져요: 아이디 ${esc(CLOUD.user.id)} / ${esc(askInfo())}</p>`+foot('askSend','보내기'),true);
}
const appRow=()=>asApp()?'':'<div class="gl"><div>홈 화면에 추가<br><small class="soft">어플처럼 아이콘으로 열어요</small></div><button data-a="app">추가하기</button></div>';
const top2=(h,t)=>`<div class="top"><${h}>${t}</${h}><button class="x" data-a="close" aria-label="닫기">✕</button></div>`,foot=(a,t)=>`<p class="err" id="err" role="alert"></p><button class="main" id="enter" data-a="${a}">${t}</button>`;
function gate(m,msg=''){
  sheet='';$('#sheet').hidden=true;$('#boss').hidden=true;home(true);if(!m)return;mode=m;const up=mode==='signup',boss=who==='boss',ids=seen(),id=$('#uid')?.value||(!up&&!boss&&ids[0])||'';
  authBox(top2('h1',boss?'부모님 · 선생님':'내 섬')+`<div class="tabs"><button data-a="gate" data-v="login" aria-pressed="${!up}">로그인</button><button data-a="gate" data-v="signup" aria-pressed="${up}">새로 가입</button></div>
  ${up&&!boss&&S.isle?`<div class="note">이 태블릿에 있는 <b>${esc(S.isle)}</b>을 새 아이디로 옮겨요.</div>`:''}
  ${up?`<p class="soft">${boss?'아이들의 목표와 코인을 관리하는 아이디예요. 아이 아이디와 다르게 만들어 주세요.':'내가 쓸 아이디를 만들어요. 부모님이나 선생님께 받은 아이디가 있으면 로그인을 눌러요.'}</p>`:''}
  ${up&&boss?'<label for="gn">모임 이름</label><input type="text" id="gn" maxlength="20" placeholder="예: 우리 집, 3학년 2반">':''}
  <label for="uid">아이디</label><input type="text" id="uid" maxlength="10" value="${esc(id)}" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="${up?'한글, 영어, 숫자 2~10글자':''}">
  ${up?pwTwice('비밀번호')+`<p class="soft">${boss?'':'아이디는 진짜 이름 대신 별명을 써요. '}다른 곳에서 쓰는 비밀번호는 쓰지 마세요.</p>`+mailBox(boss?'비밀번호를 잊었을 때 이 메일로 찾아요.':MAILTIP):'<label for="upw">비밀번호</label>'+pwBox(false)}
  <p class="err" id="err" role="alert">${msg}</p><button class="main" id="enter" data-a="auth">${up?'가입하기':'들어가기'}</button>
  ${up?'':'<div class="row"><button class="link" data-a="findForm">아이디 · 비밀번호 찾기</button></div>'}`);
}
const mailForm=()=>authBox(top2('h2','찾기용 이메일')+mailBox(MAILTIP,CLOUD.user.mail)+`<label for="upw">지금 쓰는 비밀번호</label>${pwBox(false)}`+foot('setMail','등록하기'));
const pwForm=()=>authBox(top2('h2','비밀번호 바꾸기')+`<label for="unow">지금 쓰는 비밀번호</label>${pwBox(false,'','unow')}${pwTwice('새 비밀번호')}`+foot('setPw','바꾸기'));
async function enterCloud(pw,to){
  if(isBoss())return bossIn();
  after=null;ask('<h2>내 섬을 불러오고 있어요</h2><p class="soft">잠깐만 기다려 주세요.</p>',false,true);remember();
  const r=await pull(true);if(r==='login')return;if(r==='choose')return home(false);
  if(r==='error'&&first)return ask('<h2>섬을 불러오지 못했어요</h2><p>인터넷 연결을 확인해 주세요.</p><div class="row"><button class="main" data-a="retry">다시 해 보기</button><button data-a="logoutYes">로그아웃</button></div>',false,true);
  if(first&&r!=='error'&&!to){let g=null;try{g=await CLOUD.group()}catch(e){}if(g){CLOUD.role('boss');return bossIn()}}
  enlist(0);await pullRule();playLoad();
  let bad=false;if(to&&r!=='error')try{await CLOUD.setMail(pw,to)}catch(e){bad=true;console.warn(e.code||e)}
  if(CLOUD.user.mail&&S.finder!==3){S.finder=3;save(first)} /* 3: 이메일 등록함 */
  if(bad)toast('이메일은 아직 등록하지 못했어요. 기록 화면에서 다시 해 주세요.');
  enterDone();
}
function enterDone(){
  home(false);loadRule();if(first)return welcome();hud();timeUp();publish();setTimeout(eggCheck,800);setTimeout(planAsk,1600);const k='my-island-mail:'+CLOUD.user.uid;
  if(S.finder===3||RULE.on||localStorage.getItem(k))return close();
  localStorage.setItem(k,'1');ask('<h2>이메일을 등록할까요?</h2><p>아이디나 비밀번호를 잊어도 이메일로 다시 찾을 수 있어요.'+say(' 부모님과 함께 해 주세요.','')+' 나중에 기록 화면에서 등록할 수도 있어요.</p><div class="row"><button class="main" data-a="mailForm">지금 등록하기</button><button data-a="close">나중에</button></div>');
}
function findForm(){
  gate();const ids=seen();authBox(top2('h1','아이디 · 비밀번호 찾기')+mailBox('등록한 이메일로 새 비밀번호를 정하는 메일을 보내요.')+foot('sendMail','메일 받기')+`<div class="row"><button class="link" data-a="gotMail">메일에서 비밀번호를 이미 정했어요</button></div>
  ${ids.length?`<p style="margin-top:20px"><b>이 태블릿에서 쓴 아이디</b></p><div class="sw">${ids.map(i=>`<button data-a="useId" data-v="${esc(i)}">${esc(i)}</button>`).join('')}</div>`:''}`);
}
const gotMail=(m,sent)=>authBox(top2('h1',sent?'메일을 보냈어요':'새 비밀번호 넣기')+(sent?`<div class="note"><b>1.</b> ${esc(m)} 메일함에서 링크를 눌러 새 비밀번호를 정해요.<br><b>2.</b> 여기로 돌아와서 그 비밀번호를 넣어요.</div><p class="soft">메일이 안 보이면 스팸함도 확인해 주세요. 부모님 휴대폰에서 링크를 열어도 돼요.</p><input type="hidden" id="umail" value="${esc(m)}">`:mailBox('메일을 받은 이메일 주소예요.',m))+`<label for="upw">메일에서 정한 새 비밀번호</label>${pwBox(false)}`+foot('openMail','계속하기'));
/* ---------- 습관 트로피 ----------
   같은 목표를 모두 더해 30일 해내면 하나 받습니다. S.habits[목표 id]={name,icon,d:받은 날}, 놓인 트로피의 h가 목표 id입니다 */
let habitImg='';const habitPic=()=>`<img src="${habitImg||=W.portrait?.('habit')||'img/i-9.png'}" alt="은색 트로피" class="cup">`;
const daysOf=id=>Object.values(S.days).reduce((n,r)=>n+r.done.includes(id),0);
function habitCheck(){
  const g=S.goals.find(g=>!S.habits[g.id]&&daysOf(g.id)>=HABIT_DAYS);if(!g)return false;
  S.habits[g.id]={name:g.name,icon:g.icon,d:today()};S.bag.habit=(S.bag.habit||0)+1;save();if(sheet)open(sheet);hud();W.cheer();tune([523,659,784,1047,1319]);party();
  ask(`<h1>${say('이제 네 습관이야. 축하해!','이제 습관이 됐어요. 축하해요!')}</h1>${habitPic()}<div class="note"><b>${esc(g.icon)} ${esc(g.name)}</b></div><p>${HABIT_DAYS}일이나 해냈어요. 은빛 트로피를 선물로 드려요!</p><div class="row"><button class="main" data-a="habitPut">트로피 놓기</button><button data-a="close">나중에</button></div><p class="soft">나중에 놓으려면 상점의 내 가방을 열어요.</p>`);return true;
}
/* 아직 놓지 않은 트로피의 목표 */
const habitFree=()=>{const on=new Set([...S.placed,...S.room.placed,...S.placed.flatMap(p=>p.in?.placed||[])].map(p=>p.h));return Object.keys(S.habits).find(id=>!on.has(id))};
W.on.habit=p=>{
  if(D.open||decoOn)return;const h=S.habits[p.h];tune([784,988,1319]);if(!h)return ask(`<h2>${watch?esc(watch.name)+'의 ':''}습관 트로피</h2>${habitPic()}<p>같은 미션을 ${HABIT_DAYS}일 해내서 받은 트로피예요.</p><div class="row"><button class="main" data-a="close">멋져요!</button></div>`);
  ask(`<h2>습관이 된 미션</h2>${habitPic()}<div class="note"><b style="font-size:22px">${esc(h.icon)} ${esc(h.name)}</b></div><p>지금까지 <b>${daysOf(p.h)}일</b> 해냈어요!</p><p class="soft">${+h.d.slice(0,4)}년 ${+h.d.slice(5,7)}월 ${+h.d.slice(8)}일에 습관이 되었어요.</p><div class="row"><button class="main" data-a="close">좋아요!</button></div>`);
};
/* ---------- 알과 약속 ---------- */
function eggCheck(){
  if(first||watch||locked()||D.open||decoOn||!$('#home').hidden)return;if(habitCheck())return;
  for(const k of[plus(today(),-1),today()]){if(k<S.start)continue;const w=weekInfo(k);if(!w.win||S.weeks[w.from])continue;
    S.weeks[w.from]=1;const have=new Set([...S.friends,...S.eggs].map(f=>f.sp)),un=SP.map((_,i)=>i).filter(i=>!have.has(i)),e={sp:un.length?un[Math.floor(Math.random()*un.length)]:Math.floor(Math.random()*12),shiny:!un.length,taps:0};
    S.eggs.push(e);save();sync();if(sheet)open(sheet);hud();tune([523,659,784,1047]);party();W.cheer();
    ask(`<h1>일주일을 모두 해냈어요!</h1>${pic(0,e.sp,e.shiny,'big')}<p>집 앞에 알이 하나 찾아왔어요.<br>톡톡 두드리면 새 친구가 태어나요!</p><div class="row"><button class="main" data-a="goEgg">알 보러 가기</button></div>`);return}
  for(const k of[week(today()).from,plus(today(),-1),today()]){if(k<S.start)continue;const m=monthInfo(k);if(!m.win||S.months[m.from])continue;
    S.months[m.from]=1;save();if(sheet)open(sheet);tune([523,659,784,1047,1319]);party();W.cheer();
    ask(`<h1>한 달을 모두 해냈어요!</h1><img src="img/i-9.png" alt="" class="big"><p>${m.done}일의 미션을 하루도 빠짐없이 해냈어요. 정말 대단해요!</p>${S.promise?`<div class="note">${say('약속한 선물','나에게 줄 선물')}<br><b style="font-size:22px">${esc(S.promise)}</b></div>`:''}${say('<p class="soft">이 화면을 부모님께 보여 주세요.</p>','')}<div class="row"><button class="main" data-a="close">${say('야호!','좋아요!')}</button></div>`);return}
}
function knock(i){
  if(watch)return toast('알은 아이가 직접 깨워야 해요.');
  const e=S.eggs[i];if(!e)return;e.taps=(e.taps||0)+1;tune([[392],[494],[523,659,784,1047]][Math.min(2,e.taps-1)]);
  if(e.taps<3){save();toast(e.taps===1?'톡! 안에서 소리가 나요':'톡톡! 금이 가기 시작했어요');return}
  go(false);S.eggs.splice(i,1);const f={sp:e.sp,shiny:!!e.shiny,name:SP[e.sp],born:today()};S.friends.push(f);save();sync();open('');party();W.cheer();
  ask(`<h1>새 친구가 태어났어요!</h1>${pic(1,f.sp,f.shiny,'big')}<p>${SP[f.sp]} 친구예요. 이름을 지어 주세요.</p><input type="text" id="fname" aria-label="친구 이름" maxlength="10" placeholder="${SP[f.sp]}"><div class="row"><button class="main" data-a="nameF">반가워!</button></div>`,false,true);
}
W.on.egg=knock;
let bub=-1,bt;W.on.friend=i=>{const f=S.friends[i];if(!f)return;bub=i;$('#bubble').innerHTML=`<b>${esc(f.name)}</b>${esc(Math.random()<.35?S.kid+', 안녕!':(l=>l[Math.floor(Math.random()*l.length)])(say(TALK,TALK2)))}`;$('#bubble').hidden=false;tune([784,988]);clearTimeout(bt);bt=setTimeout(()=>{bub=-1;$('#bubble').hidden=true},4500)};
const follow=()=>{requestAnimationFrame(follow);if(bub<0||!W.screen)return;const p=W.screen(bub);if(p){$('#bubble').style.left=Math.max(120,Math.min(innerWidth-120,p[0]))+'px';$('#bubble').style.top=Math.max(80,p[1])+'px'}};follow();

/* ---------- 관리자 페이지 ---------- */
let kids=[],busyBoss=false,joins=null,asks=null,asksOld=''; /* asks: 받은 문의. 사이트 주인만 */
/* 가입자 수: 사이트 주인의 관리자 페이지에만 보입니다 */
const isOwner=()=>!!SITE_OWNER&&CLOUD.user?.uid===SITE_OWNER,enlist=boss=>CLOUD.enlist(today(),boss).catch(e=>console.warn(e.code||e)),num=n=>n.toLocaleString('ko-KR');
const askBox=()=>{
  if(!isOwner()||tour)return'';const h=`<section class="asks"><h2>받은 문의${asks?.length?` ${asks.length}개`:''}</h2>`;if(!asks)return h+'<div class="note">문의를 불러오지 못했어요. 인터넷 연결과 Firebase 규칙을 확인하고 새로고침을 눌러 주세요.</div></section>';
  return h+(asks.length?`<ul class="sent">${asks.map(q=>{const a=ASK.find(a=>a[0]===q.k)||ASK[2],d=new Date(q.at);return`<li><div><small>${a[1]} ${a[2]} · ${d.getMonth()+1}월 ${d.getDate()}일 ${pad(d.getHours())}:${pad(d.getMinutes())}${q.at>asksOld?' <b class="new">새 문의</b>':''}</small><p>${esc(q.t)}</p><small>아이디 ${esc(q.id)} / ${esc(q.info)}</small></div><button data-a="askDone" data-v="${esc(q.key)}">지우기</button></li>`}).join('')}</ul>`:'<div class="note">아직 받은 문의가 없어요.</div>')+'<p class="soft">문의는 나에게만 보여요. 새로고침을 누르면 새로 온 문의를 불러와요.</p></section>';
};
const joinBox=()=>!isOwner()||tour?'':`<section class="joins"><h2>마이 코지월드 가입자</h2>${!joins?'<div class="note">가입자 수를 불러오지 못했어요. 인터넷 연결과 Firebase 규칙을 확인하고 새로고침을 눌러 주세요.</div>':`<div class="stats"><div><strong>${num(joins.all)}</strong>모두</div><div><strong>${num(joins.boss)}</strong>부모님 · 선생님</div><div><strong>${num(joins.all-joins.boss)}</strong>아이</div></div><p><b>새로 가입</b> 오늘 ${num(joins.now)}명 · 최근 7일 ${num(joins.seven)}명</p><p class="soft">이 숫자는 나에게만 보여요. 전에 가입한 아이디는 앱을 다시 열 때 더해져요.</p>`}</section>`;
const as=(o,f)=>{const k=S;S=o;try{return f()}finally{S=k}}; /* 다른 아이의 기록으로 계산하기 */
const ago=t=>{const m=Math.round((Date.now()-new Date(t))/6e4);return m<2?'방금':m<60?m+'분 전':m<1440?Math.floor(m/60)+'시간 전':m<43200?Math.floor(m/1440)+'일 전':key(new Date(t)).replace(/-/g,'.')};
const bossErr=e=>e.code==='LOGIN_AGAIN'?(who='boss',CLOUD.forget(),gate('login','로그인한 지 오래됐어요. 다시 로그인해 주세요.')):toast(WHY[e.code]||'지금은 할 수 없어요. 조금 뒤에 다시 해 주세요.');
async function bossIn(){
  enlist(1);
  after=null;first=true;BGM.set(false);home(false);const v=new URLSearchParams(location.search).get('visit');
  if(v)return visitKid(v);
  close();$('#boss').hidden=false;$('#boss').innerHTML='<p class="wait">아이들 기록을 불러오고 있어요.</p>';await bossLoad();if($('#boss .rules')&&!D.open&&!toured().includes(CLOUD.user?.uid))tourStart();
}
async function bossLoad(){
  if(busyBoss)return;busyBoss=true;
  try{const J=isOwner()?CLOUD.joins(today(),plus(today(),-6)).catch(e=>{console.warn(e.code||e);return null}):null,Q=isOwner()?CLOUD.asks().catch(e=>{console.warn(e.code||e);return null}):null;const g=await CLOUD.group();RULE=g?ruleOf(g):SOLO;kids=(await CLOUD.kids()).map(k=>{if(k.isle)try{k.S=clean(JSON.parse(k.isle.data));k.at=k.isle.rev;as(k.S,freeze);preview(k)}catch(e){k.bad=true}delete k.isle;return k}).sort((a,b)=>a.id.localeCompare(b.id,'ko'));joins=await J;asks=await Q;if(asks){const k='my-island-asks';asksOld=localStorage.getItem(k)||'';if(asks[0])localStorage.setItem(k,asks[0].at)}bossDraw()}
  catch(e){console.warn(e.code||e);if(e.code==='LOGIN_AGAIN')bossErr(e);else $('#boss').innerHTML=`<div class="wait"><p>${WHY[e.code]||'불러오지 못했어요.'}</p><button class="main" data-a="bossLoad">다시 해 보기</button><button data-a="logoutYes">로그아웃</button></div>`}
  busyBoss=false;
}
/* 아직 아이 앱에 반영되지 않은 체크도 관리자 화면에는 바로 보여 줍니다 */
const preview=k=>{if(k.S&&k.chk)as(k.S,()=>applyMarks(k.chk,k.mail||[]))};
const link=k=>`<a class="btn" href="?visit=${encodeURIComponent(k.uid)}">섬 둘러보기</a>`,nick=k=>k.S?.kid||k.id;
function kidRow(k){
  const top=`<button class="who" data-a="kid" data-v="${k.uid}"><b>${esc(nick(k))}</b><small>${esc(k.id)}</small></button>`;
  if(!k.S||!k.S.isle)return`<li>${top}<p class="none">${k.bad?'기록을 불러오지 못했어요.':'아직 섬에 들어온 적이 없어요. 아이디와 비밀번호를 알려 주세요.'}</p><button data-a="kid" data-v="${k.uid}">자세히</button></li>`;
  return as(k.S,()=>{const r=rec(today()),w=weekInfo(),n=Object.values(S.days).reduce((a,r)=>a+r.done.length,0);return`<li>${top}
  <div class="num"><small>오늘</small><b>${r.list.length?`${r.done.length} / ${r.list.length}`:'쉬는 날'}</b></div>
  <div class="num wk"><small>이번 주</small><div class="week">${w.days.map(d=>dayCell(d)).join('')}</div></div>
  <div class="num"><small>해낸 미션</small><b>${n.toLocaleString('ko-KR')}</b></div>
  <div class="num"><small>코인</small><b>${coin(S.coins)}</b></div>
  <div class="num"><small>마지막 저장</small><b>${ago(k.at)}</b>${k.play?.d===today()?`<small>오늘 ${Math.round(k.play.s/60)}분 사용</small>`:''}</div>
  <div class="act"><button class="main" data-a="kid" data-v="${k.uid}">미션 체크</button>${link(k)}</div></li>`});
}
function bossDraw(){
  const y=$('#boss').scrollTop;
  $('#boss').innerHTML=`<div class="in"><header><div><small>관리자 페이지</small><h1>${esc(RULE.name||CLOUD.user.id)}</h1></div><div class="row"><button data-a="tourStart">사용법</button>${isOwner()?'':'<button data-a="contact">문의하기</button>'}<button data-a="bossLoad">새로고침</button><button data-a="account">내 계정</button></div></header>
  ${askBox()}${joinBox()}  <section><div class="top"><h2>아이들 ${kids.length}명</h2><div class="row"><button class="main" data-a="kidForm" data-v="new">아이디 만들어 주기</button><button data-a="kidForm" data-v="old">쓰던 아이디 연결</button></div></div>
  ${kids.length?`<ul class="kids">${kids.map(kidRow).join('')}</ul>`:'<div class="note">아직 아이가 없어요. 새 아이디를 만들어 주거나, 아이가 이미 쓰는 아이디를 연결해 주세요.</div>'}</section>
  ${kids.length?bossMail():''}
  <section class="rules"><h2>미션과 코인 규칙</h2><p class="soft">위의 모든 아이에게 똑같이 적용돼요.</p>
  <div class="set"><div><b>하루에 할 수 있는 목표</b><small>아이가 요일마다 정할 수 있는 최대 개수예요.</small></div><div class="step"><button data-a="max" data-v="-1" aria-label="줄이기">−</button><output id="rmax">${RULE.max}개</output><button data-a="max" data-v="1" aria-label="늘리기">+</button></div></div>
  ${[['pay','미션 하나를 해내면',[10,20,50,100],'코인'],['bonus','하루 미션을 모두 해내면 더 주기',[0,20,50,100],'코인'],['mins','하루에 앱을 쓸 수 있는 시간',[0,30,60,90,120],'분']].map(([k,t,l,u])=>`<div class="set"><label for="r${k}"><b>${t}</b></label><div class="row">${l.map(n=>`<button data-a="amt" data-v="${k}:${n}" aria-pressed="${RULE[k]===n}">${n||'없음'}</button>`).join('')}<span class="amt"><input type="text" inputmode="numeric" id="r${k}" maxlength="4" value="${RULE[k]}">${u}</span></div></div>`).join('')}
  <p class="soft">0분은 제한 없음이에요. 시간이 끝나도 미션 체크와 편지함은 쓸 수 있어요.</p>
  <div class="set"><div><b>미션 체크 방법</b><small>부모님은 위의 아이 목록에서 언제든 체크하고 고칠 수 있어요. 챌린지도 똑같이 적용돼요.</small></div><div class="row">${[[0,'아이가 체크'],[1,'비밀번호 넣고 체크'],[2,'부모님만 체크']].map(([v,t])=>`<button data-a="how" data-v="${v}" aria-pressed="${RULE.how===v}">${t}</button>`).join('')}</div></div>
  <div class="set" id="pinset" ${RULE.how===1?'':'hidden'}><label for="rpin"><b>확인 비밀번호 (숫자 4자리)</b><small>${RULE.pin?'정해 두었어요. 바꿀 때만 새로 적어 주세요.':'아이가 체크할 때 부모님이 넣어 줄 번호예요. 로그인 비밀번호와 달라요.'}</small></label><input type="text" id="rpin" class="pin" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="${RULE.pin?'••••':''}"></div>
  <div class="set"><div><b>친구 섬 구경</b><small>아이디를 아는 친구끼리 서로의 섬을 볼 수 있어요. 목표와 기록은 보이지 않아요.</small></div><div class="row">${[[1,'허락'],[0,'막기']].map(([v,t])=>`<button data-a="allow" data-v="${v}" aria-pressed="${RULE.visit===v}">${t}</button>`).join('')}</div></div>
  <div class="set"><label for="rname"><b>모임 이름</b></label><input type="text" id="rname" maxlength="20" value="${esc(RULE.name)}"></div>
  <p class="err" id="rerr" role="alert"></p><button class="main" data-a="saveRule">규칙 저장</button><p class="soft">저장하면 아이 화면에 5분 안에 적용돼요. 이미 받은 코인은 바뀌지 않아요.</p></section></div>`;
  $('#boss').scrollTop=y;
}
/* 여러 아이에게 함께 보낸 편지는 id가 같습니다 */
function bossMail(){
  const by=new Map();for(const k of kids)for(const l of k.mail||[])(by.get(l.id)||by.set(l.id,{l,to:[]}).get(l.id)).to.push(k);
  const list=[...by.values()].sort((a,b)=>b.l.at.localeCompare(a.l.at));
  return`<section><div class="top"><h2>편지함</h2><button class="main" data-a="letterForm">편지 보내기</button></div>
  ${kids.some(k=>k.noMail)?'<div class="note">편지를 불러오지 못한 아이가 있어요. Firebase 규칙을 새로 게시했는지 확인해 주세요.</div>':''}
  ${list.length?`<ul class="sent">${list.map(({l,to})=>{const q=l.kind==='quest',ok=k=>{const s=k.S?.mail[l.id];return q?!!s?.d:!!s};return`<li><div><small>${q?`챌린지 · ${coin(l.pay)}`:'공지'} · ${+l.at.slice(5,7)}월 ${+l.at.slice(8,10)}일</small><b>${esc(l.title)}</b>${l.text?`<p>${esc(l.text)}</p>`:''}<div class="to">${to.map(k=>`<span class="ms ${ok(k)?'did':''}">${ok(k)?'✓':'·'} ${esc(nick(k))} ${ok(k)?(q?'해냈어요':'읽었어요'):(q?'아직':'안 읽음')}</span>`).join('')}</div></div><button data-a="unsend" data-v="${esc(l.id)}">지우기</button></li>`}).join('')}</ul>`:'<div class="note">아이들에게 공지나 추가 챌린지를 보낼 수 있어요. 챌린지를 해내면 정한 코인을 받아요.</div>'}</section>`;
}
let draft=null;
function letterForm(){
  const q=draft.kind==='quest';authBox(top2('h1','편지 보내기')+`<div class="tabs"><button data-a="letterKind" data-v="quest" aria-pressed="${q}">챌린지</button><button data-a="letterKind" data-v="note" aria-pressed="${!q}">공지</button></div>
  <p><b>받는 아이</b></p><div class="sw" id="to">${kids.map(k=>`<button data-a="letterTo" data-v="${k.uid}" aria-pressed="${draft.to.has(k.uid)}">${esc(nick(k))}</button>`).join('')}</div>
  <label for="ltitle">${q?'어떤 챌린지인가요?':'제목'}</label><input type="text" id="ltitle" maxlength="40" value="${esc(draft.title)}" placeholder="${q?'예: 할머니께 전화 드리기':'예: 이번 주 토요일에 소풍 가요'}">
  <label for="ltext">자세한 내용 (안 써도 돼요)</label><textarea id="ltext" maxlength="300" rows="3">${esc(draft.text)}</textarea>
  ${q?`<label for="lpay">해내면 받을 코인</label><div class="row left">${[50,100,200,500].map(n=>`<button data-a="letterPay" data-v="${n}" aria-pressed="${+draft.pay===n}">${n}</button>`).join('')}<span class="amt"><input type="text" inputmode="numeric" id="lpay" maxlength="4" value="${esc(draft.pay)}">코인</span></div>`:''}`+foot('sendLetter','보내기'));
}
const keepDraft=()=>{draft.title=$('#ltitle').value;draft.text=$('#ltext').value;if($('#lpay'))draft.pay=$('#lpay').value};
/* ---------- 관리자 사용법 ----------
   연습용 아이 하나를 보여 주며 메뉴를 차례로 눌러 봅니다. 아무것도 인터넷에 저장하지 않고, 끝나면 진짜 목록으로 돌아갑니다.
   q: 비출 곳, box: 열어 둘 창, tap: 직접 눌러 보는 단계, run: 누르면 하는 일 */
const TBOX={new:()=>ACT.kidForm('new'),kid:()=>kidView(kids[0]),letter:()=>ACT.letterForm()};
const TOUR=[
  {t:'관리자 페이지에 오셨어요!',d:'메뉴를 하나씩 눌러 보며 알려 드릴게요. 2분이면 끝나요. 연습용 아이를 보여 드리는 것이라 무엇을 눌러도 저장되지 않아요.'},
  {q:'[data-a=kidForm][data-v=new]',tap:1,t:'아이디 만들어 주기',d:'아이가 쓸 아이디를 만드는 곳이에요.'},
  {box:'new',q:'#uid',t:'아이디와 비밀번호 정하기',d:'진짜 이름 대신 별명으로 정해 주세요. 만든 아이디와 비밀번호를 아이에게 알려 주면, 아이가 그걸로 로그인해요.'},
  {q:'[data-a=kidForm][data-v=old]',t:'쓰던 아이디 연결',d:'아이가 이미 쓰는 아이디가 있으면 여기서 연결해요. 섬과 기록은 그대로 남아요.'},
  {q:'.kids li',t:'아이들 한눈에 보기',d:'오늘 몇 개를 했는지, 이번 주는 어땠는지, 코인은 얼마나 모았는지 보여요.'},
  {q:'.kids .act [data-a=kid]',tap:1,t:'미션 체크',d:'부모님이 직접 미션을 체크해 주는 곳이에요.'},
  {box:'kid',q:'.mkday .mk[aria-pressed=false]',tap:1,run:()=>{const b=D.querySelector('.mkday .mk[aria-pressed=false]');return b&&ACT.mk(b.dataset.v,b)},t:'해낸 미션을 눌러 주세요',d:'아이가 해낸 미션을 누르면 체크돼요.'},
  {box:'kid',q:'.mkday .mk:nth-of-type(2)',t:'체크됐어요!',d:'코인은 아이가 앱을 열었을 때 들어가요. 잘못 눌렀으면 다시 누르세요. 체크가 취소되고 코인도 돌아가요.'},
  {box:'kid',q:'[data-a=kidPwForm]',t:'비밀번호를 잊었을 때',d:'아이가 비밀번호를 잊으면 여기서 새로 정해 주세요.'},
  {q:'[data-a=letterForm]',tap:1,t:'편지 보내기',d:'아이에게 공지나 추가 챌린지를 보내는 곳이에요.'},
  {box:'letter',q:'.tabs',t:'챌린지와 공지',d:'챌린지는 해내면 코인을 받는 특별 미션이에요. 예를 들면 "할머니께 전화 드리기"가 있어요. 공지는 알려 주기만 하는 편지예요.'},
  {q:'#rmax',up:'.set',t:'하루 목표 개수',d:'아이가 하루에 정할 수 있는 목표의 최대 개수예요. 여기부터는 모든 아이에게 똑같이 적용돼요.'},
  {q:'#rpay',up:'.set',t:'미션 코인',d:'미션 하나를 해내면 줄 코인이에요. 바로 아래에서는 하루 미션을 다 했을 때 줄 보너스를 정해요.'},
  {q:'#rmins',up:'.set',t:'하루 이용 시간',d:'시간이 끝나면 놀이가 멈춰요. 미션 체크와 편지함은 계속 쓸 수 있어요. 0분은 제한 없음이에요.'},
  {q:'[data-a=how][data-v="1"]',tap:1,t:'미션 체크 방법',d:'하지 않은 미션을 아이가 체크할까 걱정되면 여기서 바꿔요. 부모님만 체크하게 할 수도 있어요.'},
  {pin:1,q:'#pinset',t:'확인 비밀번호 4자리',d:'아이가 체크할 때 부모님이 넣어 줄 번호예요. 아이가 외우지 못하게 가려서 눌러 주세요.'},
  {q:'[data-a=allow]',up:'.set',t:'친구 섬 구경',d:'아이디를 아는 친구가 섬을 구경할 수 있게 할지 정해요. 목표와 기록은 보이지 않아요.'},
  {q:'[data-a=saveRule]',t:'규칙 저장',d:'규칙을 바꾼 뒤에는 꼭 이 버튼을 눌러 주세요. 아이 화면에는 5분 안에 적용돼요.'},
  {q:'[data-a=account]',t:'내 계정',d:'이메일을 등록해 두면 비밀번호를 잊었을 때 찾을 수 있어요.'},
  {q:'[data-a=tourStart]',t:'다 배우셨어요!',d:'이 설명은 여기서 언제든 다시 볼 수 있어요.'}];
let tour=null;
const toured=()=>{try{const l=JSON.parse(localStorage.getItem('my-island-tour'));return Array.isArray(l)?l:[]}catch(e){return[]}};
function demoKid(){
  const G=[['📚','책 읽기'],['🪥','이 닦기'],['🧹','방 정리하기']].map(([icon,name],i)=>({id:'d'+i,icon,name,days:[0,1,2,3,4,5,6],from:plus(today(),-2)})),o={...fresh(),kid:'연습이',isle:'연습 섬',goals:G,start:plus(today(),-2),coins:300};
  as(o,()=>{freeze();mark(plus(today(),-1),'d0',true);mark(today(),'d0',true);S.coins=300});
  return{uid:'demo',id:'연습용',demo:true,S:o,at:new Date().toISOString(),chk:{d:{},q:{}},mail:[{id:'dq',kind:'quest',title:'할머니께 전화 드리기',text:'',pay:100,at:today()+'T09:00:00'}]};
}
function tourStart(){
  if(tour||busyBoss)return;const el=document.createElement('div');el.id='tour';tour={n:-1,box:null,real:kids,el};kids=[demoKid()];bossDraw();
  el.addEventListener('click',e=>{if(e.target.closest('.tcard'))return;const r=tour?.rect;if(r&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)tourNext(tour.n+1)});tourShow(0);
}
async function tourNext(n){
  if(!tour||tour.busy)return;const s=TOUR[tour.n];if(n>tour.n&&s.run){tour.busy=true;await s.run();if(!tour)return;tour.busy=false}
  n>=TOUR.length?tourEnd():tourShow(Math.max(0,n));
}
function tourShow(n){
  const s=TOUR[n],last=n===TOUR.length-1,{el}=tour;tour.n=n;
  if((s.box||null)!==tour.box||s.box&&!D.open){tour.box=s.box||null;if(s.box)TBOX[s.box]();else close()}
  must=!!s.box;ACT.how(s.pin?'1':String(RULE.how));
  $('#boss').inert=true;for(const c of D.children)if(c!==el)c.inert=true;(s.box?D:document.body).append(el);
  el.innerHTML=`<div class="tspot"></div><div class="tcard" role="dialog" aria-label="사용법"><small>${n+1} / ${TOUR.length}</small><h3>${s.t}</h3><p>${s.d}</p>${s.tap?'<p class="ttap">👆 밝은 곳을 눌러 보세요</p>':''}<div class="row">${n&&!last?`<button data-a="tourGo" data-v="${n-1}">이전</button>`:''}${last?`<button class="main" data-a="tourEnd">시작하기</button>${tour.real.length?'':'<button data-a="tourMake">첫 아이디 만들기</button>'}`:`<button class="main" data-a="tourGo" data-v="${n+1}">${n?'다음':'좋아요, 볼게요'}</button>`}</div>${last?'':'<button class="tskip" data-a="tourEnd">그만 보기</button>'}</div>`;
  const q=tourAt();if(q)q.scrollIntoView({block:'center'});else $('#boss').scrollTop=0;if(tourPlace()){q.scrollIntoView({block:'start'});tourPlace()}el.querySelector('button.main').focus({preventScroll:true});
}
const tourAt=()=>{const s=TOUR[tour.n],e=s.q&&(s.box?D:$('#boss')).querySelector(s.q);return s.up?e?.closest(s.up):e};
/* 설명 카드는 아래, 위, 옆 순서로 빈 곳에 놓습니다. 어디에도 자리가 없으면 true */
function tourPlace(){
  if(!tour)return;const t=tourAt(),sp=tour.el.querySelector('.tspot'),c=tour.el.querySelector('.tcard'),W0=innerWidth,H=innerHeight,w=c.offsetWidth,h=c.offsetHeight,g=16;
  if(!t){tour.rect=null;sp.style.cssText=`left:${W0/2}px;top:${H/2}px;width:0;height:0;border:0`;c.style.left=(W0-w)/2+'px';c.style.top=(H-h)/2+'px';return}
  const b=t.getBoundingClientRect(),r=tour.rect={left:b.left-6,right:b.right+6,top:Math.max(4,b.top-6),bottom:Math.min(H-4,b.bottom+6)};
  sp.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.right-r.left}px;height:${r.bottom-r.top}px`;
  const mid=(a,z,m)=>Math.max(8,Math.min(z-m-8,a-m/2)),x0=mid((r.left+r.right)/2,W0,w),y0=mid((r.top+r.bottom)/2,H,h);let full=false;
  const[x,y]=r.bottom+g+h<=H?[x0,r.bottom+g]:r.top-g-h>=0?[x0,r.top-g-h]:r.right+g+w<=W0?[r.right+g,y0]:r.left-g-w>=0?[r.left-g-w,y0]:(full=true,[x0,r.top>H-r.bottom?8:H-h-8]);c.style.left=x+'px';c.style.top=y+'px';return full;
}
function tourEnd(){
  if(!tour)return;const{el,real,box}=tour;tour=null;el.remove();$('#boss').inert=false;kids=real;if(box)close();must=false;
  localStorage.setItem('my-island-tour',JSON.stringify([...new Set([...toured(),CLOUD.user.uid])].slice(-20)));bossDraw();$('#boss').scrollTop=0;
}
addEventListener('resize',tourPlace);D.addEventListener('scroll',tourPlace);D.addEventListener('close',()=>{if(tour?.box&&!D.open)tourShow(tour.n)});
let busyMk=false;const kidBy=u=>kids.find(k=>k.uid===u);let cur1=null,made=[];
function kidView(k){
  cur1=k;const tools=`<div class="row">${k.S?.isle?link(k):''}<button data-a="kidPwForm">새 비밀번호 정해 주기</button><button data-a="drop">연결 끊기</button></div>`;
  if(!k.S||!k.S.isle)return ask(top2('h1',esc(nick(k)))+`<p>아이디 <b>${esc(k.id)}</b></p><p class="soft">아직 섬에 들어온 적이 없어요.</p>${tools}`,true);
  as(k.S,()=>{
    const R=Object.values(S.days),b=new Date();b.setDate(1);b.setHours(12);const y=b.getFullYear(),m=b.getMonth(),n=new Date(y,m+1,0).getDate();let c='<i></i>'.repeat(b.getDay());
    for(let d=1;d<=n;d++){const q=`${y}-${pad(m+1)}-${pad(d)}`,r=q===today()?rec(q):S.days[q];c+=`<span class="${r&&r.done.length?(full(r)?'ok':'part'):''} ${q===today()?'now':''}">${d}</span>`}
    let l='';const mk=(key,on,t)=>`<button class="mk" data-a="mk" data-v="${esc(key)}" aria-pressed="${on}"><i>${on?'✓':''}</i>${t}</button>`;
    for(let i=0;i<7;i++){const q=plus(today(),-i);if(q<S.start)break;const r=rec(q),P=S.plans[q];l+=`<div class="mkday"><b>${i?`${+q.slice(5,7)}월 ${+q.slice(8)}일 (${DAY[wd(q)]})`:'오늘'}${P?' <small class="soft">🗓️ 아이가 세운 계획</small>':''}</b>${r.list.length?inPlan(r.list,P).map(g=>mk(q+'|'+g.id,r.done.includes(g.id),`${esc(g.icon)} ${esc(g.name)}${P?` <small class="soft">${slotOf(P,g.id)[2]}</small>`:''}`)).join(''):'<small class="soft">쉬는 날</small>'}</div>`;if(!i)l+='<!--today-->'}
    const qs=(k.mail||[]).filter(x=>x.kind==='quest').reverse(),[l0,l1]=l.split('<!--today-->');
    ask(top2('h1',esc(S.kid))+`<p>아이디 <b>${esc(k.id)}</b> · ${esc(S.isle)}</p>
    <div class="stats"><div><strong>${R.reduce((a,r)=>a+r.done.length,0)}</strong>해낸 미션</div><div><strong>${R.filter(full).length}</strong>모두 끝낸 날</div><div><strong>${S.coins.toLocaleString('ko-KR')}</strong>가진 코인</div></div>
    <h3>미션 체크</h3><p class="soft">누르면 체크되고, 다시 누르면 취소돼요. 코인은 아이가 앱을 열었을 때 들어가요.</p>${k.noChk?'<div class="note">체크를 저장하려면 Firebase 규칙을 새로 게시해야 해요.</div>':''}<p class="err" id="merr" role="alert"></p>${l0||''}${qs.length?`<div class="mkday"><b>챌린지</b>${qs.map(x=>mk('q|'+x.id,!!S.mail[x.id]?.d,`${esc(x.title)} <small>${coin(x.pay)}</small>`)).join('')}</div>`:''}${l1?`<details><summary>지난 날 체크하기</summary>${l1}</details>`:''}
    ${tools}
    <p class="soft">스스로 계획을 세운 날 ${S.planN}일 · 사용법 챌린지 ${learned()} / ${LEARN.length}</p>
    <h3>정한 목표 ${S.goals.length}개</h3>${S.goals.map(g=>`<div class="gl"><span>${esc(g.icon)}</span><div>${esc(g.name)}<br><small class="soft">${dayText(g.days)} · ${habitText(g.id)}</small></div></div>`).join('')||'<p class="soft">아직 목표를 정하지 않았어요.</p>'}
    <h3>${m+1}월</h3><div class="cal">${[...DAY].map(d=>`<b>${d}</b>`).join('')}${c}</div>
    ${S.promise?`<h3>한 달을 해내면 받을 약속</h3><div class="note">${esc(S.promise)}</div>`:''}`,true)});
}
const madeList=()=>made.length?`<h3>방금 만든 아이디</h3><p class="soft">창을 닫으면 비밀번호는 다시 볼 수 없어요. 적어서 아이에게 주세요.</p>${made.map(([i,p])=>`<div class="gl made"><div>아이디 <b>${esc(i)}</b></div><div>비밀번호 <b>${esc(p)}</b></div></div>`).join('')}`:'';
function kidForm(v){
  mode=v;const n=v==='new';authBox(top2('h1',n?'아이디 만들어 주기':'쓰던 아이디 연결')+`<p class="soft">${n?'아이는 이 아이디로 바로 로그인하면 돼요. 진짜 이름 대신 별명을 써 주세요.':'아이가 지금 쓰는 아이디와 비밀번호를 넣어 주세요. 섬과 기록은 그대로 남아요.'}</p>
  <label for="uid">아이 아이디</label><input type="text" id="uid" maxlength="10" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="한글, 영어, 숫자 2~10글자">
  <label for="upw">비밀번호</label>${n?'<input type="text" id="upw" maxlength="40" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="6글자 이상">':pwBox(false)}`+foot('addKid',n?'만들기':'연결하기')+(n?madeList():''));
}
async function visitKid(u){
  ask('<h2>섬으로 가고 있어요</h2>',false,true);
  try{const r=await CLOUD.island(u);if(!r)throw Error('none');const o=clean(JSON.parse(r.data));watch={uid:u,name:o.kid};S=o;S.sound=false;first=true;document.title=o.kid+'의 섬';lastR=0;W.setHero(S.look);as(o,freeze);sync();BGM.set(S.music);close();$('#boss').hidden=true;hud()}
  catch(e){console.warn(e.code||e);watch=null;if(e.code==='LOGIN_AGAIN')return bossErr(e);ask('<h2>섬을 불러오지 못했어요</h2><p>아이가 아직 섬을 만들지 않았거나 연결이 끊겼어요.</p><div class="row"><a class="btn" href="./">관리자 페이지로</a></div>',false,true)}
}

/* ---------- 소리와 효과 ---------- */
let ac;function tune(f){if(!S.sound)return;try{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume();f.forEach((h,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.11;o.type='triangle';o.frequency.value=h;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.32)})}catch(e){}}
function party(){if(calm)return;setTimeout(()=>{for(let i=0;i<16;i++){const b=document.createElement('div');b.className='bit';b.textContent=['⭐','🎉','✨'][i%3];b.style.left=Math.random()*innerWidth+'px';b.style.top=innerHeight*.75+'px';(D.open?D:document.body).append(b);b.animate([{transform:'none',opacity:1},{transform:`translate(${(Math.random()-.5)*300}px,${-innerHeight*.7}px) rotate(200deg)`,opacity:0}],{duration:1100+Math.random()*700,easing:'ease-out'}).onfinish=()=>b.remove()}},60)}

/* ---------- 단추 ---------- */

const mine=()=>{S=load(skey())||fresh();first=!S.isle;lastR=0;W.setHero(S.look);BGM.set(S.music);sync()};
const ACT={
gate(v){gate(v)},
door(v){who=v;const e=$('#uid');if(e)e.value='';gate(v==='kid'&&S.isle&&!seen().length?'signup':'login')},
peek(v,b){const e=b.previousElementSibling,on=e.type==='password';e.type=on?'text':'password';b.textContent=on?'숨기기':'보기'},
findForm(){findForm()},
useId(v){who='kid';gate('login');$('#uid').value=v;$('#upw').focus()},
async busy(f){const b=$('#enter'),er=t=>{if($('#err'))$('#err').textContent=t};b.disabled=true;er('');try{await f()}catch(e){b.disabled=false;er(WHY[e.code]||'지금은 할 수 없어요. 조금 뒤에 다시 해 주세요.');console.warn(e.code||e)}},
sendMail(){if(!mailOk())return;const m=email();ACT.busy(async()=>{await CLOUD.askMail(m);gotMail(m,true)})},
gotMail(){gotMail($('#umail').value.trim())},
openMail(){
  if(!mailOk()||!pwOk())return;const m=email(),pw=$('#upw').value;
  ACT.busy(async()=>{found=await CLOUD.openMail(m,pw);authBox(top2('h1','아이디를 찾았어요!')+`<p>${found.list.length>1?'내 아이디를 골라 주세요. 고른 아이디만 새 비밀번호로 바뀌어요.':'아래 아이디를 누르면 새 비밀번호로 들어가요.'}</p><div class="sw">${found.list.map((x,i)=>`<button class="main" data-a="reset" data-v="${i}">${esc(x.id)}</button>`).join('')}</div><p class="err" id="err" role="alert"></p>`)});
},
async reset(i,b){
  if(b.disabled)return;const all=[...D.querySelectorAll('[data-a=reset]')];all.forEach(b=>b.disabled=true);$('#err').textContent='';
  try{await CLOUD.reset(found,found.list[i]);found=null;mine();toast('새 비밀번호로 바꿨어요.');enterCloud()}
  catch(e){all.forEach(b=>b.disabled=false);if($('#err'))$('#err').textContent=WHY[e.code]||'지금은 할 수 없어요. 조금 뒤에 다시 해 주세요.';console.warn(e.code||e)}
},
mailForm(){mailForm()},
setMail(){if(!mailOk())return;const m=email();ACT.busy(async()=>{await CLOUD.setMail($('#upw').value,m);S.finder=3;save();if(sheet)open(sheet);close();toast('이메일을 등록했어요.')})},
pwForm(){pwForm()},
setPw(){if(!pwOk())return;ACT.busy(async()=>{await CLOUD.changePw($('#unow').value,$('#upw').value);close();toast('비밀번호를 바꿨어요.')})},
music(){S.music=!S.music;save();BGM.set(S.music);open('log')},
async auth(){
  const id=CLOUD.tidy($('#uid').value),pw=$('#upw').value,er=t=>{if($('#err'))$('#err').textContent=t},b=$('#enter'),up=mode==='signup';
  if(!CLOUD.okId(id)){er('아이디는 한글, 영어, 숫자로 2~10글자예요.');return $('#uid').focus()}if(!pwOk()||(up&&!mailOk()))return;const to=up?email():'',boss=who==='boss',gn=up&&boss?$('#gn').value.trim():'';if(up&&boss&&!gn){er('모임 이름을 적어 주세요.');return $('#gn').focus()}
  b.disabled=true;er('');
  try{
    let nu=up;try{await(up?CLOUD.signup:CLOUD.login)(id,pw)}catch(e){if(!boss||!up||e.code!=='EMAIL_EXISTS')throw e;try{await CLOUD.login(id,pw)}catch(x){throw e}nu=false} /* 전에 중간에 멈춘 관리자 가입은 이어서 합니다 */
    if(boss){
      try{
        let g=nu?null:await CLOUD.group();
        if(!g&&!nu&&(await CLOUD.island(CLOUD.user.uid)||await CLOUD.rule()))throw{code:'NOT_BOSS'};
        if(!g){g={name:gn||id,max:MAXG,pay:PAY,bonus:BONUS};await CLOUD.setGroup(g)}
      }catch(e){CLOUD.forget();throw e}
      CLOUD.role('boss');if(to)try{await CLOUD.setMail(pw,to)}catch(e){console.warn(e.code||e);toast('이메일은 아직 등록하지 못했어요. 내 계정에서 다시 해 주세요.')}
      return bossIn();
    }
    if(up){save(true);if(!first){syncState({rev:'',dirty:true});localStorage.removeItem(KEY)}}
    else mine();
    navigator.storage?.persist?.().catch(()=>{});enterCloud(pw,to);
  }catch(e){b.disabled=false;er(WHY[e.code]||'지금은 할 수 없어요. 조금 뒤에 다시 해 주세요.');console.warn(e.code)}
},
bossLoad(){bossLoad()},
tourStart(){tourStart()},
tourGo(v){tourNext(+v)},
tourEnd(){tourEnd()},
tourMake(){tourEnd();ACT.kidForm('new')},
kid(v){const k=kidBy(v);if(k)kidView(k)},
async mk(v,b){
  const k=cur1,[d,id]=v.split('|'),on=b.getAttribute('aria-pressed')==='true'?0:1;if(busyMk)return;busyMk=true;b.classList.add('wait1');$('#merr').textContent='';
  try{
    const f=c=>{const o=d==='q'?c.q:c.d[d]??={},old=plus(today(),-14);o[id]=[on,Math.max(Date.now(),(o[id]?.[1]||0)+1,(k.S.chk[(d==='q'?'q':d)+':'+id]||0)+1)];for(const x in c.d)if(x<old)delete c.d[x];const have=new Set((k.mail||[]).map(l=>l.id));for(const x in c.q)if(!have.has(x))delete c.q[x];return c};k.chk=k.demo?f(k.chk):await CLOUD.setChecks(k.uid,f);
    k.noChk=false;preview(k);if(D.open&&cur1===k&&$('#merr')){const y=D.scrollTop,op=D.querySelector('details')?.open;kidView(k);const e=D.querySelector('details');if(e&&op)e.open=true;D.scrollTop=y;D.querySelector(`[data-a=mk][data-v="${CSS.escape(v)}"]`)?.focus({preventScroll:true})}bossDraw();
  }catch(e){console.warn(e.code||e);b.classList.remove('wait1');if(e.code==='LOGIN_AGAIN')bossErr(e);else if($('#merr'))$('#merr').textContent=e.http===403?'저장하지 못했어요. Firebase 규칙을 새로 게시했는지 확인해 주세요.':WHY[e.code]||'저장하지 못했어요. 조금 뒤에 다시 해 주세요.'}
  busyMk=false;
},
how(v){document.querySelectorAll('[data-a=how]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));$('#pinset').hidden=v!=='1'},
letterForm(){draft={id:'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),kind:'quest',to:new Set(kids.map(k=>k.uid)),title:'',text:'',pay:'100'};letterForm()},
letterKind(v){keepDraft();draft.kind=v;letterForm()},
letterTo(v,b){draft.to.has(v)?draft.to.delete(v):draft.to.add(v);b.setAttribute('aria-pressed',draft.to.has(v))},
letterPay(v){$('#lpay').value=v;D.querySelectorAll('[data-a=letterPay]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))},
sendLetter(){
  keepDraft();const q=draft.kind==='quest',title=draft.title.trim(),pay=/^\d+$/.test(draft.pay.trim())?+draft.pay:0,to=kids.filter(k=>draft.to.has(k.uid));
  if(!to.length)return $('#err').textContent='받는 아이를 한 명 이상 골라 주세요.';if(!title)return oops('#ltitle',q?'어떤 챌린지인지 적어 주세요.':'제목을 적어 주세요.');if(q&&pay<1)return oops('#lpay','코인은 1부터 9999까지 숫자로 적어 주세요.');
  const l={id:draft.id,kind:draft.kind,title,text:draft.text.trim(),pay:q?pay:0,at:today()+'T'+new Date().toTimeString().slice(0,8)};
  ACT.busy(async()=>{
    /* 일부만 보내졌을 때 다시 눌러도 같은 id라서 두 번 가지 않습니다 */
    const r=await Promise.allSettled(to.map(async k=>{k.mail=await CLOUD.setLetters(k.uid,a=>[...a.filter(x=>x.id!==l.id),l]);k.noMail=false})),bad=to.filter((_,i)=>r[i].status==='rejected');
    if(bad.length===to.length)throw r[0].reason;bossDraw();if(bad.length){draft.to=new Set(bad.map(k=>k.uid));letterForm();$('#err').textContent=`${bad.map(nick).join(', ')}에게는 보내지 못했어요. 다시 눌러 주세요.`;return}
    close();toast(`${to.length}명에게 보냈어요.`);
  });
},
unsend(v){ask(`<h2>이 편지를 지울까요?</h2><p>아이들의 편지함에서도 사라져요. 이미 받은 코인은 그대로 남아요.</p><p class="err" id="err" role="alert"></p><div class="row"><button class="main" id="enter" data-a="unsendYes" data-v="${esc(v)}">지우기</button><button data-a="close">취소</button></div>`)},
unsendYes(v){ACT.busy(async()=>{for(const k of kids)if((k.mail||[]).some(l=>l.id===v))k.mail=await CLOUD.setLetters(k.uid,a=>a.filter(l=>l.id!==v));bossDraw();close();toast('편지를 지웠어요.')})},
kidForm(v){made=[];kidForm(v)},
addKid(){
  const id=CLOUD.tidy($('#uid').value),pw=$('#upw').value,n=mode==='new';if(!CLOUD.okId(id))return oops('#uid','아이디는 한글, 영어, 숫자로 2~10글자예요.');if(!pwOk())return;
  ACT.busy(async()=>{await(n?CLOUD.makeKid:CLOUD.addKid)(id,pw,today());if(n){made.unshift([id,pw]);kidForm('new');$('#uid').focus()}else close();toast(n?id+' 아이디를 만들었어요.':id+' 아이를 연결했어요.');bossLoad()});
},
kidPwForm(){authBox(top2('h1','새 비밀번호 정해 주기')+`<p><b>${esc(nick(cur1))}</b> (${esc(cur1.id)})의 비밀번호를 바꿔요. 아이는 새 비밀번호로 다시 로그인해야 해요.</p>${pwTwice('새 비밀번호')}`+foot('kidPw','바꾸기'))},
kidPw(){if(!pwOk())return;ACT.busy(async()=>{await CLOUD.kidPw(cur1,$('#upw').value);close();toast('새 비밀번호로 바꿨어요.')})},
drop(){ask(`<h2>${esc(nick(cur1))}와 연결을 끊을까요?</h2><p>아이의 아이디와 섬은 그대로 남고, 기본 규칙으로 돌아가요. 여기서는 더 볼 수 없어요. 다시 연결하려면 아이의 비밀번호가 필요해요.</p><div class="row"><button class="main" data-a="dropYes">연결 끊기</button><button data-a="close">취소</button></div>`)},
async dropYes(){try{await CLOUD.dropKid(cur1.uid);close();toast('연결을 끊었어요.');bossLoad()}catch(e){bossErr(e)}},
max(v){const e=$('#rmax');e.textContent=Math.min(10,Math.max(1,parseInt(e.textContent)+ +v))+'개'},
amt(v){const[k,n]=v.split(':');$('#r'+k).value=n;document.querySelectorAll(`[data-v^="${k}:"]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))},
allow(v){document.querySelectorAll('[data-a=allow]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))},
async saveRule(v,b){
  const num=q=>/^\d+$/.test($(q).value.trim())?+$(q).value:NaN,pay=num('#rpay'),bonus=num('#rbonus'),er=t=>$('#rerr').textContent=t;er('');
  if(!(pay>=1&&pay<=1000))return er('미션 코인은 1부터 1000까지 숫자로 적어 주세요.');if(!(bonus>=0&&bonus<=1000))return er('보너스 코인은 0부터 1000까지 숫자로 적어 주세요.');
  const mins=num('#rmins'),visit=document.querySelector('[data-a=allow][data-v="0"]').getAttribute('aria-pressed')==='true'?0:1;if(!(mins>=0&&mins<=1440))return er('이용 시간은 0부터 1440까지 숫자로 적어 주세요. 0은 제한 없음이에요.');
  const how=+document.querySelector('[data-a=how][aria-pressed=true]').dataset.v,np=$('#rpin').value.trim();if(how===1&&(np?!/^\d{4}$/.test(np):!RULE.pin))return er('확인 비밀번호는 숫자 4자리로 적어 주세요.');
  let pin=RULE.pin;if(how===1&&np)pin=await CLOUD.pin(np,CLOUD.user.uid);
  const g={name:$('#rname').value.trim()||RULE.name||CLOUD.user.id,max:parseInt($('#rmax').textContent),pay,bonus,...(mins?{mins}:{}),...(visit?{}:{visit}),...(how?{how}:{}),...(pin?{pin}:{})}; /* 기본값은 적지 않습니다 */b.disabled=true;
  try{await CLOUD.setGroup(g);RULE=ruleOf(g);bossDraw();toast('규칙을 저장했어요.')}catch(e){b.disabled=false;if(e.http===403)er('저장하지 못했어요. Firebase 규칙을 새로 게시했는지 확인해 주세요.');else bossErr(e)}
},
async app(){if(!install)return appGuide();const e=install;install=null;try{await e.prompt()}catch(x){appGuide()}},
contact(){note={k:'idea',t:''};contact()},
askKind(v){note={k:v,t:$('#ctext').value};contact()},
async askSend(v,b){
  const t=$('#ctext').value.trim();if(!t){$('#ctext').focus();return void($('#err').textContent='내용을 적어 주세요.')}
  note.t=t;b.disabled=true;$('#err').textContent='';
  try{await CLOUD.ask({k:note.k,t,id:CLOUD.user.id,info:askInfo().slice(0,200)});if(!D.open||$('#ctext')?.value.trim()!==t)return;note.t='';tune([659,784,988]);ask('<h2>잘 전해졌어요!</h2><p>소중한 의견 고마워요. 하나씩 꼼꼼히 읽어 볼게요.</p><div class="row"><button class="main" data-a="close">닫기</button></div>')}
  catch(e){console.warn(e.code||e);b.disabled=false;const m=$('#err');if(m)m.textContent=e.code==='ASK_FULL'?'보낸 문의가 10개 있어요. 달림쌤이 확인한 뒤에 다시 보내 주세요.':e.code==='OFFLINE'?WHY.OFFLINE:'보내지 못했어요. 조금 뒤에 다시 해 주세요.'}
},
askDone(v){const q=asks?.find(q=>q.key===v);if(q)ask(`<h2>이 문의를 지울까요?</h2><div class="note">${esc(q.t.slice(0,80))}${q.t.length>80?'…':''}</div><p>지우면 다시 볼 수 없어요.</p><div class="row"><button class="main" data-a="askDel" data-v="${esc(v)}">지우기</button><button data-a="close">그대로 두기</button></div>`)},
async askDel(v,b){b.disabled=true;try{await CLOUD.askDel(v);asks=asks.filter(q=>q.key!==v);close();bossDraw();toast('문의를 지웠어요')}catch(e){console.warn(e.code||e);close();toast('지우지 못했어요. 조금 뒤에 다시 해 주세요.')}},
async copyLink(){let ok=true;try{await navigator.clipboard.writeText(LINK)}catch(e){ok=false}const m=$('#copied');if(m)m.textContent=ok?'복사했어요!':'복사하지 못했어요. 위의 주소를 길게 눌러 복사해 주세요.'},
account(){ask(top2('h1','내 계정')+`<div class="gl"><div>아이디<br><b>${esc(CLOUD.user.id)}</b></div><button data-a="logoutYes">로그아웃</button></div><div class="gl"><div>찾기용 이메일<br><small class="soft">${esc(CLOUD.user.mail)||'비밀번호를 잊었을 때 써요'}</small></div><button data-a="mailForm">${CLOUD.user.mail?'바꾸기':'등록하기'}</button></div><div class="gl"><div>비밀번호</div><button data-a="pwForm">바꾸기</button></div>${appRow()}<p class="soft">계정 번호 <span class="uid">${esc(CLOUD.user.uid)}</span></p>`,true)},
retry(){enterCloud()},
async logout(){
  if(isBoss())return ACT.logoutYes();
  clearTimeout(pushT);playSend();await push();
  if(syncState().dirty)return ask('<h2>아직 저장하지 못했어요</h2><p>인터넷에 연결한 뒤 다시 로그아웃해 주세요. 지금 로그아웃하면 최근에 한 일이 사라질 수 있어요.</p><div class="row"><button class="main" data-a="close">알겠어요</button></div>');
  ask('<h2>로그아웃할까요?</h2><p>섬은 인터넷에 저장되어 있어요. 다시 들어올 때 아이디와 비밀번호가 필요해요.</p><div class="row"><button class="main" data-a="logoutYes">로그아웃</button><button data-a="close">취소</button></div>');
},
logoutYes(){const k=skey();CLOUD.forget();for(const x of['',':sync',':rule',':mail',':play',':show',':pin',':plan'])localStorage.removeItem(k+x);location.href='./'},
keepMine(){syncState({rev:other.rev,dirty:true});close();hud();push()},
keepOther(){syncState({rev:other.rev,dirty:false});show(other.o);close()},
open(v){open(v===sheet?'':v);if(sheet==='mission'&&RULE.on&&Date.now()-lastAsk>15000){lastAsk=Date.now();pullRule()}},
day(v){sel=v;open('mission')},
check(v){
  const r=rec(sel),g=r.list.find(g=>g.id===v),day=sel;if(!canTouch(sel)||!g)return open('mission');
  if(RULE.how===2)return ask(`<h2>${r.done.includes(v)?'이미 확인받은 미션이에요!':'다 했나요? 멋져요!'}</h2><div class="note"><b>${esc(g.name)}</b></div><p>${r.done.includes(v)?'고칠 것이 있으면 부모님이나 선생님께 말해 주세요.':'부모님이나 선생님께 보여 주세요. 확인해 주시면 코인을 받아요.'}</p><div class="row"><button class="main" data-a="close">알겠어요</button></div>`);
  if(r.done.includes(v)){const n=(typeof r.got[v]==='number'?r.got[v]:0)+(r.bonus?r.bp??RULE.bonus:0);return ask(`<h2>체크를 취소할까요?</h2><div class="note"><b>${esc(g.name)}</b></div>${n?`<p>받은 ${n.toLocaleString('ko-KR')}코인도 다시 돌아가요.</p>${n>S.coins?'<p class="soft">이미 쓴 코인은 다음 미션 코인에서 빼요.</p>':''}`:''}<div class="row"><button class="main" data-a="uncheck" data-v="${esc(day+'|'+v)}">체크 취소하기</button><button data-a="close">그대로 두기</button></div>`)}
  RULE.how===1?pinAsk(g.name,()=>ACT.checkYes(v,day)):ACT.checkYes(v,day);
},
async pinOk(v,b){
  const e=$('#pin'),p=e.value.trim(),er=t=>{$('#err').textContent=t;e.value='';e.focus()},t=pinTry();if(!/^\d{4}$/.test(p))return er('숫자 4자리를 적어 주세요.');
  if(t.n>=5&&Date.now()-t.t<60000&&Date.now()>=t.t)return er('여러 번 틀렸어요. 1분 뒤에 다시 해 주세요.');b.disabled=true;let ok=false;try{ok=await CLOUD.pin(p,RULE.admin)===RULE.pin}catch(x){console.warn(x)}b.disabled=false;if(!D.open||$('#pin')!==e)return;
  if(!ok){localStorage.setItem(pinKey(),JSON.stringify({n:t.n>=5?1:t.n+1,t:Date.now()}));return er('비밀번호가 달라요.')}
  localStorage.removeItem(pinKey());const f=pinDo;pinDo=null;f?.();
},
planNew(){planNew()},
habitPut(){after=()=>decoStart('habit');close()},
planAt(x,b){const i=x.lastIndexOf('|'),id=x.slice(0,i),s=x.slice(i+1);if(!pl)return;if(pl.w[id]===s)delete pl.w[id];else pl.w[id]=s;for(const e of b.parentNode.children)e.setAttribute('aria-pressed',e.dataset.v===id+'|'+pl.w[id]);$('#err').textContent=''},
planStep(){if(!planLeft().some(g=>pl.w[g.id]))return $('#err').textContent='적어도 하나는 언제 할지 골라 주세요.';planOrder();D.scrollTop=0},
planBack(){planWhen()},
planUp(id){const l=inPlan(planLeft(),pl).map(g=>g.id),i=l.indexOf(id);if(i<1)return;[l[i-1],l[i]]=[id,l[i-1]];pl.o=[...l,...pl.o.filter(x=>!l.includes(x))];const y=D.scrollTop;planOrder();D.scrollTop=y;(D.querySelector(`[data-a=planUp][data-v="${CSS.escape(id)}"]`)||D.querySelector('[data-a=planOk]')).focus({preventScroll:true})},
planOk(){
  const d=pl?.d,had=S.plans[d];if(d!==today()||!canPlan()){pl=null;close();return open('mission')}
  const l=rec(d).list,n=had?0:planPay(),got=n?pay(n):0;S.plans[d]={o:inPlan(l,pl).map(g=>g.id),w:Object.fromEntries(l.filter(g=>pl.w[g.id]).map(g=>[g.id,pl.w[g.id]])),p:had?had.p:n};if(!had)S.planN++;
  const old=plus(d,-PLAN_KEEP);for(const k in S.plans)if(k<old)delete S.plans[k];pl=null;save();close();open('mission');W.cheer();tune([523,659,784]);toast(had?'계획을 바꿨어요!':got?`계획 완료! ${got.toLocaleString('ko-KR')}코인을 받았어요`:'계획 완료!');learn('plan');
},
uncheck(x){const[day,v]=x.split('|'),r=mark(day,v,false);close();if(!r)return;save();sync();open('mission');toast(r.n?`체크를 취소했어요. ${(-r.n).toLocaleString('ko-KR')}코인이 돌아갔어요`:'체크를 취소했어요')},
checkYes(v,day){
  sel=day;const m=mark(day,v,true),r=rec(day),earn=m?.n;if(!m){close();return open('mission')}
  save();sync();open('mission');document.querySelector(`[data-a=check][data-v="${CSS.escape(v)}"]`)?.focus({preventScroll:true});
  learn('check');
  /* 어른은 창 없이 한 번에 체크합니다 */
  if(earn&&adult()){W.cheer();tune(full(r)?[523,659,784,1047]:[659,784,988]);if(full(r))party();toast(`${full(r)?'할 일을 모두 끝냈어요!':'오늘도 해냈어요.'} ${m.got.toLocaleString('ko-KR')}코인을 받았어요`);close();return eggCheck()}
  if(earn){W.cheer();tune(full(r)?[523,659,784,1047]:[659,784,988]);if(full(r))party();ask(`<h2>${full(r)?'이날 미션을 모두 해냈어요!':'미션 성공!'}</h2><i class="coin bigcoin"></i><h1>${earn}코인을 받았어요</h1><p>${m.bonus?'하루를 다 채워서 보너스도 받았어요. ':''}${m.got<earn?`전에 취소한 ${(earn-m.got).toLocaleString('ko-KR')}코인을 뺐어요. `:''}지금 모두 ${S.coins.toLocaleString('ko-KR')}코인이 있어요.</p><div class="row"><button class="main" data-a="goShop">상점 가기</button><button data-a="close">계속하기</button></div>`)}
  else{close();eggCheck()}
},
pal(){palGo($('#pal').value)},
palGo(v){palGo(v)},
goHome(){goHome()},
showMe(){S.show=S.show===false;save();open('visit');publish();toast(S.show?'이제 친구가 놀러 올 수 있어요.':'이제 내 섬이 보이지 않아요.')},
ride(){const f=ride;ride=null;close();f?.()},
seat(){W.up()},
tryIt(k){
  const go1=t=>{open('');toast(t)};if(k==='wear')open('closet');else if(k==='goal'){open('mission');editGoal()}else if(k==='plan'){open('mission');canPlan()?planNew():toast(S.goals.length?'오늘은 남은 미션이 없어요. 내일 계획을 세워 봐요!':'먼저 목표를 하나 정해 볼까요?')}else if(k==='check'||k==='friends'||k==='log')open(k==='check'?'mission':k);else if(k==='buy'){shopCat='flower';open('shop')}
  else if(k==='put'){if(Object.keys(S.bag).length)decoStart();else{open('shop');toast('먼저 물건을 하나 사 볼까요?')}}else if(k==='walk')go1('가고 싶은 땅을 톡 눌러 보세요!');else if(k==='room')go1(inRoom?'벌써 내 방에 있어요. 밖으로 나갔다가 다시 와 보세요!':'집을 톡 눌러 보세요!');
  else if([...S.placed,...S.room.placed].some(p=>USE[p.k]||USE[p.k.split('_')[0]]))go1('놓아 둔 의자나 탈것을 톡 눌러 보세요!');else{shopCat='tree';open('shop');toast('그루터기를 사서 놓아 볼까요?')}
},
trip(){if(decoOn){settle();ACT.decoEnd();if(D.open)return}open(sheet==='visit'?'':'visit')},
mail(){if(decoOn){settle();ACT.decoEnd();if(D.open)return}open(sheet==='mail'?'':'mail');if(sheet)pullRule()},
quest(id){const l=MAIL.find(l=>l.id===id);if(!l||S.mail[id]?.d||RULE.how===2)return open('mail');if(RULE.how===1)return pinAsk(l.title,()=>ACT.questYes(id));ask(`<h2>챌린지를 해냈나요?</h2><div class="note"><b>${esc(l.title)}</b></div><p>정말 다 했을 때만 눌러요. 부모님이나 선생님도 볼 수 있어요.</p><div class="row"><button class="main" data-a="questYes" data-v="${esc(id)}">네, 해냈어요!</button><button data-a="close">아직이에요</button></div>`)},
questYes(id){
  const l=MAIL.find(l=>l.id===id);if(!l||S.mail[id]?.d)return close();quest(l,true);save();open('mail');W.cheer();tune([523,659,784,1047]);party();
  ask(`<h2>챌린지 성공!</h2><i class="coin bigcoin"></i><h1>${l.pay.toLocaleString('ko-KR')}코인을 받았어요</h1><p>지금 모두 ${S.coins.toLocaleString('ko-KR')}코인이 있어요.</p><div class="row"><button class="main" data-a="goShop">상점 가기</button><button data-a="close">계속하기</button></div>`);
},
goShop(){after=()=>open('shop');close()},
toShop(){ACT.decoEnd();if(!D.open)open('shop')},
cat(v){shopCat=v;$('#sheet').scrollTop=0;open('shop')},
useBag(v){decoStart(v)},
item(k){
  const p=SHOP[k][1],need=p-S.coins;
  ask(`<h2>${ITEMS[k][0]}</h2>${thumb(k,'big')}${insideOf(k)?'<p>섬에 놓고 톡 누르면 안에 들어가 꾸밀 수 있어요!</p>':''}<h1>${coin(p)}</h1>${need>0?`<p>${need.toLocaleString('ko-KR')}코인이 모자라요. 미션을 ${Math.ceil(need/RULE.pay)}개 더 하면 살 수 있어요.</p>`:`<p>사고 나면 ${(S.coins-p).toLocaleString('ko-KR')}코인이 남아요.</p>`}<div class="row">${need>0?'<button class="main" data-a="goMission">미션 보기</button>':`<button class="main" data-a="buy" data-v="${k}">사서 놓기</button>`}<button data-a="close">더 볼래요</button></div>`);
},
goMission(){after=()=>open('mission');close()},
buy(k){
  const p=SHOP[k][1];if(S.coins<p||!D.open)return;S.coins-=p;S.bag[k]=(S.bag[k]||0)+1;save();learn('buy');tune([784,988,1319]);after=()=>decoStart(k);close();
},
wear(v){const[k,i]=v.split(':');S.look[k]=+i;save();W.setHero(S.look);learn('wear');open('closet');document.querySelector(`[data-v="${v}"]`)?.focus({preventScroll:true})},
shuffle(){for(const k in S.look)if(!['skin','roof','build'].includes(k))S.look[k]=Math.floor(Math.random()*LOOK[k].length);save();W.setHero(S.look);W.cheer();learn('wear');open('closet')},
enter(){go(true)},
leave(){go(false)},
morePaper(){shopCat='paper';ACT.toShop()},
paper(v){
  const[k,i]=v.split(':'),p=PAPER[k][i],need=p-S.coins;
  ask(`<h2>${ROOM[k][i]} ${PNAME[k]}</h2>${paper(k,i,'big')}<h1>${coin(p)}</h1>${need>0?`<p>${need.toLocaleString('ko-KR')}코인이 모자라요. 미션을 ${Math.ceil(need/RULE.pay)}개 더 하면 살 수 있어요.</p>`:`<p>사고 나면 ${(S.coins-p).toLocaleString('ko-KR')}코인이 남아요.</p>`}<div class="row">${need>0?'<button class="main" data-a="goMission">미션 보기</button>':`<button class="main" data-a="buyPaper" data-v="${v}">사서 바꾸기</button>`}<button data-a="close">더 볼래요</button></div>`);
},
buyPaper(v){const[k,i]=v.split(':'),p=PAPER[k][i];if(S.coins<p||!D.open||S.own[k].includes(+i))return;S.coins-=p;S.own[k].push(+i);tune([784,988,1319]);close();learn('buy');ACT.hang(v)},
hang(v){const[k,i]=v.split(':');if(!S.own[k].includes(+i))return;const rm=paperRoom();rm[k]=+i;save();if(inRoom&&rm===roomNow())W.style(rm.wall,rm.floor);else toast(`내 방 ${PNAME[k]==='벽지'?'벽지를':'바닥을'} 바꿨어요!`);open('shop')},
style(v){const[k,i]=v.split(':');if(!S.own[k].includes(+i))return;const rm=roomNow();rm[k]=+i;save();W.style(rm.wall,rm.floor);const y=[...document.querySelectorAll('.styles')].map(e=>e.scrollLeft);decoDraw();document.querySelectorAll('.styles').forEach((e,j)=>e.scrollLeft=y[j])},
visit(v){go(false);if(!wide())open('');W.visit(+v);W.on.friend(+v)},
knock(v){knock(+v);if(sheet)open(sheet)},
goEgg(){close();go(false);open('');W.home()},
nameF(){const f=S.friends[S.friends.length-1];f.name=$('#fname').value.trim()||SP[f.sp];save();sync();hud();close()},
bag:pickBag,
turn(){W.turn();tune([587])},
put(){const g=W.got();if(!g||!g.ok)return;if(hold.from>=0)Object.assign(cur()[hold.from],{x:g.x,z:g.z,r:g.r});else{const h=g.k==='habit'&&habitFree();cur().push({k:g.k,x:g.x,z:g.z,r:g.r,...(h?{h}:{})});if(!--S.bag[g.k])delete S.bag[g.k]}tune([523,784]);settle();learn('put')},
stow(){if(hold.from>=0){const[p]=cur().splice(hold.from,1);S.bag[hold.k]=(S.bag[hold.k]||0)+1;/* 건물을 치우면 안에 있던 물건도 가방으로 돌아옵니다 */if(p.in?.placed.length){for(const q of p.in.placed)S.bag[q.k]=(S.bag[q.k]||0)+1;toast(`안에 있던 물건 ${p.in.placed.length}개도 가방에 넣었어요.`)}}settle()},
decoEnd(){decoOn=false;hold=null;W.deco(false);$('#deco').hidden=true;inset();hud();eggCheck()},
cal(v){cal=Math.min(0,cal+ +v);open('log')},
promise(){S.promise=$('#promise').value.trim();if(save())toast('약속을 저장했어요.')},
sound(){S.sound=!S.sound;save();open('log');tune([659])},
age(v){
  const was=S.age;S.age=+v;for(const b of D.querySelectorAll('.ages button'))b.setAttribute('aria-pressed',b.dataset.v===v);
  if(!first)return;const a=adult();if(a!==was>0){S.look=a?{...NEWLOOK,build:1,hair:7,top:8,pattern:4}:{...NEWLOOK};W.setHero(S.look)}
},
ageForm(){ask(`<h2>쓰는 사람 바꾸기</h2>${ageBox()}<p class="soft">말투와 추천 목표, 체크하는 방법이 바뀌어요. 섬과 기록, 목표는 그대로예요.</p><div class="row"><button class="main" data-a="ageOk">다 골랐어요</button></div>`)},
ageOk(){save();close();open('log');hud()},
names(){ask(nameForm('이름 바꾸기','저장','namesYes'),true)},
namesYes(){if(!readNames())return;save();close();hud()},
edit(v){editGoal(v)},
preset(v){const p=PRES[S.age][v];$('#gname').value=p[1];ACT.icon(p[0])},
icon(v){ed.icon=v;document.querySelectorAll('#icons button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))},
wd(v,el){v=+v;ed.days=ed.days.includes(v)?ed.days.filter(d=>d!==v):[...ed.days,v];el.setAttribute('aria-pressed',ed.days.includes(v))},
saveGoal(){
  const name=$('#gname').value.trim(),er=t=>$('#err').textContent=t;if(!name){er('무엇을 할지 적어 주세요.');return $('#gname').focus()}if(!ed.days.length)return er('요일을 하나 이상 골라 주세요.');
  const fullDay=ed.days.filter(d=>onDay(d,ed.id)>=RULE.max),had=S.goals.find(g=>g.id===ed.id)?.days||[];if(fullDay.some(d=>!had.includes(d)))return er(`${fullDay.length===7?'매일':[1,2,3,4,5,6,0].filter(d=>fullDay.includes(d)).map(d=>DAY[d]).join(', ')+'요일에는'} 벌써 ${RULE.max}개를 정했어요. 다른 요일을 고르거나 다른 목표를 줄여 주세요.`);
  const g=S.goals.find(g=>g.id===ed.id);if(g)Object.assign(g,{name,icon:ed.icon,days:ed.days});else if(S.goals.length<ALLG)S.goals.push({id:'g'+Date.now().toString(36),name,icon:ed.icon,days:ed.days,from:today()});
  save();learn('goal');close();open('mission');
},
delGoal(){ask('<h2>이 목표를 지울까요?</h2><p>지금까지의 기록과 아이템은 그대로 남아요.</p><div class="row"><button class="main" data-a="delYes">지우기</button><button data-a="close">그만두기</button></div>')},
delYes(){S.goals=S.goals.filter(g=>g.id!==ed.id);save();close();open('mission')},
start(){if(!readNames())return;S.start=today();first=false;save();close();sync();open('mail');navigator.storage?.persist?.().catch(()=>{});toast('편지함에 첫 챌린지가 왔어요!')},
export(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`내섬-백업-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},
import(){$('#file').value='';$('#file').click()},
restore(){go(false);pick.finder=S.finder;S=pick;BGM.set(S.music);first=false;freeze();save();lastR=0;W.setHero(S.look);sync();open('');close();hud()},
close
};
$('#file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{pick=clean(JSON.parse(await f.text()));if(!pick.kid)throw 0;ask(`<h2>${esc(pick.kid)}의 백업을 불러올까요?</h2><p>이 태블릿의 지금 섬은 백업 내용으로 바뀌어요.</p><div class="row"><button class="main" data-a="restore">불러오기</button><button data-a="close">취소</button></div>`)}catch(x){ask('<h2>불러올 수 없는 파일이에요</h2><p>이 앱에서 저장한 백업 파일을 골라 주세요.</p><div class="row"><button class="main" data-a="close">확인</button></div>')}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)ACT[b.dataset.a]?.(b.dataset.v,b)});
const roll=()=>{if(shown===today())return;shown=today();sel=shown;if(first)return;freeze();save(true);if(sheet)open(sheet);hud();eggCheck();setTimeout(planAsk,1600)};
setInterval(roll,30000);document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(pushT);push();playSend()}else{roll();if(!first)pull().then(pullRule)}});
addEventListener('online',()=>{if(!first)pull()});setInterval(()=>{if(!document.hidden&&!first)pull().then(pullRule)},300000);
/* 부모님만 체크할 때는 조금 더 자주 확인합니다 */
setInterval(async()=>{if(document.hidden||first||watch||!CLOUD.user||isBoss()||RULE.how!==2||!RULE.admin)return;const id=CLOUD.user.uid;try{const c=await CLOUD.checks(id,RULE.admin);if(CLOUD.user?.uid===id&&!watch){marks=c;useMarks()}}catch(e){console.warn(e.code||e)}},60000);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&D.open&&e.target.matches('#dlg input'))D.querySelector('button.main')?.click();else if(e.key==='Enter'&&!e.isComposing&&e.target.id==='pal')ACT.pal()});

/* ---------- 시작 ---------- */
first=!S.isle;let ok3=HAS3D;try{W.init($('#c'))}catch(e){console.error(e);ok3=false}
if(!ok3){$('#no3d').hidden=false;for(const k in W)if(typeof W[k]==='function')W[k]=()=>null}
W.setHero(S.look);if(!first){freeze();save(true)}sel=today();sync();
const welcome=()=>{ask(nameForm('내 섬에 온 걸 환영해요!','섬으로 출발','start'),true,true);after=()=>{if(first)welcome()}};
BGM.on=S.music;BGM.play('isle');if(CLOUD.on&&!CLOUD.user)gate();else if(CLOUD.user)enterCloud();else if(first)welcome();else{hud();setTimeout(eggCheck,800);setTimeout(planAsk,1600)}
}
