# Tasarım

> Durum: Onay bekliyor · İlgili: [Kullanıcı akışları](03-kullanici-akislari.md), [Stitch promptları](05-stitch-promptlari.md)
>
> Bu doküman iki katmandan oluşur:
> - **Sabit ilkeler:** Hangi görsel yön seçilirse seçilsin geçerli olan kurallar. Şimdi yazıldı.
> - **🎨 Görsel yön:** Marka kişiliği, renk paleti, fontlar, köşe yarıçapı, ikon stili. Stitch'te üretilen 5 yönden **Gece Arcade** seçildi. Stitch bu yönü açık temada üretti. Renk, font, köşe, gölge ve ikon değerleri Figma'daki B1 Oyna taslağından aktarıldı. Marka kişiliği ve logo hâlâ açık.

## 1. Marka

### 1.1 Marka Kişiliği ve Ses Tonu

🎨 Marka kişiliği Stitch'te denenecek yönlerden biri seçilince belirlenecek.

**Sabit kurallar**
- Uygulamanın adı: **Swish** (2026-12-02 kararı; önceki çalışma adı Basket).
- Dil: Türkçe. Kullanıcıya **"sen"** diye hitap edilir.
- Metinler kısa ve eylem odaklıdır. Butonlar fiille başlar ("Oyna", "Düello gönder", "Lige katıl").
- Oyun sırasındaki sesli ve yazılı yönlendirmeler en fazla 4-5 kelimedir ("Şimdi sağ kanat, üçlük").
- Hata ve uyarı metinleri suçlamaz, ne yapılacağını söyler ("Üçlük çizgisini göremiyorum. Telefonu biraz sola çevir.").
- Kullanıcıya puan kaybettiren kararlar (ıska, ihlal) nedeniyle birlikte gösterilir ("Çizgiye bastın, sayılmadı").

### 1.2 Logo ve Uygulama İkonu

**Seçilen yön (2026-12-02): Düşen Nokta.** Küçük harf "swish", Space Grotesk Bold. i'nin noktası (yazı boyunun %20'si) siyah dikişli turuncu basketbol topu. Figma › Logo sayfası.

**Uygulama ikonu:** Doğrudan logo kullanılır: `#0B0B0F` zemin üstünde beyaz "swish" ve turuncu top (kullanıcı kararı). Kaynaklar Figma › Logo › "Uygulama ikonu · dışa aktarım" çerçevesinde.

**Sabit kurallar**
- Uygulama ikonu 1024×1024 kaynak dosyadan üretilir, küçük boyutta (29 pt) da tanınır kalır. İkonda logo yazısı kullanılır (2026-12-02 kararı; önceki kural "ikonda metin yok" idi).
- Logo, koyu ve açık zemin üzerinde tek renk sürümüyle de çalışır.
- Skor kartı görselinde (B13) logo ve indirme linki bulunur.

## 2. Renkler

**Karakter:** Neon turuncu ana renk, limon yeşili vurgu, keskin köşeler. Turuncu eylem ve marka için, limon başarı, onay ve düello için kullanılır.

**Palet**

- **Açık:** Figma'daki B1 taslağında kullanılan değerler.
- **Koyu:** Gece Arcade paletine dayanır. Figma'da "Color" koleksiyonunun Dark modu. B bölümünde dark kopyalarla uygulandı. Kontrast: `text/secondary` 6,9:1, `text/tertiary` 5,3:1 (`surface/raised` üstünde).
- **—:** Değer henüz yok. Bu token'ları kullanan ekranlar (oyun, sıralama, paywall) tasarlanınca atanacak.

