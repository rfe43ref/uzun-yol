// Yer kurucu: oda planından yüzeyleri, eşyaları, çarpışma kutularını çıkarır.
// Aynı kod ışık pişiricide (node) ve oyunda çalışır; sıra değişirse pişmiş ışık kayar.
import {Torba} from './esya.js';
export const T=.1;                       // yarım duvar kalınlığı
export const YON={K:[0,-1],G:[0,1],D:[1,0],B:[-1,0]},TERS={K:'G',G:'K',D:'B',B:'D'},DON={K:0,G:Math.PI,D:-Math.PI/2,B:Math.PI/2};
export const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const KUMAS=new Set(['yatak','tekyatak','kanepe','kosekanepe','koltuk','puf','yastik','perde','hali','haliy','sandalye2','kopekyatak']);
const LAMBA=new Set(['lambader','abajur','masalamba','sarkit','aplik','avize','spot','bankerlamba','tavanlamba','florasan','bahcelamba','sokaklamba']);
// Hazır modellerin pastel renklerini sınıflara ayırıp yerin paletine boyar
const SINIF=(r,g,b)=>{const mx=Math.max(r,g,b),mn=Math.min(r,g,b),v=mx/255,s=mx?(mx-mn)/mx:0;if(s<.075)return v>.76?'beyaz':null;let h=mx===r?((g-b)/(mx-mn)+6)%6:mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;h*=60;if(v<.5)return null;if(h>=16&&h<=52)return s>.34&&v>.86?'turuncu':'ahsap';if(h<16||h>340)return'pembe';if(h>52&&h<75)return'sari';if(h<175)return'yesil';if(h<250)return'mavi';return null};
const ONB=new Map();
export function boyali(pk,ad,g,pal){const q=pk.geo(ad,g);if(!q)return null;const k=ad+g+(pal?JSON.stringify(pal):'');let o=ONB.get(k);if(o)return o;const C=new Uint8Array(q.C),K=new Uint8Array(q.n),kum=KUMAS.has(ad),lam=LAMBA.has(ad);
  for(let i=0;i<q.n;i++){const a=i*4;if(lam&&C[a+3]>25&&!g){K[i]=3;continue}if(q.U[i*2]>300||q.U[i*2+1]>300){K[i]=0;continue}const s=SINIF(C[a],C[a+1],C[a+2]);if(s==='ahsap')K[i]=1;else if(kum&&s)K[i]=2;const t=pal&&s&&pal[s];if(t){const v=Math.max(C[a],C[a+1],C[a+2])/232;for(let c=0;c<3;c++)C[a+c]=Math.min(255,t[c]*v)}}
  o={C,K};ONB.set(k,o);return o}
