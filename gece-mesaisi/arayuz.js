// Arayüz yardımcıları: HUD, bildirim, panel yığını
import {ik} from './ikon.js';
import {K,tl} from './isler.js';
import * as S from './ses.js';
export const $=i=>document.getElementById(i),h=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const dokun=(b,f)=>{b.addEventListener('click',e=>{e.preventDefault();S.uyan();f(e)});return b};
export const titre=n=>{if(K.ayar.titre)try{navigator.vibrate?.(n)}catch{}};
export const sade=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let nb=0,ky=0;
export const ui={
  kur(){$('bDur').innerHTML=$('bDur2').innerHTML=ik('dur');$('bFener').innerHTML=ik('fener');$('bComel').innerHTML=ik('comel');$('bKam').innerHTML=ik('kamera');$('bKorna').innerHTML=ik('korna');$('bEl').innerHTML=ik('elfren');$('olcGor').innerHTML=ik('goz');$('olcSes').innerHTML=ik('kulak');this.kul('')},
  bildir(m,c='',sn=2.6){const L=$('bildir'),d=document.createElement('div');d.className=c;d.textContent=m;for(const e of[...L.children])if(e.textContent===m)e.remove();L.append(d);while(L.children.length>3)L.firstChild.remove();setTimeout(()=>{d.classList.add('git');setTimeout(()=>d.remove(),320)},sn*1000)},
  konus(ad,m){const k=$('konus');k.innerHTML=`<b>${h(ad)}:</b> ${h(m)}`;k.classList.add('var');clearTimeout(ky);ky=setTimeout(()=>k.classList.remove('var'),2600)},
  gorev(a,m){$('gorevAd').textContent=a;$('gorevMetin').textContent=m},
  ipucu(a,b){const i=$('ipucu'),k=a+'|'+b;if(this._ip===k)return;this._ip=k;i.classList.toggle('var',!!a);$('nisan').classList.toggle('var',!!a);if(a){i.children[0].textContent=a;i.children[1].textContent=b||''}},
  kul(i,uy){const k=i+(uy?1:0);if(this._ku===k)return;this._ku=k;const b=$('bKul');b.classList.toggle('bosta',!i);b.classList.toggle('uyari',!!uy);b.querySelector('span').innerHTML=ik(i||'el')},
  halka(p){const v=p?p.toFixed(3):0;if(this._ha!==v){this._ha=v;$('halka').style.setProperty('--p',v)}},
  olc(id,v,renk){const e=$(id),q=(v*40|0)+renk;if(e._q===q)return;e._q=q;e.style.setProperty('--v',Math.min(1,v).toFixed(3));e.style.setProperty('--h',renk)},
  canta(kg,mx,de,n){const c=$('cantaK'),k=[kg.toFixed(1),mx,de].join();if(c._k===k)return;const ilk=c._k===undefined;c._k=k;$('cantaY').innerHTML=`<b>${tl(de)}</b>${kg.toLocaleString('tr-TR',{maximumFractionDigits:1})} / ${mx} kg`;c.style.setProperty('--d',Math.min(1,kg/mx));c.classList.toggle('dolu',kg>mx*.9);if(!ilk){c.classList.remove('zip');void c.offsetWidth;c.classList.add('zip')}},
  alarm(sn,m){const a=$('alarm');a.hidden=sn===null;if(sn!==null){$('alarmSn').textContent=Math.ceil(sn);if(m)$('alarmYazi').textContent=m}},
  // Farkındalık okları: a açı (ekranda), f doluluk, d durum
  gozler(L){const c=$('gozler'),g=c._g||(c._g=c.getContext('2d')),q=Math.min(2,devicePixelRatio);if(c.width!==300*q){c.width=c.height=300*q}g.setTransform(q,0,0,q,150*q,150*q);g.clearRect(-150,-150,300,300);for(const o of L){g.save();g.rotate(o.a);const R=112;g.lineCap='butt';g.beginPath();g.arc(0,0,R,-Math.PI/2-.24,-Math.PI/2+.24);g.lineWidth=9;g.strokeStyle='#0f0e0c99';g.stroke();g.beginPath();g.arc(0,0,R,-Math.PI/2-.24*o.f,-Math.PI/2+.24*o.f);g.lineWidth=5;g.strokeStyle=o.k?'#d2452f':o.f>.42?'#e98a78':'#ece4d2';g.stroke();g.beginPath();g.moveTo(0,-R-15);g.lineTo(-6,-R-6);g.lineTo(6,-R-6);g.closePath();g.fillStyle=g.strokeStyle;g.fill();g.restore()}},
  // Paneller
  panel(c,ic,{kapat,geri=true}={}){const d=document.createElement('div');d.className='pn '+c;d.innerHTML=ic;d.setAttribute('role','dialog');$('katman').append(d);const o=document.activeElement;this.yig.push(d);const k=()=>{if(!d.isConnected)return;d.remove();this.yig=this.yig.filter(x=>x!==d);try{o?.focus?.({preventScroll:true})}catch{}kapat?.()};d.kapat=k;d.geri=geri;const b=d.querySelector('[autofocus],.bt,button');if(matchMedia('(pointer:fine)').matches)b?.focus({preventScroll:true});return d},yig:[],
  acik(){return this.yig.length>0},
  sor(b,m,tus){return new Promise(r=>{const p=this.panel('orta',`<h2>${h(b)}</h2><p>${h(m)}</p><div class="yanyana">${tus.map((t,i)=>`<button class="bt ${t[1]||''}" data-i="${i}">${h(t[0])}</button>`).join('')}</div>`);p.querySelectorAll('[data-i]').forEach(e=>dokun(e,()=>{S.cal('tik',{v:.6,y:0});p.kapat();r(+e.dataset.i)}))})},
  async perde(f,m=350){const p=$('perde');p.classList.add('var');await new Promise(r=>setTimeout(r,m));try{await f()}finally{p.classList.remove('var')}},
  yuk(p,m){const y=$('yukleme');y.classList.remove('git');y.querySelector('i').style.width=Math.round(p*100)+'%';if(m)$('yukYazi').textContent=m},yukBit(){$('yukleme').classList.add('git')}
};
export const puan=(n,m=3)=>`<span class="puan" aria-label="${n} / ${m} yıldız">${Array.from({length:m},(_,i)=>ik('yildiz',i<n?'dolu':'')).join('')}</span>`;
