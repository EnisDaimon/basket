# Görüntü İşleme ve Skorlama

> Durum: Onay bekliyor · İlgili: [PRD](01-prd.md), [Oyun modları ve challenge kataloğu](07-oyun-modlari-ve-challenge-katalogu.md), [Teknik gereksinimler](02-teknik-gereksinimler.md)

**Temel ilke:** Bütün görüntü işleme cihazda yapılır. Kamera görüntüsü telefondan çıkmaz, kaydedilmez ve sunucuya gönderilmez. Sunucuya yalnızca şut olayları ve sayısal telemetri gider (bkz. §10).

## 1. Kamera Yerleşimi Gereksinimleri

Yerleşim kullanıcıya bırakılmaz. Önce saha taranır, sonra uygulama telefonun nereye konacağını söyler.

1. **Tarama:** Kullanıcı telefonu elinde tutarak sahanın yarısını tarar (bkz. §2).
2. **Yer önerisi:** Uygulama taranan sahanın modelinden, potayı ve 11 bölgenin hepsini tek kadrajda gören en iyi noktayı hesaplar. Bu nokta hem saha krokisinde hem de kamera görüntüsü üzerinde (AR işaretçisi) gösterilir.
   - Varsayılan hedef: tepedeki üçlük çizgisinin 2-4 m gerisi, sahanın orta ekseni üzerinde, telefon potaya bakacak şekilde, yerden 1-1,5 m yükseklikte.
   - Hedef noktaya telefon konulamıyorsa (duvar, çit, saha sınırı) uygulama alternatif bir nokta önerir. 11 bölgenin hepsini gören bir nokta yoksa, yalnızca görülen bölgeleri kullanan challenge'lar açılır.
3. **Doğrulama:** Telefon yerine konduktan sonra uygulama pota, çember ve gerekli çizgilerin görüldüğünü, telefonun sabit durduğunu ve açının yeterli olduğunu kontrol eder. Bütün koşullar sağlanınca yeşil onay verilir ve oyun başlatılabilir.

**Teknik koşullar**
- Telefon yatay (landscape) konumda olmalı.
- Çember, kadrajın üst yarısında ve en az 40 piksel genişliğinde görünmeli.
- Kadrajda ilgili bütün çizgiler ve oyuncunun ayakları görülebilmeli.
- Oyun boyunca jiroskop ve görüntü kayması izlenir. Telefon yerinden oynarsa oyun duraklatılır ve yeniden doğrulama istenir.

## 2. Saha Tarama ve Kalibrasyon

- Kullanıcı tarama sırasında telefonu potadan tepeye doğru yavaşça gezdirir. Uygulama yönlendirmeleri ekranda gösterir.
- Tespit edilenler: pota (panya ve çember), dip çizgi, boyalı alan, serbest atış çizgisi, serbest atış yarım dairesi, üçlük çizgisi (köşe düzlükleri ve yay).
- Tespit edilen çizgiler, standart bir saha şablonuyla (FIBA) eşleştirilerek görüntü düzleminden saha düzlemine bir homografi hesaplanır. Sahanın ölçüleri standarttan sapıyorsa (sokak sahaları), bölgeler şablondan değil gerçek çizgilerden üretilir.
- Pota yüksekliği ve çember çapı (45 cm) ölçek doğrulaması için kullanılır.
- **Zorunlu çizgiler:** Üçlük çizgisi ve serbest atış çizgisi. Bu çizgilerden biri tespit edilemezse sahada oyun başlatılamaz. Kullanıcı yalnızca tablolara girmeyen antrenman moduna yönlendirilir.
- Kalibrasyon sonucu cihazda saklanır. Aynı sahaya geri dönüldüğünde (yaklaşık konum + görsel eşleşme) tarama hızlandırılır.

## 3. Pota Tespiti

- Çember ve panya, cihaz üzerinde çalışan bir nesne tespit modeliyle bulunur. Telefon sabit olduğu için konumları kalibrasyondan sonra kilitlenir ve oyun boyunca yalnızca periyodik olarak doğrulanır.
- Çemberin iç bölgesi, basket kararı için bir giriş/çıkış alanı olarak tanımlanır.
- Filesiz ya da zincir fileli çemberler desteklenir. File hareketi basket kararında yardımcı bir sinyal olarak kullanılır ama zorunlu değildir.

## 4. Oyuncu Tespiti ve Konum Belirleme

