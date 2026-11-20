# Oyun Modları ve Challenge Kataloğu

> Durum: Onay bekliyor · İlgili: [PRD](01-prd.md), [Görüntü işleme ve skorlama](06-goruntu-isleme-ve-skorlama.md)

## 1. Oyun Modları

Her iki modda da puanlar aynı basket değerlerine göre hesaplanır:

| Basket | Puan |
|---|---|
| Üçlük (üçlük bölgesinden) | 3 |
| Orta mesafe (orta mesafe bölgesinden) | 2 |
| Serbest atış | 1 |

İzin verilmeyen bir bölgeden atılan ya da hiçbir bölgeye girmeyen bir yerden (örneğin boyalı alan içinden) atılan şut sayılmaz.

### 1.1 Zamana Karşı

- Oyuncunun belirli bir süresi ve izin verilen bölgeler listesi vardır. Bu süre boyunca istediği kadar şut atar.
- **Skor:** Süre içinde izin verilen bölgelerden atılan basketlerin puanlarının toplamı.
- Süre ilk şutla değil, oyuncu "Başla"ya bastıktan sonraki 10 saniyelik geri sayımın sonunda başlar (bkz. [03-kullanici-akislari.md](03-kullanici-akislari.md) B-2). Bu geri sayım iki modda da aynıdır.
- Süre dolduğu anda havada olan şut, girerse sayılır.
- Iskanın puan cezası yoktur.

### 1.2 Challenge

- Challenge, sıralı adımlardan oluşur. Her adımın bir bölgesi ve şut sayısı vardır (örneğin "sağ kanat üçlük, 3 şut").
- Uygulama oyuncuyu sesli ve görsel olarak sıradaki bölgeye yönlendirir. Bölgenin şut hakkı bitince sonraki adıma geçilir.
- **Skor:** Girilen basketlerin puanlarının toplamı. Her challenge'ın bir maksimum skoru vardır.
- Yanlış bölgeden atılan şut, hak harcamaz. Sayılmaz ve oyuncu anında uyarılır.
- Challenge'larda süre sınırı isteğe bağlıdır. Süre varsa, süre dolunca atılmamış şutlar ıska sayılır.

### 1.3 Ortak Kurallar

- Hazır katalogdaki challenge ve görevler sınırsız oynanabilir. Tablolara her zaman en iyi skor girer.
- Yarıda kalan bir deneme kaydedilmez: uygulama kapanırsa, telefon yerinden oynarsa ya da oyuncu çıkarsa.
- Oyuncu 60 saniye boyunca şut atmazsa oyun duraklatılır. Süreli oyunlarda süre bu sırada da akmaya devam eder.
- Skorlar eşitse, skora önce ulaşan üstte sıralanır.
- Uygulama bir şutun girip girmediğinden emin olamazsa şut ıska sayılır ([06-goruntu-isleme-ve-skorlama.md](06-goruntu-isleme-ve-skorlama.md) §10).
- Çizgileri tespit edilemeyen sahalarda ya da internet bağlantısı yokken yalnızca **antrenman modu** açılır. Bu modda bütün challenge ve görevler oynanabilir ama skorlar hiçbir tabloya ve kullanıcılar arası challenge'a girmez.

## 2. Bölgeler

Toplam 11 bölge vardır: 5 nokta × 2 mesafe + serbest atış. Bölgelerin geometrik tanımı ve doğrulanma yöntemi [06-goruntu-isleme-ve-skorlama.md](06-goruntu-isleme-ve-skorlama.md) dosyasında tanımlanacak.

| Kod | Bölge | Değer |
|---|---|---|
| `SOL_KOSE_2` | Sol köşe, orta mesafe | 2 |
| `SOL_KOSE_3` | Sol köşe, üçlük | 3 |
| `SOL_KANAT_2` | Sol kanat, orta mesafe | 2 |
| `SOL_KANAT_3` | Sol kanat, üçlük | 3 |
| `TEPE_2` | Tepe, orta mesafe | 2 |
| `TEPE_3` | Tepe, üçlük | 3 |
| `SAG_KANAT_2` | Sağ kanat, orta mesafe | 2 |
| `SAG_KANAT_3` | Sağ kanat, üçlük | 3 |
| `SAG_KOSE_2` | Sağ köşe, orta mesafe | 2 |
| `SAG_KOSE_3` | Sağ köşe, üçlük | 3 |
| `SERBEST` | Serbest atış çizgisi | 1 |

