// Yapay zekâ trafiği, polis çevirmeleri, kaza ve yol çalışması olayları
import * as THREE from 'three';
import {clamp,lerp,mod,wrap,Batch} from './util.js';
import {terrain,EDGES,CITIES,LANES,HALF,PL,roadAt,nearRoad,ringPath,SIGNALS,cityAt,surface,CLOSED,zone} from './world.js';
import {trafficGeos,TLEN,cone} from './models.js';
const PAL=[0xe9ebec,0x1d1f22,0x9aa0a5,0xa3231c,0x1f4e80,0xd9c7a2,0x4d5a3f,0xc9722a,0x6d7378,0x2d6e73],MAX=[14,10,8,9,4];
export const cars=[];export const events=[];let scene,meshes=[],lights=[],free,pool,vcm,flash;const D=new THREE.Object3D(),C=new THREE.Color();
export function init(sc){scene=sc;vcm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.15});const lm=new THREE.MeshBasicMaterial({vertexColors:true});
  trafficGeos().forEach(([g,l],t)=>{const m=new THREE.InstancedMesh(g,vcm,MAX[t]+6),q=new THREE.InstancedMesh(l,lm,MAX[t]+6);m.castShadow=true;for(const x of [m,q]){x.frustumCulled=false;x.count=0;scene.add(x)}m.setColorAt(0,C.set(0xffffff));meshes.push(m);lights.push(q)});flash=[new THREE.MeshBasicMaterial({color:0x2255ff}),new THREE.MeshBasicMaterial({color:0xff2222})]}
const pick=a=>a[Math.random()*a.length|0];
export function clear(){cars.length=0;endAmb();endHerd()}
// --- Koyun sürüsü: çoban ve köpeğiyle yolu karşıdan karşıya geçer ---
export let herd=null;function endHerd(){if(!herd)return;scene.remove(herd.g);herd.g.traverse(o=>o.geometry?.dispose());herd=null}
export function callHerd(P){const n=nearRoad(P.x,P.z,true);if(herd||!n||n.d>HALF||cityAt(P.x,P.z,500))return false;const r=n.road,dir=Math.sin(P.h)*r.tx[n.i]+Math.cos(P.h)*r.tz[n.i]>0?1:-1,s=n.s+dir*380;
  if(s<480||s>r.len-480||Math.abs(s-r.plaza.s)<PL+130||events.some(e=>e.road===r&&Math.abs(e.s-s)<220))return false;
  const g=new THREE.Group(),sheep=[],o=roadAt(r,s,0),L=[];
  const body=(c,k)=>{const b=new Batch();b.add(new THREE.SphereGeometry(.42,8,6).scale(.82,.8,1.35),0,.68,0,c).box(.22,.26,.34,0,.86,.66,k).box(.4,.07,.1,0,.95,.58,k);for(const x of [-.18,.18])for(const z of [-.3,.3])b.cyl(.05,.05,.42,5,x,.21,z,k);return b.mesh(vcm)};
  for(let i=0;i<16;i++){const m=body(i%6===3?0x4a4038:0xefe8d8,i%3?0x2f2a26:0xd8cbb4);L.push({m,s:(Math.random()-.5)*8,q:-(i>>1)*1.5-Math.random()*.7-i%2*.4,w:Math.random()*6,k:1})}
  const dog=new Batch();dog.box(.26,.3,.8,0,.55,0,0xc9a06a).box(.2,.22,.3,0,.8,.48,0x3a2f28).cyl(.03,.04,.4,5,0,.8,-.5,0xc9a06a,-.7);for(const x of [-.1,.1])for(const z of [-.3,.3])dog.cyl(.04,.04,.42,5,x,.21,z,0xc9a06a);L.push({m:dog.mesh(vcm),s:5.6,q:-7,w:0,k:2});
  const man=new Batch();man.cyl(.2,.36,1,8,0,1,0,0x7a6248).box(.3,.5,.2,0,.25,0,0x2b3036).add(new THREE.SphereGeometry(.14,8,6),0,1.66,0,0xd9a37c).cyl(.15,.17,.12,8,0,1.8,0,0x4b4f55).cyl(.025,.025,1.7,5,.42,.85,.2,0x8a5f38);L.push({m:man.mesh(vcm),s:-5.4,q:-13,w:0,k:3});
  L.forEach(a=>{g.add(a.m);a.x=o.x;a.z=o.z;sheep.push(a)});scene.add(g);herd={g,road:r,s,dir,side:Math.random()<.5?1:-1,x:o.x,z:o.z,p:0,go:false,sheep,hurry:0,on:true};moveHerd(0,0);return true}
