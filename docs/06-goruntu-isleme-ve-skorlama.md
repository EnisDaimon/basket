# Görüntü İşleme ve Skorlama

> Durum: Onay bekliyor · İlgili: [PRD](01-prd.md), [Oyun modları ve challenge kataloğu](07-oyun-modlari-ve-challenge-katalogu.md), [Teknik gereksinimler](02-teknik-gereksinimler.md)
>
> Son güncelleme 2026-11-23: görüntü işleme araştırmasının (`reports/Görüntü işleme yol haritası.md`) önerileri işlendi. Kamera yerleşimi, kalibrasyon akışı, ayak noktası, kare hızı tanımı, basket kararı, çizgi kararı, hile önleme ve doğruluk hedefleri değişti. Yeni §13 uygulama aşamalarını tanımlar.

**Temel ilke:** Bütün görüntü işleme cihazda yapılır. Kamera görüntüsü telefondan çıkmaz, kaydedilmez ve sunucuya gönderilmez. Sunucuya yalnızca şut olayları ve sayısal telemetri gider (bkz. §10).

## 1. Kamera Yerleşimi Gereksinimleri

Yerleşim kullanıcıya bırakılmaz. Uygulama telefonun nereye ve hangi yüksekliğe konacağını söyler, tripoda konduktan sonra sahayı kalibre eder (bkz. §2).

1. **Yerleşim rehberi:** Uygulama, saha krokisi ve kısa bir animasyonla hedef konumu gösterir.
   - Varsayılan hedef: üçlük çizgisinin tepesinin **yaklaşık 4 m gerisi** (potaya yaklaşık 10,75–11,3 m), sahanın orta ekseni üzerinde, telefon potaya bakacak şekilde.
   - Yükseklik: **1,8–2 m** önerilir, en az 1,2 m. Telefon tripoda yatay konumda takılır.
   - Lens: **1x (geniş) lens** zorunludur. Ultra geniş lens (0,5x) çözünürlüğü yarıya düşürdüğü ve kenarlarda bozulma yarattığı için kullanılmaz.
   - Görüntü sabitleme **kapalı** olmalı. Cihaz destekliyorsa 4K çekim kullanılır.
   - Hedef noktaya telefon konulamıyorsa (duvar, çit, saha sınırı) uygulama alternatif bir nokta önerir. 11 bölgenin hepsi görülemiyorsa yalnızca görülen bölgeleri kullanan challenge'lar açılır.
2. **Doğrulama:** Kalibrasyondan sonra uygulama şunları kontrol eder: pota ve çember kadrajda, gerekli çizgiler bulundu, şablon uydurma kalıntısı 1,5 pikselin altında, telefon sabit. Bütün koşullar sağlanınca yeşil onay verilir ve oyun başlatılabilir.
   - **Köşe hatası kontrolü:** Kalibrasyondan hesaplanan köşe üçlük çizgisine dik zemin hatası piksel başına 5 cm'yi aşıyorsa kullanıcıya "telefonu yükselt / geri git / 4K'ya geç" denir. Düzeltilemezse köşe bölgeleri (`SAG_KOSE_*`, `SOL_KOSE_*`) tablolara giren challenge'larda kapatılır, antrenmanda açık kalır.

**Neden bu yerleşim?** Kameradan D uzaklıktaki bir zemin noktasında piksel başına hata yaklaşık (D² + h²)/h · δ ile büyür (h: kamera yüksekliği, δ: piksel başına açı; 1080p ve 1x lensle yaklaşık 0,72 mrad). 1080p'de köşe üçlük çizgisine dik hata 1,2 m yükseklikte yaklaşık 5,3 cm/px, yani bir çizgi genişliği. 2 m yükseklikte yaklaşık 3,3 cm/px'e, 4K ile yaklaşık 1,6 cm/px'e iner. Tepe ve kanatlarda hata 0,5–3 cm/px düzeyindedir. 3 m geride köşe üçlükleri yaklaşık 60° yatay görüş açısı istediği için 1x lens sınırda kalır; 4 m geride bu ihtiyaç yaklaşık 56°'ye iner. Bu değerler hesapla türetilmiştir, sahada ölçülerek doğrulanacaktır (§13, V2).

