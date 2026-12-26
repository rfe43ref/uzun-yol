// Şehrin gölgelendiricileri: sokak lambaları formülle aydınlatır, pencereler hesapla çizilir
import * as THREE from 'three';
import {PAY,U} from './dunya.js';
import {vitrinMat} from './vitrin.js';
export const PX=66,PZ=58,NX=7,NZ=6,YOL=6,KAL=9;       // ada aralığı, yarım yol, bina çizgisi
const V=THREE.Vector3;
export const S={uZ:{value:0},uLm:{value:Array.from({length:6},()=>new THREE.Vector4(0,-99,0,0))},uKip:{value:0},uVp:{value:new V(0,0,0)},uVd:{value:new V(0,0,1)},uVg:{value:0},uPo:{value:Array.from({length:3},()=>new THREE.Vector4(0,0,0,0))},uKat:U.uKat,uYz:U.uYz,uAtlas:{value:null},uAtlasN:{value:null},uKG:{value:new Float32Array(25).fill(.2)},uTab:{value:null},uSisR:{value:new THREE.Color('#17181d')},uSisD:{value:.0062},uAy:{value:new V(-.42,.66,-.5).normalize()},uEv:{value:new THREE.Vector4(0,0,0,0)}};
const ORTAK=`
#define PX ${PX}.
#define PZ ${PZ}.
#define EX ${NX*PX}.
#define EZ ${NZ*PZ}.
precision highp sampler2DArray;
uniform float uZ,uVg,uSisD;uniform int uKip;uniform vec4 uLm[6];uniform vec3 uVp,uVd,uAy,uSisR;uniform vec4 uPo[3];uniform sampler2DArray uKat,uYz;uniform float uKG[25];uniform vec4 uEv;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
const vec3 LR=vec3(1.,.56,.24);
void bir(vec3 L,vec3 p,vec3 n,vec3 v,float ro,float g,inout vec3 d,inout vec3 s){vec3 l=L-p;float r2=dot(l,l);l*=inversesqrt(r2);float a=g/(r2+3.)*smoothstep(-.12,.34,l.y);float nl=max(dot(n,l),0.);d+=LR*a*(nl*.92+.08);vec3 h=normalize(l+v);float nh=max(dot(n,h),0.),m=ro*ro*ro*ro+.0004,k=nh*nh*(m-1.)+1.;s+=LR*a*nl*min(60.,m/(k*k)*.32);}
void lambalar(vec3 p,vec3 n,vec3 v,float ro,inout vec3 d,inout vec3 s){
if(uKip==1){for(int i=0;i<6;i++)if(uLm[i].w>0.)bir(uLm[i].xyz,p,n,v,ro,uLm[i].w,d,s);return;}
float j=clamp(floor(p.z/PZ+.5),0.,${NZ}.),i=clamp(floor(p.x/PX+.5),0.,${NX}.);
if(abs(p.z-j*PZ)<27.){float a=PX/3.,k=floor(p.x/a);for(int q=-1;q<=1;q++){float c=k+float(q);if(c<0.||c>=${NX*3}.)continue;bir(vec3((c+.5)*a,6.75,j*PZ+(mod(c,2.)*2.-1.)*5.6),p,n,v,ro,64.,d,s);}}
if(abs(p.x-i*PX)<27.){float a=PZ/3.,k=floor(p.z/a);for(int q=-1;q<=1;q++){float c=k+float(q);if(c<0.||c>=${NZ*3}.)continue;bir(vec3(i*PX+(mod(c,2.)*2.-1.)*5.6,6.75,(c+.5)*a),p,n,v,ro,64.,d,s);}}}
void araclar(vec3 p,vec3 n,vec3 v,float ro,inout vec3 d,inout vec3 s){
if(uVg>0.){vec3 y=vec3(uVd.z,0.,-uVd.x);for(int q=0;q<2;q++){vec3 o=uVp+y*(q==0?.72:-.72),l=p-o;float r2=dot(l,l),r=sqrt(r2);l/=r;float a=dot(l,normalize(uVd-vec3(0.,.075,0.)));float c=smoothstep(.86,.985,a)*smoothstep(.16,.02,l.y+.02)*uVg*150./(r2+18.);float nl=max(dot(n,-l),0.);d+=vec3(1.,.93,.78)*c*(nl*.9+.1);vec3 h=normalize(v-l);float nh=max(dot(n,h),0.);s+=vec3(1.,.93,.78)*c*nl*pow(nh,mix(160.,12.,ro))*1.6;}}
for(int i=0;i<3;i++)if(uPo[i].w>0.){vec3 l=uPo[i].xyz-p;float r2=dot(l,l);l*=inversesqrt(r2);float f=fract(uZ*2.2+float(i)*.37);vec3 c=f<.5?vec3(1.,.05,.03):vec3(.06,.16,1.);float a=uPo[i].w*42./(r2+6.)*(smoothstep(0.,.08,mod(f,.5))*smoothstep(.36,.2,mod(f,.5)));d+=c*a*(max(dot(n,l),0.)*.85+.15);vec3 h=normalize(l+v);s+=c*a*pow(max(dot(n,h),0.),mix(90.,10.,ro));}}
vec3 ortam(vec3 n){return mix(vec3(.030,.024,.022),vec3(.020,.026,.040),n.y*.5+.5)+vec3(.022,.028,.040)*max(dot(n,uAy),0.);}
vec3 sis(vec3 c,vec3 p){float r=length(p-cameraPosition),f=1.-exp(-r*r*uSisD*uSisD);return mix(c,uSisR,f);}
vec3 doku(vec2 u,float k){return texture(uKat,vec3(u,k)).rgb/uKG[int(k)];}
// Pencereli cephe. u: duvar boyunca, y: yükseklik, W genişlik, H boy, t: tohum
vec3 pencere(float u,float y,float W,float H,float t,vec3 v,vec3 ve,inout float cam,inout float is,float uz){
float n=max(1.,floor(W/(2.7+h1(vec2(t,3.))*.9))),cw=W/n,k=3.05,zem=3.9;if(y<zem||y>H-.35)return vec3(0.);
float ka=floor((y-zem)/k),ci=floor(u/cw);vec2 q=vec2(u-ci*cw,y-zem-ka*k);float tip=h1(vec2(t,9.));float gw=mix(1.15,1.75,step(.5,tip)),gh=mix(1.35,1.7,step(.35,tip)),y0=.85;if(h1(vec2(t+ci,21.))<.33&&tip>.35){gh=2.1;y0=.12;}
vec2 a=vec2(abs(q.x-cw*.5)-gw*.5,abs(q.y-y0-gh*.5)-gh*.5);float w=fwidth(u)+.004,w2=fwidth(y)+.004;float ic=smoothstep(w,-w,a.x)*smoothstep(w2,-w2,a.y),ce=smoothstep(w,-w,a.x-.09)*smoothstep(w2,-w2,a.y-.09);
if(ce<.001)return vec3(0.);float bol=min(abs(q.x-cw*.5),abs(a.x));float cz=smoothstep(.035+w,.035,bol);vec2 id=vec2(ci+t*17.3,ka+t*5.1);float s=h1(id),ya=step(s,.30);float s2=h1(id+7.7);
vec3 r=mix(vec3(1.,.62,.30),vec3(1.,.80,.55),s2);if(s2>.88)r=vec3(.55,.72,1.);if(s2<.06)r=vec3(1.,.36,.30);float pe=smoothstep(.0,.25,abs(q.x-cw*.5)-gw*.12)*.55+.45,gu=mix(1.2,.45,clamp((q.y-y0)/gh,0.,1.));float tul=.75+.25*sin(q.x*38.+s*20.);vec3 L=r*pe*tul*(.55+.9*s)*(1.15-.25*gu);
if(uz<45.){vec2 of=v.xy/max(.25,abs(v.z))*.8;float esy=smoothstep(.02,.0,abs(q.x-cw*.5+of.x-(s-.5))-.22)*step(q.y-y0+of.y,.75);L*=1.-esy*.45;}
cam=ic*(1.-cz);is=ya*cam;ve=vec3(0.);return L*is*.62+vec3(.0)+vec3(ce-ic)*0.;}
`;
const VS=`varying vec3 vP,vNr;`;
const SON=`gl_FragColor=vec4(sis(c,vP),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>`;
const mk=(v,f,o={})=>new THREE.ShaderMaterial({uniforms:S,vertexShader:VS+v,fragmentShader:VS+ORTAK+f,extensions:{},...o});
export const M={};
export function kur(){S.uAtlas.value=PAY.atlas;S.uAtlasN.value=PAY.atlasN;PAY.DK.forEach((d,i)=>S.uKG.value[i]=d.o[1]);S.uTab.value=tabela();
  // Yol, kaldırım, çim: tip niteliği (0 yol, 1 kaldırım, 2 çim, 3 bordür)
  M.zemin=mk(`attribute float tip;varying float vT;void main(){vT=tip;vP=(modelMatrix*vec4(position,1.)).xyz;vNr=normal;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,`varying float vT;
void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vNr);float uz=length(cameraPosition-vP),ro=.8;vec3 a;vec2 p=vP.xz;float su=0.;
if(vT<.5){vec3 t=doku(p*.21,21.);a=vec3(.062,.060,.060)*mix(vec3(1.),t,.85);float yp=gr(p*.09)*.6+gr(p*.31)*.4;su=smoothstep(.50,.66,yp);
if(uKip==0){vec2 q=vec2(p.x-floor(p.x/PX+.5)*PX,p.y-floor(p.y/PZ+.5)*PZ);bool kx=abs(q.y)<6.,kz=abs(q.x)<6.;float w=fwidth(p.x)+fwidth(p.y)+.01;float cz=0.;
if(kx&&!kz){float m=mod(p.x,6.);cz=smoothstep(.07+w,.07,abs(q.y))*step(m,3.4);cz+=smoothstep(.06+w,.06,abs(abs(q.y)-3.55))*.8;float k=abs(q.x)-6.;if(k<4.2&&k>.9)cz=max(cz*step(4.,k),step(mod(p.y,1.1),.55)*smoothstep(0.,.1,k-1.)*smoothstep(4.,3.9,k));else if(k>4.6&&k<5.05&&q.x*q.y<0.)cz=1.;}
if(kz&&!kx){float m=mod(p.y,6.);cz=smoothstep(.07+w,.07,abs(q.x))*step(m,3.4);cz+=smoothstep(.06+w,.06,abs(abs(q.x)-3.55))*.8;float k=abs(q.y)-6.;if(k<4.2&&k>.9)cz=max(cz*step(4.,k),step(mod(p.x,1.1),.55)*smoothstep(0.,.1,k-1.)*smoothstep(4.,3.9,k));else if(k>4.6&&k<5.05&&q.x*q.y>0.)cz=1.;}
float as=.45+.55*smoothstep(.25,.6,gr(p*1.7));a=mix(a,vec3(.34,.33,.31),min(cz,1.)*as*.8);
float ra=length(vec2(mod(p.x+p.y*.0,22.)-11.,abs(kx?q.y:q.x)-1.7));a*=1.-.5*smoothstep(.42,.38,ra)*step(ra,.42);}
ro=mix(.42,.10,su);vec3 b=texture(uYz,vec3(p*.21,21.)).rgb*2.-1.;n=normalize(n+vec3(b.x,0.,b.y)*mix(.5,.03,su)*smoothstep(60.,10.,uz));a*=mix(1.,.6,su);}
else if(vT<1.5){vec3 t=doku(p*.42,16.);a=vec3(.105,.098,.088)*mix(vec3(1.),t,.9);ro=.62;}
else if(vT<2.5){vec3 t=doku(p*.3,17.);a=vec3(.030,.046,.018)*t;ro=.95;}
else{a=vec3(.17,.165,.155);ro=.6;}
vec3 d=ortam(n),s=vec3(0.);lambalar(vP,n,v,ro,d,s);araclar(vP,n,v,ro,d,s);
vec3 r=reflect(-v,n);float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);
// Islak zeminde karşı cephelerin ışıkları
vec3 yan=vec3(0.);if(vT<.5){float ax=abs(r.x)>abs(r.z)?1.:0.;float ha=max(r.y,.02);vec2 yo=vP.xz+r.xz*(12./max(.2,max(abs(r.x),abs(r.z))));float hy=12.*ha/max(.2,max(abs(r.x),abs(r.z)));vec2 g=ax>.5?vec2(yo.y,hy):vec2(yo.x,hy);vec2 id=floor(g/vec2(3.1,3.05));float y=step(h1(id+floor(vP.xz/58.)),.28)*smoothstep(20.,12.,hy);vec2 f=abs(fract(g/vec2(3.1,3.05))-.5);yan=vec3(1.,.66,.36)*y*smoothstep(.42,.12,f.x)*smoothstep(.46,.2,f.y)*.30+uSisR*.55;}
vec3 c=a*d+s*(vT<.5?mix(.35,1.,su):.25)+yan*fr*mix(.35,1.,su)*(1.-ro);${SON}}`);
  // Cephe
  M.cephe=mk(`attribute vec4 duv;attribute vec4 cb;varying vec4 vD;flat varying vec4 vC;flat varying vec2 vW;void main(){vD=duv;vW=duv.zw;vC=cb;vP=(modelMatrix*vec4(position,1.)).xyz;vNr=normal;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,`varying vec4 vD;flat varying vec4 vC;flat varying vec2 vW;
void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vNr);float uz=length(cameraPosition-vP),t=vC.w,ka=floor(vC.a*0.+h1(vec2(t,1.))*4.);float u=vD.x,y=vD.y,W=vW.x,H=vW.y;vec3 a;float ro=.85;vec3 is=vec3(0.);
if(n.y>.5||W<=0.){a=vec3(.05,.048,.046);}
else{vec2 q=vec2(u,y);float l=ka<1.?18.:ka<3.?5.:9.;vec3 d=doku(q*(l==18.?.55:.32),l);a=vC.rgb*mix(vec3(1.),d,.8);float kir=gr(vec2(u*.7,y*.18)+t*9.);a*=.62+.5*kir;float cam=0.,ya=0.;vec3 vv=vec3(dot(v,vec3(-n.z,0.,n.x)),v.y,dot(v,n));is=pencere(u,y,W,H,t,vv,v,cam,ya,uz);
if(y<3.9)a*=.62;
float kat=smoothstep(.05,.0,abs(mod(y-3.9,3.05))-.03);a*=1.-.35*kat;if(y>H-.35)a*=1.25;
if(cam>.0){a=mix(a,vec3(.012),cam);ro=mix(ro,.12,cam);}}
vec3 d=ortam(n),s=vec3(0.);lambalar(vP,n,v,ro,d,s);araclar(vP,n,v,ro,d,s);float ao=smoothstep(-.5,3.,vP.y)*.4+.6;vec3 c=a*d*ao+s*(ro<.3?.5:.05)+is;if(ro<.3)c+=uSisR*.5*(.04+pow(1.-max(dot(n,v),0.),4.));${SON}}`);
  // Araç ve sokak eşyası
  const AV=`attribute vec4 boya;attribute vec4 ozk;attribute vec2 au;varying vec4 vB,vO;varying vec2 vA;varying float vYk;varying vec3 vTk;
#ifdef USE_INSTANCING_COLOR
#define TK instanceColor
#else
#define TK vec3(1.)
#endif
void main(){vB=boya;vO=ozk;vA=au;vTk=TK;mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;
#endif
vP=(m*vec4(position,1.)).xyz;vNr=mat3(m)*normal;vYk=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
  const AF=(cam)=>`uniform sampler2D uAtlas;varying vec4 vB,vO;varying vec2 vA;varying float vYk;varying vec3 vTk;
