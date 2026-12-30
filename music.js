/* 배경음악. 이 앱을 위해 새로 지은 곡이고, 음원 파일 없이 악보를 그 자리에서 연주해 한 바퀴를 녹음한 뒤 반복합니다.
   isle: 섬(느긋한 기타와 휘파람), room: 내 방(오르골 자장가) */
const BGM={on:true,name:'',info:{}};
{
const N={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=s=>{const m=/^([A-G])([#b]?)(\d)$/.exec(s);return N[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(+m[3]+1)},hz=n=>440*2**((n-69)/12);
/* 화음: [베이스, 다섯째 음, 위에 얹는 음들] */
const CH={F:['F2','C3','A3 C4 E4'],Dm:['D3','A2','F3 A3 C4'],Gm:['G2','D3','F3 Bb3 D4'],C:['C3','G2','E3 Bb3 D4'],Cs:['C3','G2','F3 Bb3 D4'],Am:['A2','E3','G3 C4 E4'],Bb:['Bb2','F3','A3 D4 F4'],D7:['D3','A2','F#3 C4 E4'],F6:['F2','C3','A3 D4 F4'],
G:['G2','D3','B3 D4 F#4'],Em:['E2','B2','G3 B3 D4'],Cm:['C3','G3','B3 E4 G4'],Ds:['D3','A3','C4 E4 G4'],D:['D3','A3','C4 E4 F#4'],Bm:['B2','F#3','A3 D4 F#4'],A7:['A2','E3','G3 C4 E4']};
const A1=['A4:1 C5:.5 E5:1.5 D5:1','C5:1.5 A4:.5 -:2','Bb4:1 D5:.5 F5:1.5 E5:1','D5:1.5 C5:.5 -:2','C5:1 E5:.5 G5:1.5 E5:1','F5:1 D5:.5 A4:1.5 -:1'];
const R1=['D5:2 B4:1','G5:3','E5:2 G5:1','A5:2 -:1','F#5:2 D5:1','E5:2 B4:1'];
const SONG={
isle:{bpm:90,beats:4,gain:.5,
  chords:'F Dm Gm Cs Am Dm Gm C  Bb Am Gm F Bb Am/D7 Gm C  F Dm Gm Cs Am Dm Gm/C F6',
  tune:[...A1,'Bb4:.5 C5:.5 D5:1 F5:1 D5:1','C5:2 -:2','D5:1.5 F5:.5 A5:1 F5:1','E5:1.5 C5:.5 -:2','D5:1.5 Bb4:.5 D5:1 F5:1','E5:2 C5:1 -:1','D5:1.5 F5:.5 A5:1 G5:1','E5:1 G5:1 F#5:1 D5:1','F5:1 D5:.5 Bb4:1.5 A4:1','G4:2 -:2',...A1,'Bb4:.5 D5:.5 F5:1 E5:1 G5:1','F5:2 -:2']},
room:{bpm:76,beats:3,gain:.5,
  chords:'G Em Cm Ds Bm Em A7 D  Cm Bm A7 G Cm Bm A7 D  G Em Cm Ds Bm Em A7/D G',
  tune:[...R1,'C5:1 E5:1 G5:1','F#5:3','G5:2 E5:1','F#5:2 D5:1','E5:1 D5:1 C5:1','B4:3','G5:1 A5:1 B5:1','A5:2 F#5:1','E5:1 G5:1 E5:1','D5:3',...R1,'C5:1 E5:1 F#5:1','G5:3']}
};
const RATE=28000,TAIL=3,PART=2; /* 두 마디씩 나눠 연주해서 이어 붙이면 훨씬 빨리 준비됩니다 */
const irs={};function echo(){if(irs.l)return irs;for(const k of["l","r"]){const d=irs[k]=new Float32Array(RATE*1.6);let lp=0;for(let i=0;i<d.length;i++){lp+=(Math.random()*2-1-lp)*.35;d[i]=lp*Math.exp(-i/RATE*3.4)}}return irs}
async function part(name,b0){
  const s=SONG[name],spb=60/s.bpm,len=PART*s.beats*spb,O=window.OfflineAudioContext||webkitOfflineAudioContext,c=new O(2,Math.ceil((len+TAIL)*RATE),RATE),mine=b=>b>=b0&&b<b0+PART;
  const dry=c.createGain(),wet=c.createGain(),rev=c.createConvolver(),ir=c.createBuffer(2,RATE*1.6,RATE);wet.gain.value=name==='room'?.34:.22;
  const e=echo();ir.getChannelData(0).set(e.l);ir.getChannelData(1).set(e.r);rev.buffer=ir;
  dry.connect(c.destination);dry.connect(rev).connect(wet).connect(c.destination);
  const voice=(t,f,type,vol,at,dec,pan=0,cut=0)=>{const o=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner?.();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+dec);
    let n=o;if(cut){const l=c.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(cut,t);l.frequency.exponentialRampToValueAtTime(cut*.35,t+at+dec);n.connect(l);n=l}n.connect(g);if(p){p.pan.value=pan;g.connect(p).connect(dry)}else g.connect(dry);o.start(t);o.stop(t+at+dec+.02);return o};
  const guitar=(t,n,v,pan)=>{voice(t,hz(n),'triangle',v,.006,1.3,pan,1700);voice(t,hz(n)*2,'sine',v*.22,.004,.4,pan)};
  const bass=(t,n,v,d)=>{voice(t,hz(n),'sine',v,.015,d);voice(t,hz(n)*2,'sine',v*.25,.01,d*.5)};
  const box=(t,n,v)=>{voice(t,hz(n+12),'sine',v,.003,2.1,.12);voice(t,hz(n+12)*3.01,'sine',v*.16,.002,.5,.12);voice(t,hz(n),'sine',v*.35,.003,1.4,.12)};
  const wood=(t,n,v)=>{voice(t,hz(n),'sine',v*.7,.004,.55,-.25);voice(t,hz(n)*4,'sine',v*.12,.002,.09,-.25)};
  /* 휘파람: 부드럽게 시작해 조금 떨리다가 사라집니다 */
  const whistle=(t,n,d,v)=>{const o=c.createOscillator(),h=c.createOscillator(),hg=c.createGain(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.frequency.value=hz(n);h.frequency.value=hz(n)*2;hg.gain.value=.12;l.frequency.value=4.8;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(hz(n)*.006,t+Math.min(.5,d));l.connect(lg);lg.connect(o.frequency);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.06);g.gain.setValueAtTime(v,t+Math.max(.07,d*.6));g.gain.linearRampToValueAtTime(0,t+d+.14);o.connect(g);h.connect(hg).connect(g);g.connect(dry);for(const x of[o,h,l]){x.start(t);x.stop(t+d+.2)}};
  const noise=c.createBuffer(1,RATE*.06,RATE);{const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/d.length*5)}
  const shaker=(t,v)=>{const b=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();b.buffer=noise;f.type='highpass';f.frequency.value=6500;g.gain.value=v;b.connect(f).connect(g).connect(dry);b.start(t)};
  const T=(bar,beat)=>((bar-b0)*s.beats+beat)*spb;
  s.chords.split(/\s+/).forEach((cell,b)=>{if(!mine(b))return;
    const l=cell.split('/').map(x=>CH[x]),at=beat=>l[l.length>1&&beat>=s.beats/2?1:0],tones=beat=>at(beat)[2].split(' ').map(midi);
    if(name==='isle'){
      bass(T(b,0),midi(at(0)[0]),.3,1.1);bass(T(b,2),midi(l.length>1?at(2)[0]:at(2)[1]),.24,1);bass(T(b,1.5),midi(at(0)[0]),.1,.4);
      for(const[k,v]of[[.5,.05],[1,.085],[2.5,.075],[3.5,.06]])tones(k).forEach((n,i)=>guitar(T(b,k)+i*.016,n,v,-.3+i*.3));
      for(let k=0;k<8;k++)shaker(T(b,k/2),k%2?.035:.016);
    }else{
      const t=tones(0);bass(T(b,0),midi(at(0)[0]),.2,2);
      t.forEach((n,i)=>{const n2=i===2?tones(2)[2]:n;guitar(T(b,i),n2,.075,-.25+i*.2);voice(T(b,i+.5),hz(tones(i)[(i+1)%3]),'sine',.05,.01,.9,.3)});
      t.forEach((n,i)=>voice(T(b,0),hz(n),'triangle',.02,.5,s.beats*spb*.95,(i-1)*.5,600));
    }
  });
  s.tune.forEach((bar,b)=>{if(!mine(b))return;let k=0;for(const x of bar.split(' ')){const[p,d]=x.split(':');if(p!=='-'){const n=midi(p),t=T(b,k);if(name==='isle'){b>=8&&b<16?wood(t,n+12,.13):0;whistle(t,n,+d*spb*.86,.11)}else box(t,n,.15)}k+=+d}if(Math.abs(k-s.beats)>.001)console.warn('bar',name,b,k)});
  return c.startRendering();
}
async function record(name){
  const s=SONG[name],bar=s.beats*60/s.bpm,bars=s.tune.length,len=bars*bar,n=Math.round(len*RATE),out=BGM.ctx?BGM.ctx.createBuffer(2,n,RATE):new AudioBuffer({numberOfChannels:2,length:n,sampleRate:RATE});let peak=0,sum=0;
  /* 끝의 여운을 처음에 겹쳐서 이어지는 자리가 들리지 않게 합니다 */
  for(let b=0;b<bars;b+=PART){const r=await part(name,b),z=Math.round(b*bar*RATE);for(let ch=0;ch<2;ch++){const a=r.getChannelData(ch),o=out.getChannelData(ch);for(let i=0;i<a.length;i++)o[(z+i)%n]+=a[i]}}
  for(let ch=0;ch<2;ch++){const o=out.getChannelData(ch);for(let i=0;i<n;i++){peak=Math.max(peak,Math.abs(o[i]));sum+=o[i]*o[i]}}
  /* 두 곡의 크기를 맞춥니다 */
  const rms=Math.sqrt(sum/n/2),k=Math.min(.075/rms,.7/peak);for(let ch=0;ch<2;ch++){const o=out.getChannelData(ch);for(let i=0;i<n;i++)o[i]*=k}
  BGM.info[name]={sec:len,peak:peak*k,rms:rms*k};return out;
}
BGM.record=record;
const tapes={};let now=null,touched=false;
async function start(){
  const c=BGM.ctx,name=BGM.name;if(!c||!BGM.on||!name||document.hidden)return;if(c.state!=='running')c.resume().catch(()=>{});
  if(now?.name===name)return;stop();const me=now={name};
  try{const b=await(tapes[name]??=record(name));if(now!==me)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(SONG[name].gain,c.currentTime+1.6);s.connect(g).connect(c.destination);s.start();me.s=s;me.g=g}
  catch(e){console.warn('music',e);delete tapes[name];if(now===me)now=null}
}
function stop(){const n=now;now=null;if(!n?.s)return;const t=BGM.ctx.currentTime;n.g.gain.cancelScheduledValues(t);n.g.gain.setValueAtTime(n.g.gain.value,t);n.g.gain.linearRampToValueAtTime(0,t+.7);n.s.stop(t+.75)}
BGM.play=name=>{BGM.name=name;start()};
BGM.set=on=>{BGM.on=on;on?start():stop()};
/* 브라우저는 화면을 한 번 누른 뒤에만 소리를 허락합니다 */
const wake=()=>{if(!BGM.on)return;try{BGM.ctx??=new(window.AudioContext||webkitAudioContext)()}catch(e){return}start()};
for(const e of['pointerup','keydown'])addEventListener(e,wake,true);
document.addEventListener('visibilitychange',()=>{if(!BGM.ctx)return;if(document.hidden)BGM.ctx.suspend().catch(()=>{});else if(BGM.on)start()});
}
