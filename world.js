/* 3D 섬: 땅, 주인공, 아이템, 친구. 게임 규칙은 game.js에 있습니다. */
const HAS3D=!!window.THREE;
const W={on:{},thumbs:{},ready:false};

/* ---------- 모양 만들기: 여러 도형을 색이 든 하나의 덩어리로 합칩니다 ---------- */
/* only: 몇 번째 도형을 그릴지 고르는 함수. 움직이는 부분만 따로 만들 때 씁니다 */
function maker(only){
  let no=0;
  const P=[],N=[],C=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),nm=new THREE.Matrix3(),col=new THREE.Color();
  const add=(g,c,x=0,y=0,z=0,o={})=>{
    if(only&&!only(no++))return M;
    e.set(o.rx||0,o.ry||0,o.rz||0);q.setFromEuler(e);m.compose(v.set(x,y,z).clone(),q,new THREE.Vector3(o.sx||1,o.sy||1,o.sz||1));nm.getNormalMatrix(m);col.set(c);
    const n=g.index?g.toNonIndexed():g,p=n.attributes.position,r=n.attributes.normal;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(r,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);const k=.8+.26*(v.y*.5+.5);C.push(col.r*k,col.g*k,col.b*k)}
    return M};
  const M={
    raw:add,add,
    s:(r,c,x,y,z,o)=>add(r<.1?new THREE.SphereGeometry(r,8,6):r<.5?new THREE.SphereGeometry(r,12,9):new THREE.SphereGeometry(r,18,12),c,x,y,z,o),
    /* 원기둥·상자의 y는 바닥 높이 */
    c:(a,b,h,c,x=0,y=0,z=0,o)=>add(new THREE.CylinderGeometry(a,b,h,Math.max(a,b)<.07?7:Math.max(a,b)<.25?12:20),c,x,y+h/2,z,o),
    b:(w,h,d,c,x=0,y=0,z=0,o,r)=>add(rbox(w,h,d,r??Math.min(.07,w*.3,h*.3,d*.3)),c,x,y+h/2,z,o),
    t:(r,t,c,x,y,z,o,arc)=>add(new THREE.TorusGeometry(r,t,6,18,arc||Math.PI*2),c,x,y,z,o),
    cap:(r,th,c,x,y,z,o)=>add(new THREE.SphereGeometry(r,24,12,0,Math.PI*2,0,th),c,x,y,z,o),
    star:(r,d,c,x,y,z,o)=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,k=i%2?r*.5:r;s[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:r*.12,bevelThickness:d*.3,bevelSegments:2});g.translate(0,0,-d/2);return add(g,c,x,y,z,o)},
    geo:()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}
  };return M;
}
function rbox(w,h,d,r){
  if(Math.min(w,h,d)<.075)return new THREE.BoxGeometry(w,h,d);r=Math.min(r,w/2,h/2,d/2);
  const g=new THREE.BoxGeometry(w,h,d,5,5,5),p=g.attributes.position,n=g.attributes.normal,H=[w/2-r,h/2-r,d/2-r],v=new THREE.Vector3(),u=new THREE.Vector3(),F=[w/2,h/2,d/2];
  for(let i=0;i<p.count;i++){
    const a=[p.getX(i),p.getY(i),p.getZ(i)].map((t,j)=>{const s=t/F[j]*2.5;const k=Math.round(s+2.5);return[-F[j],-H[j]-r*.3,-H[j]*.4,H[j]*.4,H[j]+r*.3,F[j]][k]});
    v.set(...a);u.set(...a.map((t,j)=>Math.max(-H[j],Math.min(H[j],t))));v.sub(u);
    if(v.lengthSq()<1e-9)continue;v.normalize();n.setXYZ(i,v.x,v.y,v.z);p.setXYZ(i,u.x+v.x*r,u.y+v.y*r,u.z+v.z*r);
  }return g;
}