**Teknik koşullar**
- Telefon yatay (landscape) konumda olmalı.
- Çember, kadrajın üst yarısında ve en az 40 piksel genişliğinde görünmeli.
- Kadrajda ilgili bütün çizgiler ve oyuncunun ayakları görülebilmeli.
- **Kayma izleme:** Kalibrasyon sırasında statik arka plan noktaları kaydedilir ve oyun boyunca yaklaşık 1 Hz'de alt piksel hassasiyetinde izlenir. Jiroskop yalnızca hızlı tetikleyici olarak kullanılır. Telefonun 0,1°'lik bir eğilmesi bile köşede yaklaşık 25 cm kayma yaratır.

| Ölçülen kayma | Sonuç |
|---|---|
| < 0,5 piksel | İşlem yok |
| 0,5–5 piksel ve saf dönmeyle açıklanabiliyor | Dönme homografisiyle (H = K R K⁻¹) otomatik düzeltme, oyun devam eder |
| > 5 piksel ya da öteleme var | Oyun duraklatılır, yeniden kalibrasyon istenir |

## 2. Saha Kalibrasyonu

MVP'de elde tutularak yapılan ARKit/ARCore taraması **kullanılmaz**. Bunun iki nedeni var: AR ölçümleri 10–13 m'deki köşelerde desimetre düzeyinde hata verir, ARKit de kamerayı kendi formatına kilitleyerek oyun için gereken çekim ayarlarıyla çakışır. Kalibrasyon telefon tripoda konduktan sonra yapılır:

1. Jiroskop 2 sn sakin kalınca 15–30 karelik bir **zamansal medyan karesi** alınır. Bu kare hareket eden kişileri siler.
2. Kullanıcı büyüteçle **4 nokta** işaretler: iki köşede üçlük çizgisinin dip çizgiyle kesiştiği noktalar ve serbest atış çizgisinin iki ucu.
3. Her dokunuşun çevresinde çizgi sırtlarının kesişimi alt piksel hassasiyetinde bulunur ve dokunuş oraya **oturtulur**. Bu adım, köşede 3 piksellik bir dokunuş hatasının yaratacağı yaklaşık 30 cm'lik hatayı ortadan kaldırır.
4. Çizgi parçaları (LSD / Hough) ve yay ile yarım daire için elips uydurma kullanılarak **parametrik bir FIBA şablonu** uydurulur. Sokak sahaları için üçlük yarıçapı (6,0–7,3 m), köşe düzlüğü ofseti ve serbest atış mesafesi serbest parametredir. Eski 6,25 m yayı ile çift işaretli sahalar da bu sayede desteklenir.
5. Android'de lens iç parametreleri çoğu zaman eksik ya da hatalı olduğundan odak uzaklığı ve radyal bozulma (k1) saha çizgilerinin düzlüğünden kestirilir. Yerçekimi vektörü (ivmeölçer) eğim ve yuvarlanma açısını sabitleyerek çözümü kararlı hale getirir.
6. Uydurulan çizgiler görüntü üzerinde gösterilir ve kullanıcı onaylar. Gerekirse noktayı sürükleyerek düzeltir.

