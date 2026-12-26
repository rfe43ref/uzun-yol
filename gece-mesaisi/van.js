// Minibüsün boyası ve üstüne eklenen ayrıntılar: arka kapılar, stoplar, şerit, çıtalar, plaka, port bagaj
import * as THREE from 'three';
export const BOYA={yesil:['Gece yeşili',[44,84,76]],kirmizi:['Kiremit',[128,46,34]],lacivert:['Lacivert',[34,52,92]],siyah:['Mat siyah',[30,31,33]],krem:['Krem',[196,182,150]],sari:['Taksi sarısı',[206,148,34]]};
let G=BOYA.yesil[1],Kt=[14,30,27],Ark=[26,56,51];const K=[222,212,186],S=[26,26,27],Kr=[176,178,176];
export const vanRenk=k=>{G=(BOYA[k]||BOYA.yesil)[1];Kt=G.map(v=>v*.34|0);Ark=G.map(v=>v*.66|0)};
export function vanBoya(pk){const m=pk.geo('minibus',0);if(m.boyali===G)return;if(!m.maske){m.maske=[];m.C=new Uint8Array(m.C);m.R=new Uint8Array(m.R);for(let i=0;i<m.n;i++)if(m.C[i*4]===206&&m.C[i*4+2]===215)m.maske.push(i*4)}for(const a of m.maske){m.C[a]=G[0];m.C[a+1]=G[1];m.C[a+2]=G[2];m.R[a]=78;m.R[a+1]=20}m.boyali=G}
export function vanDetay(t){const k=(x,y,z,w,h,d,c,o)=>t.kutu(x,y,z,w,h,d,c,{ro:.45,pah:.006,...o});
  for(const s of[-1,1]){const X=s*1.022;k(X,.92,-.4,.014,.2,1.75,K,{ro:.4});k(X,.78,-.4,.016,.03,1.75,S);k(X,1.06,-.62,.016,.03,2.75,S);
    // Yan kapı rayı, panel çizgileri, kol
    k(X,1.52,-1.05,.024,.035,1.7,S);for(const z of[-1.72,-.62,.12])k(X,z<-1?1.62:1.35,z,.009,z<-1?1.3:1.85,.014,Kt);k(X+s*.012,1.2,-.5,.03,.04,.16,S);
    k(X,.42,-.4,.05,.12,1.6,S,{ro:.8});for(let i=0;i<3;i++)k(s*.985,2.33,-1.7+i*.75,.02,.05,.3,S);
    // Stop grubu, reflektör, köşe koruma
    k(s*.86,1.18,-3.0,.13,.44,.05,[42,8,6],{ro:.2});k(s*.86,1.29,-3.02,.11,.17,.03,[205,26,16],{ro:.18,em:.10});k(s*.86,1.12,-3.02,.11,.09,.03,[220,120,24],{ro:.18});k(s*.86,1.02,-3.02,.11,.08,.03,[220,214,204],{ro:.18});k(s*.8,.40,-3.05,.14,.05,.02,[190,20,14],{ro:.2});
    // Arka cam, menteşe
    k(s*.40,1.86,-3.012,.60,.62,.02,S,{pah:.02});k(s*.40,1.86,-3.02,.53,.54,.02,[20,27,31],{ro:.07,me:.4,pah:.02});for(const y of[.75,1.45,2.25])k(s*.765,y,-3.02,.07,.12,.035,S);k(s*.40,1.05,-3.013,.58,.6,.012,Ark,{ro:.35,pah:.02})}
  k(0,1.38,-3.015,.014,1.98,.02,[8,14,13]);k(0,2.42,-3.014,1.56,.014,.014,[8,14,13]);k(.12,1.32,-3.04,.05,.24,.03,S);k(0,2.55,-3.03,.42,.05,.03,[150,18,12],{ro:.2,em:.06});
  k(0,.42,-3.08,1.86,.17,.14,S,{ro:.7,pah:.02});k(0,.505,-3.09,1.5,.012,.1,[70,71,72],{ro:.5});k(0,.66,-3.03,.56,.14,.02,[236,236,230],{ro:.35});k(-.255,.66,-3.032,.045,.13,.022,[24,60,150],{ro:.35});
  // Plaka yazısı yerine harf şeklinde kısa çizgiler
  [[-.19,.05],[-.13,.05],[-.05,.05],[.02,.05],[.10,.04],[.15,.04],[.20,.04]].forEach(([x,w])=>k(-x,.66,-3.044,w*.8,.085,.004,[22,22,22],{pah:0}));
  // Port bagaj ve merdiven
  for(const s of[-1,1])k(s*.78,2.86,-1.2,.035,.035,3.1,Kr,{ro:.3,me:.7});for(let i=0;i<5;i++){k(0,2.86,-2.6+i*.72,1.56,.03,.04,Kr,{ro:.3,me:.7});for(const s of[-1,1])k(s*.78,2.78,-2.6+i*.72,.03,.14,.03,S)}
  for(const x of[-.42,-.06])k(x,2.92,-1.3,.05,.05,2.7,[188,120,30],{ro:.5});for(let i=0;i<9;i++)k(-.24,2.92,-2.5+i*.3,.33,.03,.04,[188,120,30],{ro:.5});t.silindir(.42,2.95,-1.3,.07,2.4,[96,98,98],{eks:2,k:12,ro:.4,me:.5});
  // Ön tampon ve ızgara
  k(0,.36,2.99,1.5,.16,.1,S,{ro:.7,pah:.02});for(let i=0;i<4;i++)k(0,.62+i*.05,3.005,.8,.018,.02,[12,12,12]);k(0,.45,3.045,.5,.11,.012,[236,236,230]);
  return t}