| Grup | Token | Açık | Koyu (taslak) | Kullanım |
|---|---|---|---|---|
| Marka | `brand/primary` | `#FF5A1F` | `#FF5A1F` | Birincil buton, aktif sekme, vurgu çizgileri |
| | `brand/primary-on` | `#FFFFFF` | `#FFFFFF` | Turuncu zemin üzerindeki metin ve ikon |
| | `brand/secondary` | `#84CC16` | `#C6FF3D` | İkincil buton (Kabul et), düello vurgusu |
| | `brand/accent` | — | — | Boş (şimdilik gerek yok) |
| Yüzey | `surface/base` | `#F4F4F8` | `#0B0B0F` | Ekran zemini |
| | `surface/raised` | `#FFFFFF` | `#17171F` | Kartlar, satırlar, sekme çubuğu |
| | `surface/overlay` | — | — | Modal ve bottom sheet arkası |
| | `surface/hud` | `#0B0B0F` %72 | `#0B0B0F` %72 | Kamera üstü yarı saydam katman (B6-B11). Üzerinde beyaz metin |
| Metin | `text/primary` | `#0F172A` | `#FAFAFA` | Başlık ve gövde |
| | `text/secondary` | `#475569` | `#A1A1AA` | İkincil metin |
| | `text/disabled` | `#CBD5E1` | `#3F3F46` | Devre dışı öğeler |
| | `text/inverse` | `#FFFFFF` | `#0B0B0F` | `surface/inverse` ve `text/primary` zeminli öğelerin üstünde (seçili çip, avatar ikonu) |
| | `text/on-accent` | `#0F172A` | `#0F172A` | Açık vurgu zemini üstünde (limon buton, madalya rozeti, tamamlanan bölge). İki temada da koyu |
| Çizgi | `border/subtle` | `#E2E8F0` | `#2A2A35` | Kart ve satır kenarları |
| | `border/strong` | — | — | |
| Oyun anlamı (öneri) | `game/make` | `#C6FF3D` | `#C6FF3D` | Basket. Kamera üstünde, koyu zeminde. Yanında onay ikonu + "BASKET" |
| | `game/miss` | `#94A3B8` | `#94A3B8` | Iska. Gri, çarpı ikonu + "ISKA". Renk körlüğünde parlaklık farkıyla da ayrılır |
| | `game/invalid` | `#FF5A1F` | `#FF5A1F` | Sayılmadı / ihlal. Uyarı ikonu + nedeni ("Çizgiye bastın") |
| | `game/zone-active`, `game/zone-done` | — | — | Şimdilik Zone Marker'da `brand/primary` (sıradaki) ve `brand/secondary` (tamamlandı) kullanılıyor |
| Durum | `state/success` | `#3F6212` | `#C6FF3D` | Hedefe ulaşan skor, lig adı |
| | `state/warning`, `state/error`, `state/info` | — | — | |
| Sıralama (öneri) | `rank/gold` · `rank/silver` · `rank/bronze` | `#F5B301` · `#A8B3C2` · `#C9773B` | Aynı | İlk 3 rozeti. Üzerindeki rakam `text/on-accent` |
| | `rank/me` | → `brand/primary-subtle` | → `brand/primary-subtle` | Kendi satırın zemini |
| Premium | `premium/accent` | — | — | Paywall tasarlanınca |

**Taslakta kullanılan ek token'lar** (yukarıdaki yapıya eklenmesi önerilir)

| Önerilen token | Açık | Kullanım |
|---|---|---|
| `brand/primary-subtle` | `#FFF7ED` · koyu `#2A160E` | Turuncu ikon kutusu zemini |
| `brand/secondary-border` | `#65A30D` · koyu `#A3E635` | İkincil buton kenarı |
| `text/tertiary` | `#64748B` · koyu `#8B8B95` | Alt bilgi ("Dün · Orta Mesafe"), pasif sekme |
| `surface/sunken` | `#F1F5F9` · koyu `#202029` | İkon kutusu, istatistik kutusu, nötr etiket |
| `surface/inverse` | `#111118` · koyu `#E4E4E7` | Avatar zemini, düello kazanan bandı. Tanıtım bandı ve skor kartı temadan bağımsız hep koyu |

