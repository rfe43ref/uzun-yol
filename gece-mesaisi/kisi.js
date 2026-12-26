// Kişiler: iskeletli modeller. Yükleme, yürüyüş ve duruşlar
import {getir,tekrar} from './getir.js';
import * as THREE from 'three';
const Q=THREE.Quaternion,V3=THREE.Vector3,B=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,lp=(a,b,t)=>a+(b-a)*t,yum=t=>t*t*(3-2*t),dmp=(a,b,h,dt)=>a+(b-a)*(1-Math.exp(-h*dt)),sin=Math.sin,PI=Math.PI;
const SAB=new Map();
// Dosya: z yukarı, öne bakan +y. Oyunda y yukarı, öne bakan +z
export const yukle=(ad,ek='')=>{let p=SAB.get(ad);if(!p)SAB.set(ad,p=Promise.all([getir(`./kisi/${ad}.json${ek}`),tekrar(()=>new THREE.TextureLoader().loadAsync(`./kisi/${ad}.jpg${ek}`))]).then(([d,t])=>coz(d,t)).catch(e=>{SAB.delete(ad);throw e}));return p};
function coz(d,tex){const n=d.n,E=d.en,P=new Uint16Array(B(d.p)),N=new Int8Array(B(d.nr)),C=new Uint8Array(B(d.c)),U=new Uint16Array(B(d.u)),J=new Uint8Array(B(d.j)),W=new Uint8Array(B(d.w)),M=new Int8Array(B(d.m)),pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),uv=new Float32Array(n*2),si=new Uint16Array(n*4),sw=new Float32Array(n*4),mo=new Float32Array(n*3),ak=(k,i)=>E[k][0]+P[i*3+k]/65535*(E[k][1]-E[k][0]);
  for(let i=0;i<n;i++){const a=i*3;pos[a]=-ak(0,i);pos[a+1]=ak(2,i);pos[a+2]=ak(1,i);nor[a]=-N[a]/127;nor[a+1]=N[a+2]/127;nor[a+2]=N[a+1]/127;mo[a]=-M[a]/127*d.mo;mo[a+1]=M[a+2]/127*d.mo;mo[a+2]=M[a+1]/127*d.mo;for(let k=0;k<3;k++)col[a+k]=(C[a+k]/255)**2;uv[i*2]=U[i*2]/65535;uv[i*2+1]=1-U[i*2+1]/65535;let s=0;for(let k=0;k<4;k++)s+=W[i*4+k];for(let k=0;k<4;k++){si[i*4+k]=J[i*4+k];sw[i*4+k]=W[i*4+k]/(s||1)}}
  const g=new THREE.BufferGeometry(),A=(a,b,c)=>g.setAttribute(a,new THREE.BufferAttribute(b,c));A('position',pos,3);A('normal',nor,3);A('color',col,3);A('uv',uv,2);A('skinIndex',si,4);A('skinWeight',sw,4);A('cig',mo,3);g.setIndex(new THREE.BufferAttribute(new Uint16Array(B(d.i)),1));g.boundingSphere=new THREE.Sphere(new V3(0,1,0),2.4);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;const km=d.kemik.map(k=>({n:k.n,e:k.e,y:k.y??-1,p:new V3(-k.p[0],k.p[2],k.p[1])})),dr=i=>km[i].e<0?0:1+dr(km[i].e),sira=km.map((_,i)=>i).sort((a,b)=>dr(a)-dr(b)),kl={};
  for(const [ad,c] of Object.entries(d.klip)){const q=new Int16Array(B(c.q)),o=new Float32Array(q.length);for(let i=0;i<q.length;i+=4){o[i]=-q[i]/32767;o[i+1]=q[i+2]/32767;o[i+2]=q[i+1]/32767;o[i+3]=q[i+3]/32767}const h=[];for(let i=0;i<c.h.length;i+=3)h.push(-c.h[i],c.h[i+2],c.h[i+1]);kl[ad]={k:c.k,s:c.s,q:o,h}}
  const T={ad:d.ad,g,tex,km,sira,kl,goz:d.goz.map(v=>new V3(-v[0],v[2],v[1])),boy:E[2][1]};
  // Bir döngüde alınan yol: yerdeki ayağın geriye kayma hızından bulunur
  for(const c of Object.values(kl)){const y=[],z=[],i=km.findIndex(k=>k.n==='footR');for(let f=0;f<c.k;f++){const zn=[];for(let j=i;j>=0;j=km[j].e)zn.unshift(j);const w=new Q(),p=new V3(...c.h.slice(f*3,f*3+3)).add(km[zn[0]].p);zn.forEach((j,s)=>{if(s)p.add(km[j].p.clone().sub(km[km[j].e].p).applyQuaternion(w));w.multiply(new Q().fromArray(c.q,(f*km.length+j)*4))});y.push(p.y);z.push(p.z)}const lo=Math.min(...y);let v=0,m=0;for(let f=0;f<c.k;f++){const g2=(f+1)%c.k;if(y[f]<lo+.025&&y[g2]<lo+.025){v+=(z[f]-z[g2]);m++}}c.yol=Math.max(.6,v/Math.max(1,m)*c.k)}
  return T}
