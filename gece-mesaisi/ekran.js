// Oyunun kullandığı alan. Video için boş yer açılınca gövde küçülür, her şey bu ölçülere bakar
export const EK={x:0,y:0,w:innerWidth,h:innerHeight};
export function olc(){const r=document.body.getBoundingClientRect();EK.x=r.left;EK.y=r.top;EK.w=Math.round(r.width)||innerWidth;EK.h=Math.round(r.height)||innerHeight;const k=document.documentElement;k.style.setProperty('--vw',EK.w/100+'px');k.classList.toggle('dar',innerWidth>innerHeight&&EK.w<700&&k.classList.contains('bos'))}
// yer: '' kapalı, 'sol' ya da 'sag' (dik tutunca hep üstte), boy: 0..1
export function bosYer(yer,boy=.3){const k=document.documentElement;let b=document.getElementById('bosyer');k.classList.toggle('bos',!!yer);k.classList.toggle('bsol',yer==='sol');k.classList.toggle('bsag',yer==='sag');k.style.setProperty('--by',Math.round(190+boy*150)+'px');if(yer&&!b){b=document.createElement('div');b.id='bosyer';b.innerHTML='<span>Videoyu buraya sürükle</span>';k.append(b)}if(!yer)b?.remove();dispatchEvent(new Event('resize'))}
addEventListener('resize',olc);olc();