- Bölgeler nominal şablondan değil **uydurulan gerçek çizgilerden** üretilir.
- Pota yüksekliği (3,05 m) ve çember çapı (45 cm) ölçek doğrulaması için kullanılır.
- **Zorunlu çizgiler:** Üçlük çizgisi ve serbest atış çizgisi. Bu çizgilerden biri tespit edilemezse sahada oyun başlatılamaz. Kullanıcı yalnızca tablolara girmeyen antrenman moduna yönlendirilir.
- Kalibrasyon sonucu cihazda saklanır.
- **Sonraki sürüm (v2):** AR ile tripod yerini işaretleme, öğrenilmiş saha anahtar noktası modeliyle otomatik ilk tahmin, aynı sahaya dönüldüğünde GPS + görsel parmak iziyle saha şablonunun yeniden kullanılması (yalnızca kamera pozu yeniden çözülür) ve şablonun kullanıcılar arasında paylaşılması.

## 3. Pota Tespiti

- Çember ve panya, cihaz üzerinde çalışan bir nesne tespit modeliyle bulunur. Telefon sabit olduğu için konumları kalibrasyondan sonra kilitlenir ve oyun boyunca yalnızca periyodik olarak doğrulanır.
- Kilitlenen çemberin çevresi **native çözünürlükte bir ilgi bölgesi (ROI)** olarak kırpılır. Basket kararı bu kırpıntıda verilir. 1080p'de 10 m uzaktaki top yaklaşık 33 piksel görünür; tam kare 640 piksele küçültülürse 10 piksele iner ve güvenilmez olur.
- Çemberin iç bölgesi, basket kararı için bir giriş/çıkış alanı olarak tanımlanır.
- Filesiz ya da zincir fileli çemberler desteklenir. File hareketi basket kararında yardımcı bir sinyal olarak kullanılır ama zorunlu değildir.

## 4. Oyuncu Tespiti ve Konum Belirleme

- Kişiler bir nesne tespit modeli ve takip algoritmasıyla (ByteTrack / OC-SORT) izlenir.
- Poz tahmini tam karede değil, **kilitli oyuncunun native çözünürlükten kırpılan kutusunda** çalışır. Bu, boştayken 10–15 Hz, atış penceresinde tam hızda yapılır.
- **Ayak noktası:** Ham ayak bileği noktası homografiye **verilmez**. Yerden yaklaşık 8 cm yüksekteki bilek noktası zemine taşındığında köşede 0,5–0,9 m kayma oluşur. Bunun yerine **ayakkabının zemine değen en alt pikseli** (topuk ve ayak ucu noktaları ile ayakkabı alt kenarı) kullanılır ve birkaç karenin medyanı alınır.
- Ayak noktaları homografiyle saha düzlemine taşınır ve oyuncunun saha üzerindeki konumu bulunur.
- **Atış konumu:** Sıçramadan önceki **son yer teması karesinde** iki ayağın taban/ayak ucu orta noktasıdır. Atış anı, top yörüngesinin geriye doğru uzatılıp bilek bölgesiyle kesiştiği noktadan alt kare hassasiyetinde bulunur.
- **El kaldırma hareketi:** Geri sayım sırasında oyuncunun bileği burun hizasının üstünde birkaç kare kalırsa poz tespit edilir. Bu hareket geri sayımı durdurup devam ettirmek için kullanılır.
- Kadrajda birden fazla kişi varsa, kalibrasyondan sonra kadraja ilk giren ve topa sahip olan kişi oyuncu olarak kilitlenir. Kilit takip kimliği ve basit bir görünüm özelliğiyle (renk histogramı) korunur. Yüz tanıma ya da kişiyi yeniden tanımlama yapılmaz. Diğer kişiler yok sayılır. Oyuncu kilidi kaybolursa oyun duraklatılır.

## 5. Top Takibi ve Şut Tespiti

- Ucuz bir **hareket maskesi** aday bölgeleri bulur. Top, çember ROI'sinde ve takipçinin tahmin ettiği konumun çevresindeki kırpıntılarda tespit edilir. Top kaybolursa düşük hızlı bir tam kare taraması onu yeniden bulur.
- Takip **Kalman filtresi + parabol uydurma** ile yapılır. Çember, file ya da oyuncu topu kapattığında yörünge tahmini boşluğu doldurur.
- **Şut başlangıcı:** Top oyuncunun elinden ayrılıp potaya doğru yükselen bir yörüngeye girer.
- **Şut sonu:** Top çember bölgesinden geçer ya da çembere/panyaya çarpıp düşer ya da yörünge potadan uzaklaşır.
- Pas, top sektirme ve ribaunt şut sayılmaz.
- **İşleme hızı:**