Sol ve sağ, potaya bakan oyuncunun bakış açısına göredir.

## 3. Challenge Tanım Yapısı

Hazır ve özel challenge'lar aynı yapıyı kullanır.

| Alan | Açıklama |
|---|---|
| `id` | Benzersiz kimlik |
| `tur` | `CHALLENGE` (şut sayılı) ya da `ZAMANA_KARSI` (süreli) |
| `kaynak` | `KATALOG` ya da `OZEL` |
| `ad`, `aciklama` | Görünen ad ve kısa açıklama |
| `zorluk` | `KOLAY` / `ORTA` / `ZOR` (yalnızca etiket, puana etkisi yok) |
| `adimlar` | `CHALLENGE` için: sıralı `{bolge, sut_sayisi}` listesi |
| `izinli_bolgeler` | `ZAMANA_KARSI` için: geçerli bölgeler listesi |
| `sure_sn` | `ZAMANA_KARSI` için zorunlu, `CHALLENGE` için isteğe bağlı |
| `ek_kurallar` | İsteğe bağlı kurallar, örneğin "aynı bölgeden art arda atılan şut sayılmaz" |
| `maks_skor` | Hesaplanmış maksimum skor (`CHALLENGE` için) |
| `surum` | Kural sürümü. Kurallar değişirse yeni bir challenge oluşturulur ve skorlar karışmaz. |
| `olusturan` | `OZEL` challenge'larda kullanıcı |
| `yayin_tarihi` | Kataloğa eklendiği tarih |

## 4. Hazır Challenge Kataloğu (Lansman)

### 4.1 Challenge Modu — 10 challenge

| # | Ad | Adımlar | Şut | Maks. | Zorluk |
|---|---|---|---|---|---|
| 1 | Serbest Atış 10 | `SERBEST` ×10 | 10 | 10 | Kolay |
| 2 | Kanat Isınma | `SAG_KANAT_2` ×5 → `SOL_KANAT_2` ×5 | 10 | 20 | Kolay |
| 3 | Beş Nokta | 5 orta mesafe noktası, soldan sağa, ×2 | 10 | 20 | Kolay |
| 4 | Dört Durak | `SAG_KANAT_3` ×3 → `SOL_KANAT_3` ×3 → `SERBEST` ×3 → `TEPE_3` ×3 | 12 | 30 | Orta |
| 5 | Köşe Uzmanı | `SOL_KOSE_3` ×5 → `SAG_KOSE_3` ×5 | 10 | 30 | Orta |
| 6 | Orta Mesafe Ustası | 5 orta mesafe noktası, soldan sağa, ×4 | 20 | 40 | Orta |
| 7 | Tepeden Seri | `TEPE_3` ×10 | 10 | 30 | Orta |
| 8 | Dünya Turu | 5 üçlük noktası, soldan sağa, ×2 | 10 | 30 | Zor |
| 9 | Baskı Altında | `SERBEST` ×5 → `TEPE_3` ×5 → `SERBEST` ×5, süre 3 dk | 15 | 25 | Zor |
| 10 | Çift Mesafe | Her noktada soldan sağa: orta mesafe ×2 → üçlük ×2 | 20 | 50 | Zor |

### 4.2 Zamana Karşı Modu — 5 görev

| # | Ad | Süre | İzinli bölgeler | Ek kural | Zorluk |
|---|---|---|---|---|---|
| 1 | Serbest Atış Dakikası | 60 sn | `SERBEST` | — | Kolay |
| 2 | Orta Mesafe Sprint | 60 sn | 5 orta mesafe bölgesi | — | Kolay |
| 3 | Açık Saha | 60 sn | Bütün bölgeler | — | Orta |
| 4 | Üçlük Yağmuru | 60 sn | 5 üçlük bölgesi | — | Orta |
| 5 | İki Dakika Karışık | 120 sn | Bütün bölgeler | Aynı bölgeden art arda atılan şut sayılmaz | Zor |