// Yan yazı: tabela dokusundan bir göz
export function vanYazi(mat,k=30){const P=[],N=[],U=[],I=[];let n=0;for(const s of[-1,1]){const x=s*1.034;for(const[a,q]of[[0,0],[1,0],[1,1],[0,1]]){P.push(x,1.98+(q-.5)*.62,-.72-s*(a-.5)*1.5);N.push(s,0,0);U.push(k%4/4+a*.25,(k/4|0)/8+(1-q)*.125)}I.push(n,n+1,n+2,n,n+2,n+3);n+=4}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv2',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return new THREE.Mesh(g,mat)}

// Polis arabası: iki kapı boyunca mavi şerit ve kaputta yazı
export function polisYazi(mat,k=31){const P=[],N=[],U=[],I=[];let n=0;const uv=(a,q)=>U.push(k%4/4+.004+a*.242,(k/4|0)/8+.004+(1-q)*.117),dort=()=>{I.push(n,n+1,n+2,n,n+2,n+3);n+=4};
  for(const s of[-1,1])for(const[a,q]of[[0,0],[1,0],[1,1],[0,1]]){P.push(s*.992,.55+q*.3,-.35-s*(a-.5)*2.0);N.push(s,0,0);uv(a,q);if(a===0&&q===1)dort()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv2',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return new THREE.Mesh(g,mat)}
// Işıklı harflerle bina tabelası: [yazı,x,y,z,genişlik,yükseklik], güneye bakar
const TB={};export function tabela([yazi,x,y,z,w,h]){let m=TB[yazi];if(!m){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const k=c.getContext('2d');k.textAlign='center';k.textBaseline='middle';let p=c.height*.66;do{k.font=`700 ${p}px Georgia,"Times New Roman",serif`;p-=2}while(k.measureText(yazi).width>940);k.shadowColor='#ff9a3c';k.shadowBlur=26;k.fillStyle='#ffdf9e';for(let i=0;i<2;i++)k.fillText(yazi,512,c.height/2);k.shadowBlur=0;k.fillStyle='#fff3d2';k.fillText(yazi,512,c.height/2);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;m=TB[yazi]=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})}const g=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);g.position.set(x,y,z);g.renderOrder=3;return g}
