// Yer çizimi: pişmiş ışık, oda ışıklarının durumu, eşya ve yüzey malzemeleri
import {getir,tekrar} from './getir.js';
import * as THREE from 'three';
import {kur,yerlestir,lmuv,Yigin,hex,T,DON} from './kur.js';
import {YER} from './yerler.js';
const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,LT=new Float32Array(256).map((_,i)=>lin(i));
export const PAY={};               // bütün yerlerin paylaştığı dokular
export const U={uDurum:{value:null},uHarita:{value:null},uKat:{value:null},uYz:{value:null},uAy:{value:new THREE.Color('#8fa9cf')},uAlarm:{value:0},uSis:{value:new THREE.Color('#0c1016')},uKB:{value:new Float32Array(32)}};
const resim=(yol,ek)=>new Promise((o,h)=>{const i=new Image();i.onload=()=>o(i);i.onerror=()=>h(Error(yol));i.src=yol+ek});
// Dikey şerit resmi doku dizisine çevirir
async function dizi(yol,ek,n,srgb){const im=await tekrar(()=>resim(yol,ek)),s=im.width,c=document.createElement('canvas');c.width=s;c.height=s;const g=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(s*s*4*n);for(let i=0;i<n;i++){g.drawImage(im,0,-i*s);d.set(g.getImageData(0,0,s,s).data,i*s*s*4)}const t=new THREE.DataArrayTexture(d,s,s,n);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t}
export async function paylasilan(ek,il){const[dk,j]=await Promise.all([getir('./doku/doku.json'+ek),0]);PAY.DK=dk;il(.1);PAY.kat=await dizi('./doku/renk.jpg',ek,dk.length,true);il(.4);PAY.yz=await dizi('./doku/yuzey.jpg',ek,dk.length,false);il(.7);
  const L=new THREE.TextureLoader(),[a,n]=await Promise.all([tekrar(()=>L.loadAsync('./model/atlas.jpg'+ek)),tekrar(()=>L.loadAsync('./model/atlas_n.jpg'+ek))]);a.colorSpace=THREE.SRGBColorSpace;for(const t of[a,n]){t.flipY=false;t.anisotropy=4}PAY.atlas=a;PAY.atlasN=n;U.uKat.value=PAY.kat;U.uYz.value=PAY.yz;dk.forEach((d,i)=>U.uKB.value[i]=1/d.b);il(1)}
// Işık: üç kanal (kendi lambası, dışarısı, komşu odalar) oda durumuyla çarpılır
const VC=`uniform sampler2D uDurum;varying vec3 vKn;varying vec3 vSp;varying float vGuc;varying vec3 vDk;
void odaOku(float o){int i=int(o+.5);vec4 a=texelFetch(uDurum,ivec2(i,0),0),b=texelFetch(uDurum,ivec2(i,1),0);vKn=a.rgb*4.;vGuc=a.a;vSp=b.rgb*4.;}`;
const FC=`precision highp sampler2DArray;uniform vec3 uAy,uSis;uniform float uAlarm;varying vec3 vKn;varying vec3 vSp;varying float vGuc;varying vec3 vDk;
vec3 pismis(vec3 l){l*=l*6.;return l.r*vKn+l.g*uAy+l.b*vSp+vec3(1.,.09,.05)*(l.r*.42+l.b*.25)*uAlarm;}`;
const BITIR=`#include <lights_fragment_maps>
vec3 pis=pismis(pIsik);irradiance+=pis+vec3(.17,.205,.265)*(.62+.38*dot(normal,(viewMatrix*vec4(.35,.85,.39,0.)).xyz));iblIrradiance*=0.;radiance*=min(2.2,dot(pis,vec3(.4))+.02);`;
const SISP=`#ifdef USE_FOG
float sf=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,sf);
#endif`;
function yama(m,ad,v,f){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,m.ek||{});v(s);f(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_maps>',BITIR)};m.customProgramCacheKey=()=>ad;return m}
const V=(s,a,b)=>s.vertexShader=s.vertexShader.replace(a,b),F=(s,a,b)=>s.fragmentShader=s.fragmentShader.replace(a,b);
export function yuzeyMat(){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});return yama(m,'yuzey',s=>{V(s,'#include <common>',`#include <common>\nattribute vec4 boya;attribute vec2 lm;attribute float oda;varying vec2 vLm;varying vec4 vBoya;varying vec3 vN0;\n${VC}`);V(s,'#include <begin_vertex>','#include <begin_vertex>\nodaOku(oda);vLm=lm;vBoya=boya;vDk=position;vN0=normal;')},s=>{
  F(s,'#include <common>',`#include <common>\n${FC}\nuniform sampler2D uHarita;uniform sampler2DArray uKat,uYz;uniform float uKB[32];varying vec2 vLm;varying vec4 vBoya;varying vec3 vN0;vec3 yz;vec3 pIsik;vec3 kT,kB;`);
  F(s,'#include <map_fragment>',`float ka=floor(vBoya.a*255.+.5);vec3 an=abs(vN0);kT=an.y>.5?vec3(1.,0.,0.):vec3(-vN0.z,0.,vN0.x);kB=an.y>.5?vec3(0.,0.,-1.):vec3(0.,1.,0.);
if(an.y<=.5)kT=-kT;vec2 tu=vec2(dot(vDk,kT),dot(vDk,kB))*uKB[int(ka)];vec3 tuv=vec3(tu,ka);vec3 tx0=texture(uKat,tuv).rgb;yz=texture(uYz,tuv).rgb;
float bz=texture(uKat,vec3(tu*.137+.31,ka)).g/max(.02,textureLod(uKat,vec3(.5,.5,ka),9.).g);tx0*=mix(1.,bz,.22);vec3 tn=vBoya.rgb*2.;diffuseColor.rgb*=tx0*tn*tn;pIsik=texture2D(uHarita,vLm).rgb;`);
  F(s,'#include <roughnessmap_fragment>','float roughnessFactor=clamp(yz.b,.09,1.);');F(s,'#include <metalnessmap_fragment>','float metalnessFactor=ka==22.?.75:0.;');
  F(s,'#include <normal_fragment_maps>','vec2 nb=yz.rg*2.-1.;normal=normalize(normal+(mat3(viewMatrix)*(kT*nb.x+kB*nb.y))*.9);')})}