| Katman | Hız |
|---|---|
| Kamera ve takip | ≥ 30 Hz (her kare) |
| Tespit, atış penceresinde (yaklaşık 1,5 sn) | Cihaz kademesine göre 15–30 Hz, ROI kırpıntısında. Arada kalan kareleri takipçi doldurur |
| Tespit, oyuncu boştayken | ≈ 5 Hz (pil ve ısınma için) |

- **Cihaz kademeleri:** A kademesi 512–640 piksel girdiyle 30 Hz'de çalışır. B kademesi 320–416 piksel ROI girdisiyle 15–20 Hz'de çalışır. C kademesinde tablolara giren oyunlar kapalıdır. Hangi cihazın hangi kademeye girdiği gerçek cihaz ölçümüyle belirlenir (§13, V0).
- iOS'ta Apple Vision'ın yörünge tespiti (`VNDetectTrajectoriesRequest`) isteğe bağlı bir çapraz kontrol sinyali olarak kullanılabilir. Karar her iki platformda ortak motora dayanır.

## 6. Basket / Iska Kararı

Karar iki katmanlıdır.

**1. Durum makinesi** (kalibre edilmiş çember elipsi üzerinde). Şut ancak aşağıdaki sıra izlenirse basket sayılır; bu sıranın dışındaki her şey ıskadır:

1. Top çemberin **üstünde** görünür.
2. Top çember düzlemini, çember yarıçapından bir güvenlik payı düşülmüş yatay ofsetle **geçer**.
3. Top 0,3–0,5 sn içinde file bölgesinde ve aşağı doğru hızla çemberin **altında** görünür.

- Çemberde dönüp duran toplar için zaman aşımı uygulanır.
- Yalnızca panyaya çarpan ve çember düzlemini geçmeyen toplar ıska sayılır.

**2. Zamansal sınıflandırıcı.** Çember ROI'sinden alınan 8–16 karelik kısa bir yığına bakan küçük bir model, file hareketini ve topun filenin altından çıkışını değerlendirir. Eşiği **ıskaya eğilimlidir**.

- **Baskın zor durum:** Kamera şutörün arkasında olduğu için ön çember ile arka çember derinlik olarak ayırt edilemez. Topun görünen boyutu bu iki konum arasında yalnızca yaklaşık 1,5 piksel değişir. Bu yüzden file hareketi ve topun çemberin altından çıkışı belirleyici ipuçlarıdır.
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

- İki açı aralığının sınırından (±3°) yapılan atışlar, iki bölgeden hangisinde daha çok ayak noktası varsa o bölgeye atanır. Sınırın tam üstündeyse şut geçersiz sayılır. ±3°'lik bant 6,75 m'de yaklaşık 35 cm'ye karşılık gelir; bu da tepe ve kanattaki konum hatasının çok üstündedir.
- Boyalı alanın içinden ya da tanımlı bölgelerin dışından atılan şut hiçbir bölgeye ait değildir.