void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vNr);if(!gl_FrontFacing)n=-n;vec3 a=vB.rgb;if(vA.x>.0078||vA.y>.0078)a*=texture2D(uAtlas,vA).rgb;float ro=clamp(vO.x,.12,1.),me=vO.y;float g=max(a.r,max(a.g,a.b))-min(a.r,min(a.g,a.b));a*=vTk;
vec3 d=ortam(n),s=vec3(0.);lambalar(vP,n,v,ro,d,s);araclar(vP,n,v,ro,d,s);d*=smoothstep(-.1,.7,vYk)*.55+.45;vec3 r=reflect(-v,n);float fr=mix(.04,.75,me)+(1.-mix(.04,.75,me))*pow(1.-max(dot(n,v),0.),5.);vec3 y=mix(vec3(.02,.018,.016),uSisR*1.5,smoothstep(-.1,.35,r.y))+vec3(1.,.6,.3)*.22*smoothstep(.62,.9,gr(vec2(atan(r.x,r.z)*5.+vP.x*.12,r.y*7.+vP.z*.12)))*step(.0,r.y);
vec3 c=a*d*(1.-me*.6)+s*mix(vec3(.25),a,me)*(1.-ro*.6)+y*fr*(1.-ro)*1.1+a*vB.a*2.6;${cam?`gl_FragColor=vec4(sis(c+vec3(.004),vP),clamp(.55+fr,0.,.92));
#include <tonemapping_fragment>
#include <colorspace_fragment>`:SON}}`;
  M.arac=mk(AV,AF(0));M.aracC=mk(AV,AF(1),{transparent:true,depthWrite:false});
  // Yaya: duruşu dokudan okur, kumaş rengini kişiye göre değiştirir
  M.yayaYap=(t,tex)=>{const m=mk(`uniform sampler2D uPz;attribute vec3 cl;attribute vec2 kn;attribute vec4 iY,iK;attribute vec3 iU,iA;varying vec3 vR;varying vec2 vU;varying float vYk;
