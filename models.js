// Araç modelleri: çekiciler, dorseler, trafik araçları (hepsi özgün, koddan üretilir)
import * as THREE from 'three';
import {Batch,canvasTex,fitText,lerp} from './util.js';

export const TRUCKS=[
 {id:0,name:'Poyraz 420',hp:420,tank:500,price:0,cab:3.62,desc:'Emektar, ekonomik, güvenilir'},
 {id:1,name:'Poyraz 540 Yayla',hp:540,tank:800,price:240000,cab:3.95,desc:'Yüksek kabin, güçlü retarder'},
 {id:2,name:'Kasırga 730',hp:730,tank:1100,price:590000,cab:4.12,desc:'V8 gövde gösterisi'},
 {id:3,name:'Şimşek E-600',hp:600,tank:600,price:420000,cab:3.88,elec:true,desc:'Elektrikli ve sessiz. Şarjı ucuz, frende enerji kazanır'},
 {id:4,name:'Bozkurt 380',hp:380,tank:450,price:95000,cab:3.5,f:1,desc:'Yuvarlak farlı klasik, alçak kabin'},
 {id:5,name:'Anadolu 460',hp:460,tank:650,price:155000,cab:3.74,f:2,desc:'Dik ızgaralı uzun yol emekçisi'},
 {id:6,name:'Toros 500 Dağcı',hp:500,tank:700,price:198000,cab:3.8,f:2,ax:1,desc:'Üç dingilli, yokuşta sağlam'},
 {id:7,name:'Karayel 580',hp:580,tank:900,price:330000,cab:4.02,f:3,desc:'İnce LED farlı, siyah yüzlü'},
 {id:8,name:'Amanos 620 Ağır',hp:620,tank:1000,price:445000,cab:3.98,f:4,ax:1,desc:'Burunlu ve üç dingilli yük canavarı'},
 {id:9,name:'Efe 680 Kaptan',hp:680,tank:1050,price:520000,cab:4.15,f:2,desc:'En ferah kabin, bol krom'},
 {id:10,name:'Yıldırım E-800',hp:800,tank:900,price:760000,cab:4.05,elec:true,f:3,desc:'Büyük bataryalı, ışık şeritli elektrikli'},
 {id:11,name:'Zümrüdüanka 900',hp:900,tank:1300,price:1100000,cab:4.2,f:4,ax:1,desc:'Filonun tacı: en güçlü tır'}];
export const PAINTS=[['Kiremit',0xb8331f],['Kar beyazı',0xeef0f0],['Gece mavisi',0x173a6b],['Hardal',0xd99a1c],['Zeytin',0x5b6a34],['Turkuaz',0x14808a],['Antrasit',0x34393e],['Vişne',0x6e1230]];
// Hayali dorse markaları
export const BRANDS=[
 {id:0,name:'Standart',price:0,c:null,desc:'Kiralık dorse, ek özellik yok'},
 {id:1,name:'Karaçelik',price:38000,c:['#20262b','#e2b007','#f4f2ec'],desc:'Güçlü şasi: yük hasarı %25 az'},
 {id:2,name:'Nordvik',price:52000,c:['#eef3f6','#0b6fa8','#0b3550'],desc:'Rüzgâr etekleri: yakıt %8 az'},
 {id:3,name:'Alpenstern',price:69000,c:['#8e1220','#f4f2ec','#ffffff'],desc:'Prestij: sevkiyat ödemesi %6 fazla'}];