/* ---------- 아이템 목록: [이름, 차지하는 칸, 부딪히는 반지름, 그리기] ---------- */
const wood='#a8703f',dark='#7a4e2d',pale='#e3bd85',stone='#b9bdb8',red='#e8574a',cream='#fff4dc',leaf='#5aae4e',sun='#ffcf45',blue='#4aa8d8',pink='#f7a3bd';
const tree=(l1,l2,f)=>M=>{M.c(.15,.25,.95,dark,0,0,0);for(const[x,y,z,r]of[[0,1.75,0,.72],[-.45,1.35,.15,.55],[.45,1.32,.1,.57],[0,1.3,-.42,.55],[.05,1.25,.42,.5]])M.s(r,y>1.6?l2:l1,x,y,z);for(const[x,y,z,r]of[[-.35,1.95,.3,.36],[.4,1.9,-.15,.4],[.1,2.2,-.1,.4],[-.55,1.6,-.3,.4],[.62,1.6,.25,.34],[0,1.62,.62,.36]])M.s(r,l2,x,y,z);if(f)for(const[x,y,z]of[[-.5,1.45,.66],[.3,1.25,.88],[.72,1.6,.45],[0,2,.68],[-.75,1.15,.45],[.6,1.3,-.55]])M.s(.12,f,x,y,z)};
const bed=(f)=>M=>{for(const[x,z,h]of[[-.25,.2,.42],[.25,.22,.5],[0,-.05,.62],[-.28,-.25,.52],[.28,-.25,.44]]){M.c(.022,.03,h,leaf,x,0,z);M.s(.09,leaf,x+.07,.12,z,{sy:.5,sx:1.4});f(M,x,h,z)}};
const petals=(p,c,n=6,r=.085,d=.11)=>(M,x,h,z)=>{for(let i=0;i<n;i++){const a=i/n*6.283;M.s(r,p,x+Math.cos(a)*d,h,z+Math.sin(a)*d,{sy:.45})}M.s(r*.95,c,x,h+.03,z,{sy:.7})};
const ITEMS={
apple:['사과나무',1,.3,tree('#4fa045','#66ba55',red)],
cherry:['벚꽃나무',1,.3,tree('#f39bb8','#ffc0d3','#fff0f5')],
maple:['단풍나무',1,.3,tree('#e07a35','#f29a45')],
lemon:['레몬나무',1,.3,tree('#6aa83f','#86c255','#ffe04a')],
pine:['전나무',1,.3,M=>{M.c(.14,.2,.5,dark);[[.78,.95,.4],[.62,.85,.95],[.44,.8,1.45]].forEach(([r,h,y],i)=>M.c(.04,r,h,['#2f7d58','#38906a','#46a57a'][i],0,y,0));M.star(.17,.06,sun,0,2.4,0)}],
palm:['야자나무',1,.25,M=>{for(let i=0;i<7;i++)M.c(.12-.005*i,.15-.005*i,.32,i%2?'#b98a56':'#a87846',i*i*.012,i*.28,0,{rz:-.03*i});for(let i=0;i<7;i++){const a=i*.9;M.s(.6,i%2?'#4dae5b':'#3d9a50',.55+Math.cos(a)*.48,2.05,Math.sin(a)*.48,{sy:.1,sz:.28,ry:-a,rz:-.35*Math.cos(0)})}M.s(.13,dark,.5,1.9,.18);M.s(.13,dark,.7,1.88,-.1)}],
tulip:['튤립 꽃밭',1,0,bed((M,x,h,z)=>{const c=[red,sun,pink,'#b98be0'][Math.abs(Math.round(x*9+z*7))%4];M.s(.1,c,x,h+.05,z,{sy:1.25});M.c(.1,.06,.08,c,x,h+.07,z)})],
daisy:['데이지 꽃밭',1,0,bed(petals('#ffffff',sun))],
sunflower:['해바라기',1,0,M=>{for(const[x,z,h]of[[-.24,.1,1],[.22,-.12,1.25]]){M.c(.03,.04,h,leaf,x,0,z);M.s(.15,leaf,x+.12,h*.45,z,{sy:.25,sz:.6});for(let i=0;i<11;i++){const a=i/11*6.283;M.s(.1,sun,x+Math.cos(a)*.22,h+.1+Math.sin(a)*.22,z+.05,{sz:.4})}M.s(.17,'#7a4a26',x,h+.1,z+.08,{sz:.4})}}],
rose:['장미 덤불',1,.3,M=>{M.s(.42,'#3f8f4d',0,.32,0,{sy:.85});M.s(.3,'#4a9f58',-.28,.24,.1);M.s(.3,'#4a9f58',.28,.24,-.05);for(const[x,y,z]of[[0,.62,.2],[-.3,.45,.3],[.3,.45,.24],[.12,.4,.42],[-.1,.66,-.15],[.42,.36,-.1]])M.s(.095,'#e84c6f',x,y,z)}],
mushroom:['알록달록 버섯',1,.2,M=>{for(const[x,z,k,c]of[[0,0,1,red],[.3,.22,.6,sun],[-.3,.2,.5,'#8fb7ee']]){M.c(.09*k,.13*k,.35*k,cream,x,0,z);M.cap(.32*k,1.6,c,x,.3*k,z);for(let i=0;i<5;i++)M.s(.05*k,'#fff',x+Math.cos(i*1.26)*.22*k,.5*k,z+Math.sin(i*1.26)*.22*k)}}],
pumpkin:['호박밭',1,.3,M=>{for(const[x,z,k]of[[-.12,-.05,1],[.3,.25,.6]]){for(let i=0;i<7;i++){const a=i/7*6.283;M.s(.17*k,'#f08a32',x+Math.cos(a)*.14*k,.2*k,z+Math.sin(a)*.14*k,{sy:1.15})}M.c(.03*k,.045*k,.14*k,'#5b8a3c',x,.36*k,z)}}],
bench:['나무 벤치',1,.35,M=>{for(const z of[-.12,.04,.2])M.b(.95,.06,.13,wood,0,.32,z);for(const y of[.48,.64])M.b(.95,.12,.05,wood,0,y,-.24);for(const x of[-.38,.38]){M.b(.07,.33,.4,'#5c6b73',x,0,.03);M.b(.07,.5,.06,'#5c6b73',x,.3,-.24)}}],
table:['티 테이블',2,.7,M=>{M.c(.5,.5,.07,cream,0,.5,0);M.c(.06,.08,.5,pale);M.c(.26,.3,.06,pale);for(const x of[-.75,.75]){M.c(.2,.2,.08,pink,x,.3,0);M.c(.05,.13,.3,pale,x,0,0)}M.s(.13,'#7cc0dd',0,.68,0);M.c(.06,.05,.09,'#fff',.25,.57,.12);M.c(.06,.05,.09,'#fff',-.24,.57,.14);M.c(.1,.1,.08,'#8a5434',-.08,.57,-.26);M.s(.04,red,-.08,.68,-.26)}],
swing:['그네',2,.7,M=>{for(const x of[-.75,.75])for(const s of[-1,1])M.c(.05,.05,1.75,sun,x,0,s*.28,{rx:-s*.33});M.c(.05,.05,1.65,red,0,.85,0,{rz:Math.PI/2});for(const x of[-.24,.24])M.c(.014,.014,1.12,'#777',x,.52,0);M.b(.62,.06,.28,blue,0,.48,0)}],
tent:['캠핑 텐트',2,.85,M=>{const g=new THREE.CylinderGeometry(.95,.95,1.7,3);g.rotateX(Math.PI/2);g.rotateZ(Math.PI);const t=g.toNonIndexed();t.computeVertexNormals();M.raw(t,'#f3a23f',0,.47,0);M.raw(tri(.42,.95),'#7a4e2d',0,.02,.86);M.c(.03,.03,.34,wood,0,1.32,.8);M.b(.24,.14,.02,red,.13,1.5,.8)}],
campfire:['모닥불',1,.35,M=>{for(let i=0;i<8;i++)M.s(.11,stone,Math.cos(i*.785)*.36,.06,Math.sin(i*.785)*.36,{sy:.8});for(const a of[0,1.05,2.1])M.c(.055,.055,.6,dark,0,-.18,0,{rz:Math.PI/2,ry:a});M.c(0,.2,.5,'#ff7a2e',0,.12,0);M.c(0,.13,.36,sun,.04,.12,.06);M.c(0,.1,.3,'#ff9b3d',-.1,.12,.02)}],
lamp:['가로등',1,.15,M=>{M.c(.17,.2,.1,'#3e5560');M.c(.045,.06,1.6,'#3e5560');M.s(.21,'#fff0a8',0,1.78,0);M.c(.05,.25,.13,'#3e5560',0,1.93,0)}],
fence:['나무 울타리',1,.3,M=>{for(const x of[-.4,-.13,.13,.4]){M.b(.16,.55,.07,cream,x,0,0);M.s(.08,cream,x,.56,0,{sz:.45})}for(const y of[.15,.36])M.b(1,.07,.04,'#f0e0bd',0,y,-.05)}],
path:['돌길',1,0,M=>{for(const[x,z,r]of[[-.22,-.24,.23],[.24,-.18,.2],[-.14,.2,.21],[.27,.25,.21]])M.c(r,r*1.08,.06,r>.21?'#cfc9ba':'#bdb8aa',x,0,z)}],
sign:['표지판',1,.15,M=>{M.b(.09,.85,.09,dark);M.b(.7,.24,.07,pale,.06,.62,.05,{rz:.05});M.b(.6,.22,.07,wood,-.05,.34,.05,{rz:-.06});M.star(.07,.02,red,.05,.75,.1)}],
mailbox:['우체통',1,.2,M=>{M.b(.09,.6,.09,wood);M.b(.36,.3,.5,red,0,.58,0,{},.12);M.b(.24,.05,.02,'#fff',0,.74,.25);M.b(.03,.22,.05,sun,.2,.74,.05)}],
well:['우물',1,.45,M=>{for(let j=0;j<3;j++)for(let i=0;i<9;i++){const a=(i+j*.5)/9*6.283;M.b(.27,.16,.16,(i+j)%2?stone:'#a5aaa6',Math.cos(a)*.38,j*.15,Math.sin(a)*.38,{ry:-a+Math.PI/2})}M.c(.32,.32,.04,blue,0,.32,0);for(const x of[-.38,.38])M.b(.07,1.1,.07,wood,x,.3,0);M.b(1.1,.06,.55,red,0,1.4,.2,{rx:.6});M.b(1.1,.06,.55,red,0,1.4,-.2,{rx:-.6})}],
fountain:['분수대',2,.95,M=>{M.c(.95,1,.28,'#d8dcd8');M.c(.82,.82,.04,'#6fc6ea',0,.26,0);M.c(.13,.2,.7,'#d8dcd8',0,.2,0);M.c(.48,.16,.16,'#d8dcd8',0,.82,0);M.c(.4,.4,.03,'#8bd5f2',0,.97,0);M.c(.07,.1,.32,'#d8dcd8',0,.95,0);M.s(.12,'#a9e3f7',0,1.32,0);for(let i=0;i<6;i++){const a=i*1.047;M.s(.07,'#c5eefb',Math.cos(a)*.5,.75,Math.sin(a)*.5,{sy:3});M.s(.05,'#c5eefb',Math.cos(a)*.2,1.2,Math.sin(a)*.2,{sy:1.6})}}],
pond:['연못',2,.9,M=>{M.c(.88,.9,.05,'#5bbfe0');for(let i=0;i<14;i++){const a=i/14*6.283;M.s(.14+.03*(i%3),i%2?stone:'#a5aaa6',Math.cos(a)*.88,.05,Math.sin(a)*.88,{sy:.7})}for(const[x,z]of[[-.35,.2],[.3,-.25],[.35,.35]])M.c(.17,.17,.03,'#4fa85a',x,.05,z);M.s(.08,pink,-.35,.12,.2);M.s(.06,'#fff',.3,.1,-.25)}],
windmill:['풍차',2,.75,M=>{M.c(.42,.7,1.7,cream);M.c(.03,.55,.55,red,0,1.65,0);M.b(.32,.55,.08,dark,0,0,.66);M.s(.1,dark,0,1.6,.56);for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;M.b(.24,.85,.04,'#fff',Math.sin(a)*-.52,1.6+Math.cos(a)*.52-.425,.62,{rz:a})}M.c(.13,.13,.04,blue,0,1.1,.52,{rx:Math.PI/2})}],
picnic:['피크닉 매트',2,0,M=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)M.b(.41,.03,.41,(i+j)%2?'#fff':red,(i-1.5)*.4,0,(j-1.5)*.4,{},.01);M.b(.42,.26,.3,pale,-.3,.03,-.25);M.t(.17,.025,wood,-.3,.3,-.25,{},Math.PI);M.b(.24,.09,.24,cream,.35,.03,.2);M.s(.09,red,.35,.17,.2);M.s(.1,'#f59a3c',.3,.12,-.35)}],
balloon:['풍선 다발',1,.15,M=>{M.b(.24,.24,.24,'#8bc6e8');[[red,0,1.5,0],[sun,-.25,1.3,.08],[blue,.26,1.34,.05],['#8fd18a',.04,1.18,.22],[pink,-.08,1.36,-.24]].forEach(([c,x,y,z])=>{M.s(.2,c,x,y,z,{sy:1.18});M.c(.007,.007,y-.35,'#999',x*.5,.22,z*.5,{rz:-x*.4,rx:z*.4})})}],
telescope:['망원경',1,.25,M=>{for(let i=0;i<3;i++){const a=i*2.094;M.c(.025,.03,.85,dark,Math.cos(a)*.17,0,Math.sin(a)*.17,{rz:Math.cos(a)*.4,rx:-Math.sin(a)*.4})}M.c(.11,.09,.75,'#3f64a8',0,.55,.05,{rx:.95});M.c(.13,.13,.12,sun,0,1.08,.36,{rx:.95})}],
snowman:['눈사람',1,.35,M=>{M.s(.38,'#fff',0,.33,0);M.s(.27,'#fff',0,.82,0);for(const x of[-.09,.09])M.s(.032,'#333',x,.88,.25);M.c(0,.045,.24,'#f28a30',0,.7,.35,{rx:Math.PI/2});M.t(.21,.06,red,0,.63,0,{rx:Math.PI/2});M.c(.28,.28,.04,'#3b4a55',0,1.02,0);M.c(.18,.19,.24,'#3b4a55',0,1.04,0);for(const s of[-1,1])M.c(.02,.02,.45,dark,s*.5,.4,0,{rz:-s*1.1})}],
lighthouse:['등대',2,.75,M=>{for(let i=0;i<5;i++)M.c(.5-.055*(i+1),.5-.055*i,.42,i%2?red:'#fff',0,.2+i*.42,0);M.c(.72,.8,.22,stone);M.c(.36,.36,.07,'#3e5560',0,2.3,0);M.c(.19,.19,.3,'#fff0a8',0,2.36,0);M.c(.02,.3,.25,red,0,2.65,0);M.b(.24,.42,.08,dark,0,.2,.47)}],
parasol:['비치 파라솔',2,.6,M=>{M.c(.03,.03,1.5,'#fff');for(let i=0;i<8;i++){const g=new THREE.SphereGeometry(.9,5,7,i*Math.PI/4,Math.PI/4,0,1.15);M.raw(g,i%2?'#fff':'#40b5ad',0,.72,0)}M.b(.45,.1,1,'#ffd98a',.45,.14,.1,{rx:-.08});for(const z of[-.25,.5])M.b(.4,.16,.06,wood,.45,0,z)}],
boat:['조각배',2,.7,M=>{M.s(.8,wood,0,.26,0,{sy:.42,sx:.55});M.s(.7,dark,0,.4,0,{sy:.26,sx:.5});M.b(.72,.06,.18,pale,0,.42,.15);M.c(.03,.03,1.4,pale,0,.4,-.15);const t=tri(.55,1);M.raw(t,'#fff',.08,.7,-.15,{ry:Math.PI/2});M.b(.2,.12,.02,red,.12,1.72,-.15)}],
slide:['미끄럼틀',2,.8,M=>{for(const x of[-.25,.25])for(const z of[-.72,-.38])M.c(.04,.04,1.05,blue,x,0,z);M.b(.62,.07,.45,sun,0,1,-.55);for(let i=0;i<4;i++)M.b(.5,.05,.06,blue,0,.2+i*.22,-.78);M.b(.5,.06,1.45,red,0,.48,.28,{rx:.72});for(const x of[-.27,.27])M.b(.06,.16,1.45,'#f27a6e',x,.5,.28,{rx:.72});for(const x of[-.28,.28])M.c(.035,.035,.4,blue,x,1.05,-.7)}],
seesaw:['시소',2,.6,M=>{M.c(.06,.28,.4,'#6cbf7b');M.b(1.8,.08,.26,sun,0,.4,0,{rz:.16});for(const s of[-1,1]){M.b(.26,.06,.3,red,s*.72,.48+s*.12,0,{rz:.16});M.c(.02,.02,.26,'#777',s*.52,.46+s*.09,0)}}],
piano:['피아노',1,.42,M=>{M.b(.95,.8,.35,'#3a3f52',0,.1,-.15);M.b(.95,.1,.3,'#3a3f52',0,.42,.14);M.b(.84,.04,.2,'#fff',0,.51,.17,{},.01);for(let i=0;i<8;i++)M.b(.04,.03,.12,'#222',-.36+i*.1,.55,.12,{},.005);for(const x of[-.4,.4])M.b(.07,.45,.07,'#3a3f52',x,0,.24);M.b(.34,.22,.02,cream,0,.68,.05,{rx:-.2})}],
books:['책장',1,.4,M=>{M.b(.95,1.25,.06,wood,0,0,-.17);for(const x of[-.45,.45])M.b(.06,1.25,.36,wood,x,0,0);for(const y of[0,.4,.8,1.2])M.b(.95,.06,.36,wood,0,y,0);const c=[red,blue,sun,'#6cbf7b',pink,'#9b7fd1'];for(let j=0;j<3;j++)for(let i=0;i<7;i++)M.b(.09,.22+(i*7+j*3)%4*.025,.22,c[(i*5+j*2)%6],-.35+i*.115,.06+j*.4,.02,{},.01)}],
flag:['가랜드 깃발',2,.3,M=>{for(const x of[-.85,.85])M.c(.04,.05,1.4,cream,x,0,0);for(let i=0;i<7;i++){const x=-.72+i*.24,y=1.3-(1-(x/.85)**2)*.28;M.raw(tri(.09,-.24),[red,sun,blue,'#6cbf7b',pink][i%5],x,y,0);M.s(.02,'#fff',x,y,0)}}],
arch:['꽃 아치',2,.0,M=>{M.t(.75,.06,'#fff',0,.75,0,{},Math.PI);for(const x of[-.75,.75])M.c(.06,.06,.76,'#fff',x,0,0);for(let i=0;i<=16;i++){const a=i/16*Math.PI,s=i%2?.07:-.07;M.s(.12,'#5aae4e',Math.cos(a)*.77,.75+Math.sin(a)*.77,s);M.s(.09,[pink,'#fff',red,sun][i%4],Math.cos(a)*.82,.77+Math.sin(a)*.82,s*2)}}],
starlamp:['별 조명',1,.2,M=>{M.c(.2,.25,.1,'#5b4d94');M.c(.04,.05,.9,'#5b4d94');M.star(.3,.14,'#ffe062',0,1.2,0);M.star(.09,.05,'#fff3b8',.33,.85,0);M.star(.07,.05,'#fff3b8',-.3,.95,.05)}],
castle:['모래성',1,.4,M=>{const c='#ecce8d',d='#d8b46d';M.b(.8,.26,.8,c);for(const x of[-.32,.32])for(const z of[-.32,.32]){M.c(.13,.16,.5,d,x,0,z);M.c(0,.17,.2,c,x,.5,z)}M.c(.18,.22,.62,c,0,.2,0);M.c(0,.23,.26,d,0,.82,0);M.c(.01,.01,.25,wood,0,1.05,0);M.b(.16,.1,.02,red,.08,1.2,0);M.b(.18,.2,.04,dark,0,0,.4)}],
cake:['생일 케이크',1,.4,M=>{M.c(.46,.46,.04,'#fff');M.c(.4,.4,.3,pink,0,.04,0);M.c(.27,.27,.25,cream,0,.34,0);for(let i=0;i<8;i++)M.s(.06,'#fff',Math.cos(i*.785)*.36,.35,Math.sin(i*.785)*.36);for(let i=0;i<5;i++)M.s(.055,red,Math.cos(i*1.257)*.18,.62,Math.sin(i*1.257)*.18);M.c(.025,.025,.2,blue,0,.59,0);M.s(.04,sun,0,.84,0,{sy:1.5})}],
goal:['축구 골대',2,.4,M=>{for(const x of[-.8,.8])M.c(.045,.045,1,'#fff',x,0,.2);M.c(.045,.045,1.65,'#fff',0,.17,.2,{rz:Math.PI/2});for(let i=0;i<8;i++)M.c(.01,.01,1.1,'#dfe7e9',-.7+i*.2,-.03,-.12,{rx:.6});for(let i=0;i<4;i++)M.c(.01,.01,1.6,'#dfe7e9',0,-.65+i*.25,-.38+i*.17,{rz:Math.PI/2});M.s(.16,'#fff',.25,.16,.65);for(const[x,y,z]of[[.25,.2,.8],[.12,.24,.68],[.36,.27,.7]])M.s(.045,'#333',x,y,z)}],
rocket:['로켓',1,.35,M=>{M.c(.2,.26,.75,'#fff',0,.25,0);M.s(.26,'#fff',0,.5,0,{sy:1.3});M.c(0,.21,.42,red,0,.98,0);M.s(.11,blue,0,.7,.2,{sz:.4});M.t(.115,.03,'#c9d2d6',0,.7,.225);for(let i=0;i<4;i++){const a=i*Math.PI/2+.785;M.b(.07,.42,.26,red,Math.cos(a)*.3,.02,Math.sin(a)*.3,{ry:-a+Math.PI/2})}M.c(.14,0,.2,'#ff9b3d',0,.04,0)}],
bed:['포근한 침대',2,.85,M=>{M.b(1.5,.32,1.8,wood,0,.06,0);M.b(1.6,1,.14,wood,0,.05,-.9);M.b(1.4,.22,1.7,'#fff',0,.34,.02,{},.1);M.b(1.46,.2,1.15,'#7cb8e8',0,.42,.32,{},.1);M.b(1.46,.21,.2,'#fff',0,.43,-.24,{},.08);M.b(.95,.22,.42,cream,0,.52,-.58,{},.1);M.star(.16,.03,sun,0,.64,.4,{rx:-Math.PI/2})}],
desk:['공부 책상',2,.7,M=>{M.b(1.7,.09,.8,pale,0,.72,0);M.b(.5,.6,.7,wood,.55,.12,0);for(const y of[.2,.48]){M.b(.42,.2,.04,pale,.55,y,.36);M.s(.03,sun,.55,y+.1,.4)}for(const z of[-.3,.3])M.b(.08,.72,.08,wood,-.76,0,z);M.b(.42,.04,.3,'#fff',-.15,.81,.12,{ry:.15});M.b(.1,.28,.22,red,.35,.81,-.2);M.b(.1,.3,.22,blue,.47,.81,-.2);M.b(.1,.26,.22,sun,.59,.81,-.2);M.c(.1,.12,.04,'#e8574a',-.6,.81,-.2);M.c(.018,.018,.36,'#e8574a',-.6,.83,-.2);M.c(.05,.15,.15,'#e8574a',-.55,1.12,-.16,{rz:.4})}],
chair:['나무 의자',1,.3,M=>{M.b(.55,.09,.52,wood,0,.4,0);M.b(.5,.07,.46,pink,0,.48,0);for(const x of[-.21,.21])for(const z of[-.19,.19])M.b(.07,.42,.07,wood,x,0,z);M.b(.55,.5,.08,wood,0,.46,-.23)}],
sofa:['폭신 소파',2,.75,M=>{const c='#6fbfae',d='#5aab9a';M.b(1.8,.38,.85,d,0,.08,0,{},.12);M.b(1.8,.65,.28,c,0,.3,-.34,{},.13);for(const x of[-.82,.82])M.b(.26,.55,.85,c,x,.08,0,{},.12);for(const x of[-.34,.34])M.b(.66,.2,.6,'#83d0bf',x,.4,.1,{},.09);M.b(.34,.34,.14,sun,-.48,.56,-.1,{rx:-.25,rz:.15},.07);M.b(.34,.34,.14,pink,.48,.56,-.1,{rx:-.25,rz:-.1},.07)}],
beanbag:['빈백',1,.4,M=>{M.s(.46,'#f39a4a',0,.26,0,{sy:.62});M.s(.36,'#f5a75f',0,.46,-.14,{sy:.85});M.s(.06,'#d97f31',0,.77,-.17)}],
closet:['옷장',1,.45,M=>{M.b(.96,1.7,.6,'#f3dcb4',0,.06,-.1);for(const x of[-.23,.23]){M.b(.42,1.46,.05,'#fff1d6',x,.18,.2);M.s(.035,sun,x*.3,.9,.25)}M.b(1,.1,.66,wood,0,1.72,-.1);M.b(1,.1,.66,wood,0,0,-.1);M.star(.08,.03,pink,0,1.84,.18)}],
drawer:['거울 서랍장',1,.42,M=>{M.b(.95,.7,.5,'#fff',0,.06,-.08);for(const y of[.13,.42]){M.b(.82,.24,.04,'#ffe0ea',0,y,.17);M.s(.035,pink,0,y+.12,.21)}M.c(.33,.33,.06,pink,0,1.09,-.2,{rx:Math.PI/2});M.c(.27,.27,.05,'#cfeefa',0,1.1,-.165,{rx:Math.PI/2});M.c(.05,.06,.13,blue,.32,.76,0);M.s(.06,red,-.32,.82,0)}],
floorlamp:['스탠드 조명',1,.2,M=>{M.c(.2,.23,.07,wood);M.c(.03,.03,1.25,wood);M.c(.17,.31,.36,'#ffe9a8',0,1.18,0);M.s(.05,wood,0,1.56,0)}],
rug:['동그란 러그',2,0,M=>{M.c(.96,.98,.03,'#f7a3bd');M.c(.76,.76,.035,'#fff4dc');M.c(.55,.55,.04,'#f7a3bd');M.c(.32,.32,.045,'#fff4dc')}],
starrug:['별 러그',2,0,M=>{M.c(.96,.98,.03,'#5a6fc0');M.star(.72,.02,'#ffe062',0,.04,0,{rx:-Math.PI/2})}],
plant:['초록 화분',1,.25,M=>{M.c(.23,.17,.34,'#d98256');M.c(.25,.25,.07,'#e79a70',0,.3,0);for(let i=0;i<9;i++){const a=i*2.4,r=.12+i*.012;M.s(.2,i%2?'#4da35a':'#62b86a',Math.cos(a)*r,.62+i*.055,Math.sin(a)*r,{sx:.45,sz:.45,sy:1.35,rz:-Math.cos(a)*.6,rx:Math.sin(a)*.6})}}],
tv:['텔레비전',2,.6,M=>{M.b(1.7,.42,.5,wood,0,0,-.05);for(const x of[-.42,.42]){M.b(.74,.28,.04,pale,x,.07,.21);M.s(.03,sun,x,.21,.25)}M.b(1.35,.82,.1,'#333a44',0,.52,-.08);M.b(1.22,.68,.03,'#8bd0ee',0,.59,-.02);M.b(1.22,.2,.035,'#8dd07a',0,.59,-.015);M.s(.11,sun,.38,1.08,.01,{sz:.2})}],
toybox:['장난감 상자',1,.42,M=>{M.b(.9,.46,.6,blue);M.b(.94,.1,.64,sun,0,.42,0);M.s(.17,red,-.24,.62,.05);M.b(.24,.24,.24,'#6cbf7b',.2,.5,-.08,{ry:.5});M.c(0,.13,.3,pink,.28,.5,.18);M.star(.13,.04,'#fff',0,.24,.31)}],
aquarium:['어항',1,.42,M=>{M.b(.9,.5,.5,wood);M.b(.84,.52,.44,'#8fdaf0',0,.5,0,{},.05);M.b(.88,.06,.48,'#3f5a66',0,1.02,0);M.b(.84,.09,.45,'#ecce8d',0,.5,0);for(const[x,y,c]of[[-.2,.82,'#f58a34'],[.18,.72,sun]]){M.s(.08,c,x,y,.23,{sx:1.4,sz:.4});M.c(0,.07,.1,c,x-.13,y-.05,.23,{rz:-Math.PI/2,sz:.4})}for(const x of[-.32,.32])M.s(.05,'#3f9d5a',x,.7,.22,{sy:2.6,sz:.4})}],
clock:['괘종시계',1,.3,M=>{M.b(.5,1.5,.36,wood);M.b(.6,.1,.44,dark);M.b(.6,.12,.44,dark,0,1.46,0);M.c(.19,.19,.04,'#fff',0,1.18,.19,{rx:Math.PI/2});M.b(.025,.13,.02,'#333',0,1.2,.22);M.b(.1,.025,.02,'#333',.04,1.19,.22);M.b(.3,.66,.03,'#5b3a22',0,.22,.18);M.c(.02,.02,.34,sun,0,.42,.21);M.s(.08,sun,0,.4,.21,{sz:.4})}],
train:['장난감 기차',1,.4,M=>{for(const[x,c]of[[-.3,red],[.05,sun],[.36,blue]]){M.b(.28,.2,.26,c,x,.1,0);for(const a of[-.08,.08])for(const z of[-.14,.14])M.c(.055,.055,.04,'#444',x+a,.04,z-.02,{rx:Math.PI/2})}M.b(.13,.18,.24,red,-.23,.28,0);M.c(.04,.04,.14,'#444',-.38,.28,0);M.s(.07,'#fff',-.38,.5,0);M.s(.06,'#fff',-.3,.6,0);M.s(.08,'#6cbf7b',.05,.34,0);M.s(.08,pink,.36,.34,0)}],
globe:['지구본',1,.28,M=>{M.c(.42,.42,.06,wood,0,.5,0);M.c(.06,.08,.5,wood);M.c(.24,.27,.06,wood);M.c(.14,.17,.06,dark,0,.56,0);M.s(.24,'#58b4e0',0,.88,0);for(const[x,y,z]of[[-.1,.95,.17],[.13,.82,.16],[.05,1.06,.08],[-.2,.8,-.02],[.14,.95,-.14]])M.s(.095,'#7cc566',x,y,z);M.t(.28,.018,sun,0,.88,0,{rz:.4})}],
guitar:['기타',1,.25,M=>{M.s(.27,'#d98a45',0,.32,0,{sz:.35});M.s(.2,'#d98a45',0,.62,-.03,{sz:.42});M.c(.08,.08,.03,'#4a2f1c',0,.45,.08,{rx:Math.PI/2});M.b(.08,.75,.06,dark,0,.7,-.02);M.b(.14,.2,.06,wood,0,1.4,-.02);M.b(.2,.04,.04,dark,0,.25,.1);M.b(.4,.05,.4,'#555',0,0,-.05)}],
bear:['곰 인형',1,.3,M=>{const c='#c98f58';M.s(.28,c,0,.28,0);M.s(.18,cream,0,.28,.14);M.s(.25,c,0,.68,0);for(const x of[-.18,.18]){M.s(.09,c,x,.88,0);M.s(.11,c,x*1.25,.1,.2);M.s(.09,c,x*1.6,.38,.08);M.s(.03,'#333',x*.5,.73,.23)}M.s(.1,cream,0,.63,.19);M.s(.035,'#333',0,.67,.28);M.b(.2,.09,.05,red,0,.45,.22)}]
};
function tri(hw,h){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-hw,0,0,hw,0,0,0,h,0,hw,0,0,-hw,0,0,0,h,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,-1,0,0,-1,0,0,-1],3));return g}
const KEYS=Object.keys(ITEMS);
/* 바닥에 깔리는 물건: 위에 다른 물건을 올릴 수 있습니다 */
const FLAT=new Set(['path','picnic','rug','starrug']);
const ROOM={wall:['크림 줄무늬','하늘 구름','분홍 물방울','민트 별','숲속 나뭇잎','밤하늘'],floor:['나무 마루','체크 타일','분홍 카펫','초록 잔디','하늘 카펫']};
/* 벽지와 바닥의 값. 0은 처음부터 가지고 있는 것 */
const PAPER={wall:[0,0,200,200,250,400],floor:[0,0,200,250,250]};

