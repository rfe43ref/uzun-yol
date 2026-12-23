// Dünya: şehirler, yol ağı, arazi, binalar, tabelalar, çarpışma nesneleri
import * as THREE from 'three';
import {clamp,lerp,smooth,mod,rng,noise,fbm,cellRand,Batch,canvasTex,fitText,FONT} from './util.js';

export const CITIES=[
 {name:'İzmir',x:-3000,z:900,y:5,kind:'liman',desc:'Ege kıyısında liman kenti',co:['Dalgakıran Liman','Martı Balıkçılık']},
 {name:'Bursa',x:-1200,z:-700,y:30,kind:'sanayi',desc:'Dökümhaneler ve fabrikalar',co:['Uluçınar Çelik','Örs Makine']},
 {name:'Konya',x:-900,z:2000,y:18,kind:'ova',desc:'Uçsuz bucaksız buğday ovası',co:['Bozkır Gıda','Başaklı Değirmen']},
 {name:'Yelkaya',x:900,z:-2100,y:95,kind:'dağ',desc:'Karlı geçidin eteğinde dağ kasabası',co:['Zirve Maden','Yelkaya Enerji']},
 {name:'Çamdere',x:1100,z:600,y:48,kind:'orman',desc:'Çam ormanlarının ortasında',co:['Çamdere Kereste','Ladin Mobilya']},
 {name:'Tuzburnu',x:3000,z:-500,y:22,kind:'göl',desc:'Göl kıyısında kimya merkezi',co:['Beyaz Göl Tuz','Tuzburnu Kimya']},
 {name:'Sarıkum',x:2700,z:2200,y:14,kind:'kum',desc:'Güneydoğuda kumullar ve cam atölyeleri',co:['Sarıkum Cam','Kumul Seramik']},
 {name:'İstanbul',x:-2700,z:-2450,y:12,kind:'bogaz',desc:'Karadeniz kıyısında büyük kent',co:['Yedi Tepe Lojistik','Martı Tersane']},
 {name:'Antalya',x:-2500,z:2880,y:9,kind:'sahil',desc:'Akdeniz kıyısında seralar ve oteller',co:['Turunç Tarım','Sera Lojistik']},
 {name:'Karakış',x:2400,z:-3050,y:88,kind:'buz',desc:'Buz heykelleriyle ünlü kuzey kasabası',co:['Buzkıran Balık','Karakış Kereste']},
 {name:'Buzova',x:3980,z:-2200,y:74,kind:'dağ',desc:'Karlı yaylada maden kenti',co:['Buzova Nikel','Ayaz Makine']}];
const LINKS=[[0,1,170,-150],[0,2,-160,120],[1,2,190,-150],[1,3,-170,190],[1,4,150,170],[2,4,-190,150],[2,5+1,210,-190],[3,5,180,-170],[4,5,-170,190],[4,6,180,-140],[5,6,170,-190],[7,1,-150,170],[7,0,170,-150],[8,0,130,-120],[8,2,120,-130],[3,9,-120,110],[9,10,110,-110],[10,5,-120,120]];
export const HALF=8.5,LANES=[1.95,5.65],RING=34,STEP=10,SCALE=20; // 1 birim = 1 m; oyun km'si 20 kat
// Türkiye ve iki hayali komşu. Türkiye sınırında gümrük vardır; Yayla ile Doğu arasında serbest geçiş vardır (yalnız gişe).
export const LANDS=[{name:'Türkiye',short:'TÜRKİYE',color:'#c8102e'},{name:'Yayla Birliği',short:'YAYLA',color:'#1c6b52'},{name:'Doğu Federasyonu',short:'DOĞU',color:'#0b4c9e'},{name:'Kuzey Krallığı',short:'KUZEY',color:'#5f3f8f'}];
[0,0,0,1,1,2,2,0,0,3,3].forEach((l,i)=>CITIES[i].land=l);
const PLAZA=['scale','scale','toll','customs','xray','customs','xray','toll','toll','toll','scale','toll','scale','toll','scale','customs','toll','xray'];
export const PL=95,TLANE=11.6; // kontrol sahası yarı boyu, tır şeridi ekseni
const LAKES=[[250,-650,430],[2050,900,330],[-2050,2350,330],[2150,-1500,360],[-300,900,230]];

// --- Yollar ---
export const ROADS=[];
function makeRoad(pts,o){const c=new THREE.CatmullRomCurve3(pts,false,'centripetal');c.arcLengthDivisions=600;const L=c.getLength(),n=Math.max(2,Math.round(L/STEP)),P=c.getSpacedPoints(n);
  const r={...o,id:ROADS.length,n:n+1,ds:L/n,len:L,x:[],y:[],z:[],tx:[],tz:[],rail:[]};
  P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z);r.x.push(p.x);r.z.push(p.z);r.y.push(0);r.tx.push((b.x-a.x)/l);r.tz.push((b.z-a.z)/l);r.rail.push(0)});ROADS.push(r);return r}
for(const [a,b,o1,o2] of LINKS){const A=CITIES[a],B=CITIES[b],L=Math.hypot(B.x-A.x,B.z-A.z),dx=(B.x-A.x)/L,dz=(B.z-A.z)/L,v=(t,o)=>new THREE.Vector3(A.x+dx*t-dz*o,0,A.z+dz*t+dx*o);
  makeRoad([v(38,0),v(200,0),v(420,0),v(L*.36,o1),v(L*.64,o2),v(L-420,0),v(L-200,0),v(L-38,0)],{a,b,kind:'edge',limit:90});const e=ROADS.at(-1);e.plaza={type:PLAZA[e.id],s:e.len/2}}
export const EDGES=ROADS.slice();
CITIES.forEach((c,i)=>c.id=i);
CITIES.forEach((c,i)=>{c.exits=EDGES.filter(e=>e.a===i||e.b===i).map(e=>{const o=CITIES[e.a===i?e.b:e.a];return{road:e,to:o.id,ang:Math.atan2(o.z-c.z,o.x-c.x)}}).sort((p,q)=>p.ang-q.ang);
  let best=0,ang=0;c.exits.forEach((e,k)=>{const n=c.exits[(k+1)%c.exits.length],g=mod(n.ang-e.ang,Math.PI*2)||Math.PI*2;if(g>best){best=g;ang=e.ang+g/2}});
  c.spurAng=ang;const dx=Math.cos(ang),dz=Math.sin(ang),p=t=>new THREE.Vector3(c.x+dx*t,0,c.z+dz*t);
  c.spur=makeRoad([p(38),p(150),p(260),p(372)],{a:i,b:i,kind:'spur',limit:50});c.exits.push({road:c.spur,to:-1,ang});
  // Tesisler: sokağın iki yanında; yerel +z sokağa bakar
  const pad=(t,side,kind,name,k)=>{const rx=-dz*side,rz=dx*side;return{city:i,kind,name,k,t,side,x:c.x+dx*t+rx*36.5,z:c.z+dz*t+rz*36.5,h:Math.atan2(-rx,-rz),w:92,d:56}};
  c.pads=[pad(150,1,'fuel','Yakıt'),pad(150,-1,'depot',c.co[0],0),pad(290,-1,'depot',c.co[1],1),pad(290,1,'garage','Garaj'),{city:i,kind:'terminal',name:'Otogar',t:372,side:1,x:c.x+dx*394,z:c.z+dz*394,h:Math.atan2(-dx,-dz),w:0,d:0}]});
// Ek bölge (Dörtyol) kancaları: x > 15000 bu işlevlere gider
export const EX={};const far=x=>x>15000&&EX.terrain;
export const CLOSED=new Set(); // kapalı yolların kimlikleri
export const padPoint=(p,lx,lz)=>({x:p.x+lx*Math.cos(p.h)+lz*Math.sin(p.h),z:p.z-lx*Math.sin(p.h)+lz*Math.cos(p.h)});

// --- Özel yerler: köprü, tünel, dinlenme tesisleri ---
{const r=EDGES[11],c=r.len*.66,i=Math.round(c/r.ds);r.bridge={s0:c-180,s1:c+180,c,x:r.x[i],z:r.z[i],tx:r.tx[i],tz:r.tz[i]};const t=EDGES[3],d=t.len*.75;t.tunnel={s0:d-160,s1:d+160}}
export const RESTS=[];[[0,1,'Çaylı Mola'],[4,-1,'Tekerlek Lokantası'],[6,1,'Kervan Dinlenme'],[8,-1,'Göl Başı Mola'],[12,1,'Zeytin Dalı Tesisi'],[14,-1,'Toros Mola'],[16,1,'Kutup Yıldızı Mola']].forEach(([e,sd,name])=>{const r=EDGES[e],L=r.len,bad=[[L/2,275],[L*(e%2?.3:.7),110],[L*(.24+(e*.37)%1*.5),110],[L*.36,75],[L*.64,75]];let best=-1e9,bs=L/2;for(let s=540;s<L-540;s+=10){const m=Math.min(...bad.map(([a,b])=>Math.abs(s-a)-b),60);if(m>best){best=m;bs=s}}const i=Math.round(bs/r.ds),s=i*r.ds,o=sd*27.5,h=Math.atan2(r.tx[i],r.tz[i]);r.rest={s,sd,name,road:r,h,x:r.x[i]-r.tz[i]*o,z:r.z[i]+r.tx[i]*o,fit:best};RESTS.push(r.rest)});
// Bu noktada (m payla) özel bir yer var mı?
export const zone=(r,s,m=0)=>!!(r.bridge&&s>r.bridge.s0-m&&s<r.bridge.s1+m||r.tunnel&&s>r.tunnel.s0-m&&s<r.tunnel.s1+m||r.rest&&Math.abs(s-r.rest.s)<62+m);
const restF=(r,s)=>r.rest?1-smooth(52,95,Math.abs(s-r.rest.s)):0,bridF=(r,s)=>r.bridge?smooth(r.bridge.s0-6,r.bridge.s0+26,s)*(1-smooth(r.bridge.s1-26,r.bridge.s1+6,s)):0;
const inRest=(q,x,z)=>{const dx=x-q.x,dz=z-q.z,s=Math.sin(q.h),c=Math.cos(q.h);return Math.abs(dx*s+dz*c)<43&&Math.abs(dx*c-dz*s)<19.6};
export function tunnelAt(x,z,m=0){const q=nearRoad(x,z,true);return q&&q.road.tunnel&&q.d<14&&q.s>q.road.tunnel.s0-m&&q.s<q.road.tunnel.s1+m?q:null}

// Yakın yol araması için ızgara
const CELL=60,grid=new Map(),key=(i,j)=>i*4096+j;
ROADS.forEach(r=>{for(let i=0;i<r.n-1;i++){const m=112,x0=Math.floor((Math.min(r.x[i],r.x[i+1])-m)/CELL),x1=Math.floor((Math.max(r.x[i],r.x[i+1])+m)/CELL),z0=Math.floor((Math.min(r.z[i],r.z[i+1])-m)/CELL),z1=Math.floor((Math.max(r.z[i],r.z[i+1])+m)/CELL);
  for(let a=x0;a<=x1;a++)for(let b=z0;b<=z1;b++){const k=key(a,b);let l=grid.get(k);l||grid.set(k,l=[]);l.push(r,i)}}});