export function esyaMat(cam=false){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});if(cam){m.transparent=true;m.depthWrite=false}return yama(m,cam?'cam':'esya',s=>{V(s,'#include <common>',`#include <common>\nattribute vec4 boya;attribute vec4 ozk;attribute vec2 au;attribute vec3 isik;varying vec4 vBoya;varying vec4 vOzk;varying vec2 vAu;varying vec3 vIs;varying vec3 vN0;\n${VC}`);V(s,'#include <begin_vertex>','#include <begin_vertex>\nodaOku(ozk.w*255.);vBoya=boya;vOzk=ozk;vAu=au;vIs=isik;vDk=position;vN0=normal;')},s=>{
  F(s,'#include <common>',`#include <common>\n${FC}\nuniform sampler2D uAtlas,uAtlasN;uniform sampler2DArray uKat;varying vec4 vBoya;varying vec4 vOzk;varying vec2 vAu;varying vec3 vIs;varying vec3 vN0;vec3 pIsik;`);
  F(s,'#include <map_fragment>',`pIsik=vIs;float tr=floor(vOzk.z*255.+.5);diffuseColor.rgb*=vBoya.rgb*texture2D(uAtlas,vAu).rgb;float pz=1.;
if(tr>.5&&tr<2.5){vec3 an=abs(vN0);vec2 q=an.y>.6?vDk.xz:an.x>an.z?vDk.zy:vDk.xy;if(tr<1.5){float w=texture(uKat,vec3(q*vec2(.55,.9),4.)).g/.085;diffuseColor.rgb*=mix(.72,1.,clamp(w,.3,1.9));}else{float w=texture(uKat,vec3(q*3.2,24.)).g/.55;diffuseColor.rgb*=mix(.55,1.,w);}}`);
  F(s,'#include <roughnessmap_fragment>','float roughnessFactor=clamp(vOzk.x,.07,1.);');F(s,'#include <metalnessmap_fragment>','float metalnessFactor=vOzk.y;');
  F(s,'#include <normal_fragment_maps>',`if(vAu.x>.009||vAu.y>.009){vec3 q1=dFdx(vViewPosition),q2=dFdy(vViewPosition);vec2 s1=dFdx(vAu),s2=dFdy(vAu);vec3 N=normal,A=cross(q2,N),B=cross(N,q1),t=A*s1.x+B*s2.x,b=A*s1.y+B*s2.y;float dt=max(dot(t,t),dot(b,b));if(dt>0.){float k=inversesqrt(dt);vec3 n2=texture2D(uAtlasN,vAu).xyz*2.-1.;normal=normalize(-t*k*n2.x+b*k*n2.y+N*n2.z);}}`);
  F(s,'#include <emissivemap_fragment>',cam?'diffuseColor.a=clamp(vBoya.a*.8+.04,.04,.75);':'totalEmissiveRadiance+=diffuseColor.rgb*vBoya.a*2.*(tr>2.5?1.6*vKn*.62+.02:vec3(vGuc));')})}