vec3 nc(float w){return vec3(mod(w,256.),mod(floor(w/256.),256.),floor(w/65536.))/127.5-1.;}
void main(){int v=int(kn.x+.5);vec4 a=texelFetch(uPz,ivec2(v,int(iK.x+.5)),0),b=texelFetch(uPz,ivec2(v,int(iK.y+.5)),0),d=texelFetch(uPz,ivec2(v,${28}),0);vec3 p=mix(d.xyz,mix(a.xyz,b.xyz,iK.z),iK.w),n=normalize(mix(nc(d.w),mix(nc(a.w),nc(b.w),iK.z),iK.w));float s=sin(iY.w),c=cos(iY.w);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);vNr=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);vP=p+iY.xyz;vYk=p.y;vU=uv;float l=dot(cl,vec3(.3,.55,.15));vR=kn.y>1.5?iA*(.55+l*1.2):kn.y>.5?iU*(.55+l*1.2):cl*.72;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,`uniform sampler2D uTx;varying vec3 vR;varying vec2 vU;varying float vYk;void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vNr),a=vR*texture2D(uTx,vU).rgb,d=ortam(n)*1.3,s=vec3(0.);lambalar(vP,n,v,.8,d,s);araclar(vP,n,v,.8,d,s);d*=smoothstep(-.1,.9,vYk)*.4+.6;vec3 c=a*d+s*.04+uSisR*.25*pow(1.-max(dot(n,v),0.),3.);${SON}}`);m.uniforms={...S,uPz:{value:t},uTx:{value:tex}};return m};
  // Tabela
  M.tabela=mk(`attribute vec2 uv2;varying vec2 vU;void main(){vU=uv2;vP=(modelMatrix*vec4(position,1.)).xyz;vNr=normal;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,`uniform sampler2D uTab;varying vec2 vU;void main(){vec3 a=texture2D(uTab,vU).rgb;a*=a;vec3 v=normalize(cameraPosition-vP),d=ortam(vNr),s=vec3(0.);lambalar(vP,vNr,v,.6,d,s);float k=h1(floor(vU*8.));vec3 c=a*(d*.6+(.35+.85*k));${SON}}`,{side:THREE.DoubleSide});
  M.yazi=M.tabela.clone();M.yazi.uniforms=S;M.yazi.fragmentShader=M.tabela.fragmentShader.replace('(.35+.85*k)','.03');M.yazi.polygonOffset=true;M.yazi.polygonOffsetFactor=-2;
  [M.vitrin,M.sizinti]=vitrinMat(mk,SON);
  // Deniz
  M.deniz=mk(`void main(){vP=(modelMatrix*vec4(position,1.)).xyz;vNr=vec3(0.,1.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,`void main(){vec3 v=normalize(cameraPosition-vP);vec2 p=vP.xz;float e=.12;
#define DG(q) (gr((q)*.35+uZ*vec2(.35,.2))*.6+gr((q)*.9-uZ*vec2(.3,.5))*.3+gr((q)*2.3+uZ*.7)*.1)
float h=DG(p),hx=DG(p+vec2(e,0.)),hz=DG(p+vec2(0.,e));vec3 n=normalize(vec3((h-hx)*1.6,1.,(h-hz)*1.6));vec3 r=reflect(-v,n);float f=.03+.97*pow(1.-max(dot(n,v),0.),5.);float ay=pow(max(dot(r,uAy),0.),220.)*5.;vec3 ks=vec3(1.,.62,.3)*smoothstep(.10,.0,abs(r.y-.03))*step(.45,h1(vec2(floor(atan(r.x,r.z)*46.),2.)))*.5;vec3 c=vec3(.004,.008,.012)+f*(uSisR*1.1+ks)+vec3(.8,.85,.95)*ay*.35;vec3 d=vec3(0.),s=vec3(0.);lambalar(vP,n,v,.12,d,s);c+=s*.6;${SON}}`);
  M.isik=new THREE.ShaderMaterial({uniforms:S,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec4 r;varying vec4 vR;varying float vF;void main(){vR=r;vec4 p=modelViewMatrix*vec4(position,1.);vF=exp(-p.z*p.z*.000005);gl_Position=projectionMatrix*p;gl_PointSize=min(120.,r.a*520./-p.z);}`,fragmentShader:`varying vec4 vR;varying float vF;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.6)+.9*smoothstep(.16,.05,d);gl_FragColor=vec4(vR.rgb*a*vF,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})}
export const TAB=['BAKKAL','ECZANE','BERBER','KEBAP','FIRIN','TEKEL','ÇİÇEKÇİ','TERZİ','LOKANTA','KIRTASİYE','MANAV','OTEL','ÇAY EVİ','EMLAK','OTO YEDEK','PASTANE','BÜFE','KASAP','GÖZLÜK','HALI','RIZA 2. EL','ALTINOLUK PASAJI','ANADOLU BANKASI','BOĞAZ MÜZESİ','LİMAN ANTREPOSU','DÖNER','HALİÇ MEZAT EVİ','ANAHTARCI','ELEKTRİK','KUAFÖR','BOĞAZ NAKLİYAT','POLİS'];
function tabela(){const c=document.createElement('canvas');c.width=1024;c.height=1024;const g=c.getContext('2d'),R=['#7c1f16','#184a37','#20303f','#c9b98f','#3a2417','#8a5a16','#e6dfcf','#24211d'];g.textAlign='center';g.textBaseline='middle';TAB.forEach((t,i)=>{const x=i%4*256,y=(i/4|0)*128,b=i>=20&&i<=23?['#3a2417','#2a1c12','#1d3a30','#1c1b19'][i-20]:i===24?'#24343c':i===26?'#3b1518':i===30?'#20423c':i===31?'#16398c':R[(i*5+(i>>2))%8],ac=b==='#c9b98f'||b==='#e6dfcf';g.fillStyle=b;g.fillRect(x,y,256,128);g.fillStyle=ac?'#3a1710':'#f4e6c4';let f=78;do{g.font=`700 ${f}px Afis, "Arial Narrow", sans-serif`;f-=3}while(g.measureText(t).width>228);g.fillText(t,x+128,y+68)});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=4;t.flipY=false;return t}