/* ---------- 주인공 ---------- */
const LOOK={
  skin:['#ffdcc0','#f8c9a0','#e6a87a','#c07f52','#8a5636'],
  hairColor:['#3a2a22','#6b432a','#a8652e','#e0a848','#d9593d','#f29bb7','#7d6bd0','#4b9fd0'],
  hair:['짧은 머리','단발','묶은 머리','양갈래','삐죽 머리','긴 머리','곱슬머리','가르마 머리','웨이브 머리','올림머리'],
  top:['#e8574a','#ffb03b','#ffe067','#5cb870','#46a7d8','#7b77d8','#f590b3','#ffffff','#2f4163','#d8c4a0','#8b939c','#34373e'],
  pattern:['민무늬','줄무늬','별','멜빵','후드티','재킷','셔츠와 넥타이'],
  bottom:['#3f63a5','#4d5a66','#8a6242','#e8574a','#f590b3','#5cb870','#ffffff','#2e3138','#d8c4a0'],
  bottomType:['바지','치마'],
  hat:['없음','밀짚모자','야구모자','털모자','왕관','꽃 머리띠','리본','탐험 모자'],
  glasses:['없음','동그란 안경','선글라스','뿔테 안경'],
  bag:['없음','배낭','날개','어깨 가방'],
  build:['아담한 몸','늘씬한 몸'],
  roof:['#e8705a','#4aa8d8','#6cbf7b','#f6b843','#a98be0','#f590b3']
};
const NEWLOOK={skin:0,hair:0,hairColor:1,top:4,pattern:1,bottom:0,bottomType:0,hat:0,glasses:0,bag:0,build:0,roof:0};
function mk(f,only){const M=maker(only);f(M);return M.geo()}