function moveHerd(dt,time){const h=herd;h.hurry=Math.max(0,h.hurry-dt);if(h.go)h.p+=dt*(h.hurry?2.8:1.75);h.on=false;for(const a of h.sheep){if(a.jump){a.jump=Math.max(0,a.jump-dt*1.6)}const lat=(a.q+h.p-HALF-3)*h.side,o=roadAt(h.road,h.s+a.s+(a.off||0),lat);a.lat=lat;if(Math.abs(lat)<HALF+1)h.on=true;a.x=o.x;a.z=o.z;const y=Math.abs(lat)>HALF+.4?Math.min(o.y,terrain(o.x,o.z)+.05):o.y;a.m.position.set(o.x,y+(h.go?Math.abs(Math.sin(time*7+a.w))*.06:0)+Math.sin((a.jump||0)*3.14)*.9,o.z);a.m.rotation.y=Math.atan2(o.tz*h.side,-o.tx*h.side)+(a.k===1?Math.sin(time*.7+a.w)*.15:0)}h.clear=h.p>22&&!h.on}
function updateHerd(dt,P,time){if(!herd)return;const h=herd,d=Math.hypot(P.x-h.x,P.z-h.z);if(d<200)h.go=true;moveHerd(dt,time);h.d=d;if(d>520||h.p>62)endHerd()}
// --- Ambulans: arkadan gelir, sol şeritten geçer; oyuncu soldaysa bekler ---
export let amb=null;let ambBar;function endAmb(){amb=null;if(ambBar)ambBar.visible=false}
export function callAmbulance(P){const n=nearRoad(P.x,P.z,true);if(amb||!n||n.d>HALF)return false;const r=n.road,dir=Math.sin(P.h)*r.tx[n.i]+Math.cos(P.h)*r.tz[n.i]>0?1:-1,s=n.s-dir*150,ah=dir>0?r.len-n.s:n.s;if(s<60||s>r.len-60||ah<520)return false;
  if(!ambBar){ambBar=new THREE.Group();[[.45,0],[-.45,1]].forEach(([x,i])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.7,.2,.3),flash[i]);m.position.set(x,2.52,.4);ambBar.add(m)});scene.add(ambBar)}
  amb={road:r,s,dir,v:28,block:0,passed:false,gap:-150,x:P.x,y:0,z:P.z,h:P.h};ambBar.visible=true;return true}
function ambulance(dt,P,time){if(!amb)return;const a=amb,n=nearRoad(P.x,P.z,true);if(!n||n.road!==a.road){return endAmb()}
  const pd=Math.sin(P.h)*n.road.tx[n.i]+Math.cos(P.h)*n.road.tz[n.i]>0?1:-1,gap=(n.s-a.s)*a.dir,lat=n.lat*a.dir,tail=P.trailer?14:4,inLeft=pd===a.dir&&lat>-1.5&&lat<4.4;a.gap=gap;
  let v=Math.max(31,Math.abs(P.v)+9);a.wait=inLeft&&gap>-4&&gap<tail+34;if(a.wait)v=gap<tail+12?Math.max(0,P.v-1):Math.min(v,Math.max(4,P.v+3));a.v+=clamp(v-a.v,-9*dt,4*dt);if(a.wait&&gap<tail+9)a.v=Math.min(a.v,Math.max(0,P.v));a.block=a.wait?a.block+dt:a.block;if(gap<-12)a.passed=true;
  a.s+=a.v*a.dir*dt;if(a.s<40||a.s>a.road.len-40||gap<-380||gap>420)return endAmb();
  // Önündeki araçlar sağa çekilir
  for(const c of cars)if(c.road===a.road&&c.dir===a.dir&&!c.path&&!c.hit){const g=(c.s-a.s)*a.dir;if(g>-4&&g<95)c.lane=1}
  const p=roadAt(a.road,a.s,LANES[0]*a.dir);Object.assign(a,{x:p.x,y:p.y,z:p.z,h:Math.atan2(p.tx*a.dir,p.tz*a.dir)});ambBar.position.set(a.x,a.y,a.z);ambBar.rotation.y=a.h}