> Figma'daki "Color" değişken koleksiyonu bu adları birebir kullanır, önerilen ek token'lar da dahil. Web kod adı token adından türetilir: `brand/primary` → `var(--brand-primary)`.

**Kontrast kontrolü (açık tema)**

| Çift | Oran | Sonuç |
|---|---|---|
| `text/primary` / `surface/raised` | 17,9:1 | ✅ |
| `text/secondary` / `surface/raised` | 7,6:1 | ✅ |
| `text/tertiary` / `surface/raised` | 4,8:1 | ✅ |
| `text/tertiary` / `surface/base` | 4,3:1 | ⚠️ Normal metinde AA'nın biraz altında |
| `text/primary` / `brand/secondary` | 9,0:1 | ✅ |
| `state/success` / `surface/raised` | 7,1:1 | ✅ |
| `brand/primary-on` / `brand/primary` (beyaz / turuncu) | 3,1:1 | ❌ Yalnızca büyük metinde geçer (≥ 24 px ya da ≥ 18,7 px kalın). 15 px buton etiketi ve 13 px etiketler için yetersiz |
| `brand/primary` metin / `surface/raised` (turuncu "Başlat") | 3,1:1 | ❌ Aynı sorun |

**Karar (2026-11-19):** Turuncu `#FF5A1F` koyulaştırılmayacak. Kontrast sorunu açık. Kalan seçenek, turuncu zemin üzerinde koyu metin kullanmak (`#0F172A` ile 5,7:1). Koyu tema çalışmasıyla birlikte ele alınacak.

**Sabit kurallar**
- Her token'ın koyu ve açık tema için ayrı değeri vardır. Varsayılan tema **koyu**. Açık tema, sistem ayarına göre ya da ayarlardan seçilir.
- Oyun ekranları (B9-B11) her zaman koyu kalır ve tema seçiminden etkilenmez.
- Basket / ıska / geçersiz sonuçları yalnızca renkle değil, ikon, metin ve sesle de ayrılır (renk körlüğü).
- `game/make` ve `game/miss` renkleri kırmızı-yeşil renk körlüğünde de birbirinden ayırt edilebilir olmalıdır.
- Metin kontrastı en az WCAG AA: normal metin 4,5:1, büyük metin 3:1. Kamera üstü HUD metinleri en az 7:1 (gerçek bir kamera görüntüsü üzerinde test edilir).

## 3. Tipografi