export const doldur=()=>{for(const m of[MT.esya,MT.cam])m.ek={uAtlas:{value:PAY.atlas},uAtlasN:{value:PAY.atlasN}}};
export const MT={};
export function malzemeler(){MT.yuzey=yuzeyMat();MT.esya=esyaMat();MT.cam=esyaMat(true);doldur()}
// Torbadan geometri. isik: [dizi, kaydırma] ya da tek değer
export function geoEsya(t,isik){const n=t.n,g=new THREE.BufferGeometry(),C=new Uint8Array(n*4),Z=new Uint8Array(n*4);for(let i=0;i<n;i++){for(let c=0;c<3;c++)C[i*4+c]=Math.round(Math.pow(LT[Math.round(t.C[i*4+c])&255],1/2)*255);C[i*4+3]=t.C[i*4+3];Z[i*4]=t.R[i*2];Z[i*4+1]=t.R[i*2+1];Z[i*4+2]=t.K[i]||0;Z[i*4+3]=t.oda}
  const N=new Int8Array(n*4);for(let i=0;i<n;i++)for(let c=0;c<3;c++)N[i*4+c]=Math.round(t.N[i*3+c]*127);const A=(a,b,s,nr=true)=>g.setAttribute(a,new THREE.BufferAttribute(b,s,nr));A('position',new Float32Array(t.P),3,false);g.setAttribute('normal',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N,4),3,0,true));A('boya',C,4);A('ozk',Z,4);A('au',new Uint16Array(t.U),2);
  let L;if(isik&&isik.d)L=isik.d.subarray(isik.o,isik.o+n*3);else{L=new Uint8Array(n*3);const v=isik||[60,40,60];for(let i=0;i<n;i++){const k=.86+.2*t.N[i*3+1];for(let c=0;c<3;c++)L[i*3+c]=Math.min(255,v[c]*k)}}A('isik',L,3);const mx=Math.max(...(n?[t.I.reduce((a,b)=>a>b?a:b,0)]:[0]));g.setIndex(new THREE.BufferAttribute(mx>65535?new Uint32Array(t.I):new Uint16Array(t.I),1));g.computeBoundingSphere();g.computeBoundingBox();return g}