export function nearRoad(x,z,edgesOnly){const l=grid.get(key(Math.floor(x/CELL),Math.floor(z/CELL)));if(!l)return null;let bd=1e9,br,bi=0,bt=0;
  for(let q=0;q<l.length;q+=2){const r=l[q],i=l[q+1];if(edgesOnly&&r.kind!=='edge')continue;const ax=r.x[i],az=r.z[i],ex=r.x[i+1]-ax,ez=r.z[i+1]-az;let t=((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez);t=t<0?0:t>1?1:t;const dx=x-ax-ex*t,dz=z-az-ez*t,d=dx*dx+dz*dz;if(d<bd){bd=d;br=r;bi=i;bt=t}}
  if(!br)return null;const ex=br.x[bi+1]-br.x[bi],ez=br.z[bi+1]-br.z[bi],lat=(-(x-br.x[bi])*ez+(z-br.z[bi])*ex)/Math.hypot(ex,ez);
  return{road:br,i:bi,t:bt,d:Math.sqrt(bd),lat,y:lerp(br.y[bi],br.y[bi+1],bt),s:(bi+bt)*br.ds}}
// Yol üzerinde s (metre) ve yan kayma ile nokta
export function roadAt(r,s,lat=0,out={}){const f=clamp(s/r.ds,0,r.n-1.0001),i=Math.floor(f),t=f-i,tx=lerp(r.tx[i],r.tx[i+1],t),tz=lerp(r.tz[i],r.tz[i+1],t);
  out.x=lerp(r.x[i],r.x[i+1],t)-tz*lat;out.z=lerp(r.z[i],r.z[i+1],t)+tx*lat;out.y=lerp(r.y[i],r.y[i+1],t);out.tx=tx;out.tz=tz;return out}

// --- Yükseklik ---
const DF=50,DN=212,D0=-5300,dist=new Float32Array(DN*DN);
{const s=[];ROADS.forEach(r=>{for(let i=0;i<r.n;i+=5)s.push(r.x[i],r.z[i])});
 for(let j=0;j<DN;j++)for(let i=0;i<DN;i++){const x=D0+i*DF,z=D0+j*DF;let b=1e12;for(let k=0;k<s.length;k+=2){const a=s[k]-x,c=s[k+1]-z,d=a*a+c*c;if(d<b)b=d}dist[j*DN+i]=Math.sqrt(b)}}
export function roadDist(x,z){const u=clamp((x-D0)/DF,0,DN-1.001),v=clamp((z-D0)/DF,0,DN-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*DN+i;return lerp(lerp(dist[k],dist[k+1],a),lerp(dist[k+DN],dist[k+DN+1],a),b)}
function natural(x,z){let w=0,s=0;for(const c of CITIES){const d=(x-c.x)**2+(z-c.z)**2+9e4,q=1/(d*d);w+=q;s+=q*c.y}
  const rd=roadDist(x,z),far=smooth(70,850,rd);let y=s/w+(fbm(x/620+40,z/620+7,4)-.46)*62*(.45+.55*smooth(20,300,rd));
  const north=smooth(900,-2300,z)*smooth(-3300,-1500,x),rim=Math.max(smooth(3500,4400,x),smooth(3000,3900,Math.abs(z))*smooth(-3900,-2600,x));
  const m=Math.max(.16,north,rim*.9),rg=1-Math.abs(fbm(x/900+3,z/900+81,5)*2-1);y+=far*m*(rg*rg*470-40);
  for(const [a,b,r] of LAKES){const d=Math.hypot(x-a,z-b)+(noise(x/130,z/130)-.5)*110;y=lerp(y,-14,smooth(r,r*.55,d)*smooth(45,170,rd))}
  {const b=EDGES[11].bridge,u=Math.abs((x-b.x)*b.tx+(z-b.z)*b.tz)+(noise(x/60,z/60)-.5)*16,v=Math.abs((x-b.x)*b.tz-(z-b.z)*b.tx);if(u<180&&v<640)y=lerp(y,-14,(1-smooth(128,170,u))*(1-smooth(430,620,v)))}
  const coast=-3560+(noise(z/260,4)-.5)*190;y=lerp(y,-22,smooth(coast+60,coast-150,x));
  // Karadeniz (kuzeybatı) ve Akdeniz (güneybatı) kıyıları
  const w1=(noise(x/260,9)-.5)*150;y=lerp(y,-22,smooth(-3020+w1,-3230+w1,z)*(1-smooth(-1900,-1300,x)));return lerp(y,-22,smooth(3450+w1,3660+w1,z)*(1-smooth(-1500,-900,x)))}
const flat=(x,z,y,o)=>{for(const c of CITIES){const d=Math.hypot(x-c.x,z-c.z);if(d<650)return lerp(y,c.y-o,1-smooth(430,650,d))}return y};
ROADS.forEach(r=>{if(r.kind==='spur'){r.y.fill(CITIES[r.a].y);return}const fix=[],A=CITIES[r.a],B=CITIES[r.b];
  for(let i=0;i<r.n;i++){const a=Math.hypot(r.x[i]-A.x,r.z[i]-A.z)<440,b=Math.hypot(r.x[i]-B.x,r.z[i]-B.z)<440;fix.push(a||b);r.y[i]=a?A.y:b?B.y:Math.max(6,natural(r.x[i],r.z[i]))}
  if(r.bridge)for(let i=Math.round((r.bridge.s0-20)/r.ds);i<=(r.bridge.s1+20)/r.ds;i++){r.y[i]=27;fix[i]=true}
  const relax=n=>{for(let k=0;k<n;k++)for(let i=1;i<r.n-1;i++)if(!fix[i])r.y[i]=(r.y[i-1]+r.y[i+1])/2};relax(700);
  const m=Math.round(r.plaza.s/r.ds);for(let i=m-11;i<=m+11;i++){r.y[i]=r.y[m];fix[i]=true}if(r.rest){const k=Math.round(r.rest.s/r.ds);for(let i=k-7;i<=k+7;i++){r.y[i]=r.y[k];fix[i]=true}}relax(3000);if(r.rest)r.rest.y=r.y[Math.round(r.rest.s/r.ds)];
  r.plaza.y=r.y[Math.round(r.plaza.s/r.ds)];});
export const wide=(r,s)=>r.plaza?1-smooth(PL+10,PL+55,Math.abs(s-r.plaza.s)):0;
export function terrain(x,z){if(far(x))return EX.terrain(x,z);let y=flat(x,z,natural(x,z),.12);const r=nearRoad(x,z);if(r&&r.d<105)y=lerp(y,r.y-.3,(1-smooth(17+wide(r.road,r.s)*10+restF(r.road,r.s)*38,100,r.d))*(1-bridF(r.road,r.s)));return y}
export const cityAt=(x,z,rad=430)=>CITIES.find(c=>(x-c.x)**2+(z-c.z)**2<rad*rad);
// Tekerleğin bastığı yüzey: {y, asphalt}
export function surface(x,z,out){if(far(x))return EX.surface(x,z,out);const r=nearRoad(x,z),c=cityAt(x,z,440);let y,a=false;
  const pw=r&&r.road.plaza&&Math.abs(r.s-r.road.plaza.s)<PL?10:0;if(r&&(r.d<HALF+.8+pw||r.road.rest&&r.d<52&&inRest(r.road.rest,x,z)))a=true;
  if(c){y=c.y;if(!a){const d=Math.hypot(x-c.x,z-c.z);a=(d<53&&d>25)||Math.hypot(x-c.spur.x.at(-1),z-c.spur.z.at(-1))<32||c.pads.some(p=>{const dx=x-p.x,dz=z-p.z,s=Math.sin(p.h),k=Math.cos(p.h);return Math.abs(dx*k-dz*s)<p.w/2&&Math.abs(dx*s+dz*k)<p.d/2+4})}}
  else if(a)y=r.y;else{y=terrain(x,z);if(r&&r.d<HALF+5+pw)y=lerp(r.y,y,smooth(HALF+.8+pw,HALF+5+pw,r.d))}
  out.y=y;out.asphalt=a;out.road=r;out.city=c;return out}
// Bariyer: dolgu yüksek ya da viraj sert ise
EDGES.forEach(r=>{for(let i=4;i<r.n-4;i++){if(cityAt(r.x[i],r.z[i],470)||wide(r,i*r.ds)>0||restF(r,i*r.ds)>.2)continue;if(zone(r,i*r.ds)&&!r.rest||r.bridge&&zone(r,i*r.ds,20)||r.tunnel&&zone(r,i*r.ds,30)){r.rail[i]=3;continue}const nx=-r.tz[i],nz=r.tx[i],R=terrain(r.x[i]+nx*48,r.z[i]+nz*48),L=terrain(r.x[i]-nx*48,r.z[i]-nz*48);let k=0;if(r.y[i]-R>4.5)k|=1;if(r.y[i]-L>4.5)k|=2;r.rail[i]=k}
  for(const b of [1,2])for(let i=1;i<r.n-1;i++)if(!(r.rail[i]&b)&&(r.rail[i-1]&b)&&!wide(r,i*r.ds)&&!restF(r,i*r.ds)&&r.rail.slice(i,i+7).some(v=>v&b))r.rail[i]|=b});

// Tır hız sınırı: çift yönlü yolda 80; Doğu Federasyonu'nda 90
export const limitAt=(r,s)=>r.kind==='spur'?50:CITIES[s<r.len/2?r.a:r.b].land===2?90:80;
// Nazar boncukları: her yolda bir tane, yol kenarında gizli
export const BEADS=EDGES.map((r,i)=>{const L=r.len;let s=L*(.24+(i*.37)%1*.5);if(Math.abs(s-r.plaza.s)<PL+110)s=r.plaza.s+(s<r.plaza.s?-1:1)*(PL+170);return{id:i,road:r,s,lat:(i%2?1:-1)*(HALF+4.6)}});
// Hız kameraları
export const RADARS=[];EDGES.forEach((r,i)=>{const s=r.len*(i%2?.3:.7);RADARS.push({road:r,s,dir:i%3===0?-1:1,...roadAt(r,s,0)});});

// --- Çarpışma nesneleri ---
const col=new Map();
export function addCollider(x,z,hx,hz,h=0){const o={x,z,hx,hz,c:Math.cos(h),s:Math.sin(h)},R=Math.hypot(hx,hz)+3;for(let a=Math.floor((x-R)/CELL);a<=Math.floor((x+R)/CELL);a++)for(let b=Math.floor((z-R)/CELL);b<=Math.floor((z+R)/CELL);b++){const k=key(a,b);let l=col.get(k);l||col.set(k,l=[]);l.push(o)}return o}
// Daireyi dışarı iten vektör (nx,nz,derinlik) ya da null
export function blocked(x,z){const l=col.get(key(Math.floor(x/CELL),Math.floor(z/CELL)));return!!l&&l.some(o=>{if(o.hx<1.5||o.hz<1.5)return false;const dx=x-o.x,dz=z-o.z;return Math.abs(dx*o.c-dz*o.s)<o.hx+.35&&Math.abs(dx*o.s+dz*o.c)<o.hz+.35})}
export function hitCircle(x,z,r){let best=null;const l=col.get(key(Math.floor(x/CELL),Math.floor(z/CELL)));
  if(l)for(const o of l){const dx=x-o.x,dz=z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,cu=clamp(u,-o.hx,o.hx),cv=clamp(v,-o.hz,o.hz);let a=u-cu,b=v-cv,d=Math.hypot(a,b),p;
    if(d>=r)continue;if(d<1e-4){const pu=o.hx-Math.abs(u),pv=o.hz-Math.abs(v);if(pu<pv){a=Math.sign(u)||1;b=0;p=pu+r}else{a=0;b=Math.sign(v)||1;p=pv+r}}else{a/=d;b/=d;p=r-d}
    if(!best||p>best.p)best={nx:a*o.c+b*o.s,nz:-a*o.s+b*o.c,p}}
  const ch=far(x)?EX.chunk(x,z):chunks.get(ckey(Math.floor(x/CH),Math.floor(z/CH)));if(ch)for(const t of ch.trees){const dx=x-t[0],dz=z-t[1],d=Math.hypot(dx,dz),R=r+.3;if(d<R&&d>.001&&(!best||R-d>best.p))best={nx:dx/d,nz:dz/d,p:R-d}}
  const q=nearRoad(x,z,true);if(q&&q.road.rail[q.i]){const e=HALF+.9,k=q.road.rail[q.i],s=Math.sign(q.lat);if((s>0?k&1:k&2)&&q.d+r>e&&q.d<e+.6){const p=q.d+r-e,tx=q.road.tx[q.i],tz=q.road.tz[q.i];if(!best||p>best.p)best={nx:tz*s,nz:-tx*s,p,rail:1}}}
  return best}

// --- Arazi parçaları ---
const CH=200,CN=20,chunks=new Map(),ckey=(i,j)=>(i+500)*2000+j+500;let scene,terrMat,farMat,treeG,treeM,index;
export const env={night:{value:0},cam:{value:new THREE.Vector2()}};
const hex=h=>new THREE.Color(h),K={grass:hex(0x71873d),grass2:hex(0x8d9a4c),forest:hex(0x4c6532),rock:hex(0x86807a),snow:hex(0xf1f4f7),sand:hex(0xd9bd83),beach:hex(0xcdb98c),wheat:hex(0xd3ad4e),soil:hex(0x8d6848),lav:hex(0x8a7a9e),dry:hex(0xa49a5e)},tc=new THREE.Color();
const near=(c,x,z,a,b)=>1-smooth(a,b,Math.hypot(x-CITIES[c].x,z-CITIES[c].z));
function ground(x,z,y,slope){const n=fbm(x/170+5,z/170,3);tc.copy(K.grass).lerp(K.grass2,smooth(.35,.7,n)).lerp(K.dry,smooth(.5,.8,noise(x/420,z/420+50))*.7);
  tc.lerp(K.forest,near(4,x,z,700,1900)*.8);const s=near(6,x,z,500,1700)*smooth(.2,.5,n+near(6,x,z,300,1300)*.5);tc.lerp(K.sand,s);
  const f=near(2,x,z,1100,1900);if(f>.1&&slope<.22){const a=.35,u=x*Math.cos(a)-z*Math.sin(a),v=x*Math.sin(a)+z*Math.cos(a),k=cellRand(Math.floor(u/120),Math.floor(v/70));if(k<.62){tc.lerp(k<.24?K.wheat:k<.36?K.soil:k<.44?K.lav:k<.54?K.grass2:K.forest,f*.85)}}
  tc.lerp(K.snow,Math.max(near(9,x,z,700,1500),near(10,x,z,700,1500))*.92*smooth(.12,.4,n+.12));tc.lerp(K.rock,smooth(.35,.75,slope));tc.lerp(K.snow,smooth(150,215,y+(n-.5)*60)*(1-smooth(.75,1.3,slope)));tc.lerp(K.beach,1-smooth(1,4.5,y));return tc}
function treeDensity(x,z){return clamp(.16+near(4,x,z,900,2100)*.75+near(3,x,z,600,1900)*.4-near(6,x,z,900,1900)*.5-near(2,x,z,900,1800)*.12,.02,1)*smooth(.28,.62,fbm(x/240+9,z/240+2,3))}
function buildChunk(ci,cj){const x0=ci*CH,z0=cj*CH,cs=CH/CN,W=CN+3,H=new Float32Array(W*W);for(let j=0;j<W;j++)for(let i=0;i<W;i++)H[j*W+i]=terrain(x0+(i-1)*cs,z0+(j-1)*cs);
  const N=(CN+1)**2,p=new Float32Array(N*3),n=new Float32Array(N*3),c=new Float32Array(N*3),u=new Float32Array(N*2);let k=0;
  for(let j=0;j<=CN;j++)for(let i=0;i<=CN;i++,k++){const q=(j+1)*W+i+1,gx=(H[q+1]-H[q-1])/(2*cs),gz=(H[q+W]-H[q-W])/(2*cs),l=Math.hypot(gx,gz,1),x=x0+i*cs,z=z0+j*cs;p[k*3]=i*cs;p[k*3+1]=H[q];p[k*3+2]=j*cs;n[k*3]=-gx/l;n[k*3+1]=1/l;n[k*3+2]=-gz/l;
    const g=ground(x,z,H[q],Math.hypot(gx,gz));c[k*3]=g.r;c[k*3+1]=g.g;c[k*3+2]=g.b;u[k*2]=x/14;u[k*2+1]=z/14}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(index);
  const m=new THREE.Mesh(g,terrMat);m.position.set(x0,0,z0);m.receiveShadow=true;m.updateMatrixWorld();m.matrixAutoUpdate=false;scene.add(m);
  // Ağaç ve kaya serpiştir
  const R=rng(ci*7919+cj*104729+11),sets=[[],[],[]],trees=[];
  for(let q=0;q<86;q++){const x=x0+R()*CH,z=z0+R()*CH,a=R(),b=R(),cc=R();if(cityAt(x,z,405))continue;if(roadDist(x,z)<150){const r=nearRoad(x,z);if(r&&(r.d<18||r.d<100&&zone(r.road,r.s,r.road.tunnel?8:0)))continue}
    const d=treeDensity(x,z),rock=a>.965;if(!rock&&a>d)continue;const y=terrain(x,z);if(y<2||y>235)continue;const con=y>70||near(4,x,z,900,2000)>b||near(3,x,z,900,2000)>b;sets[rock?2:con?0:1].push([x,y,z,rock?.8+b*2.2:.75+b*.7,cc*6.3,cc]);if(!rock)trees.push([x,z])}
  const inst=[],M=new THREE.Matrix4(),Q=new THREE.Quaternion(),U=new THREE.Vector3(0,1,0),S=new THREE.Vector3(),P=new THREE.Vector3(),cl=new THREE.Color();
  sets.forEach((s,t)=>{if(!s.length)return;const im=new THREE.InstancedMesh(treeG[t],treeM,s.length);s.forEach((e,i)=>{S.setScalar(e[3]);if(t<2)S.y*=.85+e[5]*.4;M.compose(P.set(e[0]-x0,e[1]-.25,e[2]-z0),Q.setFromAxisAngle(U,e[4]),S);im.setMatrixAt(i,M);im.setColorAt(i,cl.setHSL(t===1?.2+e[5]*.06:.27,t===2?0:.12,.72+e[5]*.28))});im.position.set(x0,0,z0);im.castShadow=true;im.computeBoundingSphere();scene.add(im);inst.push(im)});
  return{m,inst,trees,ci,cj}}
let queue=[],last='';
export function updateTerrain(x,z,radius,budget){env.cam.value.set(x,z);if(far(x))return EX.update(x,z,radius,budget);const ci=Math.floor(x/CH),cj=Math.floor(z/CH),k=ci+','+cj+','+radius;
  if(k!==last){last=k;queue=[];for(let a=-radius;a<=radius;a++)for(let b=-radius;b<=radius;b++)if(!chunks.has(ckey(ci+a,cj+b)))queue.push([a*a+b*b,ci+a,cj+b]);queue.sort((p,q)=>q[0]-p[0]);
    for(const [q,c] of chunks)if(Math.max(Math.abs(c.ci-ci),Math.abs(c.cj-cj))>radius+1){scene.remove(c.m);c.m.geometry.dispose();c.inst.forEach(i=>{scene.remove(i);i.dispose()});chunks.delete(q)}}
  const t=performance.now();while(queue.length&&performance.now()-t<budget){const [,a,b]=queue.pop();chunks.set(ckey(a,b),buildChunk(a,b))}return queue.length}

// --- Kurulum ---
export let water;export const M={};
export function init(sc){scene=sc;index=[];for(let j=0;j<CN;j++)for(let i=0;i<CN;i++){const a=j*(CN+1)+i,b=a+CN+1;index.push(a,b,a+1,b,b+1,a+1)}index=new THREE.BufferAttribute(new Uint16Array(index),1);
  const R=rng(5),detail=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#e6e6e6';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=170+R()*85|0;g.fillStyle=`rgba(${v},${v},${v},.5)`;const x=R()*w,y=R()*h;g.fillRect(x,y,1+R()*2,2+R()*5)}},{repeat:1,aniso:8});
  terrMat=new THREE.MeshLambertMaterial({vertexColors:true,map:detail});farMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  M.ground=[terrMat,farMat];farMat.onBeforeCompile=s=>{s.uniforms.uCam=env.cam;s.uniforms.uR=env.farR;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position.xz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vW;uniform vec2 uCam;uniform float uR;').replace('void main() {','void main() {\nvec2 q=abs(vW-uCam);if(max(q.x,q.y)<uR)discard;')};
  // Uzak arazi
  {const n=124,sz=10600,g=new THREE.PlaneGeometry(sz,sz,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=terrain(x,z);p.setY(i,y-2);const e=30,sl=Math.hypot(terrain(x+e,z)-y,terrain(x,z+e)-y)/e,t=ground(x,z,y,sl);const d=treeDensity(x,z)*.8*(y>2&&y<235?1:0);t.lerp(K.forest,d);c.push(t.r,t.g,t.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new THREE.Mesh(g,farMat);m.frustumCulled=false;scene.add(m)}
  // Ağaç geometrileri
  const con=new Batch();con.cyl(.16,.24,1.6,5,0,.8,0,0x6b4a30);for(const [r,h,y,c] of [[2.1,3.4,2.9,0x3d5a34],[1.65,3.1,4.8,0x466639],[1.1,2.9,6.7,0x52753f]])con.add(new THREE.ConeGeometry(r,h,7,1,true),0,y,0,c,0,y);
  const leaf=new Batch();leaf.cyl(.18,.28,2.8,5,0,1.4,0,0x74553a);for(const [r,x,y,z,c] of [[2,0,4.3,0,0x6f8a35],[1.45,1.2,3.7,.5,0x5f7a30],[1.4,-1,3.9,-.7,0x7d983d],[1.2,.2,5.7,.2,0x88a344]])leaf.add(new THREE.IcosahedronGeometry(r,1),x,y,z,c);
  const rock=new Batch();rock.add(new THREE.DodecahedronGeometry(.9,0),0,.25,0,0x9a948c,.3,.5,.2);treeG=[con.geo(),leaf.geo(),rock.geo()];treeM=new THREE.MeshLambertMaterial({vertexColors:true});
  // Su
  water=new THREE.Mesh(new THREE.PlaneGeometry(16000,16000),new THREE.MeshStandardMaterial({color:0x2d6f86,roughness:.22,metalness:.1}));water.rotation.x=-Math.PI/2;water.position.y=0;scene.add(water);
  buildRoads(R);buildSigns();EDGES.forEach(buildPlaza);buildSignals();CITIES.forEach(c=>buildCity(c));buildVillages();buildBalloons();EDGES.forEach(r=>{if(r.bridge)buildBridge(r);if(r.tunnel)buildTunnel(r);if(r.rest)buildRest(r.rest)})}
env.farR={value:900};

function ribbon(xs,ys,zs,tx,tz,o0,o1,i0,i1,lift,uv){const p=[],u=[],n=[],ix=[];for(let i=i0;i<=i1;i++){for(const [o,q] of [[o0,0],[o1,1]]){p.push(xs[i]-tz[i]*o,ys[i]+lift,zs[i]+tx[i]*o);n.push(0,1,0);u.push(q,uv(i))}if(i<i1){const a=(i-i0)*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
  // üst yüz yönü
  const ax=xs[i0]-xs[i0+1];for(let k=0;k<ix.length;k+=3){const [a,b,c]=[ix[k],ix[k+1],ix[k+2]],A=[p[a*3],p[a*3+2]],B=[p[b*3],p[b*3+2]],D=[p[c*3],p[c*3+2]];if((B[1]-A[1])*(D[0]-A[0])-(B[0]-A[0])*(D[1]-A[1])<0){ix[k+1]=c;ix[k+2]=b}}
  g.setIndex(ix);return g}
const asphalt=(g,w,h,R,b=86)=>{g.fillStyle=`rgb(${b},${b},${b+3})`;g.fillRect(0,0,w,h);for(let i=0;i<w*h/22;i++){const v=b-22+R()*48|0;g.fillStyle=`rgba(${v},${v},${v+2},.55)`;g.fillRect(R()*w,R()*h,1.5,1.5)}};
function buildRoads(R){
  const tex=canvasTex(1024,1024,(g,w,h)=>{asphalt(g,w,h,R);const X=l=>(l+HALF)/(2*HALF)*w,k=w/(2*HALF);
    for(const l of [-6.6,-4.7,-2.9,-1,1,2.9,4.7,6.6]){const gr=g.createLinearGradient(X(l)-.5*k,0,X(l)+.5*k,0);gr.addColorStop(0,'rgba(30,30,32,0)');gr.addColorStop(.5,'rgba(30,30,32,.22)');gr.addColorStop(1,'rgba(30,30,32,0)');g.fillStyle=gr;g.fillRect(X(l)-.5*k,0,k,h)}
    g.fillStyle='#ecebe4';for(const l of [-7.65,7.65])g.fillRect(X(l)-.09*k,0,.18*k,h);for(const l of [-.2,.2])g.fillRect(X(l)-.07*k,0,.14*k,h);for(const l of [-3.8,3.8])for(let q=0;q<2;q++)g.fillRect(X(l)-.075*k,q*h/2,.15*k,h/4)},{repeat:1,aniso:16});
  M.road=new THREE.MeshStandardMaterial({map:tex,roughness:.93,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const plain=canvasTex(256,256,(g,w,h)=>asphalt(g,w,h,R,92),{repeat:1,aniso:8});M.plain=new THREE.MeshStandardMaterial({map:plain,roughness:.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  M.line=new THREE.MeshLambertMaterial({color:0xecebe4,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});M.steel=new THREE.MeshLambertMaterial({color:0xb9bec2,side:THREE.DoubleSide});
  const posts=[];
  for(const r of ROADS){for(let i=0;i<r.n-1;i+=30){const e=Math.min(r.n-1,i+30),m=new THREE.Mesh(ribbon(r.x,r.y,r.z,r.tx,r.tz,-HALF,HALF,i,e,0,k=>k*r.ds/24),M.road);m.receiveShadow=true;scene.add(m)}
    // Çakıl banket
    // Bariyerler
    for(const [bit,s] of [[1,1],[2,-1]]){let a=-1;for(let i=0;i<r.n;i++){const on=r.rail[i]&bit;if(on&&a<0)a=i;if((!on||i===r.n-1)&&a>=0){if(i-a>2){const p=[],ix=[];for(let k=a;k<i;k++){const o=s*(HALF+.9),x=r.x[k]-r.tz[k]*o,z=r.z[k]+r.tx[k]*o;p.push(x,r.y[k]+.45,z,x-r.tz[k]*-s*.08,r.y[k]+.62,z+r.tx[k]*-s*.08,x,r.y[k]+.8,z);if(k<i-1){const q=(k-a)*3;ix.push(q,q+3,q+1,q+1,q+3,q+4,q+1,q+4,q+2,q+2,q+4,q+5)}posts.push([x,r.y[k],z,1])}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,M.steel);m.castShadow=true;scene.add(m)}a=-1}}}
    if(r.kind==='edge')for(let i=5;i<r.n-5;i+=4)for(const s of [1,-1])if(!(r.rail[i]&(s>0?1:2))&&Math.abs(i*r.ds-r.plaza.s)>PL+5&&!zone(r,i*r.ds))posts.push([r.x[i]-r.tz[i]*s*(HALF+.8),r.y[i]-.2,r.z[i]+r.tx[i]*s*(HALF+.8),0])}
  const mk=(b,l)=>{const im=new THREE.InstancedMesh(b.geo(),new THREE.MeshLambertMaterial({vertexColors:true}),l.length),m=new THREE.Matrix4();l.forEach((q,i)=>im.setMatrixAt(i,m.makeTranslation(q[0],q[1],q[2])));im.frustumCulled=false;scene.add(im)};
  mk(new Batch().box(.12,.8,.12,0,.3,0,0x9aa0a4),posts.filter(p=>p[3]));mk(new Batch().box(.12,.9,.12,0,.45,0,0xf3f3ee).box(.14,.16,.14,0,.75,0,0xd9322a),posts.filter(p=>!p[3]))}

const signMat=t=>new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.12});export const signMats=[];
function board(tex,w,h,x,y,z,ang){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),signMat(tex));m.position.set(x,y,z);m.rotation.y=ang;scene.add(m);signMats.push(m.material);return m}
const plate=(g,w,h,bg,r=22)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.roundRect(11,11,w-22,h-22,r);g.stroke();g.fillStyle='#fff';g.textBaseline='middle'};
function buildSigns(){const poles=new Batch(),G='#0a5c43',B='#0b4c9e';
  const limit=n=>canvasTex(128,128,g=>{g.clearRect(0,0,128,128);g.fillStyle='#fff';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.lineWidth=15;g.strokeStyle='#d0202a';g.beginPath();g.arc(64,64,53,0,7);g.stroke();g.fillStyle='#111';g.textAlign='center';g.textBaseline='middle';g.font='800 62px '+FONT;g.fillText(n,64,70)});
  const L={50:limit(50),80:limit(80),90:limit(90)},cam=canvasTex(160,200,(g,w,h)=>{plate(g,w,h,B,14);g.textAlign='center';g.fillRect(38,52,72,46);g.beginPath();g.moveTo(110,75);g.lineTo(134,56);g.lineTo(134,94);g.fill();fitText(g,'RADAR',80,142,130,38)});
  const side=(r,s,dir,o)=>{const p=roadAt(r,s,dir*o);return{...p,ang:Math.atan2(-p.tx*dir,-p.tz*dir)}};
  const circ=(t,p,h)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(.62,24),signMat(t));m.position.set(p.x,p.y+h,p.z);m.rotation.y=p.ang;scene.add(m);signMats.push(m.material);poles.cyl(.05,.05,h+.2,5,p.x-Math.sin(p.ang)*.07,p.y+h/2-.1,p.z-Math.cos(p.ang)*.07,0x9aa0a4)};
  for(const r of EDGES)for(const dir of [1,-1]){const node=CITIES[dir>0?r.b:r.a],from=CITIES[dir>0?r.a:r.b],end=dir>0?r.len:0,at=q=>end-dir*q;
    // Yaklaşma levhası: kavşaktan çıkışlar
    const me=node.exits.find(e=>e.road===r),outs=node.exits.filter(e=>e.road!==r).map(e=>({e,d:mod(me.ang-e.ang,Math.PI*2)})).sort((a,b)=>a.d-b.d);
    const t=canvasTex(768,384,(g,w,h)=>{plate(g,w,h,G);const n=outs.length,rh=(h-40)/n;outs.forEach(({e},i)=>{const y=22+rh*(i+.5);g.textAlign='left';g.save();g.translate(68,y);g.rotate([1.2,.2,-.5,-1,-1.4,-1.8][Math.min(5,Math.round((outs[i].d/(Math.PI*2))*5))]);g.fillRect(-6,-4,12,30);g.beginPath();g.moveTo(-20,0);g.lineTo(0,-28);g.lineTo(20,0);g.fill();g.restore();fitText(g,e.to<0?'Sanayi, Şehir merkezi':CITIES[e.to].name,120,y+4,440,Math.min(58,rh*.72));if(e.to>=0){g.textAlign='right';fitText(g,Math.round((e.road.len+80)*SCALE/1000)+' km',w-38,y+4,150,Math.min(50,rh*.62))}})},{aniso:8});
    const p=side(r,at(230),dir,HALF+5.2);board(t,8,4,p.x,p.y+4.6,p.z,p.ang);for(const q of [-2.8,2.8])poles.cyl(.12,.14,6.8,6,p.x+Math.cos(p.ang)*q-Math.sin(p.ang)*.2,p.y+3,p.z-Math.sin(p.ang)*q-Math.cos(p.ang)*.2,0x8d9397);addCollider(p.x,p.z,3,.3,p.ang);
    // Şehir girişi
    const q=side(r,at(400),dir,HALF+3.4);board(canvasTex(512,150,(g,w,h)=>{plate(g,w,h,B);g.textAlign='center';fitText(g,node.name,w/2,h/2+6,440,84)}),4.6,1.35,q.x,q.y+2.5,q.z,q.ang);for(const o of [-1.8,1.8])poles.cyl(.06,.06,3.2,5,q.x+Math.cos(q.ang)*o-Math.sin(q.ang)*.08,q.y+1.5,q.z-Math.sin(q.ang)*o-Math.cos(q.ang)*.08,0x9aa0a4);
    circ(L[50],side(r,at(385),dir,HALF+2),2.5);circ(L[from.land===2?90:80],side(r,end-dir*(r.len-440),dir,HALF+2),2.5)}
  for(const c of RADARS){const p=side(c.road,c.s-c.dir*150,c.dir,HALF+2.2);board(cam,1.2,1.5,p.x,p.y+2.6,p.z,p.ang);poles.cyl(.05,.05,2.6,5,p.x-Math.sin(p.ang)*.07,p.y+1.2,p.z-Math.cos(p.ang)*.07,0x9aa0a4);const k=side(c.road,c.s,c.dir,HALF+2.4);poles.cyl(.09,.12,3.4,6,k.x,k.y+1.6,k.z,0x6d7378).at(k.x,k.y,k.z,k.ang).box(.6,.75,.5,0,3.4,0,0xe2e4e6).box(.3,.3,.06,0,3.45,.28,0x15181b).at(0,0,0)}
  // Reklam panoları (hayali markalar)
  const ads=[['Dağkeçisi Ayran','Yola serin çık','#1f7a8c','#fff'],['Poyraz Kamyon','Yokuş tanımaz','#c8102e','#fff'],['Uykunu al','Yorgunsan mola ver','#f2efe6','#1b1b1b'],['Tekerlek Lokantası','Kuru, pilav, turşu','#e2b007','#2a1a08'],['Yelkaya Kayak','Kar seni bekliyor','#e9f2f8','#0b4c9e']];
  ads.forEach(([a,b,bg,fg],i)=>EDGES.filter((_,k)=>k%5===i).forEach((r,k)=>{const dir=k%2?-1:1,s=r.len*(dir>0?.36:.64),p=side(r,s,dir,24),y=surface(p.x,p.z,{}).y;board(canvasTex(768,384,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';fitText(g,a,w/2,150,680,112,900);fitText(g,b,w/2,268,640,58,600)}),11,5.5,p.x,y+6.2,p.z,p.ang+dir*.18);poles.cyl(.28,.32,5,8,p.x,y+1.6,p.z,0x6d7378).at(p.x,y,p.z,p.ang+dir*.18).box(11.4,5.9,.3,0,6.2,-.2,0x55595d).at(0,0,0);addCollider(p.x,p.z,.4,.4)}));
  scene.add(poles.mesh(new THREE.MeshLambertMaterial({vertexColors:true})))}

let facade,roofMat,glowMat,poolMat;export const nightMats=()=>({facade,glowMat,poolMat,roof:roofMat});
function buildCity(c){const R=rng(c.id*99+3),Y=c.y;
  if(!facade){const lit=[];for(let i=0;i<64;i++)lit.push(R());const draw=em=>(g,w,h)=>{g.fillStyle=em?'#000':'#fff';g.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const k=lit[j*8+i],x=i*64,y=j*64;if(em){if(k<.4){g.fillStyle=k<.2?'#ffd58c':k<.32?'#ffe9c4':'#bcd4ff';g.fillRect(x+15,y+14,34,34)}}else{g.fillStyle='#e4e0da';g.fillRect(x,y+58,64,6);g.fillStyle='#4a5a66';g.fillRect(x+15,y+14,34,34);g.fillStyle='#8296a3';g.fillRect(x+15,y+14,34,12);g.fillStyle='#d6d2cb';g.fillRect(x+31,y+14,3,34);g.fillRect(x+12,y+48,40,4)}}};
    facade=new THREE.MeshLambertMaterial({vertexColors:true,map:canvasTex(512,512,draw(0),{repeat:1}),emissive:0xffffff,emissiveMap:canvasTex(512,512,draw(1),{repeat:1}),emissiveIntensity:0});roofMat=roofMat||new THREE.MeshLambertMaterial({vertexColors:true});
    glowMat=new THREE.MeshBasicMaterial({color:0xffe2ae});poolMat=new THREE.MeshBasicMaterial({map:canvasTex(128,128,(g)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,205,130,1)');q.addColorStop(.5,'rgba(255,190,110,.35)');q.addColorStop(1,'rgba(255,180,100,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6})}
  const f=new Batch(),b=new Batch(),glow=new Batch(),pool=new Batch();
  // Dönel kavşak
  const disc=(r,x,z,y,mat,seg=48)=>{const g=new THREE.CircleGeometry(r,seg);g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r/4,uv.getY(i)*r/4);const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);m.receiveShadow=true;scene.add(m)};
  disc(53,c.x,c.z,Y+.025,M.plain);const ex=c.spur.x.at(-1),ez=c.spur.z.at(-1);disc(32,ex,ez,Y+.025,M.plain);
  const ln=new Batch(),arc=(r,a0,a1,w)=>{const g=new THREE.RingGeometry(r-w/2,r+w/2,Math.max(2,Math.ceil(Math.abs(a1-a0)*14)),1,-a1,a1-a0);g.rotateX(-Math.PI/2);ln.add(g,c.x,Y+.05,c.z)};
  arc(26.4,0,Math.PI*2,.2);for(let i=0;i<24;i++)arc(34,i*Math.PI/12,i*Math.PI/12+.13,.16);
  {const A=c.exits.map(e=>e.ang).sort((p,q)=>p-q);A.forEach((a,i)=>{const n=i+1<A.length?A[i+1]:A[0]+Math.PI*2;arc(43,a+.24,n-.24,.2)});
   c.exits.forEach(e=>{const d=[Math.cos(e.ang),Math.sin(e.ang)];for(let k=0;k<7;k++){const o=1+k*1.05,x=c.x+d[0]*46+d[1]*o,z=c.z+d[1]*46-d[0]*o;ln.add(new THREE.PlaneGeometry(.55,.55).rotateX(-Math.PI/2),x,Y+.06,z,0xffffff,0,-e.ang)}})}
  const lm=new THREE.Mesh(ln.geo(),M.line);scene.add(lm);
  b.cyl(25.4,25.6,.36,48,c.x,Y+.1,c.z,0xd8d5cd).cyl(24.8,24.8,.4,48,c.x,Y+.13,c.z,0x6f8f3c);addCollider(c.x,c.z,17.6,17.6);addCollider(c.x,c.z,17.6,17.6,Math.PI/4);
  for(let i=0;i<40;i++){const a=i/40*6.283;b.add(new THREE.IcosahedronGeometry(.75,0),c.x+Math.cos(a)*21,Y+.6,c.z+Math.sin(a)*21,[0xc8324a,0xe9b62f,0xf2eee2,0x8d5aa8][i%4])}
  landmark(c,b,glow);
  // Tesis zeminleri
  for(const p of c.pads){if(p.kind==='terminal'){b.at(p.x,Y,p.z,p.h).box(34,.3,6,0,.15,8,0xd8d5cd).box(36,.35,8,0,5,7.6,0x0b4c9e).box(36,.2,8.4,0,4.75,7.6,0xf4f2ec);for(const x of [-15,-5,5,15])b.box(.35,4.6,.35,x,2.4,6,0xc9ccce).box(3,.5,.7,x+2.5,.6,6.4,0xb8742f);const w=padPoint(p,0,11.7);board(canvasTex(768,96,g=>{g.fillStyle='#0b4c9e';g.fillRect(0,0,768,96);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';fitText(g,c.name+' Otogarı',384,54,700,76,900)}),13,1.6,w.x,Y+5.6,w.z,p.h);const o=padPoint(p,0,7.5);addCollider(o.x,o.z,17,2.4,p.h);glow.at(p.x,Y,p.z,p.h).box(28,.06,.4,0,4.6,7.6);b.at(0,0,0);continue}const g=new THREE.PlaneGeometry(p.w,p.d+3);g.rotateX(-Math.PI/2);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*p.w/8,u.getY(i)*p.d/8);const m=new THREE.Mesh(g,M.plain),q=padPoint(p,0,1.5);m.position.set(q.x,Y+.012,q.z);m.rotation.y=p.h;m.receiveShadow=true;scene.add(m);
    const at=B=>B.at(p.x,Y,p.z,p.h),wall=(w,h,d,x,z,colr,sign,bg)=>{at(b).box(w,h,d,x,h/2,z,colr).box(w+.5,.5,d+.5,x,h+.1,z,0x5a6066);const o=padPoint(p,x,z);addCollider(o.x,o.z,w/2,d/2,p.h);if(sign){const s=padPoint(p,x,z+d/2+.12);board(canvasTex(768,128,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';fitText(g,sign,W/2,H/2+6,700,88,900)}),15,2.5,s.x,Y+h-1.9,s.z,p.h)}};
    if(p.kind==='depot'){wall(72,9.5,17,0,-19,p.k?0xd9d4c8:0xb7c2c8,p.name,p.k?'#b3262e':'#0b4c9e');at(b);for(let i=-3;i<=3;i++)b.box(4.2,4.8,.3,i*10,2.7,-10.4,0xf1f1ee).box(4.6,.5,.7,i*10,5.4,-10.3,0x33383c).box(.35,.9,.5,i*10-1.8,.8,-10.1,0x1b1d1f).box(.35,.9,.5,i*10+1.8,.8,-10.1,0x1b1d1f);
      at(ln2());for(const i of [-36,36]){at(b).box(2.5,2.7,13,i,2.55,-1.8,i<0?0x2f6fa5:0xe7e4dc).box(2.3,.3,12.6,i,1.05,-1.8,0x30343a);for(const z of [-6,-4.7,-3.4])for(const s of [-1,1])b.cyl(.5,.5,.35,12,i+s*1.05,.5,z,0x1c1d20,0,0,Math.PI/2);b.box(.2,1,.2,i-.8,.5,2.6,0x55595d).box(.2,1,.2,i+.8,.5,2.6,0x55595d);const o=padPoint(p,i,-1.8);addCollider(o.x,o.z,1.25,6.5,p.h)}}
    if(p.kind==='fuel'){wall(26,4.6,10,0,-21,0xf0ede6,'Mola Yakıt & Market','#c8102e');at(b).box(30,.9,19,0,6.6,4,0xf4f2ec).box(30.2,.5,19.2,0,6.6,4,0xc8102e);at(glow).box(24,.08,1,0,6.12,0).box(24,.08,1,0,6.12,8);at(b);
      for(const z of [-3.6,11.6])for(const x of [-9,9]){b.box(5.4,.25,1.5,x,.12,z,0xd8d5cd).box(.5,6.2,.5,x-1.8,3.1,z,0xe5e3dc).box(1,1.9,.75,x+.6,1.1,z,0xc8102e).box(.7,.5,.8,x+.6,1.6,z,0x1b2226);const o=padPoint(p,x,z);addCollider(o.x,o.z,2.7,.75,p.h)}
      b.box(1.8,9,.5,40,4.5,22,0xc8102e);const o=padPoint(p,40,22);addCollider(o.x,o.z,.9,.3,p.h)}
    if(p.kind==='garage'){wall(46,9,16,-12,-19,0xc9ccce,'Garaj & Galeri','#1c6b52');at(b);for(const i of [-26,-12,2])b.box(8.6,6,.3,i,3,-10.9,0x3b4248).box(8.6,.25,.4,i,2,-10.8,0x596269).box(8.6,.25,.4,i,4,-10.8,0x596269);wall(14,5,10,30,-20,0xe8e3d6)}}
  // Bina ızgarası
  const ca=Math.cos(c.spurAng),sa=Math.sin(c.spurAng),tone={liman:[0xf2ede1,0xe5d9c3,0xbfd3da,0xefc9a8],sanayi:[0xb98a72,0xc9b8a5,0x9fa8ad,0xd8cdbd],ova:[0xf4e7c9,0xeccfa4,0xf5f0e4,0xd9b48b],'dağ':[0xc9b49a,0xe9e2d4,0xa38a72,0xd7c6b0],orman:[0xd8c7a6,0xc69f74,0xece5d5,0xa9b08e],'göl':[0xf5f3ee,0xd4e0e3,0xe9dccb,0xc4cfd2],kum:[0xe8cfa0,0xf0dfbe,0xd8b27c,0xf6ecd8],bogaz:[0xe9e1d2,0xd9b9a0,0xbfc9cf,0xf1ead9],sahil:[0xfaf6ec,0xf3dcc0,0xd6e8ea,0xf6e3b4],buz:[0xb8423a,0xe9edf0,0x3f6f8f,0xd9a441]}[c.kind],tall={sanayi:1.3,liman:1.2,'göl':1,ova:.7,orman:.75,'dağ':.6,kum:.75,bogaz:1.6,sahil:1,buz:.6}[c.kind];
  for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){const u=i*41+(R()-.5)*8,v=j*41+(R()-.5)*8,x=c.x+u*ca-v*sa,z=c.z+u*sa+v*ca,d=Math.hypot(u,v),r=R(),q=R(),t=R();if(d<78||d>395)continue;const n=nearRoad(x,z);if(n&&n.d<(n.road.kind==='spur'?84:29))continue;if(Math.hypot(x-ex,z-ez)<52)continue;if(terrain(x,z)<Y-1)continue;
    const ang=-c.spurAng;if(r<.16){for(let k=0;k<4;k++){const tx=x+(R()-.5)*26,tz=z+(R()-.5)*26;b.at(tx,Y-.1,tz,R()*6).cyl(.2,.28,2.6,5,0,1.3,0,0x74553a).add(new THREE.IcosahedronGeometry(1.9,1),0,3.9,0,0x6f8a35).add(new THREE.IcosahedronGeometry(1.3,1),.9,3.2,.4,0x5f7a30);addCollider(tx,tz,.3,.3)}b.at(0,0,0);continue}
    const col=tone[t*4|0],house=d>250||r>.86;const w=house?10+q*4:15+q*11,dp=house?9+t*3:14+t*10,h=house?(q<.5?3.2:6.4):Math.max(2,Math.round((3+q*6*(1.35-d/400))*tall*1.3))*3.2;
    facadeBox(f,x,Y-.2,z,ang,w,h+.2,dp,col,R);addCollider(x,z,w/2,dp/2,ang);
    b.at(x,Y,z,ang);if(house){b.add(gable(w+1,2.6,dp+1),0,h,0,c.kind==='buz'||c.id===10?0xe8eef3:c.kind==='dağ'?0x6a5a55:0xb5543a)}else{b.box(w+.4,.5,dp+.4,0,h+.2,0,0xcfcac0).box(w-1,.1,dp-1,0,h+.5,0,0x8a8782).box(3,2.2,3,w*.2,h+1.4,0,0xbab5ab);if(q>.4)b.cyl(.9,.9,1.8,8,-w*.25,h+1.5,dp*.2,0xc9d2d6)}b.at(0,0,0)}
  // Sokak lambaları
  const lamp=(x,z,a)=>{b.at(x,Y,z,a).cyl(.07,.12,8,6,0,4,0,0x7b8186).box(.1,.1,2.4,0,8,1.1,0x7b8186).box(.35,.14,.8,0,8,2.3,0x5c6267);glow.at(x,Y,z,a).box(.28,.06,.65,0,7.9,2.3);pool.at(x,Y+.07,z,a).add(new THREE.PlaneGeometry(19,19).rotateX(-Math.PI/2),0,0,3.5);addCollider(x,z,.15,.15)};
  for(const e of c.exits){const r=e.road,rev=r.kind==='edge'&&r.b===c.id;for(let s=34,k=0;s<(r.kind==='spur'?330:380);s+=38,k++){const sd=k%2?1:-1,p=roadAt(r,rev?r.len-s:s,sd*(HALF+1.6));if(r.kind==='spur'&&[0,1,2,3].some(i=>Math.abs(s+38-c.pads[i].t)<30))continue;lamp(p.x,p.z,Math.atan2(p.tz*sd,-p.tx*sd))}}
  for(const B of [b,glow,pool])B.at(0,0,0);
  const fm=f.mesh(facade),bm=b.mesh(roofMat);scene.add(fm,bm);if(glow.p.length)scene.add(new THREE.Mesh(glow.geo(),glowMat));const pm=new THREE.Mesh(pool.geo(),poolMat);pm.renderOrder=3;scene.add(pm)}
const ln2=()=>new Batch();
function gable(w,h,d){const g=new THREE.BufferGeometry(),a=w/2,b=d/2,p=[-a,0,b,a,0,b,a,h,0,-a,0,b,a,h,0,-a,h,0, a,0,-b,-a,0,-b,-a,h,0,a,0,-b,-a,h,0,a,h,0, a,0,b,a,0,-b,a,h,0, -a,0,-b,-a,0,b,-a,h,0];g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
function facadeBox(f,x,y,z,a,w,h,d,col,R){f.at(x,y,z,a);const uo=(R()*8|0)/8,vo=(R()*8|0)/8,q=(W,rx,ry,px,pz)=>f.add(new THREE.PlaneGeometry(W,h),px,h/2,pz,col,0,ry,0,[Math.max(1,Math.round(W/3.4))/8,h/3.2/8,uo,vo]);q(w,0,0,0,d/2);q(w,0,Math.PI,0,-d/2);q(d,0,Math.PI/2,w/2,0);q(d,0,-Math.PI/2,-w/2,0);f.at(0,0,0)}
function landmark(c,b,glow){const Y=c.y;b.at(c.x,Y,c.z,-c.spurAng);
  if(c.kind==='liman'){for(let i=0;i<5;i++)b.cyl(2.5-i*.22,2.7-i*.22,3.4,16,0,2+i*3.4,0,i%2?0xf3f1ea:0xc8102e);b.cyl(2.2,2.2,.4,16,0,19,0,0x33383c).cyl(1.1,1.1,2,12,0,20,0,0xffe9a8).add(new THREE.ConeGeometry(1.6,1.6,12),0,21.8,0,0xc8102e)}
  else if(c.kind==='sanayi'){b.cyl(7,7.6,1.2,24,0,.9,0,0xa7a299);b.add(new THREE.TorusGeometry(5,.9,8,24),0,7.4,0,0x8c4a2f).add(new THREE.TorusGeometry(2.4,.5,8,18),0,7.4,0,0x5a6066);for(let i=0;i<10;i++){const a=i*.6283;b.box(1.6,1.6,1.6,Math.cos(a)*6.1,7.4+Math.sin(a)*6.1,0,0x8c4a2f,0,0,a)}}
  else if(c.kind==='ova'){b.cyl(6.5,7,1,24,0,.8,0,0xd8d2c4).cyl(5.8,5.8,.1,24,0,1.32,0,0x4d9db3).cyl(.7,1.1,4,10,0,2.6,0,0xe9e4d8).cyl(3,.6,1,16,0,5,0,0xe9e4d8);for(let i=0;i<10;i++){const a=i*.6283;b.cyl(.05,.09,3,4,Math.cos(a)*3,3,Math.sin(a)*3,0xd8eef4)}}
  else if(c.kind==='dağ'){b.add(new THREE.ConeGeometry(9,13,6),0,6.5,0,0x8b847d).add(new THREE.ConeGeometry(3.6,5.2,6),0,10.5,0,0xf4f7fa).add(new THREE.ConeGeometry(5.5,8,5),6,4,3,0x79736d)}
  else if(c.kind==='orman'){b.cyl(.7,1,5,8,0,2.5,0,0x6b4a30);for(let i=0;i<5;i++)b.add(new THREE.ConeGeometry(6-i*1.1,4.6,10),0,5+i*3,0,i%2?0x3d5a34:0x4a6b3a)}
  else if(c.kind==='göl'){b.cyl(1,1.6,3,8,0,1.6,0,0x9b958a);for(let i=0;i<3;i++)b.add(new THREE.OctahedronGeometry(3.4-i*.7),[0,2.6,-2.4][i],5+i*.6,[0,1.6,-1.2][i],[0xf4f8fa,0xdbe9ee,0xeaf2f5][i],.3*i,i,.2)}
  else if(c.kind==='buz'){b.cyl(9,9.6,1,8,0,.9,0,0xcfe4ee);for(let i=0;i<6;i++){const a=i*1.0472,x=Math.cos(a)*7,z=Math.sin(a)*7;b.cyl(1.3,1.5,8,8,x,5,z,0xbfe0ee).add(new THREE.ConeGeometry(1.8,3.6,8),x,10.8,z,0x8fc6dd)}b.cyl(2.6,3.2,13,8,0,7.5,0,0xd8eff7).add(new THREE.ConeGeometry(3.6,7,8),0,17.5,0,0x9fd2e6)}
  else if(c.kind==='bogaz'){b.cyl(5.2,5.8,1.2,24,0,.9,0,0xb9b0a0).cyl(4,4.4,19,20,0,10.8,0,0xcdbfa6).cyl(4.7,4.3,1.2,20,0,20.6,0,0xb5a68c).cyl(3.5,3.5,2.6,20,0,22.2,0,0xdccfb8).add(new THREE.ConeGeometry(4.3,7,20),0,27,0,0x5d6b78);for(let r=0;r<3;r++)for(let i=0;i<8;i++){const a=i*.7854;b.box(.7,1.5,.5,Math.sin(a)*4.15,6+r*5,Math.cos(a)*4.15,0x3a3f44,0,a,0)}}
  else if(c.kind==='sahil'){b.cyl(6,6.4,1,24,0,.8,0,0xf3e3c2).cyl(5.4,5.4,.1,24,0,1.32,0,0x3fa7bd);for(let i=0;i<7;i++){const a=i*.8976,x=Math.cos(a)*11,z=Math.sin(a)*11;for(let k=0;k<4;k++)b.cyl(.24,.3,2,7,x+k*.12,1.2+k*1.9,z,0x9a7650);for(let k=0;k<8;k++)b.add(new THREE.ConeGeometry(.42,3.4,4),x+.4+Math.cos(k*.7854)*1.5,8.6,z+Math.sin(k*.7854)*1.5,k%2?0x5f8f3c:0x4c7c33,Math.sin(k*.7854)*1.9,0,-Math.cos(k*.7854)*1.9)}b.cyl(.35,.5,5,10,0,3.6,0,0xf6f1e4).add(new THREE.SphereGeometry(2,16,10),0,7.4,0,0xf0a92c)}
  else{b.box(9,1,9,0,.9,0,0xcaa468).box(4.4,14,4.4,0,8,0,0xe3c48d).box(5.2,.8,5.2,0,15,0,0xb88c4f).add(new THREE.ConeGeometry(3.4,4,4),0,17.4,0,0x9c5a34,0,Math.PI/4);for(const a of [0,1,2,3])b.at(c.x,Y,c.z,-c.spurAng+a*Math.PI/2).cyl(1.5,1.5,.12,20,0,12.4,2.25,0xf8f3e6,Math.PI/2).box(.14,1.1,.1,0,12.8,2.35,0x222222).box(.8,.14,.1,.35,12.4,2.35,0x222222)}
  // Liman vinçleri ve konteynerler
  if(c.kind==='liman'){const p=t=>({x:c.x+Math.cos(c.spurAng)*t,z:c.z+Math.sin(c.spurAng)*t});for(const o of [-150,-105,130]){const q=p(395),x=q.x-Math.sin(c.spurAng)*o,z=q.z+Math.cos(c.spurAng)*o;b.at(x,Y,z,-c.spurAng+Math.PI/2);for(const s of [-7,7])for(const t of [-5,5])b.box(1,26,1,s,13,t,0xd2552c);b.box(16,1.2,1.4,0,26,-5,0xd2552c).box(16,1.2,1.4,0,26,5,0xd2552c).box(2.4,1.8,58,0,28,12,0xd2552c).box(1,13,1,0,34,-3,0xd2552c).box(3,2.6,4,0,26.4,10,0xe8e4da);addCollider(x,z,8,6,-c.spurAng+Math.PI/2)}
    const cols=[0x2f6fa5,0xb3262e,0x2e7a55,0xd99a2b,0xe5e2da];for(let i=0;i<26;i++){const q=p(330+(i%4)*14),o=-190+(i>>2)*8.6+(i>14?170:0);if(Math.abs(o)<72)continue;const x=q.x-Math.sin(c.spurAng)*o,z=q.z+Math.cos(c.spurAng)*o;for(let k=0;k<=i%3;k++)b.at(x,Y,z,-c.spurAng).box(12.2,2.5,2.45,0,1.25+k*2.55,0,cols[(i+k*2)%5]);addCollider(x,z,6.1,1.25,-c.spurAng)}}
  if(c.kind==='sanayi')for(const [u,v] of [[-190,150],[-230,150],[-210,-160]]){const x=c.x+u*Math.cos(c.spurAng)-v*Math.sin(c.spurAng),z=c.z+u*Math.sin(c.spurAng)+v*Math.cos(c.spurAng),n=nearRoad(x,z);if(n&&n.d<30)continue;b.at(x,Y,z).cyl(2.2,3.4,48,14,0,24,0,0xb98a72).cyl(2.35,2.45,4,14,0,43,0,0xf3f1ea).cyl(2.5,2.6,4,14,0,35,0,0xc8102e);addCollider(x,z,3,3)}
  b.at(0,0,0)}
export const turbines=[],balloons=[];
// Konya ovası üzerinde süzülen balonlar
function buildBalloons(){const P=[[0xd9322a,0xf6efe0],[0x2a78a8,0xf2c13c],[0xe07a2b,0xf6efe0],[0x4d8a55,0xf2c13c],[0x8d4a86,0xf3dcc0]];P.forEach((p,i)=>{const b=new Batch();for(let k=0;k<12;k++){const g=new THREE.SphereGeometry(8,3,14,k*Math.PI/6,Math.PI/6,0,2.45);b.add(g,0,0,0,p[k%2])}b.cyl(5.1,1.5,4.6,12,0,-8.4,0,p[0]).box(2,1.5,2,0,-14,0,0x8a5f38);for(const x of [-.8,.8])for(const z of [-.8,.8])b.cyl(.04,.04,3.2,4,x,-12,z,0x4a3a2a);const m=new THREE.Mesh(b.geo(),roofMat);m.userData={x:CITIES[2].x-520+i*270,z:CITIES[2].z+(i%2?-560:480)+i*40,y:85+i*17,p:i*1.7};scene.add(m);balloons.push(m)})}
function buildVillages(){const f=new Batch(),b=new Batch();
  EDGES.forEach((r,ei)=>{const R=rng(ei*31+8);for(let k=0;k<3;k++){const s=r.len*(.25+k*.2+(k>1?.05:0)+R()*.06),sd=R()<.5?-1:1,n=k===1?0:2+R()*4|0;for(let i=0;i<n;i++){const p=roadAt(r,s+i*24,sd*(34+R()*26)),y=terrain(p.x,p.z);if(y<3||zone(r,s+i*24,95))continue;const a=Math.atan2(p.tx,p.tz)+Math.PI/2+(R()-.5)*.5,w=9+R()*4,d=8+R()*3,h=R()<.6?3.2:6.4;
    facadeBox(f,p.x,y-2,p.z,a,w,h+2,d,[0xf2ede1,0xeccfa4,0xe9e2d4,0xd9b48b][R()*4|0],R);b.at(p.x,y,p.z,a).add(gable(w+1,2.5,d+1),0,h,0,0xb5543a).box(.8,1.6,.8,w*.25,h+2,0,0x9a7a66);addCollider(p.x,p.z,w/2,d/2,a);b.at(0,0,0)}}});
  scene.add(f.mesh(facade),b.mesh(roofMat));
  // Rüzgâr türbinleri
  const T=new Batch().cyl(.9,1.7,58,10,0,29,0,0xf2f3f3).box(2.6,2.6,7,0,59,0,0xe6e8e9),tg=T.geo(),B=new Batch();for(let i=0;i<3;i++){const a=i*Math.PI*2/3;B.box(1.7,27,.4,-Math.sin(a)*13.5,Math.cos(a)*13.5,0,0xf6f7f7,0,0,a)}B.cyl(1.3,1.3,1.6,10,0,0,0,0xd8dbdd,Math.PI/2);const bg=B.geo();
  for(const [x,z] of [[-150,-1700],[120,-1800],[-420,-1580],[1750,-900],[1950,-1060],[2150,1400],[-2200,-200],[-2350,-380],[-2050,-20]]){if(roadDist(x,z)<90)continue;const y=terrain(x,z);if(y<2)continue;const g=new THREE.Group(),m=new THREE.Mesh(tg,roofMat),bl=new THREE.Mesh(bg,roofMat);bl.position.set(0,59,4.4);g.add(m,bl);g.position.set(x,y-1,z);g.rotation.y=.7;m.castShadow=true;scene.add(g);turbines.push(bl);addCollider(x,z,1.7,1.7)}}

// İki nokta arasında kiriş
function beam(b,p,q,t,c){const L=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),g=new THREE.BoxGeometry(t,t,L),m=new THREE.Matrix4().lookAt(new THREE.Vector3(...q),new THREE.Vector3(...p),new THREE.Vector3(0,1,0)).setPosition((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);b.add(g.applyMatrix4(m),0,0,0,c)}
function buildBridge(r){const B=r.bridge,b=new Batch(),gl=new Batch(),red=0xb23a2c,T=[B.c-100,B.c+100],P=(s,l,y=0)=>{const p=roadAt(r,s,l);return[p.x,p.y+y,p.z]},W=HALF+2.1;
  for(let s=B.s0-14;s<B.s1+14;s+=10)for(const l of [-W,W])beam(b,P(s,l,-.7),P(s+10,l,-.7),1.5,0x9aa1a6);
  for(let s=B.s0-14;s<B.s1+14;s+=10){const p=roadAt(r,s+5,0);b.at(p.x,p.y,p.z,Math.atan2(p.tx,p.tz)).box(2*W,1.1,10.2,0,-.75,0,0x767d83).at(0,0,0)}
  for(const t of T){const p=roadAt(r,t,0),h=Math.atan2(p.tx,p.tz);b.at(p.x,p.y,p.z,h);for(const x of [-W,W])b.box(2.2,92,2.8,x,5,0,red);for(const y of [15,32,48])b.box(2*W,2.4,2,0,y,0,red);b.box(2*W+8,7,9,0,-34,0,0x8d9397).at(0,0,0);for(const x of [-W,W]){const q=P(t,x,51.8);gl.add(new THREE.SphereGeometry(.6,8,6),q[0],q[1],q[2],0xffffff)}}
  const cab=s=>{const a=T[0],c=T[1];if(s<a)return 1+50*((s-B.s0+10)/(a-B.s0+10))**1.6;if(s>c)return 1+50*((B.s1+10-s)/(B.s1+10-c))**1.6;return 4+47*((s-B.c)/100)**2};
  for(const l of [-W,W])for(let s=B.s0-10;s<B.s1+10;s+=10){beam(b,P(s,l,cab(s)),P(s+10,l,cab(s+10)),.5,red);if(cab(s)>2.5)beam(b,P(s,l,0),P(s,l,cab(s)),.13,0xc9ced2);if(Math.round((s-B.s0)/10)%2)continue;const q=P(s,l,cab(s)+.4);gl.add(new THREE.SphereGeometry(.2,6,4),q[0],q[1],q[2],0xffffff)}
  const m=b.mesh(roofMat);m.castShadow=false;scene.add(m,new THREE.Mesh(gl.geo(),glowMat));
  for(const d of [1,-1]){const p=roadAt(r,(d>0?B.s0-60:B.s1+60),d*(HALF+3.4)),a=Math.atan2(-p.tx*d,-p.tz*d);board(canvasTex(640,170,(g,w,h)=>{plate(g,w,h,'#0b4c9e');g.textAlign='center';fitText(g,'Martı Köprüsü  7 km',w/2,h/2+6,570,70)}),5.6,1.5,p.x,p.y+2.6,p.z,a);b.at(0,0,0)}}
export let tunnelRoof=null;
function buildTunnel(r){const {s0,s1}=r.tunnel,O=[-86,-62,-40,-24,-13,0,13,24,40,62,86],H=[-1.5,6,10.5,13.5,15,15.6,15,13.5,10.5,6,-1.5],n=Math.round((s1-s0)/8),prof=(s,k)=>{const p=roadAt(r,s,O[k]),e=Math.abs(O[k])>80,t=terrain(p.x,p.z);return{x:p.x,z:p.z,y:e?t-1:Math.max(t+.4,roadAt(r,s,0).y+H[k]+(fbm(p.x/40,p.z/40,3)-.45)*5)}},g0=new THREE.Group();
  const V=[],C=[],U=[],X=[];for(let i=0;i<=n;i++)for(let k=0;k<11;k++){const q=prof(s0+(s1-s0)*i/n,k),c=ground(q.x,q.z,q.y,.2+.35*(k===1||k===9));V.push(q.x,q.y,q.z);C.push(c.r,c.g,c.b);U.push(q.x/14,q.z/14);if(i<n&&k<10){const a=i*11+k;X.push(a,a+11,a+1,a+1,a+11,a+12)}}
  const mk=(v,x,mat,c,u)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));if(c)g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));if(u)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(x);g.computeVertexNormals();return new THREE.Mesh(g,mat)};
  {const a=[V[0],V[1],V[2]],v=(i)=>new THREE.Vector3(V[i*3],V[i*3+1],V[i*3+2]),N=v(11).sub(v(0)).cross(v(1).sub(v(0)));if(N.y<0)for(let i=0;i<X.length;i+=3)[X[i+1],X[i+2]]=[X[i+2],X[i+1]]}
  g0.add(mk(V,X,terrMat,C,U));
  const arch=[];for(let k=0;k<=14;k++){const a=Math.PI*k/14;arch.push([Math.cos(a)*10.2,4.4+Math.sin(a)*4.3])}arch.unshift([10.2,-.4]);arch.push([-10.2,-.4]);
  const v=[],c=[],x=[],w=arch.length,cl=new THREE.Color();for(let i=0;i<=n*2;i++){const s=s0+(s1-s0)*i/n/2,li=.62+.38*(i%2);arch.forEach(([o,y],k)=>{const p=roadAt(r,s,o);v.push(p.x,p.y+y,p.z);cl.set(y<1.6?0xb9a24a:0x9b958a).multiplyScalar((.34+.4*smooth(1,8,y))*li);c.push(cl.r,cl.g,cl.b);if(i<n*2&&k<w-1){const a=i*w+k;x.push(a,a+w,a+1,a+1,a+w,a+w+1)}})}
  g0.add(mk(v,x,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),c));
  const lamp=new Batch(),kerb=new Batch();for(let s=s0+6;s<s1-4;s+=12)for(const l of [-3.8,3.8]){const p=roadAt(r,s,l);lamp.at(p.x,p.y,p.z,Math.atan2(p.tx,p.tz)).box(.5,.12,4.2,0,8.05,0)}g0.add(new THREE.Mesh(lamp.geo(),new THREE.MeshBasicMaterial({color:0xffe7b8})));
  for(let s=s0;s<s1;s+=8)for(const l of [-9.5,9.5]){const p=roadAt(r,s+4,l);kerb.at(p.x,p.y,p.z,Math.atan2(p.tx,p.tz)).box(1.7,.3,8.2,0,.02,0,0x77736b)}scene.add(kerb.mesh(roofMat));
  // Giriş yüzleri
  for(const d of [1,-1]){const s=d>0?s0:s1,p=roadAt(r,s,0),sh=new THREE.Shape();O.forEach((o,k)=>{const y=prof(s,k).y-p.y;k?sh.lineTo(o,y):sh.moveTo(o,y)});sh.lineTo(86,-9);sh.lineTo(-86,-9);const path=(q,f)=>{const h=new THREE.Path();h.moveTo(q,-.6);h.lineTo(q,4.4);h.absellipse(0,4.4,q,f,0,Math.PI,false);h.lineTo(-q,-.6);h.lineTo(q,-.6);return h};sh.holes.push(path(10.2,4.3));
    const M4=new THREE.Matrix4().makeBasis(new THREE.Vector3(-p.tz,0,p.tx),new THREE.Vector3(0,1,0),new THREE.Vector3(-p.tx,0,-p.tz)).setPosition(p.x,p.y,p.z),face=(S,col,off)=>{const m=new THREE.Mesh(new THREE.ShapeGeometry(S,14),new THREE.MeshLambertMaterial({color:col,side:THREE.DoubleSide}));m.applyMatrix4(M4);m.position.x-=p.tx*d*off;m.position.z-=p.tz*d*off;g0.add(m)};
    face(sh,0x857d70,0);const ring=new THREE.Shape(path(11.8,5.8).getPoints(14));ring.holes.push(path(10.2,4.3));face(ring,0xd3cdc0,.18);
    const a=Math.atan2(-p.tx*d,-p.tz*d);g0.add(board(canvasTex(1024,128,(g,w,h)=>{plate(g,w,h,'#0b4c9e');g.textAlign='center';fitText(g,'Kurtboğazı Tüneli  6 km   ·   Farlarını yak',w/2,h/2+6,940,62)}),13,1.6,p.x-p.tx*d*.5,p.y+11.6,p.z-p.tz*d*.5,a))}
  scene.add(g0);tunnelRoof=g0}
function buildRest(q){const r=q.road,Y=q.y,b=new Batch(),ln=new Batch(),sd=q.sd,h=q.h+(sd>0?Math.PI/2:-Math.PI/2),gl=new Batch();q.f=h;
  // yerel: +z yola bakar, x yol boyunca
  const P=(x,z)=>({x:q.x+x*Math.cos(h)+z*Math.sin(h),z:q.z-x*Math.sin(h)+z*Math.cos(h)}),C=(x,z,a,c)=>{const p=P(x,z);addCollider(p.x,p.z,a,c,h)};
  const g=new THREE.PlaneGeometry(86,39.5);g.rotateX(-Math.PI/2);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*11,u.getY(i)*5);const m=new THREE.Mesh(g,M.plain);m.position.set(q.x,Y+.012,q.z);m.rotation.y=h;m.receiveShadow=true;scene.add(m);
  b.at(q.x,Y,q.z,h).box(30,4.6,8,0,2.3,-14.5,0xf0e4cc).box(31.5,.6,10.5,0,4.9,-13.8,0xa8442c).box(26,2.2,.1,0,1.9,-10.45,0x35505e).box(2,2.8,.14,0,1.5,-10.4,0x6b4a30);C(0,-14.5,15,4);
  for(const x of [-12,-6,6,12]){b.box(1.8,.12,.9,x,.95,-7.6,0xa8713f).box(.2,.9,.2,x,.5,-7.6,0x6b4a30).box(1.8,.1,.35,x,.55,-6.7,0xa8713f).box(1.8,.1,.35,x,.55,-8.5,0xa8713f).cyl(1.7,.1,.6,8,x,2.9,-7.6,x%4?0xc8102e:0x0b4c9e).cyl(.04,.04,2,5,x,1.9,-7.6,0x8d9397);C(x,-7.6,1,.6)}
  // Dev çay bardağı
  b.cyl(1.9,1.9,.25,20,-23,.2,-13,0xf4f2ec).cyl(1,1.35,1.6,16,-23,1.2,-13,0xb3391c).cyl(1.45,1,1.8,16,-23,2.9,-13,0xb3391c).cyl(1.5,1.45,.5,16,-23,4,-13,0xe9f1f4);C(-23,-13,1.7,1.7);
  for(const [x,c] of [[27,0x2f6fa5],[34,0xd99a2b]]){b.box(2.5,2.7,12,x,2.4,-11,c).box(2.4,2.9,2.3,x,1.9,-3.6,0xe5e2da).box(2.2,.9,.1,x,2.5,-2.4,0x23303a);for(const z of [-15.5,-14.2,-12.9,-3.6])for(const s of [-1,1])b.cyl(.5,.5,.35,10,x+s*1.05,.5,z,0x1c1d20,0,0,Math.PI/2);C(x,-9.6,1.3,7.4)}
  for(const x of [-38,-16,16,41]){b.cyl(.08,.12,8,6,x,4,-17.5,0x7b8186).box(.4,.14,1.6,x,8,-16.8,0x5c6267);gl.at(q.x,Y,q.z,h).box(.3,.06,1.2,x,7.9,-16.6);C(x,-17.5,.15,.15)}
  ln.at(q.x,Y,q.z,h);for(let x=-34;x<=18;x+=6.5)ln.box(.15,.02,15,x,.05,4,0xffffff);
  const s=P(0,-9.35);board(canvasTex(1024,140,(g,w,H)=>{g.fillStyle='#a8442c';g.fillRect(0,0,w,H);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';fitText(g,q.name+'  ·  Çay, yemek, dinlenme',w/2,H/2+6,970,84,900)}),17,2,s.x,Y+5.9,s.z,h);
  b.at(0,0,0);for(const d of [1,-1]){const p=roadAt(r,q.s-d*200,d*(HALF+3.6)),a=Math.atan2(-p.tx*d,-p.tz*d);board(canvasTex(512,220,(g,w,H)=>{plate(g,w,H,'#0b4c9e');g.textAlign='center';fitText(g,q.name,w/2,74,440,64);fitText(g,'Çay molası  4 km  '+(d===sd?'sağda':'solda'),w/2,152,440,46)}),4.4,1.9,p.x,p.y+2.9,p.z,a);b.at(p.x,p.y,p.z,a);for(const k of [-1.7,1.7])b.cyl(.06,.06,3.6,5,k,1.8,-.08,0x9aa0a4);b.at(0,0,0)}
  scene.add(b.mesh(roofMat),new THREE.Mesh(gl.geo(),glowMat));scene.add(new THREE.Mesh(ln.geo(),M.line))}

// Kontrol sahasında tır şeridine kayan hedef çizgi
export function guideLat(r,s,dir){if(!r.plaza)return 5.65;const q=(s-r.plaza.s)*dir;return lerp(5.65,TLANE,smooth(-PL+6,-48,q)*(1-smooth(76,PL+22,q)))}

// --- Kontrol sahaları: gümrük, X-Ray, gişe, kantar ---
export const PLAZAS=[];
function buildPlaza(r){const P=r.plaza,m=P.s/r.ds,i0=Math.round(m-PL/r.ds),i1=Math.round(m+PL/r.ds),b=new Batch(),ln=new Batch();PLAZAS.push(P);P.road=r;P.gates={};
  const name={scale:'KANTAR',toll:'GİŞE',customs:'GÜMRÜK',xray:'GÜMRÜK'}[P.type],cc={scale:'#0b4c9e',toll:'#0a5c43',customs:'#c8102e',xray:'#c8102e'}[P.type];
  for(const s of [1,-1]){const g=ribbon(r.x,r.y,r.z,r.tx,r.tz,s*(HALF-.2),s*(HALF+10),i0,i1,-.015,k=>k*r.ds/5);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*2);const ms=new THREE.Mesh(g,M.plain);ms.receiveShadow=true;scene.add(ms)}
  for(const dir of [1,-1]){const at=(q,lat)=>roadAt(r,P.s+dir*q,dir*lat),o=at(0,0),h=Math.atan2(o.tx*dir,o.tz*dir),Y=P.y;
    // yerel: +z gidiş yönü, sağ = -x
    const L=B=>B.at(o.x,Y,o.z,h),W=(x,z)=>({x:o.x+x*Math.cos(h)+z*Math.sin(h),z:o.z-x*Math.sin(h)+z*Math.cos(h)}),C=(x,z,a,c)=>{const p=W(x,z);addCollider(p.x,p.z,a,c,h)};
    L(b);const T=-TLANE;
    // ada ve kulübeler
    for(const x of [T-2.7,T+2.75]){b.box(1.3,.25,16,x,.12,0,0xd8d5cd);if(x<T)C(x,0,.65,8);for(const z of [-7.6,7.6])b.box(1.3,1,.3,x,.6,z,0xe2b007)}C(T+2.75,0,.4,7);
    b.box(1.9,2.6,3.4,T-3.4,1.5,0,0xf0ede6).box(2,.9,2.6,T-3.4,2.1,0,0x35505e).box(2.2,.2,3.8,T-3.4,2.9,0,0x5a6066);C(T-3.4,0,.95,1.7);
    if(P.type!=='scale'){b.box(24,.9,11,-8,6.4,0,0xf4f2ec).box(24.2,.35,11.2,-8,6.5,0,cc);for(const x of [T-2.7,T+2.75])for(const z of [-4.6,4.6])b.box(.4,6,.4,x,3,z,0xc9ccce)}
    else{b.box(3.4,.06,15,T,.03,0,0x6d7378).box(.12,.08,15,T-1.7,.05,0,0xe2b007).box(.12,.08,15,T+1.7,.05,0,0xe2b007).box(.3,4,.3,T-2.7,2,7,0x6d7378)}
    // Yeşil durma alanı + oklar
    L(ln).box(3.2,.02,.35,T,.06,6,0xffffff);for(let k=0;k<5;k++){const z=-78+k*13,q=at(z,guideLat(r,P.s+dir*z,dir));ln.at(0,0,0).add(new THREE.CylinderGeometry(1.1,1.1,.03,3),q.x,Y+.06,q.z,0x2fae66,0,h)}
    for(const x of [-HALF])L(ln).box(.18,.02,70,x,.05,0,0xffffff);
    const sg=W(-8,-5.7);if(P.type!=='scale')board(canvasTex(1024,64,(g,w,hh)=>{g.fillStyle=cc;g.fillRect(0,0,w,hh);g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='center';const fr=LANDS[CITIES[dir>0?r.b:r.a].land].name;fitText(g,name+(P.type==='toll'?'':'  ·  '+fr),w/2,36,980,52)}),23,1.3,sg.x,Y+6.5,sg.z,h+Math.PI);
    const lg=W(T,-5.75);board(canvasTex(128,96,g=>{g.fillStyle='#0b0f0d';g.fillRect(0,0,128,96);g.strokeStyle='#35e07f';g.lineWidth=12;g.beginPath();g.moveTo(64,14);g.lineTo(64,76);g.moveTo(40,54);g.lineTo(64,80);g.lineTo(88,54);g.stroke()}),1.7,1.25,lg.x,Y+(P.type==='scale'?4.6:5.2),lg.z,h+Math.PI).material.emissiveIntensity=.9;
    // Uyarı levhası
    const wq=roadAt(r,P.s-dir*260,dir*(HALF+4)),wa=Math.atan2(-wq.tx*dir,-wq.tz*dir);board(canvasTex(512,256,(g,w,hh)=>{plate(g,w,hh,cc);g.textAlign='center';fitText(g,name,w/2,86,440,92);fitText(g,P.type==='scale'?'Kamyonlar sağa  5 km':'Tırlar sağ şeride  5 km',w/2,180,440,48)}),5,2.5,wq.x,wq.y+3.4,wq.z,wa);b.at(wq.x,wq.y,wq.z,wa);for(const k of [-1.9,1.9])b.cyl(.07,.07,4.4,5,k,2.2,-.09,0x9aa0a4);L(b);
    // Bariyer
    const arm=new THREE.Group(),am=new Batch();for(let k=0;k<6;k++)am.box(.75,.14,.1,.4+k*.72,0,0,k%2?0xf4f2ec:0xc8102e);arm.add(am.mesh(new THREE.MeshLambertMaterial({vertexColors:true})));const ap=W(T-2.1,8.4);arm.position.set(ap.x,Y+1.15,ap.z);arm.rotation.y=h;scene.add(arm);b.box(.5,1.2,.5,T-2.3,.6,8.4,0xe2b007);
    P.gates[dir]={arm,open:0,want:0,o,h};
    if(P.type==='xray'){for(const x of [T-2.75,T+2.75]){b.box(.7,5.2,16,x,2.6,46,0xe9ecee);C(x,46,.35,8)}b.box(6.2,.6,16,T,5.3,46,0xe9ecee).box(6.3,.7,.3,T,5.3,37.9,0xe2b007);const xs=W(T,37.7);board(canvasTex(256,64,g=>{g.fillStyle='#e2b007';g.fillRect(0,0,256,64);g.fillStyle='#1b1b1b';g.textAlign='center';g.textBaseline='middle';fitText(g,'X-RAY TARAMA',128,36,240,40)}),4.6,1.1,xs.x,Y+5.3,xs.z,h+Math.PI);
      const beam=new THREE.Mesh(new THREE.PlaneGeometry(4.8,4.8),new THREE.MeshBasicMaterial({color:0x4dffa0,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));beam.visible=false;beam.rotation.y=h;scene.add(beam);P.gates[dir].beam=beam}
    b.at(0,0,0);ln.at(0,0,0)}
  scene.add(b.mesh(roofMat||(roofMat=new THREE.MeshLambertMaterial({vertexColors:true}))));scene.add(new THREE.Mesh(ln.geo(),new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5})))}

// --- Trafik ışıkları (şehir girişlerindeki yaya geçitleri) ---
export const SIGNALS=[];let lampMesh;
function buildSignals(){const b=new Batch(),ln=new Batch(),pos=[];EDGES.forEach((r,ei)=>{for(const end of [0,1]){const s=end?r.len-262:262,sg={road:r,s,off:(ei*7+end*13)%34,state:0};SIGNALS.push(sg);const p=roadAt(r,s,0),h=Math.atan2(p.tx,p.tz);
    ln.at(p.x,p.y,p.z,h);for(let k=-7;k<=7;k++)ln.box(.55,.02,3.4,k*1.05,.05,0,0xffffff);for(const d of [1,-1])ln.box(7.2,.02,.4,-d*4,.05,-d*5,0xffffff);
    sg.first=pos.length/3;for(const d of [1,-1]){const q=roadAt(r,s-d*2.6,d*(HALF+1.2)),a=Math.atan2(-q.tx*d,-q.tz*d);b.at(q.x,q.y,q.z,a).cyl(.09,.12,6.4,6,0,3.1,0,0x55595d).box(6,.12,.12,-3,6.1,0,0x55595d);for(const [x,y] of [[-5,6],[0,3]]){b.box(.5,1.4,.3,x,y,.1,0x1b1d1f);for(let k=0;k<3;k++)pos.push(q.x+x*Math.cos(a)+.28*Math.sin(a),q.y+y+.42-k*.42,q.z-x*Math.sin(a)+.28*Math.cos(a))}addCollider(q.x,q.z,.15,.15)}}});
  b.at(0,0,0);scene.add(b.mesh(new THREE.MeshLambertMaterial({vertexColors:true})));scene.add(new THREE.Mesh(ln.geo(),new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5})));
  lampMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(.17,8,6),new THREE.MeshBasicMaterial(),pos.length/3);const m=new THREE.Matrix4();for(let i=0;i<pos.length/3;i++){lampMesh.setMatrixAt(i,m.makeTranslation(pos[i*3],pos[i*3+1],pos[i*3+2]));lampMesh.setColorAt(i,tc.set(0x222222))}lampMesh.frustumCulled=false;scene.add(lampMesh)}
// 0 yeşil, 1 sarı, 2 kırmızı
export function updateSignals(t){let ch=false;for(const s of SIGNALS){const q=(t+s.off)%34,st=q<21?0:q<24?1:2;if(st===s.state&&s.init)continue;s.init=1;s.state=st;ch=true;for(let k=0;k<12;k++){const lamp=k%3;lampMesh.setColorAt(s.first+k,tc.set(lamp===2-st?[0x35e07f,0xffc21a,0xff3322][st]:0x1d1f20))}}if(ch)lampMesh.instanceColor.needsUpdate=true}

// --- Yön bulma ---
// Kavşak içi yol: giriş kolundan çıkış koluna, saat yönünün tersine
export function ringPath(c,inA,outA,rad=36,latIn=5.65,latOut=5.65){const p=[],rim=(a,l)=>[c.x+Math.cos(a)*48-Math.sin(a)*l,c.z+Math.sin(a)*48+Math.cos(a)*l];p.push(rim(inA,-latIn));const d=mod(inA-outA-1e-3,Math.PI*2),sw=d-.92;
  if(sw>0){const n=Math.max(1,Math.ceil(sw/.22));for(let i=0;i<=n;i++){const a=inA-.46-sw*i/n;p.push([c.x+Math.cos(a)*rad,c.z+Math.sin(a)*rad])}}else{const a=inA-d/2;p.push([c.x+Math.cos(a)*43,c.z+Math.sin(a)*43])}
  p.push(rim(outA,latOut));return p}
// via: sırayla geçilecek komşu şehirler (maraton); en fazla iki durak ötesi çizilir
export function route(x,z,h,dest,via=[]){if(far(x))return dest.x>15000?EX.route(x,z,h,dest):null;if(dest.x>15000)return null;const pts=[],turns=[],C2=CITIES[dest.city],here=nearRoad(x,z),city=cityAt(x,z,430);let start,first=null;
  const push=(a,b,c)=>pts.push([a,b,c||0]);
  const along=(r,s0,s1)=>{const dir=Math.sign(s1-s0)||1;for(let s=s0;dir*(s1-s)>0;s+=dir*12){const p=roadAt(r,s,dir*guideLat(r,s,dir));push(p.x,p.z)}const p=roadAt(r,s1,dir*5.65);push(p.x,p.z)};
  // En kısa yol (Dijkstra)
  let D,prev;const plan=t=>{D=CITIES.map(()=>1e9);prev=[];const done=[];D[t]=0;for(;;){let u=-1;D.forEach((d,i)=>{if(!done[i]&&d<1e9&&(u<0||d<D[u]))u=i});if(u<0)break;done[u]=1;for(const e of CITIES[u].exits)if(e.to>=0&&!CLOSED.has(e.road.id)&&D[u]+e.road.len+90<D[e.to]){D[e.to]=D[u]+e.road.len+90;prev[e.to]={to:u,road:e.road}}}};
  const stops=via.slice(0,2),part=via.length>2;plan(stops.length?stops[0]:dest.city);
  const spurEnd=()=>{const t=dest.t-38;along(C2.spur,8,Math.max(12,t-6));const q=padPoint(dest,0,22);push(q.x,q.z)};
  let node,inA;
  if(here&&here.road.kind==='edge'&&here.d<60){const r=here.road,ca=here.s+0,cb=r.len-here.s,tx=r.tx[here.i],tz=r.tz[here.i],f=Math.sin(h)*tx+Math.cos(h)*tz;const toA=ca+D[r.a]+(f>0?260:0),toB=cb+D[r.b]+(f<0?260:0);const b=toB<toA;node=b?r.b:r.a;push(x,z);along(r,clamp(here.s+(b?8:-8),0,r.len),b?r.len-10:10);inA=CITIES[node].exits.find(e=>e.road===r).ang}
  else{const c=city||CITIES.reduce((a,b)=>Math.hypot(a.x-x,a.z-z)<Math.hypot(b.x-x,b.z-z)?a:b);node=c.id;push(x,z);const sp=c.spur,dx=Math.cos(c.spurAng),dz=Math.sin(c.spurAng),t=(x-c.x)*dx+(z-c.z)*dz,l=Math.abs(-(x-c.x)*dz+(z-c.z)*dx);
    if(t>45&&l<70){if(node===dest.city&&!stops.length){const q=dest.t-38,s=clamp(t-38,8,320);if(Math.abs(q-s)>14)along(sp,s,q);const e=padPoint(dest,0,22);push(e.x,e.z);return finish()}along(sp,clamp(t-38,8,320),10);inA=c.spurAng}
    else inA=Math.atan2(z-c.z,x-c.x)}
  for(let g=0;g<14;g++){while(stops.length&&node===stops[0]){stops.shift();if(!stops.length&&part)return finish();plan(stops.length?stops[0]:dest.city)}const c=CITIES[node],last=node===dest.city&&!stops.length;if(!last&&!prev[node])return null;const ex=last?c.exits.find(e=>e.to<0):c.exits.find(e=>e.road===prev[node].road);
    const n=c.exits.filter(e=>mod(inA-e.ang-1e-3,Math.PI*2)<mod(inA-ex.ang-1e-3,Math.PI*2)&&Math.abs(Math.sin((e.ang-inA)/2))>.01).length+1;turns.push({at:pts.length,n,to:last?c.name+' sanayi':CITIES[prev[node].to].name});
    ringPath(c,inA,ex.ang).forEach(p=>push(p[0],p[1]));if(last){spurEnd();break}const r=ex.road,f=r.a===node;along(r,f?12:r.len-12,f?r.len-10:10);node=prev[node].to;inA=CITIES[node].exits.find(e=>e.road===r).ang}
  return finish();
  function finish(){let L=0;for(let i=1;i<pts.length;i++){L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);pts[i][2]=L}return{pts,turns,len:L}}}
export function cityDistance(a,b){const D=CITIES.map(()=>1e9);D[a]=0;for(let k=0;k<12;k++)for(const e of EDGES){D[e.b]=Math.min(D[e.b],D[e.a]+e.len+90);D[e.a]=Math.min(D[e.a],D[e.b]+e.len+90)}return D[b]+400}