const std=(c,r=.5,m=.1,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
export const mat={vc:std(0xffffff,.62,.05,{vertexColors:true}),chrome:std(0xffffff,.24,.85,{vertexColors:true}),glass:std(0x16242c,.08,.4),tire:std(0xffffff,.9,0,{vertexColors:true}),
  head:new THREE.MeshBasicMaterial({color:0xfff4d8}),tail:new THREE.MeshBasicMaterial({color:0x7a1010}),rev:new THREE.MeshBasicMaterial({color:0x777777}),blinkL:new THREE.MeshBasicMaterial({color:0x6b3a08}),blinkR:new THREE.MeshBasicMaterial({color:0x6b3a08}),amber:new THREE.MeshBasicMaterial({color:0xff9c1c}),beacon:new THREE.MeshBasicMaterial({color:0xff8a00}),extra:new THREE.MeshBasicMaterial({color:0xffffff})};

function wheel(r,w,dual){const b=new Batch(),q=Math.PI/2;b.cyl(r,r,w,22,0,0,0,0x1a1b1d,0,0,q).cyl(r*.64,r*.64,w+.02,18,0,0,0,0x8e9499,0,0,q).cyl(r*.5,r*.42,w+.05,18,0,0,0,0xc7ccd0,0,0,q).cyl(r*.2,r*.2,w+.14,10,0,0,0,0xe4e7e9,0,0,q);for(let i=0;i<8;i++){const a=i*Math.PI/4;b.box(w+.09,.05,.05,0,Math.cos(a)*r*.34,Math.sin(a)*r*.34,0x3a3f44)}for(let i=0;i<20;i++){const a=i*Math.PI/10;b.box(w*.96,.03,.06,0,Math.cos(a)*r,Math.sin(a)*r,0x101113,a)}
  const g=new THREE.Group(),m=b.mesh(mat.tire);g.add(m);if(dual){const n=m.clone();n.position.x=-w-.05;m.position.x=0;g.add(n)}return g}
const lampM=(b,m)=>{const x=new THREE.Mesh(b.geo(),m);return x};

// --- Özelleştirme: 30 eklenti, kaplamalar, alt neon ---
const flagTex=()=>flagTex.t||(flagTex.t=canvasTex(192,128,(g,w,h)=>{g.fillStyle='#e30a17';g.fillRect(0,0,w,h);moon(g,68,64,32,'#fff','#e30a17');star(g,113,64,16,'#fff')}));
function moon(g,x,y,r,a,b){g.fillStyle=a;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle=b;g.beginPath();g.arc(x+r*.25,y,r*.8,0,7);g.fill()}
function star(g,x,y,r,c){g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=Math.PI+i*Math.PI/5,q=i%2?r*.382:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}
export const NEON=[['Kapalı',0],['Mavi',0x2a7bff],['Kırmızı',0xff2a2a],['Yeşil',0x2aff6a],['Mor',0xa23aff],['Turuncu',0xff8a1a],['Beyaz',0xffffff]];
export const SKINS=[['Düz şerit',0],['Alev',9000],['Yarış şeridi',5000],['Ay yıldız',7000],['Kilim',8000],['Dalga',6000],['Galaksi',12000],['Portakal bahçesi',7500]];
// Tuvalde sol kenar tırın önüdür
function drawSkin(n,g,w,h){const p=(f,...a)=>{g.fillStyle=f;g.beginPath();a.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.fill()};g.clearRect(0,0,w,h);
  if(n===1)for(const [c,k] of [['#ff4a12',1],['#ff9a1a',.72],['#ffe04a',.42]]){g.fillStyle=c;g.beginPath();g.moveTo(0,h);g.lineTo(0,h*(.78-.3*k));for(let i=0;i<6;i++){const y=h*(.52+i*.08);g.quadraticCurveTo(w*.35*k,y-h*.02,w*(.55+.4*((i*7)%5)/5)*k,y-h*.03);g.quadraticCurveTo(w*.4*k,y+h*.03,w*.2*k,y+h*.045)}g.lineTo(0,h);g.fill()}
  if(n===2){for(const [x,d,c] of [[.12,.16,'#fff'],[.34,.07,'#fff'],[.47,.035,'#ffd23a']])p(c,[w*x,h],[w*(x+d),h],[w*(x+d+.42),0],[w*(x+.42),0])}
  if(n===3){g.fillStyle='#e30a17';g.fillRect(0,0,w,h);moon(g,w*.4,h*.72,h*.13,'#fff','#e30a17');star(g,w*.62,h*.72,h*.065,'#fff')}
  if(n===4){g.fillStyle='#8e1b1b';g.fillRect(0,h*.5,w,h*.5);g.fillRect(w*.72,0,w*.28,h);const s=w/12;for(let j=0;j<16;j++)for(let i=0;i<13;i++){const x=i*s,y=h-j*s*1.02,c=['#f2e6c8','#1f4e6b','#d99a2b'][(i+j*2)%3];if((i+j)%2)continue;p(c,[x,y-s*.75],[x+s*.75,y],[x,y+s*.75],[x-s*.75,y]);p('#8e1b1b',[x,y-s*.3],[x+s*.3,y],[x,y+s*.3],[x-s*.3,y])}}
  if(n===5)for(const [c,o] of [['#0b4c9e',.5],['#1f86c9',.64],['#8fdcf2',.8]]){g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=8)g.lineTo(x,h*(o+.055*Math.sin(x/w*11+o*9)-x/w*.12));g.lineTo(w,h);g.fill()}
  if(n===6){const r=g.createLinearGradient(0,h,w,0);r.addColorStop(0,'#0a0d2c');r.addColorStop(.5,'#4b1f7a');r.addColorStop(1,'#0c3358');g.fillStyle=r;g.fillRect(0,0,w,h);for(let i=0;i<170;i++){const a=(i*137.5)%w,b=(i*211.3)%h,q=.6+(i%5)*.55;g.fillStyle=i%7?'#fff':'#ffd9f2';g.beginPath();g.arc(a,b,q,0,7);g.fill()}g.strokeStyle='rgba(255,180,240,.35)';g.lineWidth=20;g.beginPath();g.ellipse(w*.45,h*.72,w*.33,h*.07,-.3,0,7);g.stroke()}
  if(n===7){g.fillStyle='#2f6b2c';g.fillRect(0,h*.45,w,h*.55);g.fillRect(w*.74,0,w*.26,h);for(let i=0;i<34;i++){const x=(i*97)%w,y=h-((i*61)%(h*.5)),r=20+(i%3)*6;g.fillStyle='#f08a1c';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#ffb65a';g.beginPath();g.arc(x-r*.3,y-r*.3,r*.25,0,7);g.fill();g.fillStyle='#7fc04a';g.beginPath();g.ellipse(x+r*.5,y-r*.95,r*.6,r*.25,-.6,0,7);g.fill()}}}
function skinDecal(ext,H,n){const s=new THREE.Shape();s.moveTo(2.76,1.1);s.lineTo(3.12,1.1);s.absarc(3.7,.55,.82,Math.PI-.736,.736,true);s.lineTo(5,1.1);s.lineTo(4.92,2.02);s.lineTo(3.3,2.02);s.lineTo(3.3,H-.32);s.lineTo(2.76,H-.32);s.closePath();
  for(const k of [1,-1]){const g=new THREE.ShapeGeometry(s,16),p=g.attributes.position,u=g.attributes.uv,t=canvasTex(512,512,(c,w,h)=>{if(k<0){c.translate(w,0);c.scale(-1,1)}drawSkin(n,c,w,h)});for(let i=0;i<p.count;i++){const z=p.getX(i),y=p.getY(i),q=(5-z)/2.26;u.setXY(i,k>0?q:1-q,(y-1.1)/(H-1.42));p.setXYZ(i,k*1.2635,y,z)}g.computeVertexNormals();const nr=g.attributes.normal;for(let i=0;i<nr.count;i++)nr.setXYZ(i,k,0,0);ext.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t,transparent:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})))}}