export class Dunya{
  constructor(sahne,pk){this.s=sahne;this.pk=pk}
  async kur(ad,ek,il=()=>{}){this.sil();const Y=YER[ad];this.ad=ad;this.Y=Y;const[j,b,h]=await Promise.all([getir(`./isik/${ad}.json${ek}`),getir(`./isik/${ad}.bin${ek}`,'bin'),tekrar(()=>new THREE.TextureLoader().loadAsync(`./isik/${ad}.jpg${ek}`))]);il(.4);await 0;
    const R=this.R=kur(Y,this.pk,PAY.DK),{K,G,H}=yerlestir(R.O);if(G!==j.G||H!==j.H)throw Error('ışık haritası eski: '+ad);this.J=j;const nv=R.O.reduce((a,r)=>a+r.es.n,0),nc=R.O.reduce((a,r)=>a+r.cm.n,0);if(nv!==j.nv||nc!==j.nc)throw Error('köşe ışığı eski: '+ad);
    h.flipY=false;h.generateMipmaps=false;h.minFilter=THREE.LinearFilter;h.anisotropy=1;U.uHarita.value=h;this.h=h;const D=new Uint8Array(b);this.IZ=D.subarray((nv+nc)*3);this.g=new THREE.Group();this.s.add(this.g);
    const n=R.O.length;this.dt=new THREE.DataTexture(new Uint8Array(n*2*4),n,2,THREE.RGBAFormat);this.dt.needsUpdate=true;U.uDurum.value=this.dt;this.odaG=[];let oe=0,oc=nv*3;il(.6);
    // Oda ışıkları: seviye 0-1, renk
    this.isik=R.O.map(r=>({sev:r.acik?1:0,hed:r.acik?1:0,renk:new THREE.Color(r.isik||'#ffe0b8'),guc:1}));this.guc=1;
    for(const r of R.O){const og=new THREE.Group();og.name=r.ad;this.g.add(og);this.odaG.push(og);const y=r.yz,g=new THREE.BufferGeometry(),m=y.n,lm=new Uint16Array(m*2),bo=new Uint8Array(m*4),od=new Uint8Array(m).fill(r.i);for(let i=0;i<m;i++){const k=y.kart[y.KR[i*3]],[p,q]=lmuv(k,y.KR[i*3+1],y.KR[i*3+2],G,H);lm[i*2]=p*65535;lm[i*2+1]=q*65535;for(let c=0;c<4;c++)bo[i*4+c]=y.R[i*4+c]}
      g.setAttribute('position',new THREE.Float32BufferAttribute(y.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(y.N,3));g.setAttribute('boya',new THREE.BufferAttribute(bo,4,true));g.setAttribute('lm',new THREE.BufferAttribute(lm,2,true));g.setAttribute('oda',new THREE.BufferAttribute(od,1,false));g.setIndex(y.I);const ym=new THREE.Mesh(g,MT.yuzey);ym.receiveShadow=true;og.add(ym);
      if(r.es.n){const e=new THREE.Mesh(geoEsya(r.es,{d:D,o:oe}),MT.esya);e.castShadow=e.receiveShadow=true;og.add(e);oe+=r.es.n*3}if(r.cm.n){const c=new THREE.Mesh(geoEsya(r.cm,{d:D,o:oc}),MT.cam);c.renderOrder=4;og.add(c);oc+=r.cm.n*3}
      // Kaynak dizileri bırak
      r.yz.P=r.yz.N=r.yz.R=r.yz.KR=r.yz.I=null;r.es.P=r.es.N=r.es.C=r.es.R=r.es.U=r.es.I=r.es.K=null;r.cm.P=r.cm.N=r.cm.C=r.cm.R=r.cm.U=r.cm.I=r.cm.K=null}
    this.durum(1,true);il(1);return R}
  sil(){if(!this.g)return;this.g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});this.g.removeFromParent();this.h.dispose();this.dt.dispose();this.g=null}
  oda(x,z){for(const r of this.R.O)if(!r.dis&&x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.d)return r;return this.R.dis}
  // Kapı açıklığı: komşu odadan sızan ışığı ayarlar
  gecir(i,j){let a=-1;for(const k of this.R.kapilar)if(k.ai===i&&k.bi===j||k.ai===j&&k.bi===i)a=Math.max(a,k.tip==='kemer'?1:.06+.94*(k.acik||0));for(const p of this.R.pencereler)if(p.ai===i&&p.bi===j||p.ai===j&&p.bi===i)a=Math.max(a,.8);return a<0?.35:a}
  durum(dt,zor){let deg=zor||this.kirli;this.kirli=false;for(const l of this.isik){const h=l.hed*(l.dis?1:this.guc);if(Math.abs(l.sev-h)>.002){l.sev+=(h-l.sev)*Math.min(1,dt*(h>l.sev?14:9));deg=true}}if(!deg)return;const d=this.dt.image.data,n=this.isik.length,S=new Float32Array(n*3);
    for(const[i,j,w]of this.J.w){const l=this.isik[j],k=l.sev*w*this.gecir(i,j);S[i*3]+=l.renk.r*k;S[i*3+1]+=l.renk.g*k;S[i*3+2]+=l.renk.b*k}this.S=S;
    this.isik.forEach((l,i)=>{const a=i*4,b=(n+i)*4;d[a]=l.renk.r*l.sev*63.75;d[a+1]=l.renk.g*l.sev*63.75;d[a+2]=l.renk.b*l.sev*63.75;d[a+3]=255*this.guc;for(let c=0;c<3;c++)d[b+c]=Math.min(255,S[i*3+c]*63.75)});this.dt.needsUpdate=true}
  // Bir noktadaki ışık: ham kanallar ve gerçek renk
  ham(x,z,y,o){const I=this.J.iz,n=y>.85?1:0,i=Math.min(I.nx-1,Math.max(0,Math.round((x-I.x)/I.a))),j=Math.min(I.nz-1,Math.max(0,Math.round((z-I.z)/I.a))),k=((n*I.nz+j)*I.nx+i)*3;o[0]=this.IZ[k];o[1]=this.IZ[k+1];o[2]=this.IZ[k+2];return o}
  renk(x,z,y,c){const h=this.ham(x,z,y,this._h||(this._h=[0,0,0])),r=this.oda(x,z),f=v=>(v/255)**2*6,a=f(h[0]),g=f(h[1]),s=f(h[2]),l=this.isik[r.i],A=U.uAy.value,S=this.S,q=r.i*3;c.setRGB(a*l.renk.r*l.sev+g*A.r+s*S[q],a*l.renk.g*l.sev+g*A.g+s*S[q+1],a*l.renk.b*l.sev+g*A.b+s*S[q+2],THREE.LinearSRGBColorSpace);return c}
  // Tek parça eşya (kapı, ganimet): ışığı bulunduğu yerden alır
  parca(t,x,z,y=1){const h=this.ham(x,z,y,[0,0,0]);const m=new THREE.Mesh(geoEsya(t,h),MT.esya);m.castShadow=m.receiveShadow=true;return m}
  model(ad,x,y,z,r=0,s=1,pal=null){const o=this.oda(x,z),t=new Yigin(o.i);t.koy(this.pk,ad,0,0,0,0,1,0,pal);const m=this.parca(t,x,z,y+.2),k=new THREE.Group();k.add(m);if(this.pk.geo(ad,1)){const c=new Yigin(o.i);c.koy(this.pk,ad,0,0,0,0,1,1,pal);const cm=new THREE.Mesh(geoEsya(c,this.ham(x,z,y+.2,[0,0,0])),MT.cam);k.add(cm)}k.position.set(x,y,z);k.rotation.y=r;k.scale.setScalar(s);this.g.add(k);return k}
}
