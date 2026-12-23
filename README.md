# Uzun Yol

Tarayıcıda çalışan, telefona uygun 3D tır oyunu. Yük taşı, şirketini büyüt, Hatay Dörtyol'un gerçek sokaklarında gez.

## Neler var

- 11 şehir, sınır kapıları, gişeler, köprü, tünel ve dinlenme tesisleri
- 12 tır, kişisel dorseler, kaplamalar, alt neon ve onlarca eklenti
- Birebir ölçekte Dörtyol: 13 mahalle, garajlar, mahalle işleri, halk otobüsü hatları, tren, altın portakallar
- Şirket, filo, kredi, görevler ve park yarışması

## Çalıştırma

Kurulum gerekmez, ama dosyayı çift tıklayarak açmak yetmez. Klasörde küçük bir sunucu başlat:

    python3 -m http.server 8000

Sonra tarayıcıda `http://localhost:8000` adresini aç. İnternet bağlantısı gerekir (three.js ve yazı tipi internetten gelir). Kayıt, tarayıcının içinde tutulur.

## Dosyalar

| Dosya | İş |
|---|---|
| `main.js` | Sürüş, görevler, kamera, ana döngü |
| `world.js` | Şehirler arası harita |
| `dortyol.js`, `dortyol-data.js`, `dortyol-uydu.jpg` | Dörtyol haritası |
| `can.js` | Dörtyol'da tren, yayalar, otobüs hatları |
| `models.js` | Tırlar, dorseler, eklentiler |
| `traffic.js` | Trafik ve yol olayları |
| `ui.js`, `phone.js`, `style.css` | Menüler, göstergeler, telefon |
| `data.js`, `audio.js`, `util.js` | Oyun verisi, ses, yardımcılar |

## Harita kaynakları

- Yollar ve binalar: © OpenStreetMap katkıcıları (ODbL), Overture Maps Foundation, TomTom, Microsoft
- Uydu görüntüsü: Copernicus Sentinel-2 verisi, 2 Ağustos 2026 (değiştirilmiş)

Bina yükseklikleri, yol genişlikleri, garajlar ve otobüs hatları oyuna göredir. Tır markaları ve şirketler hayalidir.
