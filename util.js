// Ortak yardımcılar: matematik, gürültü, toplu geometri ve tuval dokuları
import * as THREE from 'three';
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const wrap=a=>{a=(a+Math.PI)%(Math.PI*2);return (a<0?a+Math.PI*2:a)-Math.PI};
export const mod=(a,n)=>((a%n)+n)%n;
export function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export function noise(x,y){const ix=Math.floor(x),iy=Math.floor(y);let fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
  const a=hash(ix,iy),b=hash(ix+1,iy),c=hash(ix,iy+1),d=hash(ix+1,iy+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}
export function fbm(x,y,o){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*noise(x,y);n+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.7}return s/n}
export const cellRand=hash;

// Renkli parçaları tek geometride birleştirir (tek çizim çağrısı)
const C=new THREE.Color(),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3(1,1,1);
export class Batch{
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.base=null}
  // Sonraki parçalar bu konum/yöne göre eklenir
  at(x,y,z,h=0){this.base=new THREE.Matrix4().makeRotationY(h).setPosition(x,y,z);return this}
  add(g,x=0,y=0,z=0,color=0xffffff,rx=0,ry=0,rz=0,uv){
    if(g.index)g=g.toNonIndexed();
    M.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S);if(this.base)M.premultiply(this.base);
    const N=new THREE.Matrix3().getNormalMatrix(M),p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv,v=new THREE.Vector3();C.set(color);
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);this.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(n,i).applyMatrix3(N).normalize();this.n.push(v.x,v.y,v.z);this.c.push(C.r,C.g,C.b);
      let a=t?t.getX(i):0,b=t?t.getY(i):0;if(uv){a=a*uv[0]+(uv[2]||0);b=b*uv[1]+(uv[3]||0)}this.u.push(a,b)}
    return this}
  box(w,h,d,x,y,z,c,rx,ry,rz){return this.add(new THREE.BoxGeometry(w,h,d),x,y,z,c,rx,ry,rz)}
  cyl(r1,r2,h,s,x,y,z,c,rx,ry,rz){return this.add(new THREE.CylinderGeometry(r1,r2,h,s),x,y,z,c,rx,ry,rz)}
  // Dörtgen: köşeler saat yönünün tersine
  quad(a,b,c,d,col,uv=[[0,0],[1,0],[1,1],[0,1]]){const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute([uv[0],uv[1],uv[2],uv[0],uv[2],uv[3]].flat(),2));g.computeVertexNormals();return this.add(g,0,0,0,col)}
  geo(){const g=new THREE.BufferGeometry(),f=(a,n)=>new THREE.Float32BufferAttribute(a,n);
    g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('color',f(this.c,3));g.setAttribute('uv',f(this.u,2));g.computeBoundingSphere();return g}
  mesh(mat,shadow=true){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=shadow;m.receiveShadow=true;return m}
}
export function canvasTex(w,h,draw,opt={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=opt.aniso||4;if(opt.repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
export const FONT='Overpass, "Arial Narrow", Arial, sans-serif';
export function fitText(g,s,x,y,max,size,weight=800){do{g.font=`${weight} ${size}px ${FONT}`;size-=2}while(g.measureText(s).width>max&&size>8);g.fillText(s,x,y)}