function spawn(P,init){const near=nearRoad(P.x,P.z,true);for(let k=0;k<8;k++){let r,s;const c=cityAt(P.x,P.z,520);if(near&&Math.random()<.75){r=near.road;s=near.s+(Math.random()<.6?1:-1)*(init?60+Math.random()*560:430+Math.random()*250)*(Math.sin(P.h)*near.road.tx[near.i]+Math.cos(P.h)*near.road.tz[near.i]>0?1:-1)}else{const cc=c||CITIES.reduce((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)<Math.hypot(b.x-P.x,b.z-P.z)?a:b);const e=pick(cc.exits.filter(e=>e.to>=0));r=e.road;s=200+Math.random()*450;if(r.b===cc.id)s=r.len-s}
    if(s<30||s>r.len-30)continue;const dir=Math.random()<.5?1:-1,u=Math.random(),type=u<.36?0:u<.6?1:u<.78?2:u<.94?3:4;if(cars.filter(q=>q.type===type).length>=MAX[type])continue;const p=roadAt(r,s,0),d=Math.hypot(p.x-P.x,p.z-P.z);if(d>760||d<(init?45:330))continue;const lane=type<3&&Math.random()<.35?0:1;if(cars.some(q=>q.road===r&&q.dir===dir&&Math.abs(q.s-s)<28))continue;
    const vmax=(type<2?24+Math.random()*7:type===2?23+Math.random()*3:21+Math.random()*2);cars.push({road:r,s,dir,lane,lat:LANES[lane],type,v:vmax*.8,vmax,x:p.x,z:p.z,y:p.y,h:0,col:type===4?pick([0xf4f2ec,0x1f6f8b,0xb8331f]):pick(PAL),path:null,hit:0,pitch:0});return}}
