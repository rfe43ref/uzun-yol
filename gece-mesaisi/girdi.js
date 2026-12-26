// Girdi: sol çubuk, sağ yarıda bakış, klavye/fare
import {EK} from './ekran.js';
export const G={x:0,y:0,kos:0,bx:0,by:0,tus:new Set(),bas:new Set(),kip:'yer',dir:0,gaz:0,fren:0,el:0,has:1,kilit:0};
let cub=null,bak=null;const $=i=>document.getElementById(i);
export function kur(tuval){const c=$('cubuk'),t=$('topuz');
  const bas=e=>{if(G.kip!=='yer'||G.kilit)return;const px=e.clientX-EK.x,py=e.clientY-EK.y,sol=px<EK.w*.45;if(sol&&!cub&&e.pointerType!=='mouse'){cub={id:e.pointerId,x:px,y:py};const R=c.offsetWidth/2,mx=Math.max(R+6,Math.min(EK.w*.45,px)),my=Math.max(R+6,Math.min(EK.h-R-6,py));cub.x=mx;cub.y=my;c.style.left=mx-R+'px';c.style.top=my-R+'px';c.classList.add('var');hareket(e)}else if(!bak){bak={id:e.pointerId,x:e.clientX,y:e.clientY,f:e.pointerType==='mouse'}}try{tuval.setPointerCapture(e.pointerId)}catch{}};
  const hareket=e=>{if(cub&&e.pointerId===cub.id){const R=c.offsetWidth/2;let dx=(e.clientX-EK.x-cub.x)/R,dy=(e.clientY-EK.y-cub.y)/R;const l=Math.hypot(dx,dy);G.kos=l>1.28?1:0;if(l>1){dx/=l;dy/=l}const o=l<.14?0:1;G.x=dx*o;G.y=dy*o;t.style.transform=`translate(${dx*R*.62}px,${dy*R*.62}px)`;c.classList.toggle('kos',!!G.kos)}else if(bak&&e.pointerId===bak.id){const k=bak.f?1.1:1;G.bx+=(e.clientX-bak.x)*k;G.by+=(e.clientY-bak.y)*k;bak.x=e.clientX;bak.y=e.clientY}};
  const birak=e=>{if(cub&&e.pointerId===cub.id)cubBirak();if(bak&&e.pointerId===bak.id)bak=null};
  tuval.addEventListener('pointerdown',bas);tuval.addEventListener('pointermove',hareket);tuval.addEventListener('pointerup',birak);tuval.addEventListener('pointercancel',birak);
  addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key.toLowerCase();G.tus.add(k);G.bas.add(k);if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k)&&!/INPUT/.test(e.target.tagName))e.preventDefault()});addEventListener('keyup',e=>G.tus.delete(e.key.toLowerCase()));addEventListener('blur',sifir);
  // Direksiyon: parmakla döndürülür
  const d=$('direksiyon'),di=$('dirIc');let dp=null,da=0;const ac=e=>{const r=d.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)};
  d.addEventListener('pointerdown',e=>{e.preventDefault();dp=e.pointerId;da=ac(e);d.setPointerCapture(dp)});d.addEventListener('pointermove',e=>{if(e.pointerId!==dp)return;const a=ac(e);let f=a-da;if(f>Math.PI)f-=2*Math.PI;if(f<-Math.PI)f+=2*Math.PI;da=a;G.ham=Math.max(-2.3,Math.min(2.3,(G.ham||0)+f))});const db=e=>{if(e.pointerId===dp)dp=null};d.addEventListener('pointerup',db);d.addEventListener('pointercancel',db);
  G.dirGuncel=dt=>{const kl=(G.tus.has('d')||G.tus.has('arrowright')?1:0)-(G.tus.has('a')||G.tus.has('arrowleft')?1:0);if(kl)G.ham=(G.ham||0)+(kl*1.5-(G.ham||0))*Math.min(1,dt*5);else if(dp===null)G.ham=(G.ham||0)*Math.exp(-dt*7);G.dir=(G.ham||0)/1.7;G.dir=Math.max(-1,Math.min(1,G.dir));di.style.transform=`rotate(${(G.ham||0)*57.3}deg)`};
  for(const[id,ad]of[['bGaz','gaz'],['bFren','fren'],['bEl','el']]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();G[ad]=1;b.classList.add('bas');try{b.setPointerCapture(e.pointerId)}catch{}});for(const o of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(o,()=>{G[ad]=0;b.classList.remove('bas')})}
  document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault())}
function cubBirak(){cub=null;G.x=G.y=G.kos=0;const c=$('cubuk');c.classList.remove('var','kos');c.style.left=c.style.top='';$('topuz').style.transform=''}
export function sifir(){G.tus.clear();G.bas.clear();G.bx=G.by=0;G.gaz=G.fren=G.el=0;bak=null;if(cub)cubBirak()}
const T=k=>G.tus.has(k)?1:0;
export function yurume(){let x=G.x,y=G.y,k=G.kos;const tx=T('d')-T('a'),ty=T('s')-T('w');if(tx||ty){const l=Math.hypot(tx,ty);x=tx/l;y=ty/l;k=T('shift')}return{x,y,k}}
export const pedal=()=>({gaz:Math.max(G.gaz,T('w'),T('arrowup')),fren:Math.max(G.fren,T('s'),T('arrowdown')),el:Math.max(G.el,T(' ')),dir:G.dir});
export function bakis(){const r=[G.bx,G.by];G.bx=G.by=0;return r}
export const basildi=k=>G.bas.has(k);
export const kare=()=>G.bas.clear();
