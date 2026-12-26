import {getir} from './getir.js';
// Ses: tek paketten çözülen örnekler, konumlu çalma, döngüler ve müzik
let ac=null,ana=null,mz=null,fx=null,yankı=null,B={},J=null,ham=null,kul={x:0,z:0,yon:0},don={},simdi='',mzSrc=null;
export const ayar={ses:1,muzik:.7};
export async function yukle(ek){J=await getir('./ses/ses.json'+ek);ham=await getir('./ses/ses.bin'+ek,'bin')}
// İlk dokunuşta çağrılır
export function uyan(){if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return}const A=window.AudioContext||window.webkitAudioContext;if(!A||!ham)return;try{ac=new A({latencyHint:'interactive'})}catch{return}
  try{if(navigator.audioSession)navigator.audioSession.type=karisik?'ambient':'playback'}catch{}
  ana=ac.createGain();const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;ana.connect(c);c.connect(ac.destination);fx=ac.createGain();fx.connect(ana);mz=ac.createGain();mz.connect(ana);yankı=ac.createConvolver();const n=ac.sampleRate*1.1|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}yankı.buffer=b;const yg=ac.createGain();yg.gain.value=.22;yankı.connect(yg);yg.connect(ana);seviye();ac.resume().catch(()=>{});
  {// Yağmur sesi burada üretilir
    const n=44100*4,b=ac.createBuffer(1,n+2205,44100),d=b.getChannelData(0);let a=0,c=0;for(let i=0;i<n+2205;i++){const r=Math.random()*2-1;a+=(r-a)*.35;c+=(a-c)*.04;d[i]=(a-c)*.34}for(let q=0;q<520;q++){const o=Math.random()*(n-900)|0,h=.05+Math.random()*.16,w=.05+Math.random()*.16;for(let i=0;i<700;i++)d[o+i]+=Math.sin(i*w)*h*Math.exp(-i/110)}for(let i=0;i<2205;i++){const t=i/2205;d[n+i]=d[n+i]*(1-t)+d[i]*t}J.yagmur=[0,0,n];B.yagmur=b}
  {// Liman dalgası ve soğutucu uğultusu da burada üretilir
    const R=44100,ek=2205,uc=(ad,n,f)=>{const b=ac.createBuffer(1,n+ek,R),d=b.getChannelData(0);f(d,n+ek);for(let i=0;i<ek;i++){const t=i/ek;d[n+i]=d[n+i]*(1-t)+d[i]*t}J[ad]=[0,0,n];B[ad]=b},T=Math.PI*2;
    uc('deniz',R*8,(d,m)=>{let a=0,c=0;for(let i=0;i<m;i++){const t=i/R,s=.5+.5*Math.sin(T*t/4),k=.5+.5*Math.sin(T*t/8+1.3),r=Math.random()*2-1;a+=(r-a)*(.02+.16*s*s);c+=(a-c)*.006;d[i]=(a-c)*(.18+.75*s*s*(.45+.55*k))}});
    uc('ugultu',R*2,(d,m)=>{let a=0;for(let i=0;i<m;i++){const t=i/R;a+=((Math.random()*2-1)-a)*.06;d[i]=.16*Math.sin(T*100*t)+.07*Math.sin(T*200*t+1)+.03*Math.sin(T*300*t)+a*.28}})}
  // Önce kısa sesler çözülür, müzik arkadan
  const K=Object.keys(J).filter(k=>J[k][1]).sort((a,b)=>J[a][1]-J[b][1]);let i=0;const s=()=>{const k=K[i++];if(!k)return;const[o,l]=J[k];const bit=()=>s();ac.decodeAudioData(ham.slice(o,o+l),x=>{B[k]=x;if(bek[k]){const f=bek[k];delete bek[k];f()}bit()},bit)};for(let q=0;q<4;q++)s()}