function heroParts(l){
  const sk=LOOK.skin[l.skin],hc=LOOK.hairColor[l.hairColor],tc=LOOK.top[l.top],bc=LOOK.bottom[l.bottom];
  const head=mk(M=>{
    M.s(.5,sk,0,.42,0,{sy:.94});for(const x of[-.49,.49])M.s(.085,sk,x,.38,0);
    for(const x of[-.18,.18]){M.s(.062,'#2b211d',x,.4,.452,{sy:1.45,sz:.5});M.s(.02,'#fff',x+.018,.435,.487);M.s(.075,'#ff9c92',x*1.7,.27,.4,{sy:.6,sz:.4})}
    M.s(.032,sk,0,.33,.5);M.t(.06,.014,'#a8463d',0,.275,.462,{rz:Math.PI},Math.PI);
    M.cap(.545,1.5,hc,0,.45,-.035,{rx:-.36});
    const capped=[1,2,3,7].includes(l.hat);
    const bang=()=>{for(const[x,y,r]of[[-.3,.68,.17],[-.1,.74,.18],[.12,.74,.18],[.32,.67,.17]])M.s(r,hc,x,y,.31,{sz:.75,sy:.8})};
    [()=>{bang();M.s(.4,hc,0,.42,-.2)},
     ()=>{bang();for(const x of[-.44,.44])M.s(.2,hc,x,.28,-.02,{sy:1.6});M.s(.46,hc,0,.3,-.17)},
     ()=>{bang();M.s(.4,hc,0,.45,-.18);M.s(.09,red,0,.62,-.56);M.s(.2,hc,0,.4,-.68,{sy:1.7})},
     ()=>{bang();M.s(.4,hc,0,.42,-.18);for(const x of[-1,1]){M.s(.07,sun,x*.53,.55,-.06);M.s(.17,hc,x*.68,.32,-.06,{sy:1.8})}},
     ()=>{if(!capped)for(const[x,y,z,a,b]of[[0,.98,.05,0,.2],[-.28,.88,.1,.6,.3],[.28,.88,.1,-.6,.3],[-.15,.8,.38,.3,1],[.15,.8,.38,-.3,1],[0,.85,-.35,0,-.7],[-.4,.7,-.12,1,-.2],[.4,.7,-.12,-1,-.2]])M.c(0,.17,.36,hc,x,y-.15,z,{rz:a,rx:b});M.s(.4,hc,0,.42,-.2)},
     ()=>{bang();M.s(.45,hc,0,.12,-.24,{sy:1.45,sz:.6});for(const x of[-.44,.44])M.s(.15,hc,x,.12,.04,{sy:2.2})},
     ()=>{for(let i=0;i<26;i++){const a=i*2.4,y=.28+i/26*.66,r=.52*Math.sqrt(Math.max(.05,1-((y-.42)/.6)**2)),z=Math.sin(a)*r;if(z>.24&&y<.62||capped&&y>.56)continue;M.s(.17,hc,Math.cos(a)*r,y,z-.04)}},
     ()=>{for(const[x,y,r,z]of[[-.37,.72,.16,.27],[-.24,.82,.17,.3],[.02,.83,.17,.33],[.22,.77,.17,.31],[.38,.66,.15,.26]])M.s(r,hc,x,y,z,{sz:.7,sy:.75,rz:x*-.9});M.s(.4,hc,0,.42,-.2)},
     ()=>{for(const[x,y,r]of[[-.34,.68,.17],[-.2,.8,.16],[.2,.8,.16],[.34,.68,.17]])M.s(r,hc,x,y,.3,{sz:.7,sy:.8});for(const s of[-1,1])for(let i=0;i<4;i++)M.s(.17-i*.012,hc,s*(.47+(i%2)*.05),.42-i*.17,-.02-(i%2)*.05);M.s(.46,hc,0,.16,-.24,{sy:1.35,sz:.6})},
     ()=>{for(const[x,y,r]of[[-.3,.73,.15],[-.1,.81,.15],[.12,.81,.15],[.32,.72,.15]])M.s(r,hc,x,y,.3,{sz:.65,sy:.7});M.s(.4,hc,0,.45,-.18);if(!capped){M.s(.21,hc,0,1.04,-.2);M.t(.14,.03,'#d9a7a0',0,.93,-.17,{rx:Math.PI/2-.2})}}][l.hair]();
    [()=>{},
     ()=>{M.c(.78,.8,.05,'#efcf86',0,.72,-.05,{rx:-.12});M.cap(.44,1.6,'#f3d897',0,.74,-.08);M.c(.455,.47,.1,red,0,.74,-.08,{rx:-.12})},
     ()=>{M.cap(.645,1.3,red,0,.5,-.02,{rx:-.12});M.s(.36,red,0,.74,.56,{sy:.14,sz:.9});M.s(.05,'#fff',0,1.14,-.09)},
     ()=>{M.cap(.59,1.35,blue,0,.52,-.04,{rx:-.2});M.t(.55,.085,'#fff',0,.68,-.06,{rx:Math.PI/2-.2});M.s(.13,'#fff',0,1.14,-.14)},
     ()=>{M.c(.31,.28,.16,sun,0,.92,-.03);for(let i=0;i<7;i++){const a=i*.898;M.c(0,.09,.18,sun,Math.cos(a)*.26,1.05,Math.sin(a)*.26-.03);M.s(.035,i%2?red:blue,Math.cos(a)*.3,1,Math.sin(a)*.3-.03)}},
     ()=>{for(let i=0;i<9;i++){const a=i/8*Math.PI;M.s(.1,[pink,'#fff',sun][i%3],Math.cos(a)*.55,.5+Math.sin(a)*.5,.06);M.s(.05,i%3==2?red:sun,Math.cos(a)*.57,.5+Math.sin(a)*.52,.14)}},
     ()=>{for(const s of[-1,1])M.s(.18,'#f0527c',.28+s*.16,1.02,.2,{sx:1.1,sy:.8,sz:.5,rz:s*.4});M.s(.08,'#ff8fae',.28,1.02,.25)},
     ()=>{M.c(.7,.72,.05,'#c99a58',0,.72,-.04,{rx:-.1});M.cap(.45,1.6,'#d8ad6b',0,.74,-.06);M.star(.1,.03,'#fff',0,.92,.38,{rx:-.4})}][l.hat]();
    [()=>{},()=>{for(const x of[-.18,.18])M.t(.115,.017,'#5a4632',x,.4,.5);M.b(.13,.02,.02,'#5a4632',0,.4,.52)},()=>{for(const x of[-.18,.18])M.s(.125,'#2c3038',x,.4,.47,{sz:.35,sy:.85});M.b(.7,.03,.03,'#2c3038',0,.44,.48)},()=>{for(const x of[-.18,.18]){for(const y of[-.1,.1])M.b(.25,.03,.03,'#26292e',x,.385+y,.51);for(const e of[-.11,.11])M.b(.03,.22,.03,'#26292e',x+e,.29,.51)}M.b(.12,.025,.025,'#26292e',0,.41,.52)}][l.glasses]();
  });
  const body=mk(M=>{
    M.c(.17,.3,.44,tc,0,.26,0);M.s(.17,tc,0,.68,0,{sy:.4});
    if(l.pattern===1)for(const y of[.34,.5]){const r=.3-(y-.26)*.295;M.c(r+.004,r+.022,.07,l.top===7?blue:'#fff',0,y,0)}
    if(l.pattern===2)M.star(.095,.03,l.top===2?red:sun,0,.48,.25,{rx:-.28});
    if(l.pattern===3){M.b(.3,.2,.05,bc,0,.32,.24,{rx:-.28});for(const x of[-.11,.11]){M.b(.06,.3,.03,bc,x,.42,.2,{rx:-.3});M.s(.025,sun,x,.5,.25)}}
    if(l.pattern===4){M.t(.19,.07,tc,0,.66,-.03,{rx:Math.PI/2-.25});M.b(.27,.13,.05,tc,0,.29,.25,{rx:-.28},.03);for(const x of[-.06,.06])M.c(.011,.011,.16,'#fff',x,.45,.235,{rx:-.3})}
    if(l.pattern===5){M.b(.15,.4,.04,'#fff',0,.27,.245,{rx:-.3},.01);for(const s of[-1,1])M.b(.07,.3,.05,tc,s*.095,.39,.225,{rx:-.3,rz:s*.28},.015);M.s(.02,'#f2e3c2',.1,.33,.29)}
    if(l.pattern===6){for(const s of[-1,1])M.b(.13,.06,.06,'#fff',s*.07,.62,.16,{rz:s*.5},.015);M.b(.065,.3,.03,l.top===8||l.top===11?red:'#2f4163',0,.33,.245,{rx:-.3},.01);M.s(.045,l.top===8||l.top===11?red:'#2f4163',0,.62,.175)}
    if(l.bag===3){M.b(.3,.24,.12,'#8a5a3a',.33,.2,-.06,{},.03);M.b(.3,.1,.14,'#754a2e',.33,.34,-.06,{},.02);M.t(.3,.02,'#754a2e',0,.45,0,{rz:.85,sz:1})}
    if(l.bottomType)M.c(.27,.42,.24,bc,0,.14,0);else M.c(.3,.29,.14,bc,0,.17,0);
    if(l.bag===1){M.b(.42,.42,.22,'#5cb870',0,.26,-.32,{},.1);M.b(.28,.16,.08,'#4aa55f',0,.3,-.44);for(const x of[-.17,.17])M.t(.17,.028,'#4aa55f',x,.5,-.08,{ry:Math.PI/2})}
    if(l.bag===2)for(const s of[-1,1])for(let i=0;i<3;i++)M.s(.2,'#fff',s*(.25+i*.13),.62-i*.13,-.24,{sy:.45,sz:.25,rz:s*(.7-i*.3)});
  });
  const arm=mk(M=>{M.c(.075,.09,.22,tc,0,-.22,0);M.c(.055,.06,.12,sk,0,-.3,0);M.s(.078,sk,0,-.33,0)});
  const leg=mk(M=>{l.bottomType?M.c(.075,.075,.2,sk,0,-.18,0):M.c(.105,.1,.2,bc,0,-.18,0);M.s(.115,'#8a5434',0,-.2,.035,{sy:.6,sz:1.3})});
  return{head,body,arm,leg};
}