const X=new V3(1,0,0),Y=new V3(0,1,0),Z=new V3(0,0,1),q0=new Q(),q1=new Q(),q2=new Q(),v0=new V3(),v1=new V3(),v2=new V3(),v3=new V3(),v4=new V3(),m0=new THREE.Matrix4(),m1=new THREE.Matrix4(),BIR=new Q();
// Kumaş/deri malzemesi: ışığı oyunun pişmiş ızgarasından alır
export function kisiMat(tex){const u={uC:{value:0},uIs:{value:new THREE.Color(.3,.3,.3)},uYn:{value:new V3(0,1,0)}},m=new THREE.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.78});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 cig;uniform float uC;').replace('#include <begin_vertex>','vec3 transformed=position+cig*uC;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uIs;').replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\nvec3 pis=uIs*(.72+.42*dot(normal,normalize((viewMatrix*vec4(.25,1.,.2,0.)).xyz)));irradiance+=pis+vec3(.17,.205,.265);iblIrradiance*=0.;radiance*=min(1.5,dot(pis,vec3(.35)));')};m.customProgramCacheKey=()=>'kisi';m.u=u;return m}
const TUR={guvenlik:[0,1.0],adam:[0,1],kadin:[0,1],satici:[0,.99]};
export class Kisi{
  constructor(ad){this.ad=ad;this.g=new THREE.Group();this.hazir=false;this.fz=Math.random();this.t=Math.random()*99;this.w={yur:0,kos:0,egil:0,uzan:0,cig:0,sers:0,ara:0,yak:0,kal:0,otur:0,yat:0,tut:0,isaret:0};this.by=0;this.bp=0;this.g.scale.setScalar(TUR[ad][1]);this.soz=yukle(ad).then(t=>this.kur(t))}
  kur(T){this.T=T;this.b=T.km.map(k=>{const b=new THREE.Bone();b.name=k.n;return b});this.i={};T.km.forEach((k,i)=>{this.i[k.n]=i;const b=this.b[i];if(k.e<0){b.position.copy(k.p);this.kok=b}else{this.b[k.e].add(b);b.position.copy(k.p).sub(T.km[k.e].p)}});
    this.kok.updateMatrixWorld(true);this.mat=kisiMat(T.tex);this.m=new THREE.SkinnedMesh(T.g,this.mat);this.m.add(this.kok);this.m.bind(new THREE.Skeleton(this.b),BIR.identity()&&new THREE.Matrix4());this.m.boundingSphere=new THREE.Sphere(new V3(0,1,0),2.6);this.g.add(this.m);
    this.L=T.km.map(()=>new Q());this.wq=T.km.map(()=>new Q());this.wp=T.km.map(()=>new V3());this.pn=T.km.map((k,i)=>/^panel/.test(k.n)?i:-1).filter(i=>i>=0);this.yar=T.km.map((k,i)=>k.y>=0?[i,k.y]:null).filter(Boolean);
    this.hazir=true;this.poz(0,{})}
  k(n){const i=this.i[n];return i===undefined?(this.bos||(this.bos=new Q())):this.L[i]}
  // Kemiği ana kemiğin eksenlerinde döndürür
  d(n,x=0,y=0,z=0){const q=this.k(n);if(x)q.premultiply(q0.setFromAxisAngle(X,x));if(y)q.premultiply(q0.setFromAxisAngle(Y,y));if(z)q.premultiply(q0.setFromAxisAngle(Z,z));return this}
  // Kemiği hedef açıya w kadar yaklaştırır: önce öne kaldırma, sonra yana açma, sonra kendi ekseninde burma
  h(n,w,x,z=0,y=0){if(w<=0)return this;q1.setFromAxisAngle(Z,z).multiply(q0.setFromAxisAngle(X,x)).multiply(q2.setFromAxisAngle(Y,y));this.k(n).slerp(q1,Math.min(1,w));return this}
  kol(y,w,on,yan,dir,bur=0,bil=0){const s=y==='R'?-1:1;return this.h('upperArm'+y,w,-on,s*yan,-s*bur*.35).h('foreArm'+y,w,-dir,0,-s*bur*.65).h('hand'+y,w,bil)}
  par(y,w,c,ac=0){const s=y==='R'?1:-1;['index','middle','ring','little'].forEach((n,k)=>{for(let j=1;j<4;j++)this.h(n+j+y,w,j===1?(k-1.4)*ac:0,s*c*(j===1?.75:1.05)*(1+k*.06))});this.h('thumb1'+y,w,-.25*c,s*.15).h('thumb2'+y,w,0,s*.4*c).h('thumb3'+y,w,0,s*.4*c);return this}
  ornek(c,f,q,i){const n=this.T.km.length,a=Math.floor(f)%c.k,b=(a+1)%c.k;q.fromArray(c.q,(a*n+i)*4);return q.slerp(q2.fromArray(c.q,(b*n+i)*4),f-Math.floor(f))}
  // s: {v: hız, kos: koşma 0-1, d: durum, by: bakış sağ-sol, bp: bakış aşağı-yukarı, cig: çığlık}
  poz(dt,s){this.t+=dt;const t=this.t,w=this.w,v=s.v||0,d=s.d||'gez',ad=this.ad;if(!this.hazir)return;
    const T=this.T,kw=T.kl.walk,kj=T.kl.jog||kw,H=(k,h,z)=>w[k]=dmp(w[k],h,z||6,dt);
    H('yur',Math.min(1,v/.5),8);H('kos',s.kos??(d==='kov'?1:0),4);H('uzan',d==='yak'?1:0,6);H('otur',s.otur?1:0,7);H('yat',s.yat?1:0,4);H('tut',s.tut?1:0,6);H('isaret',s.isaret?1:0,7);H('ara',d==='ara'?1:0,4);H('yak',d==='yak'?1:0,12);H('sers',d==='sers'?1:0,9);H('kal',d==='dinle'?1:0,14);H('cig',s.cig||0,9);
    this.by=dmp(this.by,s.by||0,d==='dinle'?12:5,dt);this.bp=dmp(this.bp,s.bp||0,6,dt);const olc=this.g.scale.x,j=T.kl.jog?w.kos:0,yol=lp(kw.yol,kj.yol,j)*olc;this.fz=(this.fz+v*dt/yol)%1;
    {const a=this.fz*kw.k,b=this.fz*kj.k,yw=w.yur;for(let i=0;i<T.km.length;i++){const q=this.L[i];this.ornek(kw,a,q,i);if(j>.01)q.slerp(this.ornek(kj,b,q1,i),j);if(yw<.999)q.slerp(BIR,1-yw)}if(j>.01)for(const i of this.pn)this.L[i].slerp(BIR,j*.55);
      const f=Math.floor(a)%kw.k,hp=k=>lp(kw.h[f*3+k],kj.h[(Math.floor(b)%kj.k)*3+k],j)*yw;this.kok.position.copy(T.km[this.i.pelvis].p).add(v0.set(hp(0),hp(1),hp(2)));this[ad](dt,s,t,w,v)}
    for(const [i,y] of this.yar)this.L[i].identity().slerp(this.L[y],.5);for(let i=0;i<this.b.length;i++)this.b[i].quaternion.copy(this.L[i]);
    this.mat.u.uC.value=w.cig}
  // Baş bakışı boyun ve kafaya paylaştırılır
  bas(by,bp,tilt=0){return this.d('neck',bp*.4,by*.4,tilt*.4).d('head',bp*.6,by*.6,tilt*.6)}
  nefes(t,h=1.1,g=1){const n=sin(t*h*2);this.d('torso',n*.012*g).d('clavicleR',0,0,-n*.018*g).d('clavicleL',0,0,n*.018*g)}
  agiz(w){return this.d('jaw',w*.42)}
  // Ortak alt gövde: oturma ve yatma
  alt(w){if(w.otur>.01){const o=w.otur;this.kok.position.y=lp(this.kok.position.y,.6,o);for(const[y,q]of[['R',-1],['L',1]])this.h('thigh'+y,o,-1.45,q*.09).h('shank'+y,o,1.4,-q*.03).h('foot'+y,o,.08)}if(w.yat>.01){for(const[y,q]of[['R',-1],['L',1]])this.h('thigh'+y,w.yat,-.06,q*.07).h('shank'+y,w.yat,.14).h('foot'+y,w.yat,.5)}}
  // Bekçi: sağ elinde fener, telsiz konuşması, koşma, yakalama
  guvenlik(dt,s,t,w,v){const f=this.fz*2*PI,kos=w.kos,sal=sin(t*.9)*.1+w.ara*sin(t*1.5)*.35;this.nefes(t,1.1+kos);this.d('torso',.04+.12*kos).bas(this.by*.85+w.ara*sin(t*1.15)*.7,this.bp-.02-.06*kos,.02*sin(t*.6));this.alt(w);
    const fe=w.tut*(1-w.yak);this.kol('R',fe*(1-.5*kos),.3,.14,1.12,0,-1.2).d('upperArmR',0,(this.by*.3+sal*.5)*fe);this.kol('R',.25*(1-fe),.05,.1,.25);const te=s.telsiz?1:0;w.tel=dmp(w.tel||0,te,7,dt);this.kol('L',w.tel,1.15,.16,2.25,.35).kol('L',.3*(1-w.tel)*(1-kos),.06,.1,.3).kol('R',w.isaret,1.45,.08,.12,.2);
    if(w.yak>.01)this.kol('R',w.yak,1.4,.02,.3,.8,-.3).kol('L',w.yak,1.32,.05,.4,.8,-.3);this.par('R',1,fe>.4?1.3:.55).par('L',1,.5+w.tel*.7);this.agiz(w.cig*.45)}
  // Ev sahibi: yürür, uyur, korkunca ellerini kaldırır
  adam(dt,s,t,w,v){const kork=s.kork?1:0;w.kor=dmp(w.kor||0,kork,6,dt);this.nefes(t,.8+w.kor,1+w.yat*1.6);this.d('torso',.05+.05*w.kos).bas(this.by*.8+w.ara*sin(t*.9)*.6,this.bp+.05*(1-w.kor),.03*sin(t*.5));this.alt(w);
    if(w.yat>.01){this.kol('R',w.yat,.06,.1,.18,.1).kol('L',w.yat,.06,.12,.14,.1).d('torso',.34*w.yat).bas(.3*w.yat,-.3*w.yat)}
    this.kol('R',w.kor,1.0,.35,1.9,.2,-.5).kol('L',w.kor,.95,.35,1.9,.2,-.5);const te=s.telsiz?1:0;w.tel=dmp(w.tel||0,te,7,dt);this.kol('R',w.tel,1.1,.2,2.35,.4);if(w.yak>.01)this.kol('R',w.yak,1.4,.02,.3,.8,-.3).kol('L',w.yak,1.32,.05,.4,.8,-.3);this.par('R',1,.45+w.tel*.8).par('L',1,.45);this.agiz(w.cig*.6)}
  kadin(...a){this.adam(...a)}
  // Dükkâncı: tezgâha yaslanır, konuşurken el hareketi
  satici(dt,s,t,w,v){const ko=s.konus?1:0;w.ko=dmp(w.ko||0,ko,5,dt);this.nefes(t,.8,1.2);this.d('lumbar',.1).d('torso',.12+.03*sin(t*.4)).bas(this.by,this.bp-.05+.03*sin(t*5)*w.ko,.05*sin(t*.33));this.kol('R',1,.42+.35*w.ko*Math.max(0,sin(t*1.7)),.2,.95+.4*w.ko*Math.max(0,sin(t*1.7)),.35,-.2).kol('L',1,.44+.2*w.ko*Math.max(0,sin(t*1.3+2)),.22,.9,.35,-.2).par('R',1,.25).par('L',1,.3);this.agiz(w.ko*(.25+.25*sin(t*13)*sin(t*7.3)))}
  zincir(){for(const i of this.T.sira){const k=this.T.km[i];if(k.e<0){this.wq[i].copy(this.L[i]);this.wp[i].copy(this.kok.position)}else{this.wp[i].copy(k.p).sub(this.T.km[k.e].p).applyQuaternion(this.wq[k.e]).add(this.wp[k.e]);this.wq[i].copy(this.wq[k.e]).multiply(this.L[i])}}}
  dunya(n,q){const i=this.i[n],e=this.T.km[i].e;this.L[i].copy(this.wq[e]).invert().multiply(q)}
  // a-b-c zinciri hedefe uzanır, dirsek/diz kutup yönüne bükülür
  ik(a,b,c,he,ku,yon){const K=this.T.km,A=this.i[a],D=this.i[b],F=this.i[c],r=this.wp[A],u0=v0.copy(K[D].p).sub(K[A].p),l1=u0.length(),b0=v1.copy(K[F].p).sub(K[D].p),l2=b0.length(),t=v2.copy(he).sub(r),ds=Math.min(l1+l2-.004,Math.max(Math.abs(l1-l2)+.01,t.length()));t.normalize();const p=ku.addScaledVector(t,-ku.dot(t)).normalize(),ca=(l1*l1+ds*ds-l2*l2)/(2*l1*ds),sa=Math.sqrt(Math.max(0,1-ca*ca)),e=t.clone().multiplyScalar(l1*ca).addScaledVector(p,l1*sa),d1=e.clone().normalize(),d2=t.clone().multiplyScalar(ds).sub(e).normalize(),n1=d1.clone().cross(d2).normalize(),h=new V3(yon,0,0),tab=(d,n)=>{const x=d.clone().normalize(),z=n.clone().addScaledVector(x,-n.dot(x)).normalize();return new THREE.Matrix4().makeBasis(x,z,x.clone().cross(z))};
    const w1=new Q().setFromRotationMatrix(tab(d1,n1).multiply(tab(u0,h).transpose())),w2=new Q().setFromRotationMatrix(tab(d2,n1).multiply(tab(b0,h).transpose()));this.L[A].copy(this.wq[K[A].e]).invert().multiply(w1);this.wq[A].copy(w1);this.wp[D].copy(r).add(e);this.L[D].copy(w1).invert().multiply(w2);this.wq[D].copy(w2);this.wp[F].copy(this.wp[D]).addScaledVector(d2,l2);this.wq[F].copy(w2)}
  // Dünya konumu: kafa, el gibi
  yer(n,o){const b=this.hazir&&this.b[this.i[n]];if(!b)return o.copy(this.g.position).setY(1.5);b.updateWorldMatrix(true,false);return b.getWorldPosition(o)}
  sil(){this.g.removeFromParent();this.mat?.dispose();this.m?.skeleton?.dispose()}
}