**Font aileleri** (ikisi de Google Fonts'ta, SIL Open Font License)
- **Barlow Condensed:** Başlıklar, etiketler, butonlar, sayılar. Dar ve sportif, büyük harfle kullanılır.
- **Space Grotesk:** Gövde metni, isimler, alt bilgiler.

**Rol yapısı**

| Rol | Kullanım | Font · ağırlık | Boyut / satır | Harf aralığı · büyük harf | Notlar |
|---|---|---|---|---|---|
| `hud/score` | Oyun ekranında skor ve kalan süre | Barlow Condensed ExtraBold | 104 / 104 | 0 | Yatay 393 pt yükseklikte %26. Tabular (eşit genişlikli) rakamlar. Geri sayımda 200 pt |
| `hud/label` | Oyun ekranında bölge adı, kalan şut | Barlow Condensed Bold | 32 / 36 | %2 · BÜYÜK | Yatay 393 pt yükseklikte %8 |
| `display` | Sonuç skoru, tanıtım başlıkları ("Köşe Uzmanı") | Barlow Condensed ExtraBold | 44 / 48 | %2,5 · BÜYÜK | |
| `title/l` | Ekran başlığı (üst bar) | Barlow Condensed Bold | 28 / 32 | %5 · BÜYÜK | |
| `title/m` | Bölüm ve kart başlığı | Barlow Condensed Bold | 22 / 26 | %2,5 · BÜYÜK | |
| `title/s` | Karşılama, düello başlığı | Space Grotesk Bold | 18 / 24 | -%1 | |
| `body/l` | Liste satırı başlığı | Space Grotesk Bold | 16 / 20 | 0 | |
| `body/m` | Gövde metni | Space Grotesk Regular | 15 / 20 | 0 | En az 15 pt |
| `body/s` | Alt bilgi ("Dün · Orta Mesafe") | Space Grotesk Regular | 12 / 16 | 0 | Taslakta var, role eklenmesi önerilir |
| `label/m` | Buton | Barlow Condensed Bold | 15 / 18 | %5 · BÜYÜK | |
| `label/s` | Sekme, etiket, metin buton | Barlow Condensed Bold | 13 / 16 | %5 · BÜYÜK | |
| `label/xs` | Küçük üst başlık ("Kasım Sezonu", "%80 İsabet") | Barlow Condensed SemiBold | 11 / 14 | %10 · BÜYÜK | Taslakta var, role eklenmesi önerilir |
| `numeric` | Skorlar ve sıralar | Barlow Condensed Bold | 22 / 26 | %4 | Tabular rakamlar (`tnum`). Fontun desteği kodda doğrulanacak |

Büyük harf dönüşümü Türkçe kurallarına göre yapılır ("Giriş" → "GİRİŞ", "ı" → "I"). Kodda `toLocaleUpperCase('tr-TR')` kullanılır. Taslakta "GIRIŞ" ve "PROFIL" gibi hatalı çıktılar vardı.

**Sabit kurallar**
- Fontlar Türkçe karakterleri (ç, ğ, ı, İ, ö, ş, ü) eksiksiz desteklemelidir.
- Fontlar ticari kullanıma ve uygulamaya gömülmeye izin veren lisanslı olmalıdır (örneğin SIL Open Font License).
- En fazla 2 font ailesi kullanılır.
- Sistemin dinamik yazı boyutu (Dynamic Type / font ölçeği) %200'e kadar desteklenir. HUD rolleri buna dahil değildir.

## 4. Boşluk ve Grid

- **Temel birim: 4 pt.** Boşluk ölçeği: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- Ekran kenar boşluğu: 16 pt (küçük telefonlar), 20 pt (geniş telefonlar).
- Dikey ekranlar tek sütunludur. Kartlar ve listeler kenar boşluğu içinde tam genişliktedir.
- Yatay oyun ekranları 12 sütunlu grid kullanır. Kenarlarda güvenli alanlara (çentik, Dynamic Island, ana ekran çubuğu) ek olarak 24 pt boşluk bırakılır.
- Tasarım çerçeveleri: iPhone 15 (393×852) temel çerçeve. Kontrol için iPhone SE (375×667) ve büyük Android (412×915).

## 5. Köşe Yarıçapı, Gölge ve Yükseklik

**Karakter:** Keskin köşeler. Kartlar neredeyse köşeli, butonlar ve satırlar tamamen köşeli.

| Token | Değer | Kullanım |
|---|---|---|
| `radius/s` | 0 | Buton, etiket, liste satırı, ikon kutusu |
| `radius/m` | 4 pt | Kart, banner, avatar |
| `radius/l` | 8 pt | Modal, bottom sheet (öneri) |
| `radius/full` | 999 | Bildirim rozeti, yuvarlak öğeler |
| `elevation/0` | Gölge yok | Satırlar, gömülü kutular |
| `elevation/1` | y 1, blur 2, `#0F172A` %6 | Kartlar |
| `elevation/2` | y 4, blur 14, `#FF5A1F` %30 | Birincil buton (turuncu ışıma) |
| `elevation/3` | — | Modal ve bottom sheet tasarlanınca |

**Sabit kurallar**
- Koyu temada yükseklik, gölgeden çok yüzey rengiyle (`surface/raised`) ifade edilir.
- Kamera üstü katmanlarda gölge yerine yarı saydam zemin ve gerektiğinde arka plan bulanıklığı kullanılır.

## 6. İkonografi

**Kütüphane: [Remix Icon](https://remixicon.com)** (Apache-2.0). Phosphor, Lucide, Tabler, Material Symbols, Iconoir ve Remix karşılaştırıldı (Figma → "Icon Kütüphaneleri" sayfası). Remix seçildi çünkü her ikonun Line + Fill çifti var ve basketbol, kupa, kılıç gibi gerekli ikonların hepsi mevcut.

- **Stil:** Line varsayılan. Fill yalnızca aktif durumda kullanılır (aktif alt sekme, seçili öğe).
- **Boyut:** 24 pt temel. Küçük kullanımlarda 20 / 16 / 14 pt. Izgara 24×24.
- **Renk:** Varsayılan `color/text/primary`. Aktif sekme ve vurgularda `color/brand/primary`, başarı durumlarında `color/accent/lime-text`. Pasif sekme `color/text/muted`.
- **Kaynak:** Figma'da "Icons" sayfasındaki `Icon/…` component'leri. Kodda `remixicon` paketi (ör. `basketball-line`, `basketball-fill`).
- Kütüphanede olmayan bir ikon gerekirse önce Remix'te benzeri aranır. Özel ikon çizilirse Remix'in 24×24 ızgarası ve çizgi kalınlığı izlenir.

**Gerekli ikonlar**

| Grup | İkonlar |
|---|---|
| Navigasyon | Oyna, Sıralama, Düellolar, Profil, geri, kapat, ayarlar, daha fazla |
| Oyun | Basket, ıska, geçersiz/ihlal, zamanlayıcı, duraklat, devam, yeniden başlat, ses açık/kapalı, kamera, tarama, telefon yerleşimi, el kaldırma |
| Sosyal | Arkadaş ekle, arkadaşlar, QR göster, QR tara, paylaş, link, düello, rövanş, bildirim |
| Sıralama | Kupa, madalya (1-2-3), rozet, sezon, şehir, Türkiye, yükseliş/düşüş oku |
| Durum | Başarılı, uyarı, hata, bilgi, çevrimdışı, kilit, Premium, pil zayıf, ışık yetersiz |
| Hesap | Apple, Google, e-posta, göz (şifre göster), çıkış, sil |

**Özel çizimler** (kütüphaneden değil, Swish'e özel)
- Yarım saha krokisi: 11 bölgenin her biri ayrı ayrı seçilebilen ve renklendirilebilen katmanlar halinde. B4, B7, B9, B12, D5 ve E3'te kullanılır.
- Telefon yerleşim illüstrasyonu (B7).
- Tanıtım illüstrasyonları (A2, 3 adet).

## 7. Bileşen İlkeleri

- Ekranlar yalnızca tasarım sistemindeki bileşenlerle kurulur. Yeni bir ihtiyaç doğarsa önce bileşen eklenir.
- Her bileşenin durumları tanımlıdır: varsayılan, basılı, devre dışı, yükleniyor, hata (uygunsa seçili).
- Dokunma alanları en az 44×44 pt (iOS) / 48×48 dp (Android).
- Ekran başına bir birincil buton bulunur.

**Temel bileşen listesi**

| Grup | Bileşenler |
|---|---|
| Eylem | Buton (birincil / ikincil / metin / ikon), sosyal giriş butonu, büyük "Başla" butonu |
| Giriş | Metin alanı, şifre alanı, tarih seçici, arama alanı, şehir seçici, adım sayacı (+/−), anahtar (toggle), segment kontrol, filtre çipi |
| Gezinme | Alt sekme çubuğu, üst bar, sekme (Gelen/Aktif/Biten), sayfa göstergesi |
| İçerik | Challenge kartı, görev kartı, düello kartı, lig kartı, istatistik kutusu, rozet, zorluk etiketi, Premium etiketi, avatar (gizli oyuncu sürümüyle) |
| Liste | Tablo satırı (sıra, avatar, ad, puan, değişim), sabit "ben" satırı, arkadaş satırı, katılımcı satırı, ayar satırı |
| Oyun / HUD | Skor göstergesi, süre göstergesi, bölge göstergesi (mini kroki), kalan şut sayacı, şut sonucu bildirimi, uyarı bandı, geri sayım, kurulum kontrol listesi, AR yerleşim işaretçisi |
| Geri bildirim | Toast, banner (çevrimdışı vb.), modal, bottom sheet, boş durum, yükleniyor iskeleti, ilerleme çubuğu |
| Sistem | İzin gerekçe ekranı şablonu, paywall plan kartı, QR kod çerçevesi |

## 8. Hareket ve Animasyon

🎨 Animasyon karakteri seçilen yönle birlikte belirlenecek.

**Sabit kurallar**
- Süre aralıkları: mikro etkileşim 100-150 ms, ekran geçişi 250-350 ms, şut sonucu geri bildirimi en fazla 600 ms.
- Şut sonucu animasyonu bir sonraki şutu engellemez.
- Sistemin "hareketi azalt" ayarı açıksa animasyonlar yerini solma geçişlerine bırakır.
- Kişisel rekor, sezon rozeti ve düello kazanma gibi anlar için özel kutlama animasyonları vardır. Bunlar 2 saniyeden kısadır ve atlanabilir.

## 9. Kamera Üstü Arayüz (Oyun Sırasında Okunabilirlik)

Oyun ekranları (B9-B11), telefondan 4-8 m uzaktaki oyuncu tarafından, çoğu zaman gün ışığında okunur.

- Ekranda aynı anda en fazla 4 bilgi bulunur: skor/süre, sıradaki bölge, kalan şut, son şutun sonucu.
- Bilgiler ekran kenarlarına yerleştirilir. Ortadaki alan kamera görüntüsüne (pota ve saha) ayrılır.
- Metinler `surface/hud` zemin üzerinde durur. Kamera görüntüsünün üzerine doğrudan ince metin yazılmaz.
- Şut sonucu ekranın tamamına yayılan kısa bir renk/çerçeve efektiyle de bildirilir, böylece uzaktan göz ucuyla fark edilir.
- Oyun sırasında ekran parlaklığı en yükseğe çıkarılır ve ekran kapanmaz.
- Her görsel bildirimin bir sesli karşılığı vardır. Ses kapalıyken titreşim kullanılmaz (telefon yerde durduğu için).
- Kurulum ekranlarında (B6-B8) AR katmanları: tespit edilen çizgiler, bölgeler ve yerleşim işaretçisi, hem koyu hem açık sahada görünür olacak biçimde kontur ve gölgeyle çizilir.

## 10. Erişilebilirlik

- Kontrast: §2'deki kurallar.
- Bütün etkileşimli öğelerin VoiceOver/TalkBack etiketleri vardır.
- Renk tek başına anlam taşımaz (§2).
- Dinamik yazı boyutu desteklenir (§3).
- Hareketi azaltma ayarına uyulur (§8).
- Oyun akışı ses olmadan da tamamlanabilir. Sesli yönlendirmelerin hepsi ekranda da yazılıdır.

## 11. Açık / Koyu Tema

- **Varsayılan tema koyu.** Kullanıcı Ayarlar'dan Koyu / Açık / Sistem seçeneklerinden birini seçebilir.
- Bütün renkler token'lar üzerinden tanımlanır. Hiçbir bileşende sabit bir renk değeri kullanılmaz.
- Oyun ekranları (B9-B11) ve skor kartı görseli (B13) her zaman koyu temadadır.
- Figma'da renk değişkenleri iki mod (Koyu, Açık) ile tanımlanır. Ekranlar önce koyu temada tasarlanır, açık tema mod değiştirilerek kontrol edilir.