/* ---------- 장면 ---------- */
if(HAS3D){
const V3=THREE.Vector3,mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),geos={};
const itemGeo=k=>geos[k]??=mk(ITEMS[k][3]);
let tall=0; /* 늘씬한 몸은 다리가 이만큼 길어요 */
let scene,cam,ren,sunL,hemi,ground,foam,water,house,hero,heroBody,arms,legs,ring,ghost=null,placedG=[],placed=[],friends=[],eggs=[],R=8.5,yaw=0,dist=12,wantDist=12,goalYaw=null,inset=[0,0],cur=[0,0],closeUp=false;
const pos=new V3(0,0,2.2),look=new V3(0,.8,2.2);let target=null,stuck=0,hd=0,goal=null,act=null,drop=null,walkT=0,marker,texs={},tm=0,deco=false,cheer=0;
const edge=(a,r=R)=>r*(1+.05*Math.sin(3*a+.6)+.035*Math.sin(5*a+2));
let RW=5.5,RD=4.5,ins=null,indoor=false,room=null,walls=[],exits=[],far,sq=1;
const land=(x,z,m=0)=>indoor?Math.abs(x)<=RW-m+.16&&Math.abs(z)<=RD-m+.16:Math.hypot(x,z)<edge(Math.atan2(z,x))-m;
const INDOOR={sky:'#f2dfc6',sea:'#4fc3d9',h:['#fffaf0','#f0dcc0',2.2],s:['#fff0d8',1.5]};
const HOUSE={x:0,z:-3,s:4};
function polar(rs,ys,uv=4){
  const n=220,p=[],t=[],ix=[];
  rs.forEach((f,j)=>{for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,r=Math.max(0,f(edge(a))),x=Math.cos(a)*r,z=Math.sin(a)*r;p.push(x,ys[j],z);t.push(x/uv,z/uv)}});
  for(let j=0;j<rs.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(t,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
function canvasTex(size,draw){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const TIME=()=>{const h=new Date().getHours();return h>=6&&h<17?{sky:'#b5e6f7',sea:'#4fc3d9',h:['#ffffff','#efe0c4',2.05],s:['#fff0cf',1.75]}:h>=17&&h<20?{sky:'#ffcfae',sea:'#5fb3c9',h:['#ffe9dc','#d9b79c',1.9],s:['#ffb77a',1.9]}:{sky:'#3a4d8c',sea:'#2f6da3',h:['#b9c5ff','#7f8bb8',1.9],s:['#cdd8ff',1.1]}};
let sandM,grassM,foamM;
W.init=canvas=>{
  ren=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(devicePixelRatio||1,1.75));ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
  scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(38,1,.3,900);
  hemi=new THREE.HemisphereLight();sunL=new THREE.DirectionalLight();sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);Object.assign(sunL.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:60});sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.03;scene.add(hemi,sunL,sunL.target);
  const grass=canvasTex(512,(g,s)=>{g.fillStyle='#86c36a';g.fillRect(0,0,s,s);const n=10,u=s/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){g.fillStyle=(i+j)%2?'#7fbd63':'#8cc870';g.beginPath();const x=i*u+u/2,y=j*u+u/2,d=(i+j)%2?1:-1;g.moveTo(x,y-d*u*.24);g.lineTo(x+u*.26,y+d*u*.2);g.lineTo(x-u*.26,y+d*u*.2);g.closePath();g.lineJoin='round';g.lineWidth=u*.14;g.strokeStyle=g.fillStyle;g.stroke();g.fill()}});
  const wave=canvasTex(512,(g,s)=>{g.fillStyle='#fff';g.fillRect(0,0,s,s);g.lineCap='round';g.lineWidth=5;g.strokeStyle='#d9f3f5';for(let i=0;i<22;i++){const x=(i*197)%s,y=(i*131)%s;for(const ox of[0,-s]){g.beginPath();g.moveTo(x+ox,y);g.quadraticCurveTo(x+ox+22,y-11,x+ox+44,y);g.quadraticCurveTo(x+ox+66,y+11,x+ox+88,y);g.stroke()}}});
  grassM=new THREE.MeshLambertMaterial({map:grass});sandM=new THREE.MeshLambertMaterial({color:'#f6e2ae'});foamM=new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.55,depthWrite:false});
  water=new THREE.Mesh(new THREE.CircleGeometry(700,64),new THREE.MeshLambertMaterial({map:wave}));wave.repeat.set(146,146);water.rotation.x=-Math.PI/2;water.position.y=-.5;scene.add(water);
  ground=new THREE.Group();scene.add(ground);
  far=new THREE.Group();[[-38,-60,7],[30,-72,9],[62,-30,6],[-66,-14,6],[44,52,7],[-40,58,8]].forEach(([x,z,r],i)=>{const m=new THREE.Mesh(mk(M=>{M.s(r*1.15,'#f3dfad',0,-.3,0,{sy:.1});M.s(r,'#7fc46a',0,0,0,{sy:.22});for(let j=0;j<6;j++)M.s(r*.22,j%2?'#5aa95a':'#6cb868',Math.cos(j*2)*r*.45,r*.3,Math.sin(j*2)*r*.4)}),mat);m.position.set(x*2.1,-.5,z*2.1);m.scale.setScalar(1.8);far.add(m)});
  [[-26,15,-52,3],[12,19,-66,4],[48,14,-48,3],[-60,16,-20,4],[60,17,18,4],[0,18,64,4]].forEach(([x,y,z,k])=>{const m=new THREE.Mesh(mk(M=>{for(const[a,b,r]of[[0,0,1],[-1,-.2,.75],[1.05,-.15,.8],[.4,.45,.75]])M.s(r*k,'#ffffff',a*k,b*k,0)}),new THREE.MeshBasicMaterial({color:'#fff',fog:false,transparent:true,opacity:.92}));m.position.set(x*2.1,y*1.7,z*2.1);m.scale.setScalar(1.8);far.add(m)});scene.add(far);
  hero=new THREE.Group();hero.rotation.order='YXZ';scene.add(hero);
  const zt=canvasTex(64,(g,s)=>{g.font='800 54px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=9;g.strokeStyle='#4a5a9c';g.fillStyle='#fff';g.lineJoin='round';g.strokeText('z',s/2,s/2);g.fillText('z',s/2,s/2)});zz=[0,1,2].map(()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:zt,transparent:true,depthWrite:false}));m.visible=false;scene.add(m);return m});
  marker=new THREE.Mesh(new THREE.RingGeometry(.22,.32,28),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:0,depthWrite:false}));marker.rotation.x=-Math.PI/2;marker.position.y=.03;scene.add(marker);
  ring=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,opacity:.5,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.035;ring.visible=false;scene.add(ring);
  light();makeThumbs();input(canvas);addEventListener('resize',size);size();W.ready=true;let last=performance.now();
  const loop=n=>{requestAnimationFrame(loop);const dt=Math.min(.05,(n-last)/1000);last=n;tick(dt);ren.render(scene,cam);pace(dt)};requestAnimationFrame(loop);setInterval(light,60000);
};
/* 느린 태블릿에서는 화질을 조금씩 낮춥니다 */
let pn=0,ps=0,lv=0;
function pace(dt){if(lv>2)return;ps+=dt;if(++pn<100)return;const a=ps/pn;pn=ps=0;if(a<.027)return;lv++;if(lv===1)ren.setPixelRatio(1);else if(lv===2){sunL.shadow.mapSize.set(1024,1024);sunL.shadow.map?.dispose();sunL.shadow.map=null}else sunL.castShadow=false;size()}
W.step=n=>{for(let i=0;i<n;i++)tick(.033);ren.render(scene,cam)};
function light(){const t=indoor&&ins?.kind!=='park'?INDOOR:TIME();scene.background=new THREE.Color(t.sky);scene.fog=new THREE.Fog(t.sky,60,260);hemi.color.set(t.h[0]);hemi.groundColor.set(t.h[1]);hemi.intensity=t.h[2];sunL.color.set(t.s[0]);sunL.intensity=t.s[1];water.material.color.set(t.sea)}
function size(){const w=innerWidth,h=innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?46:36;cam.updateProjectionMatrix()}
function makeThumbs(){
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(150,150);const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(26,1,.1,50),l=new THREE.DirectionalLight('#fff3dc',2);l.position.set(2,4,3);s.add(l,new THREE.HemisphereLight('#fff','#d9d0bd',2));
  W.shot=(g,front)=>{const m=new THREE.Mesh(g,mat);s.add(m);g.computeBoundingSphere();const b=g.boundingSphere,d=b.radius/Math.sin(.2);c.position.set(b.center.x+(front?.12:.5)*d,b.center.y+(front?.1:.38)*d,b.center.z+d*.85);c.lookAt(b.center);r.render(s,c);s.remove(m);return r.domElement.toDataURL()};
  /* 물건 그림은 상점에서 보일 때 하나씩 만듭니다 */
  /* 창에 크게 보여 줄 때 쓰는 선명한 그림 */
  W.portrait=k=>{r.setSize(440,440);const g=mk(ITEMS[k][3]),u=W.shot(g);g.dispose();r.setSize(150,150);return u};
  W.thumb=k=>{if(W.thumbs[k])return W.thumbs[k];const g=geos[k]||mk(ITEMS[k][3]);W.thumbs[k]=W.shot(g);if(!geos[k])g.dispose();return W.thumbs[k]};
}
W.setHero=l=>{
  hero.clear();const p=heroParts(l),M=g=>{const m=new THREE.Mesh(g,mat);m.castShadow=true;return m};
  heroBody=new THREE.Group();const t=tall=l.build?.17:0,head=M(p.head),body=M(p.body);head.position.y=t?.89:.66;if(t){head.scale.setScalar(.79);body.scale.set(.95,1.1,.95);body.position.y=t-.03}heroBody.add(head,body);
  arms=[-1,1].map(s=>{const m=M(p.arm);m.position.set(s*.2,t?.86:.64,0);if(t)m.scale.y=1.2;m.rotation.z=s*.55;heroBody.add(m);return m});legs=[-1,1].map(s=>{const m=M(p.leg);m.position.set(s*.13,.24+t,0);if(t)m.scale.y=1.7;hero.add(m);return m});
  hero.add(heroBody);hero.scale.setScalar(1.05);W.face=W.shot(p.head,true);
  if(house)scene.remove(house);house=new THREE.Mesh(mk(M=>{const r=LOOK.roof[l.roof];M.b(3,1.5,2.4,'#fff1d6',0,.12,0);M.b(3.2,.2,2.6,stone);for(const x of[-1.45,1.45])for(const z of[-1.15,1.15])M.b(.18,1.6,.18,wood,x,.1,z);
    for(const s of[-1,1])for(let i=0;i<4;i++)M.b(3.5,.14,.62,r,0,2.52-i*.32,s*(.24+i*.4),{rx:s*.67});M.c(.12,.12,3.55,r,0,.87,0,{rz:Math.PI/2});
    const g=new THREE.CylinderGeometry(1.25,1.25,3,3);g.rotateX(Math.PI/2);g.rotateZ(Math.PI);g.rotateY(Math.PI/2);g.scale(1,.8,1.08);const t=g.toNonIndexed();t.computeVertexNormals();M.add(t,'#fff1d6',0,1.52,0);
    M.b(.72,1.1,.1,wood,0,.18,1.2,{},.12);M.s(.05,sun,.23,.72,1.28);M.c(.13,.13,.04,'#bfe8f5',0,1,1.26,{rx:Math.PI/2});for(const x of[-.98,.98]){M.b(.62,.62,.08,'#fff',x,.72,1.2);M.b(.48,.48,.1,'#a8def0',x,.79,1.2);M.b(.05,.48,.13,'#fff',x,.79,1.2);M.b(.48,.05,.13,'#fff',x,1,1.2);M.b(.7,.16,.2,wood,x,.52,1.32);for(const o of[-.2,0,.2])M.s(.09,[red,sun,pink][Math.round(o*5)+1],x+o,.74,1.34)}
    M.b(.4,.9,.4,'#c98a6b',.95,2,-.5);M.b(.5,.12,.5,stone,.95,2.85,-.5);M.b(1,.1,.5,'#cfc9ba',0,0,1.55)}),mat);house.castShadow=house.receiveShadow=true;house.position.set(HOUSE.x,0,HOUSE.z);house.visible=!indoor;scene.add(house);
};
W.setIsland=r=>{
  R=r;ground.children.slice().forEach(m=>{ground.remove(m);m.geometry.dispose()});
  const g=new THREE.Mesh(polar([()=>0,e=>e*.4,e=>e*.75,e=>e-.35,e=>e-.08,e=>e+.02],[0,0,0,0,-.05,-.3]),grassM),s=new THREE.Mesh(polar([e=>e-.6,e=>e+.9,e=>e+2.1,e=>e+4],[-.1,-.26,-.52,-1.2]),sandM);g.receiveShadow=s.receiveShadow=true;
  foam=new THREE.Mesh(polar([e=>e+1.75,e=>e+2.15],[-.47,-.47]),foamM);ground.add(g,s,foam);
  const o=[];for(let i=0;i<R*2.4;i++){const a=i*2.399,d=edge(a)+.4+(i%4)*.22;o.push([Math.cos(a)*d,Math.sin(a)*d,i])}
  const m=new THREE.Mesh(mk(M=>o.forEach(([x,z,i])=>i%3?M.s(.09+(i%4)*.04,i%2?'#d5cdbb':'#c3bcab',x,-.18,z,{sy:.6}):M.star(.13,.04,i%2?'#f59a7e':'#ffd0c0',x,-.15,z,{rx:-Math.PI/2}))),mat);ground.add(m);
};
W.setPlaced=list=>{
  placed=list;if(act&&!list.includes(act.p))W.up(true);if(goal&&!list.includes(goal))goal=null;placedG.forEach(m=>{scene.remove(m);m.dispose()});placedG=[];const by={},d=new THREE.Object3D();
  /* 구역별로 묶어서 화면 밖의 구역은 그리지 않습니다 */
  list.forEach((p,i)=>{if(!p.hide&&!(act?.parts&&act.p===p)&&ITEMS[p.k])(by[p.k+'|'+Math.floor(p.x/16)+'|'+Math.floor(p.z/16)]??=[]).push(i)});
  for(const b in by){const k=b.split('|')[0],ix=by[b],m=new THREE.InstancedMesh(itemGeo(k),mat,ix.length);ix.forEach((i,j)=>{const p=list[i];d.position.set(p.x,0,p.z);d.rotation.y=p.r*Math.PI/2;d.updateMatrix();m.setMatrixAt(j,d.matrix)});m.castShadow=!FLAT.has(k);m.receiveShadow=ITEMS[k][2]===0;m.userData.ix=ix;m.computeBoundingSphere();m.visible=!closeUp;scene.add(m);placedG.push(m)}
};
/* ---------- 내 방 ---------- */
function vis(){for(const m of[ground,water,far,house])if(m)m.visible=!indoor;if(room)room.visible=indoor;friends.forEach(f=>f.g.visible=!indoor&&!closeUp);eggs.forEach(e=>e.visible=!indoor&&!closeUp);placedG.forEach(m=>m.visible=!closeUp)}
const WALLTEX=[
  (g,s)=>{g.fillStyle='#fff3da';g.fillRect(0,0,s,s);g.fillStyle='#fbe3b8';for(let i=0;i<4;i++)g.fillRect(i*s/4,0,s/8,s)},
  (g,s)=>{g.fillStyle='#c3e8f8';g.fillRect(0,0,s,s);g.fillStyle='#fff';for(const[x,y]of[[.28,.3],[.74,.76]])for(const[a,b,r]of[[0,0,.09],[-.1,.03,.065],[.1,.03,.065],[.03,-.05,.07]]){g.beginPath();g.arc((x+a)*s,(y+b)*s,r*s,0,7);g.fill()}},
  (g,s)=>{g.fillStyle='#ffdfe8';g.fillRect(0,0,s,s);g.fillStyle='#fff';for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.beginPath();g.arc((i+.25+(j%2)*.5)*s/4,(j+.5)*s/4,s*.035,0,7);g.fill()}},
  (g,s)=>{g.fillStyle='#d3f0e5';g.fillRect(0,0,s,s);stars(g,s,'#fff',[[.25,.25,.09],[.75,.75,.09],[.75,.25,.045],[.25,.75,.045]])},
  (g,s)=>{g.fillStyle='#e6f0cf';g.fillRect(0,0,s,s);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#a9cf8b':'#c3dea6';g.beginPath();g.ellipse((i+.5)*s/4,(j+.5)*s/4,s*.075,s*.033,(i+j)%2?.8:-.8,0,7);g.fill()}},
  (g,s)=>{g.fillStyle='#4a5a9c';g.fillRect(0,0,s,s);stars(g,s,'#ffe48a',[[.2,.3,.07],[.7,.2,.05],[.5,.65,.08],[.85,.8,.05],[.15,.85,.04]])}];
