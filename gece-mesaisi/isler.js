// İşler, aletler ve kayıt
import {GAN} from './yerler.js';
// Eve alınan eşyalar: [model, yükseklik], oda içindeki yeri, çarpışma yarıçapı
export const EVES={
  sarkac:{ad:'Sarkaçlı saat',model:'sarkacsaat',fiyat:14000,acik:'Salonda ağır ağır tıklar.',oda:'salon',x:1.62,z:.26,m:[['sarkacsaat',0]],b:.22},
  eames:{ad:'Deri dinlenme koltuğu',model:'eames',fiyat:24000,acik:'Salonda televizyonun karşısına.',oda:'salon',x:4.75,z:3.5,rot:-2.5,m:[['eames',0]],b:.42},
  bitki:{ad:'Büyük saksı bitkisi',model:'evbitki',fiyat:4000,acik:'Yatak odasının köşesine.',oda:'yatak',x:.45,z:3.75,m:[['evbitki',0]],b:.2},
  bust:{ad:'Taş büst',model:'mermerbust',fiyat:30000,acik:'Ayaklı kaidesiyle yatak odana.',oda:'yatak',x:1.0,z:.42,m:[['kaide',0],['mermerbust',.6]],b:.27},
  kahve:{ad:'Espresso makinesi',model:'kahve',fiyat:9000,acik:'Mutfak tezgâhına.',oda:'mutfak',x:1.02,z:.3,m:[['kahve',.9]]}
};
// Yedi kedi: her iş yerinde saklı bir biblo. [oda, x, yükseklik, z, yön, ipucu, renk, pürüz, metal]
export const KEDI={
  cinar:['kiler',.4,.86,.42,.7,'Çınar Sokak: Çamaşır kokusunu sever.',[240,186,74],.24,.2],
  pasaj:['atolye',.3,1.33,1.5,1.5,'Altınoluk Pasajı: Usta çalışırken dolaptan bakar.',[214,120,70],.26,.2],
  liman:['antrepo',14.6,.99,.8,.2,'Liman: Bir sandığın üstünde, köşede üşüyor.',[70,150,112],.2,0],
  villa:['mutfak',.72,1.8,.5,.5,'Yalıtepe: Buzdolabının tepesine çıkmış.',[52,98,176],.15,0],
  mezat:['kulis',2.4,.99,.72,-.2,'Haliç Mezat: Perde arkasında satılmayı bekliyor.',[168,40,34],.18,0],
  muze:['depo',5.2,.99,6.6,2.8,'Boğaz Müzesi: Sergiye çıkamamış, depoda kalmış.',[52,50,56],.14,.1],
  banka:['arsiv',.3,1.33,3.8,1.5,'Anadolu Bankası: Eski dosyaların bekçisi.',[238,230,212],.22,0]};
