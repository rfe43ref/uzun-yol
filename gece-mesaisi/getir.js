// Dosya getirici: bağlantı koparsa birkaç kez dener, olmazsa düğme çıkarıp dokunmayı bekler
let soran=null;
const sor=()=>soran=soran||new Promise(o=>{const d=document.createElement('button');d.className='bt y';d.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:99;min-height:56px';d.textContent='Bağlantı koptu. Yeniden dene';d.onclick=()=>{d.remove();soran=null;o()};document.body.append(d)});
export async function tekrar(f){for(let i=0;;i++){try{return await f()}catch(e){if(i%3===2)await sor();else await new Promise(r=>setTimeout(r,500+900*(i%3)))}}}
export const getir=(yol,tur='json')=>tekrar(async()=>{const r=await fetch(yol);if(!r.ok)throw Error(yol+' '+r.status);return tur==='json'?r.json():r.arrayBuffer()});