const FLOORTEX=[
  (g,s)=>{for(let i=0;i<4;i++){g.fillStyle=['#dca96f','#d39c60','#e1b17b','#d6a267'][i];g.fillRect(0,i*s/4,s,s/4);g.fillStyle='#bd8850';g.fillRect(0,i*s/4,s,3);g.fillRect((i%2?.25:.72)*s,i*s/4,3,s/4)}},
  (g,s)=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#fff':'#a9d9e6';g.fillRect(i*s/2,j*s/2,s/2,s/2)}},
  (g,s)=>{g.fillStyle='#f6b9ca';g.fillRect(0,0,s,s);g.fillStyle='#f9c8d6';for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2){g.beginPath();g.arc((i+.5)*s/8,(j+.5)*s/8,s*.03,0,7);g.fill()}},
  (g,s)=>{g.fillStyle='#8fcf72';g.fillRect(0,0,s,s);g.fillStyle='#82c265';for(let i=0;i<30;i++){g.beginPath();g.arc((i*197)%s,(i*131)%s,s*.03,0,7);g.fill()}},
  (g,s)=>{g.fillStyle='#a8cdee';g.fillRect(0,0,s,s);g.fillStyle='#b8d8f3';for(let i=0;i<4;i++)g.fillRect(i*s/4,0,s/8,s)}];