export const KEDI_ODUL=150000;
export const ALET={
  maymuncuk:{ad:'Maymuncuk seti',model:'maymuncuk',fiyat:0,acik:'Kilitleri sessizce açar.',ilk:1},
  set2:{ad:'Usta işi maymuncuk',model:'maymuncuk',fiyat:26000,acik:'Pimler daha yavaş düşer, tolerans artar.'},
  ayakkabi:{ad:'Kauçuk tabanlı ayakkabı',model:null,ikon:'ayak',fiyat:18000,acik:'Adım sesi yarıya iner.'},
  canta:{ad:'Büyük spor çanta',model:'canta',fiyat:22000,acik:'14 kilo yerine 24 kilo taşırsın.'},
  levye:{ad:'Levye',model:'levye',fiyat:9000,acik:'Kilitli kapıyı ve vitrini zorla açar. Çok ses çıkarır.'},
  mama:{ad:'Köpek maması (3’lü)',model:'mamakabi',fiyat:2500,acik:'Bekçi köpeğini susturur.',adet:3},
  sprey:{ad:'Uyku spreyi (2’li)',model:null,ikon:'sprey',fiyat:12000,acik:'Yüzüne sıkınca bir dakika uyutur, kovalarken bile.',adet:2},
  cam:{ad:'Elmas cam kesici',model:'camkesici',fiyat:34000,acik:'Büyük camlarda sessizce delik açar.'},
  stetoskop:{ad:'Stetoskop',model:null,ikon:'stetoskop',fiyat:42000,acik:'Kasanın doğru numarasında iğne titrer.'},
  sinyal:{ad:'Sinyal kesici',model:'telsiz',fiyat:58000,acik:'Bekçinin telsizini 20 saniye susturur.'},
  motor:{ad:'Minibüs: turbo motor',model:null,ikon:'motor',fiyat:65000,acik:'Daha çabuk hızlanır, son hızı artar.'},
  plaka:{ad:'Sahte plaka',model:null,ikon:'plaka',fiyat:30000,acik:'Polis seni daha çabuk unutur.'},
  gozluk:{ad:'Gece görüş gözlüğü',model:null,ikon:'gozluk',fiyat:120000,acik:'Karanlıkta fenersiz görürsün.'}
};
export const IS=[
  {yer:'cinar',ad:'Çınar Sokak 14',semt:'Bağlar',zor:1,once:0,odul:12000,sen:'yatak',kimden:'Tuncay',
    msg:'Kemal Bey evde tek başına. Uykusu ağır ama bir saatte bir mutfağa iniyor. Çalışma odasında küçük bir kasa var.',
    hedef:'Çalışma odasındaki kasayı boşalt',kod:'kasa:calisma',ipucu:['Mutfağın penceresi açık kalıyor.','Kilerin arka kapısı kolay kilit.','Uyuyan adamın yanından çömelerek geç.']},
  {yer:'pasaj',ad:'Altınoluk Pasajı',semt:'Çarşı',zor:2,once:1,odul:28000,kimden:'Tuncay',
    msg:'Kuyumcunun arkasındaki atölyede çelik kasa var. Bir bekçi, iki kamera. Sigorta kutusu bekçinin odasında.',
    hedef:'Atölyedeki kasayı boşalt',kod:'kasa:atolye',ipucu:['Bekçi odadan çıkınca ekrandan kameraları kapat.','Tezgâh camını kırmak yerine kilidini aç.']},
  {yer:'liman',ad:'Liman Antreposu',semt:'Liman',zor:2,once:2,odul:40000,kimden:'Tuncay',
    msg:'Gümrüğün el koyduğu dizüstüler antrepoda bekliyor. Kilitli bölme kartla açılıyor, kart bekçi odasında. Biri içeride biri avluda iki bekçi geziyor.',
    hedef:'Gümrük bölmesinden 4 dizüstü al',kod:'gan:laptop:4',ipucu:['Konteynerlerin arkasından dolaş.','Soyunma odasının kilidi kolay açılır.','Rafların arası karanlık, çömelerek geç.']},
  {yer:'villa',ad:'Yalıtepe Villası',semt:'Yalıtepe',zor:3,once:3,odul:55000,kimden:'Nur',
    msg:'Koleksiyoncu Nejat Bey. Galeride altın çerçeveli bir tablo var, alıcısı hazır. Bahçede köpek, dışarıda bekçi.',
    hedef:'Altın çerçeveli tabloyu çal',kod:'gan:cerceve',ipucu:['Köpeğe mama at ya da uzak dur.','Salonun büyük camı cam kesiciyle açılır.','Kasanın şifresi çalışma masasında yazılı olabilir.']},
  {yer:'mezat',ad:'Haliç Mezat Evi',semt:'Sırtlar',zor:3,once:4,odul:75000,kimden:'Nur',
    msg:'Yarın satılacak eski bir keman var, bu gece emanet odasında duruyor. Oda kartı müdürün masasında, içeride gezen bir lazer dolaşıyor.',
    hedef:'Emanet odasından eski kemanı çal',kod:'gan:keman',ipucu:['Müdürün odasına arka bahçedeki pencereden girilir.','Lazer yaklaşınca çömel.','Kasanın şifresi de müdürün masasında.']},
  {yer:'muze',ad:'Boğaz Müzesi',semt:'Sahil',zor:4,once:5,odul:90000,kimden:'Nur',
    msg:'Hazine odasındaki göktaşını istiyorlar. Lazerler güvenlik odasından ya da sigortadan kapanır. Üç bekçi var.',
    hedef:'Göktaşını çal',kod:'gan:meteor',ipucu:['Doğudaki depo kapısından girmek daha sessiz.','Lazerler elektrik kesilince söner ama bekçi sigortaya koşar.']},
  {yer:'banka',ad:'Anadolu Bankası',semt:'Merkez',zor:5,once:6,odul:250000,kimden:'Nur',
    msg:'Büyük iş. Kart müdürün masasında. Sunucu odasından kasa dairesinin kilidini düşür, sonra kadranı çöz.',
    hedef:'Kasa dairesinden 4 altın külçe al',kod:'gan:altin:4',ipucu:['Personel kapısı yandan girişe açılıyor.','Koridor lazerinin altından çömelerek geç.','Önce kart, sonra sunucu, en son kasa.']},
  {yer:'otel',ad:'Yakamoz Oteli',semt:'Sahil Yolu',zor:3,once:4,odul:80000,sen:'suit',kimden:'Tuncay',
    msg:'Kral dairesinde Nihat Bey kalıyor, karısına aldığı safir gerdanlık odasındaki kasada. Kapı kartla açılıyor, kart müdürün masasında. Adam uyurken içeri girmen lazım.',
    hedef:'Kral dairesindeki kasayı boşalt',kod:'kasa:suit',ipucu:['Arka taraftaki boş odanın penceresi açılıyor.','Çamaşırhanenin kapısı doğudan sokağa çıkar, sigorta da orada.','Kasanın numarası müdürün masasında yazıyor.','Koridorda kamera var, bekçi gelirse odalardaki dolaplara gir.']}
];
const AD='gececi-1',YENI=()=>({v:1,para:6000,kasa:0,gece:1,alet:{maymuncuk:1},adet:{mama:0,sprey:0},depo:[],isler:{},say:{is:0,kazanc:0,yakalan:0,temiz:0,gorul:0,km:0,polis:0,kasa:0,kilit:0},evim:{},kedi:{},boya:'yesil',ist:0,sip:-1,rol:[],ayar:{ses:1,muzik:.7,has:1,hedef:1,kalite:1,titre:1,parla:1,bos:'',bosb:.3},ogr:{},son:null});
export const K=(()=>{let k=YENI();try{const s=JSON.parse(localStorage.getItem(AD)||'null');if(s&&s.v===1){const y=YENI();k={...y,...s,say:{...y.say,...s.say},ayar:{...y.ayar,...s.ayar},alet:{...y.alet,...s.alet},adet:{...y.adet,...s.adet},evim:{...s.evim},kedi:{...s.kedi}}}}catch{}return k})();
export const yaz=()=>{try{localStorage.setItem(AD,JSON.stringify(K))}catch{}};
export const sifirla=()=>{const y=YENI();y.ayar=K.ayar;for(const k in K)delete K[k];Object.assign(K,y);yaz()};
export const yukle=d=>{if(!d||d.v!==1)return;for(const k in K)delete K[k];Object.assign(K,d)};
export const deger=l=>l.reduce((a,k)=>a+GAN[k][2],0);
export const kilo=l=>l.reduce((a,k)=>a+GAN[k][3],0);
export const tl=n=>Math.round(n).toLocaleString('tr-TR')+' ₺';
// Günün rağbeti: her gece bir tür çok, bir tür az eder
export const TUR={taki:['safir','kolsaati','cepsaat','elmas','yuzuk','bilezik','kolye'],sanat:['cerceve','mermer','klasik','bronz','aslan','heykel',...Array.from({length:16},(_,i)=>'r'+i)],antika:['keman','amfora','antikvazo','cin1','cin2','katana','kama','kilic','somsaat','daktilo','eskitel','gazmaske','mikroskop','fotomak','pirinc','meteor'],elektronik:['telefon','tablet','laptop','kulaklik','tv','hoparlor','kahve','mikser'],nakit:['para','nakit'],kulce:['altin','tahvil']};
export const TURAD={taki:'Takı ve saat',sanat:'Tablo ve heykel',antika:'Antika',elektronik:'Elektronik',nakit:'Nakit',kulce:'Külçe ve tahvil'};
export const turu=k=>Object.keys(TUR).find(t=>TUR[t].includes(k))||'antika';
export function ragbet(g){const T=['taki','sanat','antika','elektronik','kulce'],r=n=>{const s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s)},c=T[Math.floor(r(g)*5)],a=T.filter(t=>t!==c)[Math.floor(r(g+50)*4)];return{cok:c,az:a}}
export const kat=(k,g)=>{const t=turu(k),r=ragbet(g);return t==='nakit'?1:.62*(t===r.cok?1.35:t===r.az?.75:1)};
// Üç gecede bir yağmur yağar
// Gecenin iddiası: her gece her işe başka bir ek şart. d: durum {gorul,alarm,sure,parca,fener,sigorta,boz,bitis}
const SURE={cinar:5,pasaj:6,liman:7,villa:8,mezat:8,muze:9,banka:12,otel:8},PARCA={cinar:6,pasaj:7,liman:8,villa:9,mezat:9,muze:9,banka:9,otel:9};
const IDDIA=[
  y=>({k:'gorunme',ad:'Kimseye görünme',bozuldu:d=>d.gorul?'biri seni gördü':0}),
  y=>({k:'sure',ad:SURE[y]+' dakikada işi bitirip çık',bozuldu:d=>d.sure>SURE[y]*60?'süre doldu':0}),
  y=>({k:'fener',ad:'Fenerini hiç açma',bozuldu:d=>d.fener?'fenerini açtın':0}),
  y=>({k:'parca',ad:'En az '+PARCA[y]+' parça mal çıkar',bozuldu:d=>d.bitis&&d.parca<PARCA[y]?d.parca+' parça çıkardın':0}),
  y=>({k:'sigorta',ad:'Elektriğe dokunma',bozuldu:d=>d.sigorta?'elektriği kestin':0}),
  y=>({k:'boz',ad:'Hiç bozuk para atma, alarm çaldırma',bozuldu:d=>d.boz?'para attın':d.alarm?'alarm çaldı':0})];
