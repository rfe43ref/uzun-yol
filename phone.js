// Oyun içi telefon: ekranda istenen yere sürüklenir. Video köşesi, radyo ve bildirimler.
import {G,act} from './main.js';
import * as AU from './audio.js';
import {fmt} from './data.js';
import {clamp} from './util.js';
const KEY='uzunyol-telefon',$=s=>root.querySelector(s);let st={x:.03,y:.4,s:innerHeight<500?.8:1,links:[],app:'video'};try{st={...st,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const root=document.createElement('aside');root.id='phone';root.hidden=true;root.setAttribute('aria-label','Telefon');
root.innerHTML=`<div class="grab" title="Sürükle"><span id="ph-t"></span><i></i><button id="ph-s" aria-label="Boyut">⤢</button><button id="ph-x" aria-label="Kapat">×</button></div>
<div class="scr"><section data-p="video"><h3>Video köşesi</h3><video id="ph-v" playsinline controls loop hidden></video><canvas id="ph-c" width="320" height="180"></canvas><p id="ph-n">Yol kamerası, canlı</p>
<label class="pick">Kendi videonu aç<input id="ph-f" type="file" accept="video/*"></label><button id="ph-cam">Yol kamerası</button>
<form id="ph-form"><input id="ph-u" placeholder="YouTube bağlantısı" aria-label="YouTube bağlantısı" autocomplete="off"><button>Kaydet</button></form><div id="ph-l"></div></section>
<section data-p="radyo"><h3>Radyo</h3><div id="ph-r"></div></section><section data-p="haber"><h3>Bildirimler</h3><div id="ph-b"></div></section></div>
<div class="dock"><button data-app="video">Video</button><button data-app="radyo">Radyo</button><button data-app="haber">Bildirim</button></div>`;
document.body.append(root);
function place(){root.style.setProperty('--ps',st.s);const w=root.offsetWidth,h=root.offsetHeight;root.style.left=clamp(st.x*innerWidth,0,Math.max(0,innerWidth-w))+'px';root.style.top=clamp(st.y*innerHeight,0,Math.max(0,innerHeight-h))+'px'}
export function toggle(){root.hidden=!root.hidden;if(root.hidden)$('#ph-v').pause();else{show(st.app);place()}}
act.phone=toggle;
function show(a){st.app=a;save();for(const s of root.querySelectorAll('section'))s.hidden=s.dataset.p!==a;for(const b of root.querySelectorAll('[data-app]'))b.setAttribute('aria-pressed',b.dataset.app===a);if(a==='radyo')radio();if(a==='haber')news();if(a==='video')links()}
function radio(){const e=$('#ph-r');e.replaceChildren(...AU.STATIONS.map((n,i)=>{const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',AU.station===i);b.onclick=()=>{AU.start();AU.setStation(i);radio()};return b}))}
function news(){const l=G.S.log;$('#ph-b').replaceChildren(...(l.length?l:[{x:'Henüz bildirim yok. İlk teslimatından sonra burada görünür.'}]).map(n=>{const p=document.createElement('p');p.textContent=n.x+(n.m!=null?': '+fmt(n.m):'');return p}))}
// Bağlantılar yeni sekmede açılır; yalnız YouTube adresleri kabul edilir
function links(){$('#ph-l').replaceChildren(...st.links.map((u,i)=>{const d=document.createElement('div'),a=document.createElement('a'),x=document.createElement('button');a.href=u;a.target='_blank';a.rel='noopener noreferrer';a.textContent='YouTube’da aç '+(i+1);x.textContent='×';x.setAttribute('aria-label','Bağlantıyı sil');x.onclick=()=>{st.links.splice(i,1);save();links()};d.append(a,x);return d}))}
$('#ph-form').onsubmit=e=>{e.preventDefault();const i=$('#ph-u');try{let t=i.value.trim();if(!/^https?:/.test(t))t='https://'+t;const u=new URL(t);if(!/^((www|m|music)\.)?youtube\.com$|^youtu\.be$/.test(u.hostname))throw 0;u.protocol='https:';st.links.unshift(u.href);st.links.length=Math.min(8,st.links.length);i.value='';save();links();$('#ph-n').textContent='Bağlantı kaydedildi'}catch{$('#ph-n').textContent='Geçerli bir YouTube bağlantısı yapıştır'}};
let url;$('#ph-f').onchange=e=>{const f=e.target.files[0];if(!f)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);const v=$('#ph-v');v.src=url;v.hidden=false;$('#ph-c').hidden=true;$('#ph-n').textContent=f.name;v.play().catch(()=>{});v.onerror=()=>{$('#ph-n').textContent='Bu video biçimi açılamadı'}};
$('#ph-cam').onclick=()=>{const v=$('#ph-v');v.pause();v.hidden=true;$('#ph-c').hidden=false;$('#ph-n').textContent='Yol kamerası, canlı'};
for(const b of root.querySelectorAll('[data-app]'))b.onclick=()=>show(b.dataset.app);$('#ph-x').onclick=toggle;$('#ph-s').onclick=()=>{st.s=st.s>1.3?.8:st.s+.25;save();place()};
{const g=$('.grab');let d=null;g.onpointerdown=e=>{if(e.target.closest('button'))return;g.setPointerCapture(e.pointerId);d=[e.clientX-root.offsetLeft,e.clientY-root.offsetTop]};g.onpointermove=e=>{if(!d)return;st.x=(e.clientX-d[0])/innerWidth;st.y=(e.clientY-d[1])/innerHeight;place()};g.onpointerup=g.onpointercancel=()=>{if(d){st.x=root.offsetLeft/innerWidth;st.y=root.offsetTop/innerHeight;save()}d=null}}
addEventListener('resize',()=>root.hidden||place());
export const wantsCam=()=>!root.hidden&&st.app==='video'&&!$('#ph-c').hidden;
// Oyun görüntüsünü telefona yansıtır (çizimden hemen sonra çağrılır)
export function paint(src){const c=$('#ph-c'),g=c.getContext('2d'),r=src.width/src.height,w=r>16/9?src.height*16/9:src.width,h=w*9/16;g.drawImage(src,(src.width-w)/2,(src.height-h)/2,w,h,0,0,320,180);g.fillStyle='#c8202a';g.fillRect(10,10,56,22);g.fillStyle='#fff';g.font='800 14px Overpass,Arial';g.textBaseline='middle';g.textAlign='center';g.fillText('CANLI',38,22)}
// 15 sn dokunulmazsa ya da menü açılırsa kapanır; kendi videon oynarken açık kalır
let idle=0;const touchd=()=>idle=performance.now();for(const n of ['pointerdown','pointermove','keydown','input','wheel'])root.addEventListener(n,touchd,{passive:true});
export function time(t){if(root.hidden){idle=0;return}if(!idle)touchd();$('#ph-t').textContent=t;const v=$('#ph-v'),play=!v.hidden&&!v.paused;if(play)touchd();if(G.mode!=='drive'||(performance.now()-idle>15000&&document.activeElement!==$('#ph-u')))toggle()}
