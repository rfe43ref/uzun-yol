// Ses: motor, rüzgâr, korna, hava freni ve üretilen radyo müziği (WebAudio, dosya yok)
import {clamp,lerp} from './util.js';
let A,master,eng,wind,rain,road,radioG,o1,o2,o3,lp,horn,siren;export const vol={fx:.7,radio:.5};export let station=0;
export const STATIONS=['Radyo kapalı','Kıyı FM – sakin','Gece Sürüşü – elektronik','Yayla FM – bozkır'];
export function start(){if(A){A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  master=A.createGain();master.connect(A.destination);const cmp=A.createDynamicsCompressor();cmp.connect(master);
  const osc=(t,g)=>{const o=A.createOscillator();o.type=t;o.start();o.connect(g);return o},gain=(v,d)=>{const g=A.createGain();g.gain.value=v;g.connect(d);return g};
  eng=gain(0,cmp);lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=300;lp.Q.value=2;lp.connect(eng);o1=osc('sawtooth',gain(.5,lp));o2=osc('square',gain(.22,lp));o3=osc('sawtooth',gain(.3,lp));
  const nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const noise=(f,q,type)=>{const s=A.createBufferSource();s.buffer=nb;s.loop=true;const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=gain(0,cmp);s.connect(b);b.connect(g);s.start();return g};
  wind=noise(600,.6,'bandpass');road=noise(170,.7,'lowpass');rain=noise(3800,.4,'highpass');noiseBuf=nb;radioG=gain(0,cmp);horn=gain(0,cmp);siren=gain(0,cmp);cmpN=cmp;hornO=[osc('sawtooth',horn),osc('sawtooth',horn),osc('square',horn)];setInterval(tick,120)}
let noiseBuf,cmpN,hornO;
const set=(p,v,t=.06)=>p.setTargetAtTime(v,A.currentTime,t);
export const HORNS=[['Standart korna',[233,294,0]],['Üçlü havalı korna',[311,370,466]],['Gemi düdüğü',[98,131,147]],['Melodili havalı',[392,494,587],[[392,.16],[494,.16],[587,.16],[784,.3],[659,.16],[587,.16],[494,.16],[587,.42]]],['Düğün konvoyu',[349,440,523],[[440,.12],[0,.06],[440,.12],[0,.06],[523,.12],[523,.12],[523,.12],[0,.08],[440,.12],[349,.34]]]];
export let honk=0;let melT=0;
export function melody(i){if(!A||A.currentTime<melT)return;let t=0;for(const [f,d] of HORNS[i][2]){if(f){beep(f,d*1.15,.13,'sawtooth',t);beep(f*1.5,d*1.15,.05,'sawtooth',t)}t+=d}melT=A.currentTime+t}
export const baa=()=>{for(let i=0;i<5;i++)beep(430-i*16+(i%2)*34,.09,.05,'sawtooth',i*.075)};
export function hornOn(on,type=0){honk=on?1:0;if(!A)return;if(on&&HORNS[type][2]){melody(type);return}HORNS[type][1].forEach((f,i)=>{hornO[i].frequency.value=f||HORNS[type][1][0]});set(horn.gain,on?.12*vol.fx:0,.03)}
export function update(s){if(!A)return;if(s.mute){set(master.gain,0);return}set(master.gain,1);const f=s.rpm/60*(s.elec?9:3);set(o1.frequency,f);set(o2.frequency,f/2);set(o3.frequency,f*1.007+.6);set(lp.frequency,170+s.rpm*.16+s.load*520);set(eng.gain,(s.elec?.22:1)*(s.on?(.13+s.load*.12+s.rpm/2000*.05)*vol.fx*(s.inside?.65:1):0),.08);
  const v=Math.abs(s.v);set(wind.gain,clamp(v/30,0,1)**2*.13*vol.fx);set(road.gain,(clamp(v/22,0,1)*.22+(s.off?clamp(v/6,0,1)*.4:0))*vol.fx);set(rain.gain,s.rain*.07*vol.fx);set(radioG.gain,station?vol.radio*.5:0)}
function burst(f,t,g,type='bandpass',q=1){if(!A)return;const s=A.createBufferSource();s.buffer=noiseBuf;const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const a=A.createGain();a.gain.setValueAtTime(g*vol.fx,A.currentTime);a.gain.exponentialRampToValueAtTime(.0008,A.currentTime+t);s.connect(b);b.connect(a);a.connect(cmpN);s.start(0,Math.random());s.stop(A.currentTime+t)}
export const air=()=>burst(3200,.55,.3,'highpass'),click=()=>burst(2400,.03,.35),crash=v=>{burst(260,.5,clamp(v/10,.2,1),'lowpass');burst(1800,.25,clamp(v/20,.1,.5))};
export function beep(f=900,t=.12,g=.09,type='sine',dt=0){if(!A)return;note(f,A.currentTime+dt,t,g*vol.fx,type,cmpN)}
export const cash=()=>[660,880,1320].forEach((f,i)=>beep(f,.22,.1,'triangle',i*.09)),bad=()=>[330,247].forEach((f,i)=>beep(f,.25,.12,'square',i*.16)),ok=()=>beep(990,.14,.1,'triangle');
function note(f,t,d,g,type,out,cut){const o=A.createOscillator(),a=A.createGain();o.type=type;o.frequency.value=f;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.012);a.gain.exponentialRampToValueAtTime(.0006,t+d);let n=o;if(cut){const b=A.createBiquadFilter();b.type='lowpass';b.frequency.value=cut;o.connect(b);n=b}n.connect(a);a.connect(out);o.start(t);o.stop(t+d+.03)}
export function tune(d){station=(station+d+STATIONS.length)%STATIONS.length;step=0;next=0;return STATIONS[station]}
export const setStation=i=>{station=clamp(i|0,0,STATIONS.length-1)};
// Küçük besteci: her istasyon için gam, akor ve rastgele yürüyen ezgi
let step=0,next=0,mel=4;const hz=m=>440*2**((m-69)/12);
const ST=[null,{bpm:74,root:57,sc:[0,2,4,7,9,12,14,16],ch:[0,-3,-7,-5]},{bpm:104,root:52,sc:[0,3,5,7,10,12,15,17],ch:[0,-4,3,-2]},{bpm:88,root:55,sc:[0,1,4,5,7,8,11,12],ch:[0,0,5,0]}];
function tick(){if(!A||!station||A.state!=='running'){next=0;return}const S=ST[station],q=60/S.bpm/4;if(!next)next=A.currentTime+.1;while(next<A.currentTime+.4){const s=step%16,bar=(step>>4)%4,r=S.root+S.ch[bar];
  if(station===1){if(s===0)for(const k of [0,4,7,11])note(hz(r+(bar===1&&k===4?3:k)),next,q*15,.05,'triangle',radioG);if(s%8===0)note(hz(r-12),next,q*6,.16,'sine',radioG);if(s===4||s===12)hat(next,.05,1800);if(s%2===0&&Math.random()<.5)lead(S,next,q*4,.07,'sine')}
  else if(station===2){if(s%4===0)kick(next);if(s%4===2)hat(next,.04,7000);if(s===4||s===12)hat(next,.13,1600);note(hz(r-12+(s%4===3?12:0)),next,q*.9,.1,'sawtooth',radioG,420);if(s%2===0)note(hz(r+[0,7,12,3,7,15,12,7][s/2]+12),next,q*1.6,.04,'square',radioG,1800);if(s===0)for(const k of [0,3,7])note(hz(r+k),next,q*15,.025,'sawtooth',radioG,700)}
  else{if(s===0||s===6||s===10)kick(next,.7);if(s===4||s===12||s===14)hat(next,.06,2600);if(s%4===0)note(hz(S.root-12),next,q*4,.07,'sawtooth',radioG,500);if(s%2===0&&Math.random()<.78)lead(S,next,q*2.3,.075,'sawtooth',1900)}
  step++;next+=q}}
function lead(S,t,d,g,type,cut){mel=clamp(mel+Math.round((Math.random()-.5)*4),0,S.sc.length-1);note(hz(S.root+12+S.sc[mel]),t,d,g,type,radioG,cut)}
function kick(t,g=1){const o=A.createOscillator(),a=A.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);a.gain.setValueAtTime(.28*g,t);a.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(a);a.connect(radioG);o.start(t);o.stop(t+.25)}
function hat(t,d,f){const s=A.createBufferSource(),b=A.createBiquadFilter(),a=A.createGain();s.buffer=noiseBuf;b.type='highpass';b.frequency.value=f;a.gain.setValueAtTime(.06,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(a);a.connect(radioG);s.start(t,Math.random());s.stop(t+d+.02)}