**Çizgiye basma kararı** üç durumludur: **geride / belirsiz / içeride**. Karar görüntü uzayındaki bir **örtme testiyle** verilir. Kalibre edilmiş karede çizgi profili ayağın yakınında örneklenir. Çizgi ayakkabının iki yanında görünüyor ve altında kayboluyorsa ayak "çizgide" sayılır. Karar **belirsiz** çıkarsa şut geçersiz sayılır ve hak harcanmaz (§10'daki bölge kuralıyla aynı).

## 8. Kural İhlalleri

| İhlal | Sonuç |
|---|---|
| Ayak çizgiye basıyor (üçlük, serbest atış ya da boyalı alan çizgisi) | Şut geçersiz, hak harcanmaz, oyuncu uyarılır |
| Çizgi kararı belirsiz | Şut geçersiz, hak harcanmaz, oyuncu uyarılır |
| Şut yanlış bölgeden ya da izin verilmeyen bir bölgeden atılmış | Şut geçersiz, hak harcanmaz, oyuncu uyarılır |
| Serbest atışta atış sırasında çizgiyi geçmek | Basket girse de sayılmaz, hak harcanır |
| Oyuncu kilidi kayboldu / kadrajda başka bir kişi şut attı | Şut değerlendirilmez |
| Telefon hareket etti (§1 kayma tablosu, > 5 piksel) | Oyun duraklatılır, yeniden kalibrasyon istenir |

Uyarılar ekranda ve sesle verilir, örneğin "Çizgiye bastın, şut sayılmadı".

## 9. Puanlama Formülü

Puanlama kuralları [07-oyun-modlari-ve-challenge-katalogu.md](07-oyun-modlari-ve-challenge-katalogu.md) dosyasında tanımlıdır. Bu doküman yalnızca girdileri üretir:

```
skor = Σ (geçerli basketler) bölge_değeri     // üçlük 3, orta mesafe 2, serbest atış 1
```

Her şut için şu olay üretilir (`ShotEvent v2`):

| Alan | Açıklama |
|---|---|
| `t` | Oyun başlangıcından itibaren ms |
| `zone` | Bölge kodu ya da `null` |
| `valid`, `violation?` | Geçerlilik ve ihlal tipi (§8) |
| `made` | Sonuç (basket/ıska) |
| `conf` | Üç ayrı güven skoru: basket kararı, bölge kararı, oyuncu kimliği |
| `ambiguity?` | Belirsizlik neden kodu (örneğin `rim_depth`, `line_uncertain`, `player_lost`) |
| `feet` | Atış anındaki iki ayak noktası (saha koordinatı) |
| `track` | Top izi özeti (§10, telemetri) |

> Bugünkü koddaki `ShotEvent` (`{t, zone, made, valid}`) bu şemaya genişletilecek.

## 10. Güven Skoru, Belirsiz Durumlar ve Hile Önleme

**Güven skoru**
- Her şut için üç ayrı güven skoru hesaplanır: basket kararı, bölge kararı ve oyuncu kimliği.
- **Basket kararı belirsizse:** Şut ıska sayılır.
- **Bölge ya da çizgi kararı belirsizse:** Şut geçersiz sayılır ve hak harcanmaz (§7).
- Bir denemede belirsiz şut oranı %20'yi geçerse oyuncu, ortam koşullarını iyileştirmesi için uyarılır (ışık, telefonun konumu).
- Kullanıcının "bu basketti / ıskaydı" düzeltmesi **yalnızca antrenman modunda** vardır. Tablolara giren oyunlarda düzeltme yapılamaz. Düzeltmeler piksel içermeyen etiketler olarak telemetriye eklenir ve modelin geliştirilmesinde kullanılır.

**Hile önleme** (görüntü cihazdan çıkmadığı için tamamen cihaz ve telemetriye dayanır). Hiçbir sinyal tek başına engelleme yapmaz; sinyaller bir risk puanında birleşir.
- **Cihaz bütünlüğü:** iOS'ta App Attest, Android'de Play Integrity. Her ikisi SDK 58'deki `@expo/app-integrity` modülüyle kullanılır.
- **Bütünlük kademeleri:** `strong`, `basic`, `none`. Genel tablolara (şehir, ülke) yalnızca `strong` denemeler girer. Diğerleri kişisel geçmişe ve istatistiklere yazılır.
- **İmzalı oturum:** `start-attempt` bir nonce üretir. İstemci kanonik oturum özetini (şut olayları, kalibrasyon özeti, sensör özetleri) oluşturur ve SHA-256(özet ‖ nonce) değerini iOS'ta App Attest assertion'ına, Android'de Play Integrity `requestHash`'ine bağlar.
- **Ekran ya da video oynatma tespiti:** Titreşim spektrumu, moiré enerjisi, jiroskop–görüntü tutarlılığı ve LiDAR'lı iPhone'larda sahne derinliği ölçülür. Bu sinyaller **yalnızca risk puanına** girer. Kanıtlar yüz sahteciliği araştırmalarından geliyor ve spor sahnesinde doğrulanmadı.
- **Makullük kontrolleri (sunucu):** Sunucu skoru telemetriden yeniden hesaplar ve şunları kontrol eder:
  - parabol kalıntısı ve fps ile tutarlı yerçekimi ivmesi
  - atış noktasının oyuncunun eli ve ayağına yakınlığı
  - insan aralığında tepe yüksekliği ve giriş açısı
  - şutlar arası en az yaklaşık 2–3 sn
  - oyuncunun geçmiş isabet oranına göre seri olasılığı
  - çember yüksekliğinin 3,05 m ile tutarlılığı ve tripodun hareketsizliği

  Şüpheli bulunan denemeler "incelemede" olarak işaretlenir ve tablolarda gösterilmez. Tekrarlayan şüpheli kullanıcıların skorları tablolardan çıkarılabilir.
- **Telemetri:** Şut başına sıkıştırılmış halde yaklaşık 1–2 KB. İçeriği: saha düzleminde 20–40 noktalık top izi, parabol parametreleri, olasılıklarıyla birlikte sonuç/bölge/çizgi kararları, yalnızca atış anındaki iki ayak noktası, kalibrasyon ve IMU özeti, ekran tekrarı skalerleri, kaybolan kare sayısı, fps, model ve motor sürümü. Görüntü, embedding, iskelet zaman serisi ve hassas GPS **gönderilmez**. Telemetri nicemlenmiş tamsayı dizileri olarak kodlanır.
- **Sonraki sürüm (v2):** Yalnızca ilk sıralar ve ödüllü yarışmalar için, kullanıcının ayrıca onay verdiği şifreli kısa klip ile "doğrulanmış koşu".

## 11. Ortam Koşulları

| Koşul | Destek |
|---|---|
| Açık saha, gün ışığı | Tam destek (birincil senaryo) |
| Kapalı salon | Tam destek |
| Gece, projektör altında | Desteklenir. Işık yetersizse oyun başlatılmaz ve kullanıcı uyarılır |
| Güneş doğrudan kameraya vuruyor | Kalibrasyonda tespit edilir, kullanıcı açıyı değiştirmeye yönlendirilir |
| Zincir file, filesiz çember, çift çember | Desteklenir. Test kümesinde ayrı katmanlar olarak ölçülür (§12) |
| Rüzgârda sallanan file | Desteklenir. Basket kararında file hareketinin ağırlığı azaltılır |
| Yağmur / ıslak zemin | Desteklenmez (uyarı) |
| Sahada başka oyuncular | Desteklenir. Yalnızca kilitlenen oyuncu takip edilir |
| Çizgisiz / silik saha | Tablolar için desteklenmez. Yalnızca antrenman modu |

## 12. Doğruluk Hedefleri ve Test Verisi

**Hedefler (görüntü işleme çıkış kriterleri)**

Kritik metrikler nokta tahminle değil **güven sınırıyla** değerlendirilir. Sınırlar Clopper-Pearson yöntemiyle ve saha bazlı küme bootstrap'iyle ayrı ayrı hesaplanır; ikisinden kötü olanı geçerlidir. Çünkü şutlar saha, oyuncu ve ışık bazında kümelenir.

| Metrik | Hedef |
|---|---|
| Basket/ıska doğruluğu | ≥ %95 (tek taraflı %95 alt sınırı ≥ %94) |
| Yanlış basket oranı (ıska olup basket sayılan / gerçek ıskalar) | Tek taraflı %95 **üst sınırı** ≤ %1 |
| Bölge doğrulama doğruluğu | ≥ %90 |
| Çizgiye basma tespiti (duyarlılık) | ≥ %85. Çizgiye ±30 cm'lik bantta ölçülür, köşeler ayrı raporlanır |
| İlk denemede başarılı kalibrasyon oranı | ≥ %85, ≥ 30 sahada ≥ 300 denemeyle ölçülür |
| Belirsiz şut oranı | ≤ %5 |
| Şut sonucunun bildirim gecikmesi (p95) | ≤ 1 sn |
| Kare hızı | §5'teki tabloya göre, cihaz kademesi başına |

- **Yanlış basket oranı için örneklem büyüklüğü:** Üst sınırın ≤ %1 kalması için izin verilen en fazla yanlış basket sayısı 1.000 ıskada 4, 2.000'de 12, 3.000'de 20, 5.000'de 38'dir. 10.000 şutluk bir küme yaklaşık 5–6 bin ıska içerir. Gözlenen oran yaklaşık %0,75'in altındaysa hedef kanıtlanabilir.
- **Çizgiye basma için örneklem büyüklüğü:** %85 alt sınırını geçmek için yaklaşık 500 gerçek çizgi ihlali gerekir. Bu ihlaller kendiliğinden yeterince oluşmaz; veri toplama sırasında katılımcılardan bilerek çizgiye basmaları istenir.
- Belirsiz şutlar ayrıca raporlanır. Doğruluk hem belirsizler hariç tutularak hem de belirsizler hatalı sayılarak hesaplanır; böylece model kararsız kalarak metrikleri şişiremez.
- Her raporlanan alt küme (ışık, file tipi, cihaz kademesi vb.) en az 300 şut içermelidir. Daha küçük dilimler uyarıyla raporlanır.

**Test verisi**
- En az 30 farklı saha: açık/kapalı, farklı zemin ve çizgi durumları, farklı pota tipleri.
- En az 10.000 etiketli şut: farklı oyuncular, mesafeler, ışık koşulları ve günün farklı saatleri.
- Zincir file, filesiz çember, gece projektörü ve çift çember ayrı katmanlar olarak bulunur.
- Değerlendirme kümesi eğitim verisinden **saha ve katılımcı bazında ayrıktır** ve dondurulur (`eval-v1`).
- Her şut için etiketler: atış anı, çember anı, sonuç, atış konumu (saha koordinatı), bölge, çizgi ihlali. Etiketleme olay düzeyinde yapılır; kutular yalnızca örneklenmiş karelerde çizilir. Etiketlerin %10'u çift etiketlenir ve uyum (Cohen's κ) raporlanır.
- Test videoları açık rıza alınmış katılımcılarla, ayrı bir veri toplama sürecinde çekilir. İlk dalgada **yalnızca 18 yaş üstü** katılımcı alınır. Rıza formu aydınlatma metninden ayrıdır. Çekimdeki yabancıların yüzleri bulanıklaştırılır. Ham video TR/AB bölgesinde saklanır. Uygulama kullanıcılarından video toplanmaz.
- Videolar, üretimle aynı kamera ayarlarıyla ve IMU verisiyle birlikte çeken dahili bir çekim sürümüyle kaydedilir.
- Her model ve motor sürümü, bu sabit test kümesinde **replay düzeneğiyle** sınanmadan yayınlanmaz. Replay düzeneği kayıtlı videoyu canlı yolla aynı native motor ve modellerden geçirir.
- Sentetik veri yalnızca ön eğitimde, nadir koşullarda ve sunucu tarafı fizik kontrollerinin eşiklerini ayarlamakta kullanılır. Değerlendirme kümesine asla girmez.