const bek={};
export function seviye(){if(!ac)return;fx.gain.value=ayar.ses;mz.gain.value=ayar.muzik*.55}
export const dinle=(x,z,yon)=>{kul.x=x;kul.z=z;kul.yon=yon};
const yer=(x,z,m)=>{const dx=x-kul.x,dz=z-kul.z,d=Math.hypot(dx,dz),c=Math.cos(kul.yon),s=Math.sin(kul.yon);return{d,g:Math.max(0,1-d/m)**1.6,p:d<.3?0:Math.max(-.85,Math.min(.85,(dx*c-dz*s)/d))}};
// {v seviye, h hız, x,z konum, m menzil, y yankı, k kısık (duvar arkası)}
export function cal(ad,o={}){const b=B[ad];if(!ac||!b)return null;let g=o.v??1,p=0;if(o.x!==undefined){const q=yer(o.x,o.z,o.m||16);g*=q.g;p=q.p}if(g<.004)return null;const s=ac.createBufferSource(),v=ac.createGain();s.buffer=b;s.playbackRate.value=(o.h||1)*(1+(Math.random()-.5)*(o.r??.06));v.gain.value=g;let son=s;if(o.k){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=o.k;s.connect(f);son=f}son.connect(v);if(ac.createStereoPanner){const w=ac.createStereoPanner();w.pan.value=p;v.connect(w);w.connect(fx);if(o.y!==0)w.connect(yankı)}else v.connect(fx);s.start();return s}
// Adı verilen döngüyü istenen seviyede tutar; 0 olunca durur
export function dongu(ad,g,h=1,o){if(!ac)return;let d=don[ad];if(o){const q=yer(o.x,o.z,o.m||20);g*=q.g;o=q}if(g<.004){if(d){d.v.gain.setTargetAtTime(0,ac.currentTime,.12);if(!d.t)d.t=setTimeout(()=>{d.s.stop();if(don[ad]===d)delete don[ad]},700)}return}if(d&&d.t){clearTimeout(d.t);d.t=0}if(!d){const b=B[ad];if(!b)return;const s=ac.createBufferSource(),v=ac.createGain(),n=J[ad][2]/44100,f=Math.max(0,b.duration-n);s.buffer=b;s.loop=true;s.loopStart=f>.02?Math.min(f,.02506):0;s.loopEnd=Math.min(b.duration,s.loopStart+n);v.gain.value=0;s.connect(v);let w=null;if(ac.createStereoPanner){w=ac.createStereoPanner();v.connect(w);w.connect(fx)}else v.connect(fx);s.start(0,s.loopStart);d=don[ad]={s,v,w}}d.v.gain.setTargetAtTime(g,ac.currentTime,.08);d.s.playbackRate.setTargetAtTime(h,ac.currentTime,.05);if(d.w&&o)d.w.pan.value=o.p}
export function sus(){for(const k in don)dongu(k,0)}
export function muzik(ad){if(simdi===ad)return;simdi=ad;if(!ac)return;const bas=()=>{if(simdi!==ad)return;if(mzSrc){const o=mzSrc;o.v.gain.setTargetAtTime(0,ac.currentTime,.5);setTimeout(()=>o.s.stop(),2200);mzSrc=null}if(!ad)return;const s=ac.createBufferSource(),v=ac.createGain(),b=B[ad],n=J[ad][2]/44100,f=Math.max(0,b.duration-n);s.buffer=b;s.loop=true;s.loopStart=f>.02?.02506:0;s.loopEnd=Math.min(b.duration,s.loopStart+n);v.gain.value=0;v.gain.setTargetAtTime(1,ac.currentTime,.7);s.connect(v);v.connect(mz);s.start(0,s.loopStart);mzSrc={s,v}};if(ad&&!B[ad])bek[ad]=bas;else bas()}
export function duraklat(d){if(!ac)return;d?ac.suspend().catch(()=>{}):ac.resume().catch(()=>{})}
// Video açıkken oyun sesi onu susturmasın
let karisik=false;export function karis(a){karisik=a;try{if(navigator.audioSession)navigator.audioSession.type=a?'ambient':'playback'}catch{}}
export const hazir=()=>Object.keys(B).length;