function toRing(c){const node=CITIES[c.dir>0?c.road.b:c.road.a],me=node.exits.find(e=>e.road===c.road),ex=node.exits.filter(e=>e.to>=0&&e.road!==c.road),o=pick(ex.filter(e=>!CLOSED.has(e.road.id)).length?ex.filter(e=>!CLOSED.has(e.road.id)):ex),rad=c.lane?37.4:31;const pts=ringPath(node,me.ang,o.ang,rad,LANES[c.lane],LANES[c.lane]),v=pts.map(p=>new THREE.Vector3(p[0],0,p[1])),cv=new THREE.CatmullRomCurve3(v,false,'centripetal');c.next={road:o.road,dir:o.road.a===node.id?1:-1};c.path={cv,len:cv.getLength(),d:0,node}}
export const EX={};export function update(dt,P,time,density){if(P.x>15000){EX.traffic?.(dt,P,cars,Math.min(16,density*.7),time);return write(dt,P,time)}const target=Math.round(density*(cityAt(P.x,P.z,500)?1.1:1));if(cars.length<target)spawn(P,cars.length<target*.4);
  const pb=P.points; // oyuncu gövde noktaları [x,z]
  const pr=nearRoad(P.x,P.z,true),pdir=pr?(Math.sin(P.h)*pr.road.tx[pr.i]+Math.cos(P.h)*pr.road.tz[pr.i]):0,plen=P.trailer?17:5;
  for(let i=cars.length-1;i>=0;i--){const c=cars[i],dx=c.x-P.x,dz=c.z-P.z,pd=Math.hypot(dx,dz);if(pd>820||c.hit>14){cars.splice(i,1);continue}
    if(c.hit){c.hit+=dt;c.v*=Math.exp(-3*dt);c.x+=c.px*dt;c.z+=c.pz*dt;c.px*=Math.exp(-3*dt);c.pz*=Math.exp(-3*dt);continue}
    let lim=c.vmax,gap=1e9,lv=0;const L=TLEN[c.type]/2;
    if(!c.path){const end=c.dir>0?c.road.len-c.s:c.s,from=c.road.len-end;if(end<430||from<430)lim=Math.min(lim,14.5);if(end<70)lim=Math.min(lim,8);const pz=Math.abs(c.s-c.road.plaza.s);if(pz<130&&c.road.plaza.type!=='scale')lim=Math.min(lim,10);
      const lead=(s,v,len)=>{const g=(s-c.s)*c.dir-len-L;if(g>-L&&g<gap){gap=Math.max(g,.1);lv=v}};let side=1e9;
      for(const o of cars){if(o===c)continue;if(o.hit){const f=(o.x-c.x)*Math.sin(c.h)+(o.z-c.z)*Math.cos(c.h),l=Math.abs((o.x-c.x)*Math.cos(c.h)-(o.z-c.z)*Math.sin(c.h));if(f>0&&f<60&&l<2.4&&f-L-3<gap){gap=Math.max(.1,f-L-3);lv=0}continue}if(o.path||o.road!==c.road||o.dir!==c.dir)continue;if(Math.abs(o.lat-c.lat)<2.2)lead(o.s,o.v,TLEN[o.type]/2);if(o.lane!==c.lane||Math.abs(o.lat-c.lat)>=2.2)side=Math.min(side,Math.abs(o.s-c.s)-TLEN[o.type]/2-L)}
      if(pr&&pr.road===c.road){const lat=pr.lat*c.dir,f=pdir*c.dir>0?5:plen-5,bk=pdir*c.dir>0?plen-5:5;if(Math.abs(lat-c.lat)<(lat>6.6&&P.v>1?(pz<150&&lat<10.8?5.4:3.6):2.7)){const g=(pr.s-c.s)*c.dir-bk-L;if((pr.s-c.s)*c.dir>-2&&g<gap){gap=Math.max(.1,g);lv=Math.max(0,P.v*Math.sign(pdir*c.dir))}}else if(Math.abs(lat-c.lat)<6)side=Math.min(side,Math.max((pr.s-c.s)*c.dir-bk-L,(c.s-pr.s)*c.dir-f-L))}
      for(const e of events)if(e.road===c.road&&e.dir===c.dir&&e.block){const g=(e.s-c.s)*c.dir;if(g>-e.len&&g<110){lim=Math.min(lim,13);if(c.lane===1){if(side>9)c.lane=0;else if(g>0&&g-14<gap){gap=Math.max(.1,g-14);lv=0}}}}
      if(herd&&herd.go&&herd.on&&herd.road===c.road){const g=(herd.s-c.s)*c.dir-9-L;if(g>-3&&g<gap&&g<130){gap=Math.max(.1,g);lv=0}}
      for(const q of SIGNALS)if(q.road===c.road&&q.state){const g=(q.s-c.s)*c.dir-6-L;if(g>(q.state===1?c.v*1.6:0)&&g<gap){gap=g;lv=0}}
      // Sollama
      if(c.lane===1&&gap<38&&lv<c.vmax-3&&side>16&&end>300&&pz>180)c.lane=0;else if(c.lane===0&&side>26&&gap>50&&Math.random()<dt*.25&&!events.some(e=>e.road===c.road&&Math.abs(e.s-c.s)<160))c.lane=1;
      c.lat+=clamp(LANES[c.lane]-c.lat,-1.3*dt,1.3*dt);
      // Kavşakta yol ver
      if(end<34&&end>8){const node=CITIES[c.dir>0?c.road.b:c.road.a],a0=node.exits.find(e=>e.road===c.road).ang,busy=(x,z)=>{const r=Math.hypot(x-node.x,z-node.z);if(r>44||r<25)return false;const a=mod(Math.atan2(z-node.z,x-node.x)-a0+.55,6.2832);return a<1.05};if(cars.some(o=>o.path&&busy(o.x,o.z))||pb.some(p=>busy(p[0],p[1]))){const g=end-10;if(g<gap){gap=Math.max(.1,g);lv=0}}}
      if(end<11){toRing(c)}}
    else lim=Math.min(lim,8);
    if(c.path||pd<30){const sn=Math.sin(c.h),cs=Math.cos(c.h),see=(x,z,v,r)=>{const f=(x-c.x)*sn+(z-c.z)*cs,l=Math.abs((x-c.x)*cs-(z-c.z)*sn);if(f>0&&f<24&&l<1.9){const g=f-L-r;if(g<gap){gap=Math.max(.1,g);lv=v}}};if(c.path)for(const o of cars)if(o!==c&&!o.hit)see(o.x,o.z,o.v*.6,TLEN[o.type]/2);for(const p of pb)see(p[0],p[1],0,1.6)}
    // Kavşakta kendi yolunu önden yokla: oyuncu üstündeyse dur
    if(c.path&&pd<45)for(const q of [2.5,6,10,15]){const o=c.path.cv.getPointAt(clamp((c.path.d+L+q)/c.path.len,0,1));if(pb.some(p=>Math.hypot(p[0]-o.x,p[1]-o.z)<3.1)){if(q-2.4<gap){gap=Math.max(.1,q-2.4);lv=0}break}}
    // IDM takip modeli
    const a=1.9,b=2.6,ss=2.4+Math.max(0,c.v*1.25+c.v*(c.v-lv)/(2*Math.sqrt(a*b)));let acc=a*(1-(c.v/lim)**4-(gap<900?(ss/gap)**2:0));acc=clamp(acc,-7.5,a);c.v=Math.max(0,c.v+acc*dt);c.pitch=lerp(c.pitch,clamp(-acc*.006,-.02,.035),dt*5);
    if(c.path){c.path.d+=c.v*dt;const u=clamp(c.path.d/c.path.len,0,1),p=c.path.cv.getPointAt(u),t=c.path.cv.getTangentAt(u);c.x=p.x;c.z=p.z;c.h=Math.atan2(t.x,t.z);c.y=c.path.node.y;if(u>=1){c.road=c.next.road;c.dir=c.next.dir;c.s=c.dir>0?10:c.road.len-10;c.path=null;c.lat=LANES[c.lane]}}
    else{c.s+=c.v*c.dir*dt;const p=roadAt(c.road,c.s,c.lat*c.dir);c.x=p.x;c.z=p.z;c.y=p.y;c.h=Math.atan2(p.tx*c.dir,p.tz*c.dir)+clamp((c.lat-LANES[c.lane])*.03,-.05,.05)}}
  write(dt,P,time)}