function stars(g,s,c,l){g.fillStyle=c;for(const[x,y,r]of l){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,k=(i%2?.45:1)*r*s;g.lineTo(x*s+Math.cos(a)*k,y*s+Math.sin(a)*k)}g.fill()}}
/* 상점에 보여 줄 벽지와 바닥 그림 */
const swatches={};W.swatch=(k,i)=>swatches[k+i]??=(()=>{const c=document.createElement('canvas');c.width=c.height=128;(k==='wall'?WALLTEX:FLOORTEX)[i](c.getContext('2d'),128);return c.toDataURL()})();
W.style=(wall,floor)=>{
  if(room){scene.remove(room);room.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.material!==mat){m.material.map?.dispose();m.material.dispose()}}})}
  room=new THREE.Group();walls=[];exits=[];if(ins?.kind==='park')return park();const big=ins?.kind==='castle',H=ins?.h||3.4,ft=canvasTex(256,FLOORTEX[floor]||FLOORTEX[0]);ft.repeat.set(RW,RD);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(RW*2,RD*2),new THREE.MeshLambertMaterial({map:ft}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;
  const base=new THREE.Mesh(mk(M=>{M.b(RW*2+.3,.4,RD*2+.3,wood,0,-.42,0);M.b(2.6,.36,1.3,wood,0,-.4,RD+.7)}),mat),door=new THREE.Mesh(mk(M=>{M.b(1.9,.05,.85,'#5cb87a',0,-.03,RD+.72);M.star(.22,.02,'#fff',0,.03,RD+.72,{rx:-Math.PI/2})}),mat);
  room.add(fl,base,door);exits.push(door);
  const night=TIME().sky,win=(M,x)=>{M.b(1.7,1.5,.08,'#fff',x,1.15,.04);M.b(1.46,1.26,.1,night,x,1.27,.05);M.b(.07,1.26,.14,'#fff',x,1.27,.05);M.b(1.46,.07,.14,'#fff',x,1.86,.05);M.b(1.9,.1,.26,'#fff',x,1.06,.1);for(const s of[-1,1])M.b(.34,1.6,.1,'#f7a3bd',x+s*.86,1.1,.12);M.c(.035,.035,2.3,wood,x,1.6,.14,{rz:Math.PI/2})};
  /* 성: 기둥, 높은 창문, 깃발 */
  const post=(M,x)=>{M.c(.3,.34,H-.5,'#efe6d6',x,.25,.3);M.b(.86,.28,.86,'#d9cdb8',x,0,.3);M.b(.8,.28,.8,'#d9cdb8',x,H-.3,.3)},arch=(M,x)=>{M.b(1.5,2.2,.08,'#d9cdb8',x,1.1,.04);M.c(.75,.75,.08,'#d9cdb8',x,3.26,.04,{rx:Math.PI/2});M.b(1.2,2.2,.1,night,x,1.2,.05);M.c(.6,.6,.1,night,x,3.35,.05,{rx:Math.PI/2});M.b(.06,2.7,.14,'#d9cdb8',x,1.2,.06);M.b(1.2,.06,.14,'#d9cdb8',x,2.3,.06)},
    flag=(M,x,c)=>{M.c(.04,.04,1.3,sun,x,H-1.35,.16,{rz:Math.PI/2});M.b(1,1.9,.06,c,x,H-2.6,.14);M.star(.28,.05,sun,x,H-1.6,.2)};
  (big?[[RW*2,0,-RD,0,M=>{for(const x of[-9.9,-4.9,4.9,9.9])post(M,x);for(const x of[-7.4,-2.6,2.6,7.4])arch(M,x);flag(M,0,red)}],[RD*2,-RW,0,Math.PI/2,M=>{for(const x of[-3,3])post(M,x);arch(M,0);flag(M,-5.4,blue);flag(M,5.4,'#9b7fd1')}],[RD*2,RW,0,-Math.PI/2,M=>{for(const x of[-3,3])post(M,x);arch(M,0);flag(M,-5.4,'#6cbf7b');flag(M,5.4,pink)}],[RW*2,0,RD,Math.PI,()=>{}]]
  :[[RW*2,0,-RD,0,M=>{win(M,-RW*.47);win(M,RW*.47)}],[RD*2,-RW,0,Math.PI/2,M=>{M.b(1.3,1,.07,wood,0,1.4,.04);M.b(1.1,.8,.08,'#bfe8f5',0,1.5,.05);M.s(.4,'#7cc566',-.15,1.6,.07,{sy:.45,sz:.1});M.s(.13,sun,.3,2.1,.08,{sz:.3})}],
   [RD*2,RW,0,-Math.PI/2,M=>{M.star(.34,.06,sun,-1.2,2,.08);M.star(.2,.05,pink,-.4,1.6,.08);M.star(.24,.05,blue,.5,2.1,.08)}],[RW*2,0,RD,Math.PI,()=>{}]]).forEach(([w,x,z,ry,f])=>{
    const g=new THREE.Group(),t=canvasTex(256,WALLTEX[wall]||WALLTEX[0]);t.repeat.set(w/2.2,H/2.2);const p=new THREE.Mesh(new THREE.PlaneGeometry(w,H),new THREE.MeshLambertMaterial({map:t}));p.position.y=H/2;p.receiveShadow=true;
    g.add(p,new THREE.Mesh(mk(M=>{M.b(w,.24,.07,'#fff',0,0,.03);M.b(w+.2,.12,.16,'#fff',0,H,0);f(M)}),mat));g.position.set(x,0,z);g.rotation.y=ry;g.userData.n=[Math.sin(ry),Math.cos(ry)];walls.push(g);room.add(g)});
  room.visible=indoor;scene.add(room);
};
/* 야구장 안: 넓은 운동장과 관중석. 하늘이 보입니다 */
function park(){
  const w=RW*2,d=RD*2,hz=RD-2.4,B=5.4,t=canvasTex(1024,(g,s)=>{
    g.scale(s/w,s/d);g.translate(RW,RD);for(let i=0;i<12;i++){g.fillStyle=i%2?'#78c566':'#6bb95a';g.fillRect(-RW+i*w/12,-RD,w/12+.02,d)}
    const dia=(k,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,hz+k*.9);g.lineTo(B+k,hz-B);g.lineTo(0,hz-B*2-k);g.lineTo(-B-k,hz-B);g.fill()},dot=(x,z,q,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,z,q,0,7);g.fill()};
    dia(1.5,'#dca56c');dia(-1.3,'#7fcd6d');dot(0,hz,1.5,'#dca56c');dot(0,hz-B,.95,'#dca56c');
    g.strokeStyle='#fff';g.lineWidth=.12;g.beginPath();g.moveTo(-RW,hz-RW);g.lineTo(0,hz);g.lineTo(RW,hz-RW);g.stroke();for(const x of[-1,1])g.strokeRect(x*.95-.4,hz-.8,.8,1.6);
    g.fillStyle='#fff';g.fillRect(-.3,hz-B-.09,.6,.18);for(const[x,z]of[[B,hz-B],[0,hz-B*2],[-B,hz-B]]){g.save();g.translate(x,z);g.rotate(Math.PI/4);g.fillRect(-.28,-.28,.56,.56);g.restore()}
    g.beginPath();g.moveTo(-.3,hz-.3);g.lineTo(.3,hz-.3);g.lineTo(.3,hz);g.lineTo(0,hz+.3);g.lineTo(-.3,hz);g.fill()});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshLambertMaterial({map:t}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;
  const base=new THREE.Mesh(mk(M=>{M.b(w+7,.4,d+3.6,'#aeb8b0',0,-.44,-1.6);M.b(2.6,.36,1.3,wood,0,-.4,RD+.7)}),mat),door=new THREE.Mesh(mk(M=>{M.b(1.9,.05,.85,'#5cb87a',0,-.03,RD+.72);M.star(.22,.02,'#fff',0,.03,RD+.72,{rx:-Math.PI/2})}),mat);
  room.add(fl,base,door);exits.push(door);const wear=[red,sun,'#ffffff',blue,'#f59a3c',pink,'#6cbf7b'],skin=['#ffd9b8','#f2c199','#d99a6c'];
  const crowd=(M,len)=>{M.b(len,.85,.14,'#2f7d58',0,0,-.07);M.b(len,.1,.18,sun,0,.85,-.07);for(let i=0;i<3;i++){const y=.45+i*.6,z=-.65-i*1;M.b(len,y,1,i%2?'#5a98d8':'#3f7fc4',0,0,z,{},.03);const n=Math.floor(len/.95);for(let j=0;j<n;j++){if((j*7+i*5)%6===0)continue;const x=(j+.5-n/2)*.95;M.raw(new THREE.CylinderGeometry(.13,.2,.42,7),wear[(j*3+i*2)%7],x,y+.21,z);M.raw(new THREE.SphereGeometry(.17,8,6),skin[(j+i)%3],x,y+.56,z);M.raw(new THREE.SphereGeometry(.18,8,4,0,Math.PI*2,0,1.5),wear[(j*5+i)%7],x,y+.6,z)}}};
  for(const[len,x,z,ry]of[[w,0,-RD,0],[d,-RW,0,Math.PI/2],[d,RW,0,-Math.PI/2]]){
    const g=new THREE.Group(),m=new THREE.Mesh(mk(M=>{crowd(M,len);if(!ry){M.b(6.4,2.5,.3,'#3a3f45',0,3.3,-3.4);for(const q of[-2.6,2.6])M.c(.12,.12,3.4,'#c9d2d6',q,0,-3.4)}for(const q of[-len/2+.4,len/2-.4]){M.c(.09,.13,5.6,'#c9d2d6',q,0,-3.3);M.b(1.7,1,.16,'#ffffff',q,5.3,-3.2);for(let i=0;i<6;i++)M.s(.19,'#fff3b0',q-.5+i%3*.5,5.55+(i>2)*.45,-3.1,{sz:.5})}}),mat);m.castShadow=true;g.add(m);
    if(!ry){const b=new THREE.Mesh(new THREE.PlaneGeometry(6,2.1),new THREE.MeshBasicMaterial({map:canvasTex(512,(c,s)=>{c.fillStyle='#24413a';c.fillRect(0,0,s,s);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe58a';c.save();c.scale(.36,1);c.font='800 170px sans-serif';c.fillText('⚾ 야구장 ⚾',s/2/.36,s*.32);c.fillStyle='#fff';c.fillText('우리 팀 화이팅!',s/2/.36,s*.72);c.restore()})}));b.position.set(0,4.55,-3.22);g.add(b)}
    g.position.set(x,0,z);g.rotation.y=ry;g.userData.n=[Math.sin(ry),Math.cos(ry)];walls.push(g);room.add(g)}
  room.visible=indoor;scene.add(room);
}
/* inner: 들어간 건물의 안쪽 정보(없으면 내 방), from: 나온 건물. 나오면 그 건물 문 앞에 섭니다 */
W.enter=(v,wall,floor,inner,from)=>{W.up(true);indoor=v;ins=v&&inner||null;RW=ins?.w||5.5;RD=ins?.d||4.5;closeUp=false;target=null;ghost&&W.ghost(null);if(v)W.style(wall,floor);pos.set(0,0,v?RD-1.5:-.8);hd=0;if(!v&&from){hd=from.r*Math.PI/2;const q=ITEMS[from.k][2]+.8;pos.set(from.x+Math.sin(hd)*q,0,from.z+Math.cos(hd)*q)}look.set(pos.x,.8,v?1.2:pos.z);yaw=0;goalYaw=null;wantDist=dist=v?Math.min(23,14*RW/5.5):12;light();vis()};
const tex=(st,sp)=>texs[st+'-'+sp]??=(()=>{const t=new THREE.TextureLoader().load(ART[st+'-'+sp]);t.colorSpace=THREE.SRGBColorSpace;return t})();
const blobM=()=>new THREE.MeshBasicMaterial({color:'#1d3a1c',transparent:true,opacity:.22,depthWrite:false});
function spriteOf(st,f,h){const g=new THREE.Group(),s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(st,f.sp),alphaTest:.35,color:f.shiny?'#ffe08a':'#fff'}));s.center.set(.5,.03);s.scale.set(h,h,1);const b=new THREE.Mesh(new THREE.CircleGeometry(h*.26,20),blobM());b.rotation.x=-Math.PI/2;b.position.y=.025;g.add(s,b);g.userData={s,h};scene.add(g);return g}
/* 친구들은 주인공 근처에서 놉니다 */
const spot=()=>{for(let i=0;i<60;i++){const a=Math.random()*6.283,r=2.5+Math.random()*8,x=pos.x+Math.cos(a)*r,z=pos.z+Math.sin(a)*r;if(free(x,z,.5))return new V3(x,0,z)}return new V3(0,0,3)};
W.setFriends=list=>{
  friends.slice(list.length).forEach(f=>scene.remove(f.g));
  friends=list.map((f,i)=>{const o=friends[i],same=o&&o.d.sp===f.sp&&o.d.stage===f.stage&&o.d.shiny===f.shiny;if(same){o.d=f;return o}if(o)scene.remove(o.g);const g=spriteOf(f.stage,f,[0,1.15,1.4,1.6][f.stage]);g.position.copy(o?o.g.position:spot());return{g,d:f,to:null,wait:Math.random()*3,t:Math.random()*9}});vis();
};
W.setEggs=list=>{eggs.forEach(e=>scene.remove(e));eggs=list.map((e,i)=>{const g=spriteOf(0,e,1.05);g.position.set(2.7+i%2*1.1,0,-1.1+Math.floor(i/2)*1.1);return g});vis()};
/* 놓을 수 있는 자리인지 */
W.valid=(k,x,z,skip=-1)=>{
  const s=ITEMS[k][1],h=s/2;for(const[a,b]of[[-h,-h],[h,-h],[-h,h],[h,h]])if(!land(x+a,z+b,.15))return false;
  const hit=(X,Z,S)=>Math.abs(x-X)<(s+S)/2-.05&&Math.abs(z-Z)<(s+S)/2-.05;
  if(!indoor&&hit(HOUSE.x,HOUSE.z,HOUSE.s))return false;return!placed.some((p,i)=>i!==skip&&!p.hide&&ITEMS[p.k]&&FLAT.has(p.k)===FLAT.has(k)&&hit(p.x,p.z,ITEMS[p.k][1]));
};
const snap=(k,v)=>ITEMS[k][1]%2?Math.round(v):Math.floor(v)+.5;
W.near=(k,skip)=>{for(let r=1.4;r<R;r+=.7)for(let i=0;i<12;i++){const a=i/12*6.283+Math.PI/2,x=snap(k,pos.x+Math.cos(a)*r),z=snap(k,pos.z+Math.sin(a)*r);if(W.valid(k,x,z,skip))return[x,z]}return null};
W.ghost=(k,x,z,r=0,skip=-1)=>{if(ghost)scene.remove(ghost.m);ghost=null;ring.visible=false;if(!k)return;const m=new THREE.Mesh(itemGeo(k),mat);m.castShadow=true;scene.add(m);ghost={k,x,z,r,skip,m};ring.scale.setScalar(ITEMS[k][1]);moveGhost(x,z)};
function moveGhost(x,z){if(!ghost)return;ghost.x=snap(ghost.k,x);ghost.z=snap(ghost.k,z);ghost.ok=W.valid(ghost.k,ghost.x,ghost.z,ghost.skip);ring.position.x=ghost.x;ring.position.z=ghost.z;ring.visible=true;ring.material.color.set(ghost.ok?'#fff7a8':'#ff4d3d');W.on.ghost?.(ghost.ok)}
W.turn=()=>{if(ghost)ghost.r=(ghost.r+1)%4};
W.got=()=>ghost&&{k:ghost.k,x:ghost.x,z:ghost.z,r:ghost.r,ok:ghost.ok};
W.deco=v=>{W.up(true);deco=v;target=null;if(v){wantDist=Math.max(wantDist,15)}else{W.ghost(null);wantDist=12}};
W.closet=v=>{if(v)W.up(true);closeUp=v;vis();if(v)target=null;if(v){goalYaw=0;hd=0}};
W.inset=(x,y)=>{inset=[x,y]};
W.cheer=()=>{cheer=1.6};
W.screen=i=>{const f=friends[i];if(!f)return null;const v=f.g.position.clone();v.y+=f.g.userData.h*1.02;v.project(cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]};
W.visit=i=>{const f=friends[i];if(!f)return;W.up(true);f.wait=6;f.to=null;const p=f.g.position;if(pos.distanceTo(p)>9){pos.set(p.x+.2,0,p.z+4);look.copy(pos)}target=p.clone().add(new V3(.2,0,1.1));stuck=0};
W.home=()=>{W.up(true);if(pos.length()>9){pos.set(1,0,2.5);look.copy(pos)}target=new V3(2.6,0,.8);stuck=0};
W.info=()=>({pos:pos.toArray(),R,dist,placed:placed.length,friends:friends.map(f=>f.g.position.toArray()),calls:ren.info.render.calls,tris:ren.info.render.triangles});

/* ---------- 앉기, 눕기, 타기 ----------
   무엇을 어떻게 쓰는지는 items.js의 USE에 있습니다. act: 지금 쓰는 물건. 탈것은 잠깐 빌려 타는 것이라 내리면 제자리로 돌아갑니다 */
let zz=[];const Q=THREE.Quaternion,AX={x:new V3(1,0,0),y:new V3(0,1,0),z:new V3(0,0,1)},qa=(a,v)=>new Q().setFromAxisAngle(AX[a],v);
const useOf=k=>USE[k]||USE[k.split('_')[0]]||(!indoor&&insideOf(k)?{m:'in'}:undefined);
const reach=p=>Math.max(.3,ITEMS[p.k][2]);
const part=(k,only)=>{const m=new THREE.Mesh(mk(ITEMS[k][3],only),mat);m.castShadow=true;return m};
W.sitting=()=>act&&{k:act.p.k,m:act.u.m};
W.use=p=>{
  const u=p&&placed.includes(p)&&!deco&&!closeUp&&useOf(p.k);if(!u||u.m==='in')return false;W.up(true);target=goal=null;
  const c=Math.cos(p.r*Math.PI/2),s=Math.sin(p.r*Math.PI/2),far=([x,,z])=>Math.hypot(p.x+x*c+z*s-pos.x,p.z-x*s+z*c-pos.z),seat=[...u.at].sort((a,b)=>far(a)-far(b))[0];
  act={p,u,seat,t:0,h:p.r*Math.PI/2+(u.front==='x'?Math.PI/2:0),up:0,f:hero.position.clone(),fq:hero.quaternion.clone(),fs:hero.scale.x,out:pos.clone(),parts:null,g:new THREE.Group()};
  if(u.m==='drive'){act.parts=[part(p.k)];pos.set(p.x,0,p.z)}
  else if(u.wheel)act.parts=[part(p.k,n=>n<4),part(p.k,n=>n>3&&n<15),...Array.from({length:8},(_,i)=>part(p.k,n=>n>14&&(n-15>>1)===i))];
  else if(u.mv)act.parts=u.mv.from?[part(p.k,n=>n<u.mv.from),part(p.k,n=>n>=u.mv.from)]:[part(p.k)];
  if(act.parts){act.g.add(...act.parts);scene.add(act.g);W.setPlaced(placed)}
  W.on.use?.(p.k,u.m);return true;
};
W.up=quiet=>{
  goal=null;if(!act)return;const a=act;act=null;zz.forEach(m=>m.visible=false);if(a.parts){scene.remove(a.g);a.parts.forEach(m=>m.geometry.dispose());if(placed.includes(a.p))W.setPlaced(placed)}
  if(a.u.m!=='drive'){pos.copy(a.out);if(a.exit&&free(a.exit.x,a.exit.z,.22))pos.copy(a.exit)}else hd=a.h;
  target=goal=null;hero.scale.setScalar(1.05);drop=quiet?null:{f:hero.position.clone(),t:0};W.on.up?.(a.p.k,a.u.m,quiet);
};
const smooth=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
function pose(n,t,moving){
  const w=Math.sin(tm*2)*.04;legs.forEach((l,i)=>{const s=i?1:-1;
    if(n==='sit')l.rotation.set(-1.42+Math.sin(tm*2.6+i*2)*.1,0,s*.08);else if(n==='strad')l.rotation.set(-.35,0,s*.85);else if(n==='hang')l.rotation.set(Math.sin(tm*4+i*3)*.35,0,s*.1);else l.rotation.set(0,0,s*.06);
    const a=arms[i];if(n==='sit')a.rotation.set(-.7,0,s*.3);else if(n==='strad')a.rotation.set(-1.2+w,0,s*.12);else if(n==='hang'||n==='jump')a.rotation.set(0,0,s*2.85);else a.rotation.set(0,0,s*(n==='lie'?.35:.5))});
  if(cheer>0&&n!=='lie')arms.forEach((a,i)=>a.rotation.set(0,0,i?2.6:-2.6));
  heroBody.position.y=n==='lie'?0:Math.sin(tm*2.2)*.012;heroBody.rotation.z=moving?Math.sin(tm*9)*.02:0;
}
function using(dt,moving){
  const a=act,u=a.u,p=a.p,t=a.t+=dt,[sx,sy,sz,sr=0]=a.seat,T=new V3(sx,sy,sz),q=qa('y',sr),k=1.05*(u.k||1);let ps=u.pose||(u.m==='lie'?'lie':'sit');
  const P=new V3(p.x,0,p.z),B=qa('y',p.r*Math.PI/2);
  if(u.m==='drive'){
    const sea=!indoor&&u.sea&&!land(pos.x,pos.z,.2),high=u.fly?(indoor?1.1:3.3)*smooth(Math.min(1,Math.max(0,t-.5)/1.6)):sea?-.42:0;a.up+=(high-a.up)*Math.min(1,dt*5);
    const bob=u.fly||sea?Math.sin(tm*1.8)*.08:moving?Math.abs(Math.sin(tm*11))*.035:0;P.set(pos.x,a.up+bob,pos.z);B.copy(qa('y',a.h-(u.front==='x'?Math.PI/2:0)));
    a.lean=mix(a.lean||0,moving?1:0,Math.min(1,dt*4));if(u.fly)B.premultiply(new Q().setFromAxisAngle(new V3(Math.cos(a.h),0,-Math.sin(a.h)),a.lean*.12));
    const m=a.parts[0];m.position.set(0,u.lift||0,0);if(u.lay){m.rotation.x=Math.PI/2;m.position.set(0,.35,-.7)}
    q.copy(qa('y',u.front==='x'?Math.PI/2:0));
  }else if(u.wheel){
    const w=t*.45,c=w-Math.PI/2;a.parts[1].position.set(0,1.8,0).sub(new V3(0,1.8,0).applyQuaternion(qa('z',w)));a.parts[1].quaternion.copy(qa('z',w));
    for(let i=0;i<8;i++){const o=i*Math.PI/4;a.parts[i+2].position.set((Math.cos(o+w)-Math.cos(o))*1.35,(Math.sin(o+w)-Math.sin(o))*1.35,0)}T.set(Math.cos(c)*1.35,1.8+Math.sin(c)*1.35-.02,.02);
  }else if(u.mv){
    const v=u.mv,r=qa(v.ax,v.f(Math.max(0,t-.4))),pv=new V3(0,v.pv||0,0),m=a.parts[a.parts.length-1];m.quaternion.copy(r);m.position.copy(pv).sub(pv.clone().applyQuaternion(r));T.sub(pv).applyQuaternion(r).add(pv);q.premultiply(r);
  }else if(u.jump){const j=Math.abs(Math.sin(Math.max(0,t-.45)*3));T.y+=j*1.5;ps=j>.15?'jump':'stand';if(u.jump&&Math.floor(Math.max(0,t-.45)*3/Math.PI)%4===3)q.multiply(qa('y',Math.max(0,t-.45)*6))}
  else if(u.slide){
    const e=Math.max(0,t-.9);if(e<=0)T.set(0,1.1,-.5);else{const w=Math.min(1,e*e*1.1);T.set(0,mix(1.08,.16,w),mix(-.35,.85,w))}ps=e>0&&e<1?'hang':'sit';
    if(e>1.3){a.exit=new V3(0,0,1.35).applyQuaternion(B).add(P).setY(0);hd=p.r*Math.PI/2;return W.up()}
  }
  a.g.position.copy(P);a.g.quaternion.copy(B);
  if(ps==='lie'){q.multiply(qa('x',-Math.PI/2));T.y+=.3}else if(ps==='sit'||ps==='strad')T.y-=(.18+tall)*k;
  T.applyQuaternion(B).add(P);q.premultiply(B);
  const e=smooth(Math.min(1,t/.45));hero.position.lerpVectors(a.f,T,e);hero.position.y+=Math.sin(e*Math.PI)*.45;hero.quaternion.copy(a.fq).slerp(q,e);hero.scale.setScalar(mix(a.fs,k,e));pose(ps,t,moving);
  zz.forEach((m,i)=>{const w=(tm*.45+i/3)%1;m.visible=ps==='lie'&&t>.8;if(m.visible){const h=hero.localToWorld(new V3(0,1.05,.45));m.position.set(h.x+.25+w*.5,h.y+.2+w*1.1,h.z);m.scale.setScalar(.22+w*.3);m.material.opacity=Math.sin(w*Math.PI)}});
}
const arrive=()=>{const p=goal;goal=target=null;const u=useOf(p.k);if(u.m==='in')return W.on.inside?.(p);u.m==='sit'||u.m==='lie'?W.use(p):W.on.ask?.(p.k,()=>W.use(p))};

/* D: 지금 타고 다니는 탈것. 하늘과 바다에서는 섬 밖으로도 조금 나갈 수 있습니다 */
function free(x,z,r,D){if(!land(x,z,D&&!indoor&&(D.u.fly||D.u.sea)?-9:.3))return false;if(D?.u.fly)return true;if(!indoor&&Math.abs(x-HOUSE.x)<1.75+r&&Math.abs(z-HOUSE.z)<1.4+r)return false;return!placed.some(p=>{const s=ITEMS[p.k]?.[2];return s&&p!==D?.p&&!p.hide&&Math.hypot(x-p.x,z-p.z)<s+r})}
function slide(p,dx,dz,r,D){if(free(p.x+dx,p.z+dz,r,D)){p.x+=dx;p.z+=dz;return true}const l=Math.hypot(dx,dz);for(const a of[.6,-.6,1.1,-1.1,1.55,-1.55]){const c=Math.cos(a),s=Math.sin(a),x=dx*c-dz*s,z=dx*s+dz*c;if(free(p.x+x,p.z+z,r,D)){p.x+=x;p.z+=z;return l>0}}return false}
function tick(dt){
  tm+=dt;const D=act?.u.m==='drive'?act:null;
  if(!free(pos.x,pos.z,.1,D)){for(let r=.3;r<R;r+=.3){let ok=false;for(let i=0;i<14;i++){const a=i/14*6.283+1.57,x=pos.x+Math.cos(a)*r,z=pos.z+Math.sin(a)*r;if(free(x,z,.25,D)){pos.x=x;pos.z=z;ok=true;break}}if(ok)break}}
  let walking=false;
  if(goal&&Math.hypot(goal.x-pos.x,goal.z-pos.z)<reach(goal)+.5)arrive();
  if(target){const dx=target.x-pos.x,dz=target.z-pos.z,d=Math.hypot(dx,dz),v=Math.min(d,dt*(D?D.u.fly?9:7.5:d>5?8.5:4.5));
    if(d<.1||stuck>.5){target=null;if(goal){if(Math.hypot(goal.x-pos.x,goal.z-pos.z)<reach(goal)+2)arrive();else goal=null}}else{const ox=pos.x,oz=pos.z;slide(pos,dx/d*v,dz/d*v,D?.3:.22,D);walking=true;if(Math.hypot(target.x-pos.x,target.z-pos.z)>d-v*.25)stuck+=dt;else stuck=Math.max(0,stuck-dt);const a=Math.atan2(pos.x-ox,pos.z-oz);if(Math.hypot(pos.x-ox,pos.z-oz)>1e-4){let q=a-(D?D.h:hd);q=Math.atan2(Math.sin(q),Math.cos(q));if(D)D.h+=q*Math.min(1,dt*6);else hd+=q*Math.min(1,dt*12)}}}
  marker.material.opacity=Math.max(0,marker.material.opacity-dt*1.3);marker.scale.setScalar(1.6-marker.material.opacity*.6);
  if(act&&heroBody){cheer=Math.max(0,cheer-dt);using(dt,walking)}
  else hero.rotation.set(0,hd,0),hero.position.copy(pos);
  if(heroBody&&!act){legs.forEach(l=>l.rotation.set(0,0,0));walkT+=dt*(walking?11:0);const s=walking?Math.sin(walkT):0;legs[0].rotation.x=s*.8;legs[1].rotation.x=-s*.8;cheer=Math.max(0,cheer-dt);
    if(cheer>0){hero.position.y=Math.abs(Math.sin(cheer*7))*.45;arms[0].rotation.set(0,0,-2.6);arms[1].rotation.set(0,0,2.6)}else{arms[0].rotation.set(-s*.8,0,-.5);arms[1].rotation.set(s*.8,0,.5)}
    heroBody.position.y=walking?Math.abs(Math.cos(walkT))*.05:Math.sin(tm*2.2)*.012;heroBody.rotation.z=walking?s*.04:0;
    if(drop){drop.t+=dt;const e=Math.min(1,drop.t/.35);if(e>=1)drop=null;else{const y=hero.position.y;hero.position.lerpVectors(drop.f,hero.position,smooth(e));hero.position.y+=Math.sin(e*Math.PI)*.3}}}
  if(!indoor)for(const f of friends){f.t+=dt;if(f.wait<=0&&wantDist<25&&f.g.position.distanceTo(pos)>26){f.g.position.copy(spot());f.to=null}const p=f.g.position,s=f.g.userData.s,h=f.g.userData.h;let hop=0;if(f.wait>0)f.wait-=dt;else{f.to??=spot();const dx=f.to.x-p.x,dz=f.to.z-p.z,d=Math.hypot(dx,dz),v=dt*1.1;if(d<.2||!slide(p,dx/d*v,dz/d*v,.3)||(f.lim=(f.lim||0)+dt)>9){f.to=null;f.lim=0;f.wait=2+Math.random()*5}hop=Math.abs(Math.sin(f.t*6))*.13}
    if(!free(p.x,p.z,.05))p.copy(spot());s.position.y=hop;const q=Math.sin(f.t*2.4)*.018;s.scale.set(h*(1-q),h*(1+q),1)}
  eggs.forEach((g,i)=>{g.userData.s.material.rotation=Math.sin(tm*9)*.09*Math.max(0,Math.sin(tm*1.4+i))});
  if(ghost){ghost.m.position.set(ghost.x,.12+Math.sin(tm*5)*.05,ghost.z);ghost.m.rotation.y=ghost.r*Math.PI/2}
  if(foam){const k=1+Math.sin(tm*1.1)*.012;foam.scale.set(k,1,k);foamM.opacity=.45+Math.sin(tm*1.1)*.2}water.material.map.offset.set(tm*.012,Math.sin(tm*.3)*.02);
  const d=closeUp?(innerWidth<innerHeight?6:4.3):wantDist;dist+=(d-dist)*Math.min(1,dt*5);if(goalYaw!==null){yaw+=(goalYaw-yaw)*Math.min(1,dt*6);if(Math.abs(goalYaw-yaw)<.01)goalYaw=null}
  const f=ghost?new V3(ghost.x*.7+pos.x*.3,.6,ghost.z*.7+pos.z*.3):new V3(pos.x,closeUp?.82:.8,pos.z);if(D)f.y+=Math.max(0,D.up)*.85;if(indoor&&!closeUp){const k=1-3.575/Math.max(5.5,RW);f.set(f.x*k,.7,f.z*k+1.1)};look.lerp(f,Math.min(1,dt*5));
  const pitch=closeUp?.12:indoor&&RW>8?Math.min(.8,.36+Math.max(0,dist-23)*.03+(deco?.2:0)):Math.min(.95,.3+(dist-6)*.026);cam.position.set(look.x+Math.sin(yaw)*Math.cos(pitch)*dist,look.y+Math.sin(pitch)*dist,look.z+Math.cos(yaw)*Math.cos(pitch)*dist);cam.lookAt(look);
  cur=cur.map((v,i)=>v+(inset[i]-v)*Math.min(1,dt*7));cam.setViewOffset(innerWidth,innerHeight,cur[0]/2,cur[1]/2,innerWidth,innerHeight);
  for(const g of walls)g.visible=(cam.position.x-g.position.x)*g.userData.n[0]+(cam.position.z-g.position.z)*g.userData.n[1]>0;
  scene.fog.near=60+dist*2;scene.fog.far=260+dist*5;
  const q=Math.max(1,Math.min(3,dist/14));if(Math.abs(q-sq)>.12){sq=q;Object.assign(sunL.shadow.camera,{left:-17*q,right:17*q,top:17*q,bottom:-17*q,far:60*q});sunL.shadow.camera.updateProjectionMatrix();sunL.shadow.normalBias=.03*q}
  sunL.target.position.copy(look);sunL.position.set(look.x-9*sq,18*sq,look.z+10*sq);
}
/* ---------- 터치: 톡 = 걷기·고르기, 밀기 = 돌려 보기, 두 손가락 = 확대 ---------- */
function input(el){
  const P=new Map(),ray=new THREE.Raycaster(),pl=new THREE.Plane(new V3(0,1,0),0);let moved=0,pinch=0,multi=false;
  const cast=e=>{ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);return ray};
  const gnd=e=>cast(e).ray.intersectPlane(pl,new V3());
  el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(x){}P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===1){moved=0;multi=false}else{multi=true;const[a,b]=[...P.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}W.on.touch?.()});
  el.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];P.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
    if(P.size>1){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch&&d)zoom(pinch/d);pinch=d}else if(!multi&&moved>9){if(ghost){const g=gnd(e);if(g)moveGhost(g.x,g.z)}else{yaw-=dx*.006;goalYaw=null}}});
  const up=e=>{if(!P.delete(e.pointerId)||e.type==='pointercancel'||multi||moved>9)return;tap(e)};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.1:.9)},{passive:false});
  const zoom=k=>{wantDist=Math.max(6,Math.min(indoor?Math.max(20,RW*2.8):85,wantDist*k))};
  function tap(e){
    if(closeUp)return;const r=cast(e),g=gnd(e);
    if(ghost){if(g)moveGhost(g.x,g.z);return}
    const D=act?.u.m==='drive';
    if(deco){const h=r.intersectObjects(placedG)[0];if(h)return W.on.pick?.(h.object.userData.ix[h.instanceId])}
    else if(D);
    else if(indoor){if(r.intersectObjects(exits)[0]||g&&g.z>RD+.1&&Math.abs(g.x)<1.5)return W.on.exit?.()}
    else{
      const eg=r.intersectObjects(eggs.map(x=>x.userData.s))[0];if(eg)return W.on.egg?.(eggs.findIndex(x=>x.userData.s===eg.object));
      const fr=r.intersectObjects(friends.map(x=>x.g.userData.s))[0];if(fr){const i=friends.findIndex(x=>x.g.userData.s===fr.object);W.visit(i);return W.on.friend?.(i)}
      const ho=r.intersectObject(house)[0];if(ho&&!r.intersectObjects(placedG).some(h=>h.distance<ho.distance))return W.on.house?.();
    }
    if(g&&indoor){g.x=Math.max(-RW+.4,Math.min(RW-.4,g.x));g.z=Math.max(-RD+.4,Math.min(RD-.4,g.z))}
    else if(g){const l=Math.hypot(g.x,g.z),m=edge(Math.atan2(g.z,g.x))+(D&&(act.u.fly||act.u.sea)?8.5:-.5);if(l>m){g.x*=m/l;g.z*=m/l}}
    if(!deco&&!D){
      /* 앉거나 탈 수 있는 물건을 누르면 그 앞까지 걸어갑니다 */
      const h=r.intersectObjects(placedG)[0];let p=h&&placed[h.object.userData.ix[h.instanceId]];if(p?.k==='habit')return W.on.habit?.(p);if(act){const same=p===act.p||!p&&act.parts&&g&&Math.hypot(g.x-act.p.x,g.z-act.p.z)<reach(act.p)+.3;W.up();if(same)return}
      if(!(p&&useOf(p.k)))p=g&&placed.find(p=>useOf(p.k)&&Math.hypot(g.x-p.x,g.z-p.z)<reach(p));
      if(p){goal=p;target=new V3(p.x,0,p.z);stuck=0;marker.position.set(p.x,.04,p.z);marker.material.opacity=.95;return}goal=null;
    }
    if(g){if(!deco)W.on.walk?.();target=g;stuck=0;marker.position.set(g.x,.04,g.z);marker.material.opacity=.95}
  }
}
}else for(const f of['init','setHero','setIsland','setPlaced','setFriends','setEggs','ghost','turn','deco','closet','inset','cheer','visit','home','enter','style','use','up','sitting'])W[f]=()=>{};