- Poz tahmin modeliyle oyuncunun iskeleti ve özellikle ayak bilekleri ile ayak uçları takip edilir.
- Ayak noktaları homografiyle saha düzlemine taşınır ve oyuncunun saha üzerindeki konumu bulunur.
- **Atış konumu:** Topun elden ayrıldığı andan hemen önce, ayakların yerle son temas ettiği konumdur (sıçrayarak atışta sıçrama noktası).
- **El kaldırma hareketi:** Geri sayım sırasında oyuncunun bir kolunu baş hizasının üstüne kaldırdığı poz tespit edilir ve geri sayımı durdurup devam ettirmek için kullanılır.
- Kadrajda birden fazla kişi varsa, kalibrasyondan sonra kadraja ilk giren ve topa sahip olan kişi oyuncu olarak kilitlenir. Diğer kişiler yok sayılır. Oyuncu kilidi kaybolursa oyun duraklatılır.

## 5. Top Takibi ve Şut Tespiti

- Top, her karede tespit edilir ve bir takip algoritmasıyla izlenir.
- **Şut başlangıcı:** Top oyuncunun elinden ayrılıp potaya doğru yükselen bir yörüngeye girer.
- **Şut sonu:** Top çember bölgesinden geçer ya da çembere/panyaya çarpıp düşer ya da yörünge potadan uzaklaşır.
- Pas, top sektirme ve ribaunt şut sayılmaz.
- Hedef işleme hızı: şut sırasında en az 30 kare/sn. Oyuncu hareketsizken kare hızı pil için düşürülür.

## 6. Basket / Iska Kararı

Şut, aşağıdaki koşullar sağlanırsa basket sayılır:

1. Top çemberin üstünden çember düzlemine girer.
2. Top çember düzleminin altından çıkar.
3. Topun yörüngesi çemberin altında devam eder (file hareketi bu kararı destekler).

- Kararın güven skoru belirlenen eşiğin altındaysa şut **ıska sayılır** (bkz. §10).
- Sonuç, top çemberden geçtikten sonra en geç 1 saniye içinde ses ve ekranla bildirilir.

## 7. Bölge Doğrulama

Bölgeler, kalibre edilmiş saha düzleminde tanımlanır. Merkez noktası çemberin izdüşümüdür. Açılar dip çizgiye göre, potadan oyuncuya bakıldığında ölçülür (0° sağ dip çizgi, 180° sol dip çizgi; sol ve sağ oyuncunun potaya bakışına göredir).

| Nokta | Açı aralığı |
|---|---|
| Sağ köşe | 0° – 25° |
| Sağ kanat | 25° – 65° |
| Tepe | 65° – 115° |
| Sol kanat | 115° – 155° |
| Sol köşe | 155° – 180° |

| Mesafe | Tanım |
|---|---|
| Üçlük (`*_3`) | İki ayak da üçlük çizgisinin dışında, çizgiye basmıyor. Çizgiden en fazla 2 m uzakta. |
| Orta mesafe (`*_2`) | İki ayak da üçlük çizgisinin içinde ve boyalı alanın dışında, çizgilere basmıyor. |
| Serbest atış (`SERBEST`) | İki ayak da serbest atış çizgisinin gerisinde ve yarım dairenin içinde. Atış sırasında çizgiye basmıyor ve çizgiyi geçmiyor. |

- İki açı aralığının sınırından (±3°) yapılan atışlar, iki bölgeden hangisinde daha çok ayak noktası varsa o bölgeye atanır. Sınırın tam üstündeyse şut geçersiz sayılır.
- Boyalı alanın içinden ya da tanımlı bölgelerin dışından atılan şut hiçbir bölgeye ait değildir.

## 8. Kural İhlalleri

| İhlal | Sonuç |
|---|---|
| Ayak çizgiye basıyor (üçlük, serbest atış ya da boyalı alan çizgisi) | Şut geçersiz, hak harcanmaz, oyuncu uyarılır |
| Şut yanlış bölgeden ya da izin verilmeyen bir bölgeden atılmış | Şut geçersiz, hak harcanmaz, oyuncu uyarılır |
| Serbest atışta atış sırasında çizgiyi geçmek | Basket girse de sayılmaz, hak harcanır |
| Oyuncu kilidi kayboldu / kadrajda başka bir kişi şut attı | Şut değerlendirilmez |
| Telefon hareket etti | Oyun duraklatılır, yeniden doğrulama istenir |

Uyarılar ekranda ve sesle verilir, örneğin "Çizgiye bastın, şut sayılmadı".

## 9. Puanlama Formülü