// Örnekleri yaz
function write(dt,P,time){ambulance(dt,P,time);updateHerd(dt,P,time);
  const n=[0,0,0,0,0];const put=(t,x,y,z,h,p,col)=>{D.position.set(x,y,z);D.rotation.set(p,h,0,'YXZ');D.updateMatrix();meshes[t].setMatrixAt(n[t],D.matrix);meshes[t].setColorAt(n[t],C.set(col));lights[t].setMatrixAt(n[t],D.matrix);n[t]++};
  for(const c of cars)put(c.type,c.x,c.y,c.z,c.h,c.pitch,c.col);for(const e of events)for(const v of e.veh)if(n[v.t]<MAX[v.t]+6)put(v.t,v.x,v.y,v.z,v.h,0,v.c);
  if(amb)put(2,amb.x,amb.y,amb.z,amb.h,0,0xf6f3ea);
  meshes.forEach((m,t)=>{m.count=lights[t].count=n[t];m.instanceMatrix.needsUpdate=lights[t].instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true});
  const f=(time*4|0)%2;flash[0].color.set(f?0x2f6bff:0x0a1a40);flash[1].color.set(f?0x401010:0xff2a2a)}

// --- Rastgele yol olayları ---
export const EVENT_NAMES={police:'Polis çevirmesi',crash:'Kaza',works:'Yol çalışması'};
export function updateEvents(P,freq,limitS){for(let i=events.length-1;i>=0;i--){const e=events[i];if(Math.hypot(e.x-P.x,e.z-P.z)>1000){scene.remove(e.g);e.g.traverse(o=>o.geometry?.dispose());events.splice(i,1)}}
  if(!freq||events.length>=2||Math.random()>freq)return;const n=nearRoad(P.x,P.z,true);if(!n||cityAt(P.x,P.z,500))return;const dir=Math.sin(P.h)*n.road.tx[n.i]+Math.cos(P.h)*n.road.tz[n.i]>0?1:-1,s=n.s+dir*(520+Math.random()*160),r=n.road;if(s<560||s>r.len-560||Math.abs(s-r.plaza.s)<PL+150||zone(r,s,90)||events.some(e=>e.road===r&&Math.abs(e.s-s)<500))return;
  const u=Math.random();make(u<.4?'police':u<.7?'crash':'works',r,s,dir)}
