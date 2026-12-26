// Eşya paketi: bütün modeller tek dosyada, tek dokuda. Aynı kod hem oyunda hem ışık pişirmede kullanılır
export class Paket{
  constructor(j,b){this.m=j.m;this.b=b;this.on=new Map()}
  var(ad){return !!this.m[ad]}
  en(ad){const m=this.m[ad];if(!m)throw Error('model yok: '+ad);return m.en}
  // g: 0 dolu, 1 camlı bölüm
  geo(ad,g){const k=ad+g;let r=this.on.get(k);if(r!==undefined)return r;const m=this.m[ad],q=m.g[g];if(!q){this.on.set(k,null);return null}
    const B=this.b,o=q.o,p=new Uint16Array(B,o[0],q.n*4),n=new Int8Array(B,o[1],q.n*4),e=m.en.map(v=>v||1e-4),P=new Float32Array(q.n*3),N=new Float32Array(q.n*3);
    for(let i=0;i<q.n;i++){P[i*3]=(p[i*4]/65535-.5)*e[0];P[i*3+1]=p[i*4+1]/65535*e[1];P[i*3+2]=(p[i*4+2]/65535-.5)*e[2];for(let c=0;c<3;c++)N[i*3+c]=n[i*4+c]/127}
    r={n:q.n,P,N,C:new Uint8Array(B,o[2],q.n*4),R:new Uint8Array(B,o[3],q.n*4),U:new Uint16Array(B,o[4],q.n*2),I:q.b===4?new Uint32Array(B,o[5],q.i):new Uint16Array(B,o[5],q.i)};this.on.set(k,r);return r}
}
// Parçaları biriktirip tek geometri yapan torba. Renkler 0-255 sRGB, a: parlama (camda saydamlık)
export class Torba{
  constructor(){this.P=[];this.N=[];this.C=[];this.R=[];this.U=[];this.I=[];this.J=[];this.n=0}
  // r: çeyrek tur değil, radyan
  model(pk,ad,x,y,z,r=0,s=1,g=0,renk=null){const q=pk.geo(ad,g);if(!q)return 0;const c=Math.cos(r),t=Math.sin(r),b=this.n;
    for(let i=0;i<q.n;i++){const a=i*3,X=q.P[a]*s,Y=q.P[a+1]*s,Z=q.P[a+2]*s;this.P.push(X*c+Z*t+x,Y+y,-X*t+Z*c+z);this.N.push(q.N[a]*c+q.N[a+2]*t,q.N[a+1],-q.N[a]*t+q.N[a+2]*c);const k=i*4;if(renk)this.C.push(q.C[k]*renk[0],q.C[k+1]*renk[1],q.C[k+2]*renk[2],q.C[k+3]);else this.C.push(q.C[k],q.C[k+1],q.C[k+2],q.C[k+3]);this.R.push(q.R[k],q.R[k+1]);this.U.push(q.U[i*2],q.U[i*2+1]);this.J.push(0,0,0)}
    for(const i of q.I)this.I.push(i+b);this.n+=q.n;return q.n}
  // Kenarları hafif pahlı kutu. x,y,z merkez
  kutu(x,y,z,w,h,d,renk,{ro=.7,me=0,em=0,pah=.004}={}){const X=w/2,Y=h/2,Z=d/2,p=Math.min(pah,X*.4,Y*.4,Z*.4),yz=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    for(const f of yz){const u=f[0]?[0,0,1]:[1,0,0],v=f[1]?[0,0,1]:[0,1,0],b=this.n;for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=[0,1,2].map(k=>f[k]*[X,Y,Z][k]+(u[k]*s+v[k]*t)*([X,Y,Z][k]-p)),m=[0,1,2].map(k=>f[k]+(u[k]*s+v[k]*t)*.35),l=Math.hypot(...m);this.P.push(q[0]+x,q[1]+y,q[2]+z);this.N.push(m[0]/l,m[1]/l,m[2]/l);this.renk(renk,ro,me,em);this.J.push(...[0,1,2].map(k=>-(u[k]*s+v[k]*t)*Math.min(.1,[X,Y,Z][k]*.6)))}
      const cr=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],on=cr[0]*f[0]+cr[1]*f[1]+cr[2]*f[2]>0;on?this.I.push(b,b+1,b+2,b,b+2,b+3):this.I.push(b,b+2,b+1,b,b+3,b+2);this.n+=4}
    // pah şeritleri
    const E=[[0,1],[0,2],[1,2]];for(const[a,c]of E){const o=3-a-c;for(const s of[-1,1])for(const t of[-1,1]){const b=this.n,H=[X,Y,Z],n=[0,0,0];n[a]=s*.707;n[c]=t*.707;for(const[q,w2]of[[0,-1],[0,1],[1,1],[1,-1]]){const v=[0,0,0];v[a]=s*(H[a]-(q?p:0));v[c]=t*(H[c]-(q?0:p));v[o]=w2*(H[o]-p);this.P.push(v[0]+x,v[1]+y,v[2]+z);this.N.push(...n);this.renk(renk,ro,me,em);this.J.push(...v.map((q,k)=>-Math.sign(q)*Math.min(.1,H[k]*.6)*(k===o?1:0)))}
      const A=[0,1,2].map(k=>this.P[(b+1)*3+k]-this.P[b*3+k]),B=[0,1,2].map(k=>this.P[(b+2)*3+k]-this.P[b*3+k]),cr=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];cr[0]*n[0]+cr[1]*n[1]+cr[2]*n[2]>0?this.I.push(b,b+1,b+2,b,b+2,b+3):this.I.push(b,b+2,b+1,b,b+3,b+2);this.n+=4}}return this}
  renk(c,ro,me,em){this.C.push(c[0],c[1],c[2],em*255);this.R.push(ro*255,me*255);this.U.push(256,256)}
  // Yatık ya da dik silindir. eks: 0 x, 1 y, 2 z
  silindir(x,y,z,r,h,renk,{eks=1,k=12,ro=.5,me=0,em=0,r2=r}={}){const b=this.n,yer=(a,q,w)=>eks===1?[a,q,w]:eks===0?[q,a,-w]:[a,-w,q];
    for(let i=0;i<=k;i++){const t=i/k*Math.PI*2,c=Math.cos(t),s=Math.sin(t);for(const[q,rr]of[[-h/2,r],[h/2,r2]]){const v=yer(c*rr,q,s*rr),n=yer(c,0,s);this.P.push(v[0]+x,v[1]+y,v[2]+z);this.N.push(...n);this.renk(renk,ro,me,em);this.J.push(0,0,0)}}
    for(let i=0;i<k;i++){const a=b+i*2;this.I.push(a,a+1,a+3,a,a+3,a+2)}this.n+=(k+1)*2;
    for(const u of[-1,1]){const m=this.n,n=yer(0,u,0),rr=u>0?r2:r;if(rr<.001)continue;const o=yer(0,u*h/2,0);this.P.push(o[0]+x,o[1]+y,o[2]+z);this.N.push(...n);this.renk(renk,ro,me,em);this.J.push(0,0,0);for(let i=0;i<=k;i++){const t=i/k*Math.PI*2,v=yer(Math.cos(t)*rr,u*h/2,Math.sin(t)*rr);this.P.push(v[0]+x,v[1]+y,v[2]+z);this.N.push(...n);this.renk(renk,ro,me,em);this.J.push(0,0,0)}for(let i=0;i<k;i++)u>0?this.I.push(m,m+i+2,m+i+1):this.I.push(m,m+i+1,m+i+2);this.n+=k+2}return this}
}