## 5. Kullanıcılar Arası Challenge

### 5.1 Gönderme

- Herkes hazır katalogdaki bir challenge'ı ya da zamana karşı görevini gönderebilir. Premium kullanıcılar kendi oluşturdukları özel challenge'ları da gönderebilir.
- Alıcılar arkadaş listesinden seçilir. Bir challenge en fazla 10 kişiye gönderilebilir.
- Gönderen de bir katılımcıdır. Challenge'ı göndermeden önce oynamış olması gerekmez.

### 5.2 Kabul ve Oynama

- Alıcı challenge'ı kabul eder ya da reddeder. Reddeden katılımcılar listesinden çıkar. Kabul etmek ve oynamak ücretsizdir.
- Challenge 7 gün açık kalır.
- Bu süre boyunca sınırsız deneme yapılabilir ve en iyi deneme sayılır.
- Katılımcılar birbirlerinin anlık en iyi skorunu görebilir.
- Yalnızca challenge'ı kabul ettikten sonra yapılan denemeler sayılır.

### 5.3 Sonuçlandırma

- 7 gün dolunca en yüksek skora sahip katılımcı kazanır. Eşitlikte skora önce ulaşan kazanır.
- Hiç oynamayan katılımcı sonuçta "oynamadı" olarak görünür.
- Bütün katılımcılar bildirimle sonucu öğrenir. Sonuç, profildeki challenge geçmişinde kalır.

### 5.4 Liderlik Tablolarına Etkisi

- Kullanıcılar arası challenge'ların ayrı bir tablosu yoktur.
- Katalog challenge'ı ya da görevi bu yolla oynandığında yapılan deneme normal bir katalog denemesi sayılır. Özel lig ve bölgesel tablolara da işlenir.
- Özel challenge skorları hiçbir tabloya girmez.

### 5.5 Özel Challenge Oluşturma (Premium)

Kullanıcı yalnızca aşağıdaki seçenekleri birleştirebilir:

| Seçenek | `CHALLENGE` (şut sayılı) | `ZAMANA_KARSI` (süreli) |
|---|---|---|
| Bölgeler | 11 bölgeden 1-11 adım, aynı bölge tekrar seçilebilir | 11 bölgeden en az 1 izinli bölge |
| Şut sayısı | Adım başına 1-10, toplam en fazla 50 | — |
| Süre | Yok / 1 / 2 / 3 / 5 dk | 30 / 60 / 90 / 120 sn |
| Ek kural | — | "Aynı bölgeden art arda sayılmaz" açılıp kapatılabilir |
| Ad | En fazla 30 karakter | En fazla 30 karakter |

- Zorluk etiketi otomatik hesaplanır.
- Özel challenge'lar oluşturan kullanıcının profilinde saklanır ve tekrar gönderilebilir. Premium aboneliği biten kullanıcı, oluşturduğu özel challenge'ları göndermeye devam edebilir ama yenisini oluşturamaz.

## 6. Zorluk Seviyeleri

- **Kolay:** Orta mesafe ve serbest atış ağırlıklı, en fazla 10 şut.
- **Orta:** Üçlük içeren ya da 10 şuttan uzun.
- **Zor:** Ağırlıklı olarak üçlük, süre baskısı ya da 15 şuttan fazla.

Zorluk yalnızca bir etikettir ve puana etkisi yoktur. Özel challenge'larda bu kurallara göre otomatik atanır.

## 7. İçerik Güncelleme Süreci

- Her aylık sezonun başında kataloğa 1-2 yeni challenge veya görev eklenir.
- Yeni içerik, uygulama güncellemesi gerektirmeden sunucudan gelir.
- Katalogdaki bir challenge MVP'de kaldırılmaz. Kuralları değişecekse yeni bir sürüm olarak (yeni `id`) eklenir ve eskisi "arşiv" olarak işaretlenir. Arşivdeki challenge oynanamaz ama skorları geçmişte görünmeye devam eder.
- Yeni bir challenge eklendiğinde toplam puanın üst sınırı yükselir. Tüm zamanlar sıralaması mevcut skorlarla, yeni challenge'ın skoru eklenerek devam eder.