export function make(kind,r,s,dir){const p=roadAt(r,s,0),g=new THREE.Group(),b=new Batch(),fb=[new Batch(),new Batch()],e={kind,road:r,s,dir,x:p.x,z:p.z,g,veh:[],block:kind!=='police',len:kind==='works'?70:40,cones:[]};
  const veh=(t,q,lat,c,dh=0)=>{const o=roadAt(r,s+dir*q,dir*lat),h=Math.atan2(o.tx*dir,o.tz*dir)+dh;e.veh.push({t,x:o.x,y:o.y,z:o.z,h,c,r:t>2?1.4:1.1,l:TLEN[t]/2});return{o,h}},bar=({o,h},y)=>{fb[0].at(o.x,o.y,o.z,h).box(.55,.14,.24,.35,y,-.35);fb[1].at(o.x,o.y,o.z,h).box(.55,.14,.24,-.35,y,-.35)};
  if(kind==='police'){veh(0,8,HALF+1.7,pick(PAL));bar(veh(1,-4,HALF+1.7,0xf4f6f7),1.55)}
  else if(kind==='crash'){veh(0,6,5.4,pick(PAL),1.1);veh(1,12,6.6,pick(PAL),-.7);bar(veh(1,-9,6.6,0xf4f6f7,.25),1.55);bar(veh(2,22,HALF+.6,0xf6f3ea),2.48)}
  else{const o=veh(3,34,6,0xe2a312);b.at(o.o.x,o.o.y,o.o.z,o.h);const w=roadAt(r,s+dir*18,dir*6);b.at(w.x,w.y,w.z).box(2.4,.4,6,0,.1,0,0x3a2f28)}
  // Koniler: sağ şeridi kapatır
  if(e.block){const cg=cone();for(let i=0;i<11;i++){const q=-34+i*(e.len+30)/10,lat=q<-8?lerp(8,3.9,(q+34)/26):3.9,o=roadAt(r,s+dir*q,dir*lat);b.at(o.x,o.y,o.z);cone.cache=cone.cache||cg.geo();b.p.length;const src=cone.cache,m=new THREE.Mesh(src,vcm);m.position.set(o.x,o.y,o.z);g.add(m);e.cones.push({x:o.x,z:o.z,m,v:0})}}
  b.at(0,0,0);if(b.p.length)g.add(b.mesh(vcm));fb.forEach((f,i)=>{if(f.p.length)g.add(new THREE.Mesh(f.geo(),flash[i]))});scene.add(g);events.push(e);return e}

// --- Yol kapama: iki uca bariyer koyar, navigasyon başka yoldan gider ---
export const closures=[];
export function closeRoad(r,until){CLOSED.add(r.id);const g=new THREE.Group(),b=new Batch(),pts=[];for(const dir of [1,-1]){const s=dir>0?92:r.len-92;for(let k=0;k<4;k++){const lat=dir*(1.2+k*2.1),o=roadAt(r,s,lat);b.at(o.x,o.y,o.z,Math.atan2(o.tx,o.tz)).box(1.9,.3,.08,0,1,0,0xc8102e).box(.5,.31,.1,0,1,0,0xf4f2ec).box(1.9,.22,.08,0,.55,0,0xf4f2ec).box(.08,1.1,.5,-.7,.5,0,0x55595d).box(.08,1.1,.5,.7,.5,0,0x55595d);pts.push([o.x,o.z])}}b.at(0,0,0);g.add(b.mesh(vcm));scene.add(g);closures.push({road:r,g,pts,until})}
export function openRoads(t,all){for(let i=closures.length-1;i>=0;i--)if(all||closures[i].until<t){const c=closures[i];scene.remove(c.g);CLOSED.delete(c.road.id);closures.splice(i,1)}}