## 13. Uygulama Aşamaları

Kritik yol kamera ya da model değil, **ölçüm altyapısı ve veri**. V0 ile V1 paralel başlar, V2 ile V3 kısmen paralel yürür.

| Aşama | Amaç | Çıkış kriteri |
|---|---|---|
| **V0 Altyapı ve ölçüm** | Development build, VisionCamera v5, `BasketVision` iskeleti, kare kaynağı soyutlaması (canlı kamera / kayıtlı video), dahili çekim sürümü, aday modellerin hedef cihazlarda ölçülmesi, `ShotEvent v2` | Replay düzeneği canlı yolla aynı olayları üretiyor; en düşük iOS ve en düşük iki Android cihazında model başına gecikme ve ısınma tablosu var; cihaz kademe listesi taslağı hazır |
| **V1 Veri toplama ve etiketleme** | KVKK rıza metinleri, TR/AB'de barındırılan etiketleme aracı, `eval-v1` ve eğitim külliyatı | `eval-v1` donduruldu; κ raporlandı; her raporlanacak dilimde ≥ 300 şut |
| **V2 Kalibrasyon** | Yerleşim rehberi, medyan kare, 4 dokunuş + çizgiye oturma, parametrik şablon, doğrulama ekranı, kayma izleyici | §12 kalibrasyon hedefi; kalibrasyon ≤ 10 sn; §1 hata hesaplarının sahada doğrulanması |
| **V3 Top, çember, basket/ıska** | Dedektör, ROI kademeli tespit, takip, durum makinesi, zamansal sınıflandırıcı, dinamik çıkarım hızı | §12 basket/ıska, yanlış basket, belirsiz oranı ve gecikme hedefleri; kademe başına fps |
| **V4 Oyuncu, ayak, bölge, çizgi** | Kişi takibi ve kilit, kırpıntı üzerinde poz, ayakkabı tabanı konumu, atış anı, 11 bölge, üç durumlu çizgi kararı, el kaldırma | §12 bölge ve çizgiye basma hedefleri; bölge belirsizliği ≤ %5 |
| **V5 Hile önleme ve telemetri** | Oturum başına cihaz doğrulaması, imzalı özet, sunucuda yeniden skorlama ve makullük kontrolleri, `integrity_tier` | Sahte yükler (imzasız, tekrar edilmiş nonce, değiştirilmiş şut) %100 reddediliyor; dürüst denemelerin < %1'i işaretleniyor |
| **V6 Saha pilotu ve kademeli yayın** | Gölge modda yeniden skorlama, model sürümü başına sağlık panosu, aşamalı yayın | Üretimdeki belirsiz oranı, kalibrasyon hatası ve gecikme değerlendirmeyle tutarlı; geri alma prosedürü denenmiş |

**Yayından önce kapatılması gerekenler**
- **Patent:** NEX Team (HomeCourt) patentleri (US 10748376, US 11594029, US 11380100, US 11638854) ayak konumundan şut yeri bulma ve panya noktalarıyla saha eşleme gibi yöntemleri kapsıyor. Serbest kullanım (FTO) incelemesi yapılmalı; TR/AB karşılıkları da araştırılmalı.
- **KVKK:** Poz anahtar noktalarının biyometrik veri sayılıp sayılmadığı ve ücretli ya da kulüp katılımcılarından alınan rızanın geçerliliği (KVKK 2026/921 sayılı ilke kararı) için hukuk görüşü alınmalı.

**Ertelenenler (v2 ve sonrası):** öğrenilmiş saha anahtar noktası modeli, AR ile tripod yeri işaretleme, saha şablonlarının paylaşılması, çember/panya ile poz kestirimi, doğrulanmış koşu klibi, giriş açısı ve şut formu analitiği, ısı haritası tabanlı top modeli. Federe öğrenme yapılmaz.