Puanlama kuralları [07-oyun-modlari-ve-challenge-katalogu.md](07-oyun-modlari-ve-challenge-katalogu.md) dosyasında tanımlıdır. Bu doküman yalnızca girdileri üretir:

```
skor = Σ (geçerli basketler) bölge_değeri     // üçlük 3, orta mesafe 2, serbest atış 1
```

Her şut için şu olay üretilir: `{zaman, bölge, geçerlilik, ihlal_tipi?, sonuç (basket/ıska), güven_skoru}`.

## 10. Güven Skoru, Belirsiz Durumlar ve Hile Önleme

**Güven skoru**
- Her şut için üç ayrı güven skoru hesaplanır: basket kararı, bölge kararı ve oyuncu kimliği.
- **Basket kararı belirsizse:** Şut ıska sayılır.
- **Bölge kararı belirsizse:** Şut geçersiz sayılır ve hak harcanmaz (§7 sınır kuralı).
- Bir denemede belirsiz şut oranı %20'yi geçerse oyuncu, ortam koşullarını iyileştirmesi için uyarılır (ışık, telefonun konumu).

**Hile önleme** (görüntü cihazdan çıkmadığı için tamamen cihaz ve telemetriye dayanır)
- **Cihaz bütünlüğü:** iOS'ta App Attest, Android'de Play Integrity. Bütünlük doğrulanamazsa skorlar tablolara girmez.
- **İmzalı oturum:** Her deneme, cihazda imzalanmış bir oturum özeti olarak gönderilir: şut olayları, kalibrasyon özeti, sensör özetleri.
- **Ekran ya da video oynatma tespiti:** Kamera önüne bir ekran tutulmasına karşı moiré/yenileme hızı izleri, sahne derinliği tutarlılığı ve jiroskop–görüntü tutarlılığı kontrol edilir.
- **Makullük kontrolleri (sunucu):** Şutlar arası süre, top yörüngesi istatistikleri ve kullanıcının geçmişine göre ani sıçramalar kontrol edilir. Şüpheli bulunan denemeler "incelemede" olarak işaretlenir ve tablolarda gösterilmez. Tekrarlayan şüpheli kullanıcıların skorları tablolardan çıkarılabilir.
- **Telemetri:** Görüntü yerine sayısal veri gönderilir: top yörüngesi noktaları ve ayak koordinatları. Kimlik ya da görüntü içermez.

## 11. Ortam Koşulları

| Koşul | Destek |
|---|---|
| Açık saha, gün ışığı | Tam destek (birincil senaryo) |
| Kapalı salon | Tam destek |
| Gece, projektör altında | Desteklenir. Işık yetersizse oyun başlatılmaz ve kullanıcı uyarılır |
| Güneş doğrudan kameraya vuruyor | Kalibrasyonda tespit edilir, kullanıcı açıyı değiştirmeye yönlendirilir |
| Yağmur / ıslak zemin | Desteklenmez (uyarı) |
| Sahada başka oyuncular | Desteklenir. Yalnızca kilitlenen oyuncu takip edilir |
| Çizgisiz / silik saha | Tablolar için desteklenmez. Yalnızca antrenman modu |

## 12. Doğruluk Hedefleri ve Test Verisi

**Hedefler (Faz 0 çıkış kriterleri)**

| Metrik | Hedef |
|---|---|
| Basket/ıska doğruluğu | ≥ %95 |
| Yanlışlıkla basket sayılan ıska oranı | ≤ %1 |
| Bölge doğrulama doğruluğu | ≥ %90 |
| Çizgiye basma tespiti (duyarlılık) | ≥ %85 |
| İlk denemede başarılı tarama oranı | ≥ %85 |
| Belirsiz şut oranı | ≤ %5 |
| Şut sonucunun bildirim gecikmesi (p95) | ≤ 1 sn |
| Desteklenen en düşük cihazda kare hızı | ≥ 30 kare/sn |

**Test verisi**
- En az 30 farklı saha: açık/kapalı, farklı zemin ve çizgi durumları, farklı pota tipleri.
- En az 10.000 etiketli şut: farklı oyuncular, mesafeler, ışık koşulları ve günün farklı saatleri.
- Her şut için etiketler: atış konumu (saha koordinatı), bölge, sonuç, çizgi ihlali.
- Test videoları açık rıza alınmış katılımcılarla, ayrı bir veri toplama sürecinde çekilir. Uygulama kullanıcılarından video toplanmaz.
- Her model sürümü, bu sabit test kümesinde sınanmadan yayınlanmaz.