let glowTex;function extras(m,{b,c,H,q,lh,ext,g}){const am=new Batch(),ye=new Batch();
  if(m.visor)b.box(2.36,.3,.05,0,H-.4,4.99,0x12161a,.35).box(2.2,.05,.06,0,H-.27,4.98,0xc8102e,.35);
  if(m.roofbar){c.cyl(.05,.05,2.1,10,0,H+.42,3.95,0xdfe3e5,0,0,q);for(const x of [-.95,.95])c.cyl(.04,.04,.45,8,x,H+.2,3.95,0xdfe3e5);for(const x of [-.72,-.24,.24,.72]){c.cyl(.17,.12,.16,14,x,H+.62,3.95,0xdfe3e5,q);ye.cyl(.145,.145,.03,14,x,H+.62,4.04,0xffffff,q)}}
  for(const k of [1,-1]){if(m.skirt)b.box(.05,.62,2.5,k*1.24,.88,1.55,m.paint||0xb8331f).box(.06,.06,2.5,k*1.245,.62,1.55,0xe5e8ea);
    if(m.stacks)c.cyl(.1,.1,H-.6,12,k*1.02,.9+(H-.6)/2,2.5,0xdfe3e5).cyl(.105,.1,.3,12,k*1.02,H+.38,2.46,0xdfe3e5,-.3);
    if(m.fins)b.box(.06,H-1.5,.62,k*1.22,1.2+(H-1.5)/2,2.42,m.paint||0xb8331f);
    if(m.steps)for(const y of [.48,.78])c.box(.12,.05,.52,k*1.3,y,4.72,0xdfe3e5);
    if(m.mirc)c.box(.17,.34,.3,k*1.68,H-.82,4.87,0xdfe3e5);
    if(m.flags){c.cyl(.015,.015,.8,6,k*1.18,1.7,5.2,0xdfe3e5);const f=new THREE.Mesh(new THREE.PlaneGeometry(.45,.3),new THREE.MeshLambertMaterial({map:flagTex(),side:THREE.DoubleSide}));f.position.set(k*1.18,1.95,4.97);f.rotation.y=q;ext.add(f)}
    if(m.ant)b.cyl(.012,.02,1.9,5,k*1.1,H+.95,3.2,0x15181a).add(new THREE.SphereGeometry(.05,8,6),k*1.1,H+1.92,3.2,0xc8102e);
    if(m.flap)b.box(.62,.62,.03,k*1.02,.5,-.86,0x15181a).box(.46,.1,.035,k*1.02,.55,-.87,0xe2b007);
    if(m.fog){c.cyl(.12,.1,.08,14,k*.62,.45,5.29,0xdfe3e5,q);ye.cyl(.1,.1,.02,14,k*.62,.45,5.34,0xffffff,q)}
    if(m.side)for(let i=0;i<7;i++)am.box(.03,.05,.1,k*1.275,1.16,.7+i*.33);
    if(m.horns2){c.cyl(.03,.03,.7,8,k*.35,H+.2,3.55,0xe2b86a,q).cyl(.12,.03,.22,12,k*.35,H+.2,3.98,0xe2b86a,q)}
    if(m.hub)for(const z of [3.7,0])c.cyl(.2,.24,.08,12,k*(z?1.21:1.23),.52,z,0xe9edef,0,0,q).cyl(.05,.09,.12,8,k*(z?1.26:1.28),.52,z,0xe9edef,0,0,k*-q)}
  if(m.grl)for(let i=0;i<4;i++)am.box(1.86,.025,.03,0,1.23+i*.185,5.24);
  if(m.ladder){for(const x of [-.95,-.55])c.cyl(.025,.025,H-1.4,6,x,1.2+(H-1.4)/2,2.6,0xdfe3e5);for(let y=1.4;y<H-.2;y+=.32)c.cyl(.02,.02,.4,6,-.75,y,2.6,0xdfe3e5,0,0,q)}
  if(m.tool)b.box(.5,.5,.8,-1.02,.92,.98,0xe2b007).box(.02,.08,.2,-1.28,.98,.98,0x15181a);
  if(m.spare)b.cyl(.48,.48,.28,20,0,1.52,1.55,0x15181a).cyl(.2,.2,.3,12,0,1.53,1.55,0xc9ced2);
  if(m.ac)b.box(1,.24,.8,0,H+.52,3.15,0xe9ecee).box(.8,.1,.02,0,H+.52,3.56,0x3a4046);
  if(m.bull)for(const k of [1,-1])b.cyl(.03,.075,.5,8,k*.28,2.12,5.24,0xe9dfc6,0,0,k*-1.15).cyl(.004,.03,.34,8,k*.55,2.36,5.24,0x4a3a2a,0,0,k*-.35);
  if(m.sign){const t=canvasTex(512,96,(x,w,h)=>{x.fillStyle='#fff3c4';x.fillRect(0,0,w,h);x.fillStyle='#b3121f';x.textAlign='center';x.textBaseline='middle';fitText(x,m.firm||'UZUN YOL',w/2,h/2+5,480,72,900)}),s=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.32),new THREE.MeshBasicMaterial({map:t}));s.position.set(0,H+.24,4.36);ext.add(s);b.box(1.76,.38,.12,0,H+.24,4.29,0x15181a)}
  if(am.p.length)ext.add(lampM(am,mat.amber));if(ye.p.length)ext.add(lampM(ye,mat.head));
  if(m.neon){const col=NEON[m.neon]?.[1]||0x2a7bff,n=new Batch();for(const k of [1,-1])n.box(.05,.05,4.6,k*1.08,.4,2);n.box(1.9,.05,.05,0,.32,5.05);const nm=new THREE.MeshBasicMaterial({color:col});g.add(new THREE.Mesh(n.geo(),nm));glowTex=glowTex||canvasTex(128,128,x=>{const r=x.createRadialGradient(64,64,6,64,64,64);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.55,'rgba(255,255,255,.4)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,128,128)});const p=new THREE.Mesh(new THREE.PlaneGeometry(5,9.4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowTex,color:col,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-9}));p.position.set(0,.14,2);p.renderOrder=4;g.add(p)}}
function insides(m,i,H,it){const y=H-.5;
  if(m.dice)for(const k of [0,1])i.box(.006,.22,.006,-.05+k*.09,y-.11,4.5,0xdddddd).box(.075,.075,.075,-.05+k*.09,y-.26-k*.05,4.5,k?0xf4f2ec:0xc8102e,.3,k,.2);
  if(m.nazar)i.box(.006,.2,.006,.12,y-.1,4.5,0xdddddd).cyl(.06,.06,.015,18,.12,y-.25,4.5,0x123f9c,Math.PI/2).cyl(.038,.038,.02,16,.12,y-.25,4.495,0xffffff,Math.PI/2).cyl(.024,.024,.026,14,.12,y-.25,4.49,0x4fb4e6,Math.PI/2).cyl(.012,.012,.032,10,.12,y-.25,4.485,0x0b1020,Math.PI/2);
  if(m.tassel)for(let k=0;k<24;k++)i.box(.075,.1+(k%2)*.03,.012,-1.06+k*.092,H-.52,4.6,k%2?0xe2b007:0x9c1c2a);
  if(m.tea)i.cyl(.085,.1,.13,12,-.38,2.2,4.62,0xd3d8da).cyl(.055,.07,.09,12,-.38,2.31,4.62,0xd3d8da).cyl(.02,.02,.03,8,-.38,2.37,4.62,0x15181a).cyl(.028,.022,.07,10,-.2,2.17,4.58,0xb3391c);
  if(m.rug)i.box(1.5,.012,.42,-.4,2.142,4.66,0x8e1b1b).box(1.4,.014,.06,-.4,2.143,4.56,0xe2b007).box(1.4,.014,.06,-.4,2.143,4.76,0xe2b007);
  if(m.fan)i.cyl(.03,.045,.12,8,.98,2.2,4.62,0x15181a).add(new THREE.TorusGeometry(.095,.008,6,18),.98,2.36,4.6,0xd3d8da).box(.16,.03,.006,.98,2.36,4.6,0x2f6fa5,0,0,.5).box(.16,.03,.006,.98,2.36,4.6,0x2f6fa5,0,0,2.07);
  if(m.beads)i.add(new THREE.TorusGeometry(.075,.012,6,16),-.14,y-.12,4.5,0x7a2f1c).box(.015,.12,.015,-.14,y-.25,4.5,0xd99a2b);
  if(m.wood)i.add(new THREE.BoxGeometry(2.3,.05,.02),0,2.02,4.42,0x7a4a22).box(.7,.4,.02,-.12,1.9,4.27,0x7a4a22,-.15);
  if(m.bear)i.add(new THREE.SphereGeometry(.09,10,8),-1.02,2.23,4.55,0xa06a38).add(new THREE.SphereGeometry(.065,10,8),-1.02,2.37,4.54,0xa06a38).add(new THREE.SphereGeometry(.024,8,6),-1.07,2.43,4.54,0xa06a38).add(new THREE.SphereGeometry(.024,8,6),-.97,2.43,4.54,0xa06a38);
  if(m.amb){const n=new Batch();n.box(2.3,.018,.018,0,2.07,4.36);for(const k of [1,-1])n.box(.018,.018,1.7,k*1.15,2.15,3.9);it.add(new THREE.Mesh(n.geo(),new THREE.MeshBasicMaterial({color:0x35c7ff})))}}
export function buildTruck(spec,paint,mods={}){const g=new THREE.Group(),ext=new THREE.Group(),H=spec.cab,cm=std(paint,.32,.25);g.add(ext);
  // Kabin gövdesi: yan profil, kenarları yuvarlatılmış
  const s=new THREE.Shape(),wy=.55;s.moveTo(2.68,1.05);s.lineTo(2.68,H-.25);s.quadraticCurveTo(2.7,H,2.95,H+.02);s.lineTo(4.1,H-.02);s.quadraticCurveTo(4.45,H-.08,4.56,H-.4);s.lineTo(4.98,2.12);s.quadraticCurveTo(5.1,1.7,5.1,1.2);s.lineTo(5.1,.98);s.lineTo(4.42,.98);s.absarc(3.7,wy,.8,Math.asin(.43/.8),Math.PI-Math.asin(.43/.8),false);s.lineTo(2.68,1.05);
  const eg=new THREE.ExtrudeGeometry(s,{depth:2.36,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:3,curveSegments:10});eg.rotateY(-Math.PI/2);eg.translate(1.18,0,0);const cab=new THREE.Mesh(eg,cm);cab.castShadow=cab.receiveShadow=true;ext.add(cab);
  // Camlar
  const gl=new Batch(),nz=.09,ty=H-.52,tz=4.6,by=2.2,bz=4.98,z=y=>lerp(tz,bz,(ty-y)/(ty-by));gl.quad([-1.12,by,bz+nz],[1.12,by,bz+nz],[1.08,ty,tz+nz],[-1.08,ty,tz+nz],0xffffff);
  for(const k of [1,-1]){const x=k*1.262,A=[x,2.05,3.35],B=[x,2.05,4.72],C=[x,ty+.02,4.38],D=[x,ty+.02,3.35];k>0?gl.quad(B,A,D,C,0xffffff):gl.quad(A,B,C,D,0xffffff)}ext.add(lampM(gl,mat.glass));
  const b=new Batch(),c=new Batch(),dark=0x23272b,q=Math.PI/2,q0=q;
  // Izgara, tampon
  const F=spec.f||0;if(!F){b.box(2.02,.95,.1,0,1.5,5.14,0x15181a);for(let i=0;i<5;i++)c.box(1.92,.06,.08,0,1.14+i*.185,5.2,0xd9dee1);c.box(.5,.16,.06,0,1.98,5.18,0xe9edef)}
  else if(F===1){b.box(1.5,.7,.1,0,1.5,5.14,0x15181a);c.box(1.6,.07,.1,0,1.87,5.17,0xd9dee1).box(1.6,.07,.1,0,1.13,5.17,0xd9dee1).box(.07,.8,.1,-.77,1.5,5.17,0xd9dee1).box(.07,.8,.1,.77,1.5,5.17,0xd9dee1).cyl(.17,.17,.07,20,0,1.5,5.2,0xe9edef,q0);for(const k of [1,-1])c.cyl(.21,.21,.1,20,k*.98,1.1,5.17,0xe9edef,q0)}
  else if(F===2){b.box(1.9,1.02,.1,0,1.5,5.14,0x15181a);for(let i=-6;i<=6;i++)c.box(.06,.98,.08,i*.145,1.5,5.2,0xd9dee1);c.box(2,.09,.1,0,2.03,5.2,0xe9edef)}
  else if(F===3){b.box(2.3,1.02,.1,0,1.5,5.14,0x0b0d0f).box(1.1,.26,.12,0,1.12,5.16,0x24292e);c.box(.34,.2,.06,0,1.72,5.2,0xe9edef)}
  else{const n=new THREE.Mesh(new THREE.BoxGeometry(2.1,.98,.5),cm);n.position.set(0,1.42,5.28);n.castShadow=true;ext.add(n);b.box(1.5,.78,.06,0,1.42,5.55,0x15181a);for(let i=-5;i<=5;i++)c.box(.05,.74,.06,i*.14,1.42,5.59,0xd9dee1);c.box(1.64,.07,.08,0,1.84,5.57,0xe9edef).box(1.64,.07,.08,0,1,5.57,0xe9edef).box(.07,.2,.3,0,2,5.4,0xe9edef)}
  b.box(2.5,.44,.55,0,.6,4.98,dark).box(1.5,.2,.1,0,.62,5.27,0x0f1113).box(2.42,.08,.5,0,.36,4.95,0x16191b);
  b.box(2.2,.1,.42,0,H-.3,4.86,0x1b2024,.35); // güneşlik
  for(const k of [1,-1]){b.box(.05,1.25,.05,k*1.262,1.75,3.33,dark).box(.04,.05,.24,k*1.28,1.72,3.62,0x111315).box(.5,.08,.5,k*1.06,.62,4.72,0x1b1e21);
    b.box(.5,.06,.06,k*1.45,H-.62,4.76,dark).box(.5,.06,.06,k*1.45,2.35,4.9,dark).box(.13,1.05,.26,k*1.68,H-1.25,4.86,dark);c.box(.2,.96,.02,k*1.68,H-1.25,4.72,0x9fb2bd);
    const tl=spec.ax?.9:2.1,tz2=spec.ax?2.3:1.72;b.box(.34,.62,tl,k*1.02,.92,tz2,k>0?0x33383c:0x2a2e32);c.cyl(.33,.33,tl*.72,18,k*1.02,.86,tz2+.03,0xd4d9dc,q);
    b.box(.55,.08,1.5,k*1.0,1.12,0,dark).box(.55,.5,.06,k*1.0,.9,-.78,dark).box(.14,.24,6,k*.42,.86,1.35,0x2b2f33)}
  b.box(1.1,.12,1.1,0,1.14,.4,0x3a3f44).box(.8,.05,.9,0,1.22,.35,0x141618).box(2.3,.18,.12,0,.72,-1.02,dark);c.cyl(.09,.09,2.1,10,.98,2.35,2.44,0xdfe3e5);b.box(1.7,1.3,.2,0,1.6,2.52,0x1b1f22);
  // Rüzgârlık
  const d=new THREE.Shape();d.moveTo(2.75,H);d.lineTo(2.75,H+.42);d.quadraticCurveTo(3.6,H+.4,4.2,H);const dg=new THREE.ExtrudeGeometry(d,{depth:1.9,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2});dg.rotateY(-q);dg.translate(.95,0,0);const dm=new THREE.Mesh(dg,cm);dm.castShadow=true;ext.add(dm);
  // Şerit süs ya da kaplama
  if(mods.skin)skinDecal(ext,H,mods.skin);else for(const k of [1,-1])b.box(.02,.12,2.2,k*1.258,1.98,3.85,0xf1ede4).box(.02,.05,2.2,k*1.258,1.85,3.85,0xf1ede4);
  if(mods.guard){c.cyl(.05,.05,2,10,0,.86,5.42,0xdfe3e5,0,0,q).cyl(.05,.05,2,10,0,1.35,5.42,0xdfe3e5,0,0,q);for(const x of [-.8,0,.8])c.cyl(.04,.04,.9,8,x,1.05,5.42,0xdfe3e5)}
  const add=(bb,m)=>{const o=bb.mesh(m);ext.add(o);return o};
  const lh=new Batch(),lt=new Batch(),lr=new Batch(),bl=new Batch(),br=new Batch(),am=new Batch();for(const k of [1,-1]){if(F===1)lh.cyl(.17,.17,.06,20,k*.98,1.1,5.22,0xffffff,q);else if(F===3)lh.box(.62,.06,.08,k*.84,1.3,5.18).box(.06,.5,.08,k*1.12,1.5,5.18);else if(F===4)lh.box(.34,.26,.08,k*.86,.98,5.56-.02);else lh.box(.46,F===2?.28:.2,.08,k*.98,1.02,5.18);lh.box(.2,.1,.06,k*.98,.62,5.27);lt.box(.34,.16,.05,k*.9,.74,-1.1);lr.box(.12,.12,.05,k*.62,.74,-1.1);(k>0?bl:br).box(.12,.2,.1,k*1.24,1.02,5.12).box(.05,.1,.18,k*1.27,1.35,4.75).box(.1,.16,.05,k*1.13,.74,-1.1);for(const x of [.35,.95])am.box(.14,.06,.06,k*x,H-.02,4.42)}
  ext.add(lampM(lh,mat.head),lampM(lt,mat.tail),lampM(lr,mat.rev),lampM(bl,mat.blinkL),lampM(br,mat.blinkR),lampM(am,mat.amber));
  if(mods.ledbar){b.box(1.9,.2,.16,0,H+.2,4.12,0x111315);const e=new Batch();for(let i=0;i<8;i++)e.box(.19,.13,.05,-.8+i*.228,H+.2,4.22);ext.add(lampM(e,mat.extra))}
  if(mods.beacon){const e=new Batch();for(const k of [1,-1])e.cyl(.11,.13,.22,10,k*.95,H+.16,3.7);ext.add(lampM(e,mat.beacon))}
  extras(mods,{b,c,H,q,lh,ext,cm,g});
  add(b,mat.vc);add(c,mat.chrome);
  // Plaka
  {const t=canvasTex(256,56,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#0b4c9e';x.fillRect(0,0,26,h);x.strokeStyle='#111';x.lineWidth=4;x.strokeRect(2,2,w-4,h-4);x.fillStyle='#111';x.textAlign='center';x.textBaseline='middle';fitText(x,mods.plate||'35 UZN 01',142,31,205,44)}),m=new THREE.MeshLambertMaterial({map:t});for(const [y,z,r] of [[.62,5.335,0],[.92,-1.14,Math.PI]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.66,.145),m);p.position.set(0,y,z);p.rotation.y=r;ext.add(p)}}
  // Tekerlekler
  const wheels=[],front=[];for(const k of [1,-1]){const f=new THREE.Group(),w=wheel(.52,.32);w.scale.x=k;f.position.set(k*1.03,.52,3.7);f.add(w);g.add(f);front.push(f);wheels.push(w);const r=wheel(.52,.29,true);r.scale.x=k;r.position.set(k*1.05,.52,0);g.add(r);wheels.push(r);if(spec.ax){const a=wheel(.52,.29,true);a.scale.x=k;a.position.set(k*1.05,.52,1.22);g.add(a);wheels.push(a)}}
  // --- Kabin içi ---
  const it=new THREE.Group();it.visible=false;g.add(it);const i=new Batch(),dk=0x2c2e31,md=0x4b463f,lt2=0xb9b1a3,fy=1.35;
  i.box(2.4,.06,2.3,0,fy,3.7,0x26282a).box(2.4,.75,.55,0,1.72,4.72,dk).box(2.42,.07,.72,0,2.1,4.7,0x1d1f21).box(.9,.42,.24,.62,2.27,4.51,dk,-.3).box(.75,.62,.24,-.12,1.86,4.4,md,-.15);
  for(const k of [1,-1]){i.box(.08,.75,2.2,k*1.2,1.72,3.8,md).box(.09,.06,1.5,k*1.18,2.1,4,0x1d1f21).box(.09,1.45,.1,k*1.17,2.75,4.72,lt2,-.26).box(.08,1.45,.14,k*1.19,2.75,3.3,lt2)}
  i.box(2.4,.1,2.1,0,H-.12,3.7,lt2).box(2.4,.34,.4,0,H-.32,4.4,lt2,.15).box(2.4,2.4,.08,0,2.6,2.75,0x6c665c);
  for(const k of [1,-1])i.box(.58,.16,.6,k*.62,1.82,3.5,0x3a332d).box(.56,.85,.16,k*.62,2.25,3.18,0x3a332d,-.12).box(.34,.26,.12,k*.62,2.78,3.1,0x3a332d);
  if(mods.pennant)for(let k=0;k<9;k++)i.box(.13,.18,.01,-1+k*.25,H-.56,4.56,[0xc8102e,0xf4f2ec,0xe2b007][k%3]);
  if(mods.figure)i.cyl(.05,.07,.1,10,-.55,2.18,4.75,0xb8742f).add(new THREE.SphereGeometry(.055,10,8),-.55,2.28,4.75,0xd9a066).box(.02,.07,.02,-.52,2.35,4.75,0x7a4a22).box(.02,.07,.02,-.58,2.35,4.75,0x7a4a22);
  if(mods.plant)i.cyl(.07,.05,.11,10,-.9,2.19,4.72,0xc46a3f).add(new THREE.IcosahedronGeometry(.1,0),-.9,2.32,4.72,0x5f8a3a);
  insides(mods,i,H,it);
  it.add(i.mesh(mat.vc,false));
  const sw=new THREE.Group(),w=new Batch();w.add(new THREE.TorusGeometry(.24,.02,8,36),0,0,0,0x141516).cyl(.075,.075,.05,16,0,0,0,0x24272a,q).box(.42,.035,.02,0,-.01,0,0x24272a).box(.035,.2,.02,0,-.12,0,0x24272a);sw.add(w.mesh(mat.vc,false));const sp=new THREE.Group();sp.position.set(.62,2.08,4.08);sp.rotation.x=.55;sp.add(sw);it.add(sp);
  const dc=document.createElement('canvas');dc.width=640;dc.height=240;const dt=new THREE.CanvasTexture(dc);dt.colorSpace=THREE.SRGBColorSpace;const dash=new THREE.Mesh(new THREE.PlaneGeometry(.78,.3),new THREE.MeshBasicMaterial({map:dt}));dash.position.set(.62,2.31,4.36);dash.rotation.set(-.3,Math.PI,0,'YXZ');it.add(dash);
  const wip=[];for(const x of [.95,-.1]){const p=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(.025,.95,.015),new THREE.MeshBasicMaterial({color:0x0c0d0e}));m.position.y=.475;p.add(m);p.position.set(x,2.14,5.0);p.rotation.order='YXZ';p.rotation.x=-.26;it.add(p);wip.push(p)}
  // Aynalar
  const gc=document.createElement('canvas');gc.width=400;gc.height=280;const gt=new THREE.CanvasTexture(gc);gt.colorSpace=THREE.SRGBColorSpace;const gps=new THREE.Group();{const p=new THREE.Mesh(new THREE.PlaneGeometry(.4,.28),new THREE.MeshBasicMaterial({map:gt}));p.position.z=-.014;p.rotation.y=Math.PI;const f=new THREE.Mesh(new THREE.BoxGeometry(.43,.31,.024),new THREE.MeshLambertMaterial({color:0x14171a})),l=new THREE.Mesh(new THREE.CylinderGeometry(.015,.02,.22,8),f.material);l.position.set(0,-.22,.02);gps.add(p,f,l)}gps.position.set(.03,2.56,4.3);gps.rotation.set(.1,-.42,0,'YXZ');it.add(gps);
  const mir=[];for(const k of [1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.3,.66),new THREE.MeshBasicMaterial({color:0xffffff}));m.position.set(k*1.52,2.58,4.72);m.rotation.y=Math.PI+k*.42;const fr=new THREE.Mesh(new THREE.BoxGeometry(.36,.74,.05),mat.vc);fr.position.set(k*1.52+k*.012,2.58,4.75);fr.rotation.y=k*.42;it.add(m,fr);mir.push(m)}
  return{g,ext,it,wheels,front,sw,dash:{c:dc,g:dc.getContext('2d'),t:dt},gps:{c:gc,g:gc.getContext('2d'),t:gt,o:gps},wip,mir,paint:cm,H}}

// Dorse: orijin = kral pimi, arkası -z
export function buildTrailer(type,brand,company){const g=new THREE.Group(),b=new Batch(),c=new Batch(),q=Math.PI/2,B=BRANDS[brand]||BRANDS[0],S=new THREE.Group();g.add(S);
  const low=type==='lowbed';b.box(2.5,.16,13.6,0,1.26,-5.2,0x3a3f44).box(.16,.34,12.4,.45,1.05,-5.4,0x2b2f33).box(.16,.34,12.4,-.45,1.05,-5.4,0x2b2f33).box(.7,.9,.7,0,.75,-2.6,0x33383c).box(2.44,.12,.1,0,.6,-11.8,0x55595d);for(const k of [1,-1]){b.box(.12,.9,.12,k*.8,.8,-2.4,0x8a9094).box(.03,.55,6,k*1.2,.8,-5,brand===2?0xeef3f6:0x4a4f54).box(.3,.5,.03,k*.9,.62,-9.95,0x17191b)}
  const col=(B.c||['#e9e6df','#b8331f','#2a2d30']),paintTex=(w,h)=>canvasTex(1024,256,(x,W,HH)=>{const [a,b2,t]=col;x.fillStyle=type==='frigo'&&!B.c?'#f6f7f7':a;x.fillRect(0,0,W,HH);x.fillStyle=b2;if(brand===1){for(let i=-1;i<4;i++){x.beginPath();x.moveTo(700+i*70,0);x.lineTo(735+i*70,0);x.lineTo(655+i*70,HH);x.lineTo(620+i*70,HH);x.fill()}}else if(brand===2){x.beginPath();x.moveTo(0,HH);x.quadraticCurveTo(500,HH*.95,W,HH*.35);x.lineTo(W,HH);x.fill()}else if(brand===3){x.beginPath();x.moveTo(0,HH);x.lineTo(180,60);x.lineTo(290,170);x.lineTo(400,90);x.lineTo(560,HH);x.fill()}else{x.fillRect(0,HH*.8,W,HH*.2);x.fillRect(0,HH*.73,W,HH*.03)}
    x.fillStyle=brand===3?'#fff':t;x.textAlign='center';x.textBaseline='middle';fitText(x,company||'Uzun Yol Nakliyat',brand===3?730:brand===1?320:470,105,brand===1?560:480,92,900);if(type==='tente'){x.fillStyle='rgba(0,0,0,.07)';for(let i=0;i<34;i++)x.fillRect(i*31,0,4,HH);x.fillStyle='rgba(20,20,20,.55)';for(let i=0;i<34;i++)x.fillRect(i*31,HH-20,5,20)}
    if(B.c){x.font='700 24px Overpass, Arial';x.textAlign='right';x.fillText(B.name,W-24,HH-26)}},{aniso:8});
  if(type==='tente'||type==='frigo'){const t=paintTex(),sm=std(0xffffff,.6,.05,{map:t}),top=4.05,h=2.7,y=1.34+h/2;const base=type==='frigo'&&!B.c?0xf4f5f5:new THREE.Color(col[0]).getHex();const body=new Batch().box(2.5,h,13.5,0,y,-5.2,base);S.add(body.mesh(std(0xffffff,.55,.05,{vertexColors:true})));
    for(const k of [1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(13.44,h-.14),sm);m.position.set(k*1.262,y,-5.2);m.rotation.y=k*q;S.add(m)}
    b.box(2.56,.12,13.6,0,top,-5.2,0xc9ced1).box(2.56,.12,13.6,0,1.36,-5.2,0xc9ced1);for(const k of [1,-1]){b.box(.1,h,.1,k*1.22,y,1.52,0xc9ced1).box(.1,h,.1,k*1.22,y,-11.95,0xc9ced1);for(const x of [.35,.75])c.cyl(.025,.025,h-.2,6,k*x,y,-11.99,0xdfe3e5)}b.box(.04,h,.03,0,y,-11.96,0x55595d);
    if(type==='frigo')b.box(1.9,1.5,.55,0,3.1,1.72,0xe9ecee).box(1.6,.6,.06,0,3.35,2.02,0x33383c).box(1.2,.3,.06,0,2.7,2.02,0x9aa1a6)}
  else if(type==='tanker'){c.cyl(1.2,1.2,12.6,28,0,2.55,-5.2,0xe6eaec,q);for(const z of [.9,-3.2,-7.2,-11.3])c.cyl(1.24,1.24,.12,28,0,2.55,z,0xb9c0c4,q);b.box(.7,.08,11,0,3.78,-5.2,0x4a4f54);for(const z of [-2,-5.2,-8.4])b.cyl(.3,.3,.25,12,0,3.86,z,0x33383c);const t=paintTex(),m=std(0xffffff,.5,.1,{map:t});for(const k of [1,-1]){const s=new THREE.Mesh(new THREE.CylinderGeometry(1.215,1.215,7.5,16,1,true,-.42,.84),m);s.geometry.rotateZ(q);s.geometry.rotateX(0);
      // etiket yayı: yana çevir
      const u=s.geometry.attributes.uv;for(let i=0;i<u.count;i++){const X=u.getX(i),Y=u.getY(i);u.setXY(i,k>0?1-Y:1-Y,X)}s.position.set(0,2.55,-5.2);s.rotation.y=k*q;s.geometry.computeBoundingSphere();S.add(s)}}
  else if(type==='konteyner'){const cc=B.c?new THREE.Color(col[0]).getHex():0x1f6f8b;b.box(2.44,2.6,12.2,0,2.66,-5.4,cc);for(let i=0;i<38;i++)for(const k of [1,-1])b.box(.05,2.3,.15,k*1.24,2.66,.5-i*.31,cc);const m=std(0xffffff,.7,0,{map:paintTex()});for(const k of [1,-1]){const s=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.5),m);s.position.set(k*1.275,2.9,-5.4);s.rotation.y=k*q;S.add(s)}}
  else if(type==='tomruk'){for(const z of [-.2,-4,-7.5,-11])for(const k of [1,-1])b.box(.12,2.1,.14,k*1.2,2.4,z,0x55595d);S.load=[];const L=[[-.85,0],[-.28,0],[.28,0],[.85,0],[-.57,1],[0,1],[.57,1],[-.85,2],[-.28,2],[.28,2],[.85,2],[-.3,3],[.3,3]];L.forEach(([x,r],i)=>{const lg=new Batch().cyl(.28,.26,12,9,0,0,0,[0x7a5638,0x6b4a30,0x8a6443][i%3],q).cyl(.255,.255,12.05,9,0,0,0,0xd2a971,q).mesh(mat.vc);lg.position.set(x,1.65+r*.5,-5.4);S.add(lg);S.load.push(lg)})}
  else if(type==='damper'){const bed=new THREE.Group(),d=new Batch(),cc=B.c?new THREE.Color(col[0]).getHex():0xb8331f;bed.position.set(0,1.4,-11.6);d.box(2.4,.12,12,0,.06,6,0x55595d).box(2.4,1.7,.1,0,.9,12,cc).box(2.4,1.7,.1,0,.9,0,cc);for(const k of [1,-1]){d.box(.1,1.7,12,k*1.2,.9,6,cc).box(.16,.14,12.1,k*1.22,1.78,6,0x2b2f33);for(let i=0;i<9;i++)d.box(.1,1.6,.14,k*1.28,.9,.4+i*1.4,cc)}bed.add(d.mesh(mat.vc));
    const pile=new THREE.Group(),pb=new Batch();for(let i=0;i<4;i++)pb.add(new THREE.ConeGeometry(1.75,1.35,9),0,1.75,1.7+i*2.85,[0xb59a6b,0xa88d5f][i%2],0,i,0);pb.box(2.28,1.2,11.8,0,.7,6,0xa88d5f);const pm=pb.mesh(mat.vc);pm.scale.x=.72;const pg=new Batch().box(2.28,1.1,11.8,0,.6,6,0xa88d5f).mesh(mat.vc);pile.add(pm,pg);bed.add(pile);S.add(bed);S.bed=bed;S.pile=pile;S.traverse;const m=std(0xffffff,.6,0,{map:paintTex()});for(const k of [1,-1]){const s=new THREE.Mesh(new THREE.PlaneGeometry(6,1.45),m);s.position.set(k*1.36,.9,6);s.rotation.y=k*q;bed.add(s)}}
  else{ // Ağır yük: ekskavatör ya da trafo
    b.box(2.7,.1,11,0,1.38,-5.6,0x6b4a30);if(company==='trafo'){b.box(2.3,2.2,5,0,2.55,-5.6,0x7f8c8f);for(let i=0;i<9;i++)for(const k of [1,-1])b.box(.35,1.8,.1,k*1.3,2.5,-3.6-i*.5,0x6c797c);for(const x of [-.6,0,.6])b.cyl(.09,.16,.9,8,x,4.05,-5.6,0x9a5a35)}
    else{for(const k of [1,-1])b.box(.55,.85,4,k*1,1.85,-7,0x24272a).cyl(.42,.42,.56,14,k*1,1.85,-5,0x24272a,0,0,q).cyl(.42,.42,.56,14,k*1,1.85,-9,0x24272a,0,0,q);b.box(2.4,1.1,2.8,0,2.9,-7.4,0xe2a312).box(1,1.4,1.4,.65,3.5,-6.2,0x24343c).box(.4,.45,4.4,-.3,3.4,-3.9,0xe2a312,.3).box(.35,.4,2.6,-.3,2.6,-1.4,0xe2a312,1.1).box(1,.8,.8,-.3,1.85,-.9,0x3a3f44)}
    b.box(2.2,.35,.05,0,1.05,-12.05,0xe2b007)}
  S.add(b.mesh(mat.vc));if(c.p.length)S.add(c.mesh(mat.chrome));
  const lt=new Batch(),bl=new Batch(),br=new Batch(),am=new Batch(),rv=new Batch();for(const k of [1,-1]){lt.box(.4,.16,.05,k*.8,.86,-12.02);rv.box(.12,.14,.05,k*.45,.86,-12.02);(k>0?bl:br).box(.16,.16,.05,k*1.1,.86,-12.02);for(let i=0;i<5;i++)am.box(.03,.06,.14,k*1.27,1.24,.8-i*2.8)}S.add(lampM(lt,mat.tail),lampM(bl,mat.blinkL),lampM(br,mat.blinkR),lampM(am,mat.amber),lampM(rv,mat.rev));
  const wheels=[];for(const z of [-6.6,-7.9,-9.2])for(const k of [1,-1]){const w=wheel(.5,.36);w.scale.x=k;w.position.set(k*1.03,.5,z);g.add(w);wheels.push(w)}
  // f: 0 boş, 1 dolu. Boşaltırken damper kalkar.
  const setLoad=(f,dump)=>{if(S.load)S.load.forEach((l,i)=>{const t=Math.min(1,Math.max(0,f*S.load.length-i));l.visible=t>0;l.position.y=l.userData.y??=l.position.y;l.position.y+=(1-t)*3.2});if(S.pile){S.pile.visible=f>.02;S.pile.scale.y=Math.max(.02,f);S.bed.rotation.x=dump?-Math.sin(Math.min(1,(1-f)*1.6)*Math.PI*.5)*.72:0}};
  return{g,S,wheels,setLoad}}

// --- Şehirler arası otobüs ---
export function buildBus(paint){const t=buildTruck(TRUCKS[0],paint),g=new THREE.Group(),ext=new THREE.Group(),q=Math.PI/2,cm=std(paint,.3,.25),b=new Batch(),gl=new Batch(),w=2.5;g.add(ext);
  const s=new THREE.Shape();s.moveTo(-3.2,.55);s.lineTo(-3.25,3.3);s.quadraticCurveTo(-3.2,3.62,-2.9,3.65);s.lineTo(8,3.68);s.quadraticCurveTo(8.7,3.6,8.85,2.9);s.lineTo(9.05,1.5);s.lineTo(9.05,.45);s.lineTo(6.9,.45);s.absarc(6.1,.5,.72,0,Math.PI);s.lineTo(.72,.5);s.absarc(0,.5,.72,0,Math.PI);s.lineTo(-3.2,.55);const e=new THREE.ExtrudeGeometry(s,{depth:2.38,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:3});e.rotateY(-q);e.translate(1.19,0,0);const body=new THREE.Mesh(e,cm);body.castShadow=true;ext.add(body);
  for(const k of [1,-1]){const x=k*1.262,A=[x,1.75,-2.9],B=[x,1.75,8.1],C=[x,3.05,7.95],D=[x,3.05,-2.9];k>0?gl.quad(B,A,D,C,0xffffff):gl.quad(A,B,C,D,0xffffff);for(let i=0;i<7;i++)b.box(.03,1.3,.07,k*1.265,2.4,-1.6+i*1.45,0x101315);b.box(.02,.28,11.4,k*1.262,1.35,2.6,0xf4f2ec).box(.5,.08,.08,k*1.2,3.2,9.1,0x1b1d1f).box(.24,.6,.16,k*1.42,2.85,9.1,0x1b1d1f)}
  gl.quad([-1.14,1.55,9.12],[1.14,1.55,9.12],[1.1,3.1,8.9],[-1.1,3.1,8.9],0xffffff).quad([.95,2.2,-3.33],[-.95,2.2,-3.33],[-.95,3.1,-3.33],[.95,3.1,-3.33],0xffffff);ext.add(lampM(gl,mat.glass));
  b.box(1.5,.3,.06,0,.8,9.13,0x1b1d1f).box(2.1,.35,.05,0,3.36,8.85,0x0f1214).box(1.6,.5,.05,0,1.2,-3.33,0x23272b);ext.add(b.mesh(mat.vc));const lh=new Batch(),lt=new Batch(),bl=new Batch(),br=new Batch(),rv=new Batch();for(const k of [1,-1]){lh.box(.4,.18,.06,k*.95,.82,9.14);lt.box(.2,.6,.05,k*1.05,1.3,-3.33);rv.box(.15,.12,.05,k*.6,.75,-3.33);(k>0?bl:br).box(.12,.16,.06,k*1.18,1.05,9.13).box(.2,.16,.05,k*1.05,.85,-3.33)}ext.add(lampM(lh,mat.head),lampM(lt,mat.tail),lampM(bl,mat.blinkL),lampM(br,mat.blinkR),lampM(rv,mat.rev));
  const wheels=[],front=[];for(const k of [1,-1]){const f=new THREE.Group(),a=wheel(.5,.32);a.scale.x=k;f.position.set(k*1.03,.5,6.1);f.add(a);g.add(f);front.push(f);wheels.push(a);const r=wheel(.5,.3,true);r.scale.x=k;r.position.set(k*1.05,.5,0);g.add(r);wheels.push(r)}
  t.it.position.set(0,-.12,4);g.add(t.it);return{...t,g,ext,wheels,front,paint:cm,H:3.5,bus:true}}
export const person=c=>new Batch().cyl(.17,.2,.75,7,0,.95,0,c).box(.3,.6,.18,0,.3,0,0x2b3036).add(new THREE.SphereGeometry(.13,8,6),0,1.5,0,0xd9a37c).mesh(mat.vc);

// --- Trafik araçları: [gövde, ışık] geometrileri; gövde beyaz = örnek rengi ---
export function trafficGeos(){const q=Math.PI/2,W=0xffffff,G=0x1b2730,T=0x17181a,prof=(pts,w,b,c=W,bev=.06)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new THREE.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:2});g.rotateY(-q);b.add(g,w/2-bev,0,0,c)};
  const wh=(b,r,zs,x)=>{for(const z of zs)for(const k of [1,-1])b.cyl(r,r,.24,12,k*x,r,z,T,0,0,q).cyl(r*.55,r*.55,.26,10,k*x,r,z,0xaab0b4,0,0,q)},lights=(w,zf,zr,yf,yr)=>{const l=new Batch();for(const k of [1,-1])l.box(.36,.14,.06,k*(w/2-.28),yf,zf,0xfff2d0).box(.3,.14,.06,k*(w/2-.25),yr,zr,0xe01a16);return l.geo()};
  const car=(wagon)=>{const b=new Batch();prof([[-2.1,.35],[-2.15,.85],[wagon?-2.1:-1.75,.95],[1.05,.92],[2.05,.74],[2.15,.35]],1.78,b);prof(wagon?[[-2.02,.92],[-1.85,1.44],[.1,1.46],[1,.92]]:[[-1.7,.92],[-1.05,1.4],[.1,1.42],[1,.92]],1.56,b);const g2=new Batch();b.box(1.68,.36,wagon?2.5:1.9,0,1.16,wagon?-.62:-.45,G).quad([-.7,.99,1.02],[.7,.99,1.02],[.62,1.4,.24],[-.62,1.4,.24],G).box(1.2,.16,.05,0,.55,2.2,T).box(1.7,.12,.1,0,.36,2.12,T).box(1.7,.12,.1,0,.36,-2.12,T);if(!wagon)b.quad([.66,.98,-1.76],[-.66,.98,-1.76],[-.6,1.38,-1.2],[.6,1.38,-1.2],G);wh(b,.33,[1.32,-1.3],.8);return[b.geo(),lights(1.78,2.2,-2.2,.68,.76)]};
  const van=()=>{const b=new Batch();prof([[-2.7,.45],[-2.7,2.3],[1.2,2.35],[1.75,1.35],[2.55,1.1],[2.65,.45]],1.95,b);b.quad([-.85,1.42,1.8],[.85,1.42,1.8],[.8,2.2,1.38],[-.8,2.2,1.38],G).box(1.99,.6,.9,0,1.7,.75,G).box(1.5,.25,.05,0,.75,2.73,T);wh(b,.37,[1.75,-1.7],.88);return[b.geo(),lights(1.95,2.72,-2.77,.95,1.1)]};
  const lorry=()=>{const b=new Batch();prof([[2.6,.6],[2.6,2.9],[4.3,2.9],[4.65,1.8],[4.7,.6]],2.4,b);b.quad([-1,1.85,4.72],[1,1.85,4.72],[.95,2.7,4.43],[-.95,2.7,4.43],G).box(2.44,.7,.8,0,2.2,3.7,G).box(2.5,2.6,8,0,2.35,-1.7,0xe8e5dd).box(2.52,.5,8.02,0,1.4,-1.7,W).box(1,.3,10,0,.8,-.6,0x2b2f33).box(1.8,.5,.06,0,1.2,4.76,T).box(2.4,.3,.3,0,.6,4.65,T);wh(b,.5,[3.6,-3,-4.3],1.05);return[b.geo(),lights(2.4,4.82,-5.75,1,.9)]};
  const bus=()=>{const b=new Batch();prof([[-5.9,.4],[-5.9,3.1],[5.5,3.15],[5.85,2.6],[6,1.2],[6,.4]],2.5,b);b.box(2.54,1.05,10.6,0,2.3,-.1,G).quad([-1.1,1.4,6.08],[1.1,1.4,6.08],[1.1,2.75,5.9],[-1.1,2.75,5.9],G).box(1.9,.7,.05,0,2.2,-5.99,G);for(let i=0;i<7;i++)b.box(2.56,1.06,.1,0,2.3,-4.6+i*1.55,W);wh(b,.5,[3.9,-3.4],1.08);return[b.geo(),lights(2.5,6.09,-6.0,.8,.9)]};
  return[car(0),car(1),van(),lorry(),bus()]}
export const TLEN=[4.4,4.4,5.4,10.5,12];
export const cone=()=>new Batch().cyl(.03,.17,.62,8,0,.34,0,0xe8581c).cyl(.08,.115,.14,8,0,.38,0,0xf6f3ea).box(.42,.05,.42,0,.03,0,0x26282a);