export const iddia=(y,g=K.gece)=>{const n=IS.findIndex(i=>i.yer===y),L=y==='villa'?IDDIA.filter((_,i)=>i!==4):IDDIA,o=L[(g*7+n*2)%L.length](y);o.odul=Math.max(3000,Math.round(IS[n].odul*.3/500)*500);return o};
export const yagis=g=>g%3===2;
export const acikMi=i=>IS[i].once===0||Object.keys(K.isler).filter(y=>K.isler[y].bitti).length>=IS[i].once;

// Özel sipariş: iki gecede bir değişir, istenen mal bir kereliğine değerinin üstüne satılır
const SIP={cinar:['tv','laptop','fotomak','somsaat','kahve'],pasaj:['mikroskop','daktilo','eskitel','kolsaati','elmas'],villa:['cin1','cin2','bronz','aslan','mermer','r4','r8','r13'],muze:['amfora','katana','kilic','kama','r2','r6','r12','klasik'],banka:['r3','tahvil','aslan'],liman:['tv','eskitel','kahve'],mezat:['r7','r11','r15','r9','antikvazo','bronz'],otel:['tv','fotomak','somsaat','kama','laptop']};
export function siparis(){const n=Math.floor(K.gece/2),r=m=>{const s=Math.sin((n+1)*91.7+m*17.3)*24634.6345;return s-Math.floor(s)};if(K.sip===n)return null;const Y=IS.filter((i,j)=>acikMi(j)),i=Y[Math.floor(r(1)*Y.length)],L=SIP[i.yer],kod=L[Math.floor(r(2)*L.length)];return{n,kod,yer:i.yer,ad:i.ad,fiyat:Math.round(GAN[kod][2]*(1.35+.3*r(3))/500)*500,kalan:K.gece%2?1:2}}