// Işık bilgisi taşıyan eşya torbası
export class Yigin extends Torba{
  constructor(oda){super();this.K=[];this.O=[];this.oda=oda}
  koy(pk,ad,x,y,z,r=0,s=1,g=0,pal=null){const b=this.n,q=pk.geo(ad,g);if(!q)return 0;const o=boyali(pk,ad,g,pal);this.model(pk,ad,x,y,z,r,s,g);for(let i=0;i<q.n*4;i++)this.C[b*4+i]=o.C[i];for(let i=0;i<q.n;i++)this.K.push(o.K[i]);return q.n}
  tur(k){while(this.K.length<this.n)this.K.push(k);return this}
}
// Yüzey biriktirici: dikdörtgenler, delikler, ışık haritası kartları
class Yuzey{
  constructor(oda){this.oda=oda;this.P=[];this.N=[];this.R=[];this.KR=[];this.I=[];this.kart=[];this.n=0}
  // o köşe, u/v birim yönler, w/h boy. del: [u0,v0,u1,v1] delikleri
  d(o,u,v,w,h,ka,renk,{del=[],tex=.07,ters=0,parca=0}={}){if(w<.01||h<.01)return;const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]].map(q=>ters?-q:q),K={o,u,v,w,h,n,tex,b:this.n,oda:this.oda};this.kart.push(K);
    const us=new Set([0,w]),vs=new Set([0,h]);for(const d of del){us.add(Math.max(0,Math.min(w,d[0])));us.add(Math.max(0,Math.min(w,d[2])));vs.add(Math.max(0,Math.min(h,d[1])));vs.add(Math.max(0,Math.min(h,d[3])))}
    if(parca)for(let q=parca;q<w;q+=parca)us.add(q);const U=[...us].sort((a,b)=>a-b),V=[...vs].sort((a,b)=>a-b);
    for(let i=0;i<U.length-1;i++)for(let j=0;j<V.length-1;j++){const cu=(U[i]+U[i+1])/2,cv=(V[j]+V[j+1])/2;if(U[i+1]-U[i]<1e-4||V[j+1]-V[j]<1e-4||del.some(d=>cu>d[0]&&cu<d[2]&&cv>d[1]&&cv<d[3]))continue;const b=this.n;for(const[a,c]of[[U[i],V[j]],[U[i+1],V[j]],[U[i+1],V[j+1]],[U[i],V[j+1]]]){this.P.push(o[0]+u[0]*a+v[0]*c,o[1]+u[1]*a+v[1]*c,o[2]+u[2]*a+v[2]*c);this.N.push(...n);this.R.push(renk[0],renk[1],renk[2],ka);this.KR.push(this.kart.length-1,a,c);this.n++}
      ters?this.I.push(b,b+2,b+1,b,b+3,b+2):this.I.push(b,b+1,b+2,b,b+2,b+3)}}
}
export function kur(Y,pk,DK){
  const kno=Object.fromEntries(DK.map((d,i)=>[d.ad,i])),AD=Object.keys(Y.odalar),no=Object.fromEntries(AD.map((a,i)=>[a,i]));
  // Renk hedefi dokunun ortalamasına bölünür
  const tint=(tx,h)=>{if(!h)return[127,127,127];const o=DK[kno[tx]].o,c=hex(h);return c.map((v,i)=>Math.max(1,Math.min(255,Math.sqrt(lin(v)/o[i])/2*255)))};
  const kap=s=>{if(typeof s==='string')s=[s];const[tx,h]=s;if(kno[tx]===undefined)throw Error('doku yok '+tx);return[kno[tx],h?tint(tx,h):[127.5,127.5,127.5]]};
  const O=AD.map((ad,i)=>{const q=Y.odalar[ad],r={ad,i,...q,h:q.h??2.7,x0:q.x+(q.dis?0:T),z0:q.z+(q.dis?0:T),x1:q.x+q.w-(q.dis?0:T),z1:q.z+q.d-(q.dis?0:T)};r.yz=new Yuzey(i);r.es=new Yigin(i);r.cm=new Yigin(i);r.gl=[];return r}),B=[],kutu=(x0,z0,x1,z1,y0,y1,t='duvar')=>{B.push({x0:Math.min(x0,x1),z0:Math.min(z0,z1),x1:Math.max(x0,x1),z1:Math.max(z0,z1),y0,y1,t})};
  const pal=Y.palet?Object.fromEntries(Object.entries(Y.palet).map(([k,v])=>[k,hex(v)])):null,ic=O.filter(r=>!r.dis),dis=O.find(r=>r.dis),dolu=(x,z)=>ic.some(r=>x>r.x&&x<r.x+r.w&&z>r.z&&z<r.z+r.d);
  // Kapı ve pencere delikleri
  const DEL=[],kapilar=[],pencereler=[];for(const[L,t]of[[Y.kapilar||[],'k'],[Y.pencereler||[],'p']])for(const d of L){const a=O[no[d.a]],y=d.yon,ek=YON[y][0]?'z':'x',sab=y==='K'?a.z:y==='G'?a.z+a.d:y==='B'?a.x:a.x+a.w,q={...d,ai:a.i,bi:no[d.b??dis?.ad],ek,sab,y0:t==='k'?0:d.y??.9,yuk:d.yuk??(t==='k'?2.1:1.3),gen:d.gen??(t==='k'?.9:1.4),t};q.x=ek==='x'?d.at:sab;q.z=ek==='x'?sab:d.at;DEL.push(q);(t==='k'?kapilar:pencereler).push(q)}
  const kenar=(r,y)=>YON[y][0]?{ek:'z',sab:y==='B'?r.x:r.x+r.w,a:r.z,b:r.z+r.d}:{ek:'x',sab:y==='K'?r.z:r.z+r.d,a:r.x,b:r.x+r.w};
  const delik=(ek,sab,a,b,f)=>DEL.filter(d=>d.ek===ek&&Math.abs(d.sab-sab)<.01&&d.at>a&&d.at<b&&(!f||f(d)));
  // Duvar yüzü: r odasının y yönündeki duvarı içe bakar
  const duvar=(Yz,ek,yuz,a,b,h,ic,mal,dl,o={})=>{// ic: yüzün baktığı yön işareti
    const u=ek==='x'?[1,0,0]:[0,0,1],v=[0,1,0],ters=ek==='x'?ic<0:ic>0,del=dl.map(d=>[d.at-d.gen/2-.06-a,(d.y0?d.y0-.06:-1),d.at+d.gen/2+.06-a,d.y0+d.yuk+.06]),yer=y=>ek==='x'?[a,y,yuz]:[yuz,y,a];
    const kat=o.alt?[[0,o.alt.h,kap(o.alt.m)],[o.alt.h,h,kap(mal)]]:[[0,h,kap(mal)]];for(const[y0,y1,[k,c]]of kat)Yz.d(yer(y0),u,v,b-a,y1-y0,k,c,{ters,tex:o.tex,del:del.map(d=>[d[0],d[1]-y0,d[2],d[3]-y0]).filter(d=>d[3]>0&&d[1]<y1-y0)})};
  const supur=(r,ek,yuz,ic,a,b,dl,renk,yk=.09)=>{let p=a;const son=[...dl.filter(d=>!d.y0).sort((q,w)=>q.at-w.at),{at:b+9,gen:0}];for(const d of son){const e=Math.min(b,d.at-d.gen/2-.08);if(e-p>.05){const N=Math.max(1,Math.round((e-p)/1.1)),w=(e-p)/N,c=yuz+ic*.008;for(let i=0;i<N;i++){const m=p+w*(i+.5);ek==='x'?r.es.kutu(m,yk/2,c,w,yk,.016,renk,{ro:.5,pah:.003}):r.es.kutu(c,yk/2,m,.016,yk,w,renk,{ro:.5,pah:.003})}}p=d.at+d.gen/2+.08}};
  for(const r of ic){const tx=r.tex??.07;const[zk,zc]=kap(r.zemin),[tk,tc]=kap(r.tavan||['tavan','#d9d5cc']);
    r.yz.d([r.x0-T,0,r.z0-T],[1,0,0],[0,0,1],r.w,r.d,zk,zc,{ters:1,tex:tx});r.yz.d([r.x0,r.h,r.z0],[1,0,0],[0,0,1],r.x1-r.x0,r.z1-r.z0,tk,tc,{tex:tx*1.5});
    for(const y of'KGDB'){const k=kenar(r,y),ic=-(YON[y][0]||YON[y][1]),yuz=k.sab+ic*T,dl=delik(k.ek,k.sab,k.a,k.b),mal=(r.duvarlar&&r.duvarlar[y])||r.duvar;duvar(r.yz,k.ek,yuz,k.a+T,k.b-T,r.h,ic,mal,dl,{alt:r.alt,tex:tx});if(r.supurge!==0)supur(r,k.ek,yuz,ic,k.a+T,k.b-T,dl,hex(r.supurge||'#e4dfd4'));
      // Çarpışma: bu odanın yarım duvarı
      let p=k.a;const s=[...dl.filter(d=>!d.y0).sort((a,b)=>a.at-b.at)];const ek=(a,b,y0,y1)=>{if(b-a>.01)k.ek==='x'?kutu(a,k.sab,b,yuz,y0,y1):kutu(k.sab,a,yuz,b,y0,y1)};for(const d of s){ek(p,d.at-d.gen/2,0,r.h);ek(d.at-d.gen/2,d.at+d.gen/2,d.yuk,r.h);p=d.at+d.gen/2}const pn=dl.filter(d=>d.y0);let q=p;for(const d of pn.sort((a,b)=>a.at-b.at)){if(d.at<p)continue;ek(q,d.at-d.gen/2,0,r.h);ek(d.at-d.gen/2,d.at+d.gen/2,0,d.y0);ek(d.at-d.gen/2,d.at+d.gen/2,d.y0+d.yuk,r.h);q=d.at+d.gen/2}ek(q,k.b,0,r.h);
      // Dış cephe: komşusuz aralıklar
      if(dis){const kom=ic&&O.filter(o=>!o.dis&&o!==r).map(o=>kenar(o,TERS[y])).filter(o=>o.ek===k.ek&&Math.abs(o.sab-k.sab)<.01).map(o=>[Math.max(o.a,k.a),Math.min(o.b,k.b)]).filter(o=>o[1]-o[0]>.01).sort((a,b)=>a[0]-b[0]);let a=k.a;const ar=[];for(const o of kom){if(o[0]-a>.01)ar.push([a,o[0]]);a=Math.max(a,o[1])}if(k.b-a>.01)ar.push([a,k.b]);
        for(let[a,b]of ar){const uc=(e,s)=>{const P=(al,yo)=>k.ek==='x'?dolu(e+s*al,k.sab-ic*yo):dolu(k.sab-ic*yo,e+s*al);return P(.05,.05)?-T:P(.05,-.05)?0:T};const e0=uc(a,-1),e1=uc(b,1),A=a-e0,Bb=b+e1,yk=k.sab-ic*T,H=r.h+(Y.catiKalin??.3),D2=delik(k.ek,k.sab,a,b);duvar(dis.yz,k.ek,yk,A,Bb,H,-ic,(Y.cephe||['beyazsiva']),D2,{alt:Y.cepheAlt,tex:.12});
          let p=A;for(const d of [...D2.filter(d=>!d.y0).sort((q,w)=>q.at-w.at),null]){const e=d?d.at-d.gen/2:Bb;if(e-p>.01)k.ek==='x'?kutu(p,k.sab,e,yk,0,H,'dis'):kutu(k.sab,p,yk,e,0,H,'dis');p=d?d.at+d.gen/2:p}}}}}
  // Çatı
  if(dis&&Y.cati){const c=Y.cati,[ck,cc]=kap(c.mal||['cati']);if(c.tip==='duz'){for(const r of ic)dis.yz.d([r.x-T,r.h+(Y.catiKalin??.3),r.z-T],[1,0,0],[0,0,1],r.w+2*T,r.d+2*T,ck,cc,{ters:1,tex:.4})}
    else{const e=.55,x0=c.x-e,x1=c.x+c.w+e,z0=c.z-e,z1=c.z+c.d+e,h=c.h,yk=c.yuk??1.9,zm=(z0+z1)/2,l=Math.hypot(zm-z0,yk),vk=[0,yk/l,(zm-z0)/l],vg=[0,yk/l,-(zm-z0)/l];dis.yz.d([x0,h,z0],[1,0,0],vk,x1-x0,l,ck,cc,{ters:1,tex:.3});dis.yz.d([x0,h,z1],[1,0,0],vg,x1-x0,l,ck,cc,{tex:.3});const[ak,ac]=kap(['tavan','#8b867c']);dis.yz.d([x0,h-.02,z0],[1,0,0],[0,0,1],x1-x0,z1-z0,ak,ac,{tex:.3});
      dis.es.kutu((x0+x1)/2,h-.02,z0,x1-x0,.16,.05,[214,208,196]).kutu((x0+x1)/2,h-.02,z1,x1-x0,.16,.05,[214,208,196]);
      // Alın üçgenleri basamaklı şeritlerle
      const[gk,gc]=kap(Y.cephe);for(const[x,s]of[[c.x-T,-1],[c.x+c.w+T,1]])for(let i=0;i<8;i++){const t=(i+1)/8,d=(zm-z0)*(1-t);dis.yz.d([x,h+yk*i/8,zm-d],[0,0,1],[0,1,0],2*d,yk/8,gk,gc,{ters:s>0?1:0,tex:.3})}}}
  // Dış alan: zemin parçaları ve çevre duvarı
  if(dis){for(const p of Y.zeminler||[]){const[k,c]=kap(p.m);dis.yz.d([p.x,p.y??-.03,p.z],[1,0,0],[0,0,1],p.w,p.d,k,c,{ters:1,tex:p.tex??.14})}
    for(const y of'KGDB'){const c=Y.cevre?.[y];const k=kenar(dis,y),ic=-(YON[y][0]||YON[y][1]);k.ek==='x'?kutu(k.a-1,k.sab,k.b+1,k.sab-ic,0,c?.h??.2,'cevre'):kutu(k.sab,k.a-1,k.sab-ic,k.b+1,0,c?.h??.2,'cevre');kutu(...(k.ek==='x'?[k.a-1,k.sab,k.b+1,k.sab-ic]:[k.sab,k.a-1,k.sab-ic,k.b+1]),0,.3,'cevre');if(!c)continue;duvar(dis.yz,k.ek,k.sab,k.a,k.b,c.h,ic,c.m,[],{tex:.14});const m=(k.a+k.b)/2,w=k.b-k.a,cs=hex(c.ust||'#8d887e');k.ek==='x'?dis.es.kutu(m,c.h+.04,k.sab-ic*.08,w+.3,.08,.32,cs,{ro:.8}):dis.es.kutu(k.sab-ic*.08,c.h+.04,m,.32,.08,w+.3,cs,{ro:.8})}}
  // Kapı ve pencere kasaları
  for(const d of DEL){const r=O[d.ai],s=r.es,c=hex(d.kasa||(d.t==='k'?Y.kasa||'#e9e4d8':Y.pkasa||'#ece8de')),de=.25,g=d.gen/2,u=(q,y,w,h,dd=de,o={},off=0)=>{d.ek==='x'?s.kutu(d.at+q,y,d.sab+off,w,h,dd,c,{ro:.45,pah:.006,...o}):s.kutu(d.sab+off,y,d.at+q,dd,h,w,c,{ro:.45,pah:.006,...o})};
    if(d.tip==='vault')continue;const y1=d.y0+d.yuk;u(-g-.04,(d.y0+y1)/2+.02,.08,d.yuk+.04);u(g+.04,(d.y0+y1)/2+.02,.08,d.yuk+.04);u(0,y1+.04,d.gen+.16,.08);if(d.y0){u(0,d.y0-.04,d.gen+.24,.08,.34);
      const nx=d.bol??Math.max(1,Math.round(d.gen/.75));if(!d.acilir){for(let i=1;i<nx;i++)u(-g+d.gen*i/nx,d.y0+d.yuk/2,.045,d.yuk,.05);u(0,d.y0+.025,d.gen,.05,.05);u(0,y1-.025,d.gen,.05,.05)}
      // Cam
      const G=O[d.ai].cm,w=d.gen,h=d.yuk;if(!d.acilir){d.ek==='x'?G.kutu(d.at,d.y0+h/2,d.sab,w,h,.008,[150,170,176],{ro:.05,em:.16,pah:0}):G.kutu(d.sab,d.y0+h/2,d.at,.008,h,w,[150,170,176],{ro:.05,em:.16,pah:0});G.tur(0)}}}
  // Eşyalar
  const nesne=[];const koy=(r,it,ust)=>{let[ad,a,b,rr,o]=it,x,z,rot,y=0;if(typeof a==='string'){// duvara dayalı: [ad,'K',konum,{…}]
      o=rr&&typeof rr==='object'?rr:o||{};const e=pk.en(ad),s=o.s||1,dz=e[2]*s/2+(typeof o.ara==='number'?o.ara:.012),m=b;if(a==='K'){x=r.x0+m;z=r.z0+dz}else if(a==='G'){x=r.x0+m;z=r.z1-dz}else if(a==='B'){x=r.x0+dz;z=r.z0+m}else{x=r.x1-dz;z=r.z0+m}rot=DON[a]+(o.r||0)}
    else if(ust){o=o||{};const c=Math.cos(ust.rot),s=Math.sin(ust.rot);x=ust.x+a*c+b*s;z=ust.z-a*s+b*c;rot=ust.rot+(rr||0);y=ust.y+ust.ust}
    else{o=o||{};x=r.x0+a;z=r.z0+b;rot=rr||0}
    y+=o.y||0;const s=o.s||1,e=pk.en(ad),pl=o.p?{...pal,...Object.fromEntries(Object.entries(o.p).map(([k,v])=>[k,hex(v)]))}:pal,n={ad,x,y,z,rot,s,oda:r.i,o,en:e.map(v=>v*s),pal:pl,ust:o.ust??e[1]*s};nesne.push(n);
    if(!o.ayri){n.b=r.es.n;n.m=r.es.koy(pk,ad,x,y,z,rot,s,0,pl);if(pk.geo(ad,1))r.cm.koy(pk,ad,x,y,z,rot,s,1,pl);n.golgesiz=LAMBA.has(ad)||o.golge===0}
    const c=Math.abs(Math.cos(rot)),q=Math.abs(Math.sin(rot)),wx=(n.en[0]*c+n.en[2]*q)/2,wz=(n.en[0]*q+n.en[2]*c)/2;n.k=/^agac/.test(ad)?[x-.3,z-.3,x+.3,z+.3]:[x-wx,z-wz,x+wx,z+wz];
    if(!o.gec&&!ust&&y<1.7&&n.en[1]>.13){if(ad==='sokaklamba')n.k=[x+Math.cos(rot)*-1-.15,z-Math.sin(rot)*-1-.15,x+Math.cos(rot)*-1+.15,z-Math.sin(rot)*-1+.15];kutu(...n.k,y,y+n.en[1],o.gor===0?'cam':'esya')};for(const c2 of o.u||[])koy(r,c2,n);return n};
  for(const r of O){for(const it of r.esya||[])koy(r,it);for(const k of r.kutu||[]){const[x,y,z,w,h,d,c,o={}]=k;r.es.kutu(r.x0+x,y,r.z0+z,w,h,d,hex(c),o).tur(o.tur||0);if(o.carp!==0&&y-h/2<1.6)kutu(r.x0+x-w/2,r.z0+z-d/2,r.x0+x+w/2,r.z0+z+d/2,y-h/2,y+h/2,o.t||'esya')}
    for(const l of r.lamba||[]){const L={oda:r.i,x:r.x0+l.x,z:r.z0+l.z,y:l.y??r.h-.45,g:l.g??9,r:l.r??.1,yon:l.yon};r.gl.push(L);if(l.m){const e=pk.en(l.m),as=l.as??(l.m==='sarkit'||l.m==='avize');koy(r,[l.m,l.x,l.z,l.rot||0,{y:as?r.h-e[1]*(l.s||1):l.my??0,gec:as?1:l.gec,s:l.s,golge:0,p:l.p}])}
      if(l.pan){const[w,d]=l.pan;r.es.tur(0);r.es.kutu(L.x,r.h-.02,L.z,w,.04,d,[250,248,240],{ro:.5,em:1}).tur(3);r.es.kutu(L.x,r.h-.018,L.z,w+.06,.03,d+.06,[190,188,182],{ro:.5}).tur(0)}}
    r.es.tur(0);r.cm.tur(0)}
  return{Y,O,no,kutular:B,kapilar,pencereler,nesne,dis}
}
// Işık haritası yerleşimi: kartları raflara dizer
export function yerlestir(O,G=1024){const K=O.flatMap(r=>r.yz.kart);for(const k of K){k.pw=Math.max(3,Math.ceil(k.w/k.tex)+2);k.ph=Math.max(3,Math.ceil(k.h/k.tex)+2);k.dik=0;if(k.ph>k.pw){[k.pw,k.ph]=[k.ph,k.pw];k.dik=1}}const S=[...K].sort((a,b)=>b.ph-a.ph||b.pw-a.pw);let x=0,y=0,h=0;for(const k of S){if(k.pw>G)throw Error('kart büyük '+k.pw);if(x+k.pw>G){x=0;y+=h;h=0}k.px=x;k.py=y;x+=k.pw;h=Math.max(h,k.ph)}return{K,G,H:Math.ceil((y+h)/4)*4}}
// Kart içi konumdan harita koordinatı (0-1)
export const lmuv=(k,a,c,G,H)=>{const iw=(k.dik?k.ph:k.pw)-2,ih=(k.dik?k.pw:k.ph)-2;let p=1+a/k.w*iw,q=1+c/k.h*ih;if(k.dik)[p,q]=[q,p];return[(k.px+p)/G,(k.py+q)/H]};
