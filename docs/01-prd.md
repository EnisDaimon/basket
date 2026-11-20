# PRD — Ürün Gereksinimleri

> Durum: Onay bekliyor

## 1. Ürün Özeti

Basket, tek başına basketbol oynamaya giden kişiler için bir mobil uygulamadır. Oyuncu telefonunu potayı ve kendisini görecek bir yere koyar, uygulamayla sahayı tarar ve bir oyun modu seçer. Uygulama telefon kamerasıyla görüntü işleyerek oyuncunun görevi doğru yerden ve kurallara uygun yapıp yapmadığını ve şutların girip girmediğini analiz eder ve puan verir. Oyuncular puanlarını arkadaşlarıyla kurdukları özel liglerde ve şehir/ülke bazındaki bölgesel liderlik tablolarında karşılaştırır, ayrıca birbirlerine challenge gönderebilir.

- **Platform:** iOS ve Android, aynı anda yayınlanır.
- **Pazar ve dil:** Türkiye, yalnızca Türkçe.
- **Gelir modeli:** Freemium abonelik.

## 2. Problem ve Fırsat

- Tek başına antrenman yapan oyuncunun şutlarını sayacak, konumunu doğrulayacak ya da onu zorlayacak kimsesi yoktur. İlerleme ölçülemez, motivasyon çabuk düşer.
- Arkadaş gruplarının aynı anda aynı sahada olmadan birbiriyle yarışabileceği adil ve doğrulanmış bir zemin yoktur. Herkesin kendi saydığı skor güvenilir değildir.
- Akıllı telefon kamerası ve cihaz üzeri görüntü işleme, ek donanım (sensörlü top, akıllı pota) gerektirmeden otomatik ve doğrulanmış skorlamayı mümkün kılar.

## 3. Hedef Kullanıcılar ve Personalar

**Segment:** 13 yaş ve üzerindeki herkes. Seviye, cinsiyet ya da yaş grubuna göre bir ayrım yapılmaz ([08-gizlilik-ve-uyum.md](08-gizlilik-ve-uyum.md) §5).

**Persona A: Tek başına çalışan amatör**
Haftada birkaç kez açık sahaya ya da spor salonuna tek başına gider. Şutunu geliştirmek ister ve yapılandırılmış hedefler ile ilerlemesini görmek onu motive eder.

**Persona B: Rekabetçi arkadaş grubu**
Arkadaşlarıyla düzenli basketbol oynar ama herkes her zaman aynı anda sahada olamaz. Kendi aralarında bir lig kurup kimin daha iyi olduğunu görmek ve birbirlerine meydan okumak isterler.

**Persona C: Genç oyuncu (13-17)**
Okul ya da kulüp takımında oynar ve evde/mahalle sahasında ek antrenman yapar. Şehrindeki sıralamada yükselmek onu motive eder.

## 4. Hedefler ve Başarı Metrikleri

**Ürün hedefleri**
1. Tek başına antrenmanı ölçülebilir ve oyunlaştırılmış hale getirmek.
2. Doğrulanmış skorlarla, birbirinden uzaktaki oyuncular arasında adil rekabet sağlamak.
3. Özel ligler ve kullanıcılar arası challenge'larla organik büyüme sağlamak.

**Metrikler (MVP hedefleri)**

| Alan | Metrik | Hedef |
|---|---|---|
| Kurulum | Saha taramasının ilk denemede başarı oranı | ≥ %85 |
| Kurulum | Uygulamayı açmaktan ilk şuta kadar geçen süre (medyan) | ≤ 90 sn |
| Doğruluk | Basket/ıska kararının doğruluğu | ≥ %95 |
| Doğruluk | Atış bölgesi doğrulamasının doğruluğu | ≥ %90 |
| Etkileşim | Aktif kullanıcı başına haftalık oturum | ≥ 2 |
| Elde tutma | D1 / D7 / D30 | %40 / %20 / %10 |
| Sosyal | En az bir özel ligde olan aktif kullanıcı oranı | ≥ %30 |
| Sosyal | Aktif kullanıcı başına haftalık gönderilen challenge | ≥ 1 |

## 5. Kapsam

### 5.1 MVP Kapsamı

Anlatılan bütün özellikler MVP'de yer alır:

- Hesap ve profil (E-posta + şifre, Google, Apple ile giriş)
- Saha kurulumu ve tarama
- Zamana karşı modu
- Challenge modu (hazır katalog)
- Kullanıcılar arası challenge gönderme
- Özel challenge oluşturma (Premium)
- Özel ligler (kurmak Premium, katılmak ücretsiz)
- Bölgesel liderlik tabloları (şehir / ülke)
- Arkadaşlar (kullanıcı adı, davet linki, QR kod)
- Bildirimler
- Skor kartı paylaşımı
- Premium abonelik

### 5.2 Kapsam Dışı

- Birden fazla oyuncunun aynı anda aynı kamera önünde oynaması (uygulama tek oyunculu bir deneyim olarak tasarlanıyor).
- Maç (1v1, 3v3) takibi ve istatistiği.
- Ek donanım entegrasyonu (akıllı top, giyilebilir sensör).
- Web ya da masaüstü istemcisi.
- Koç/antrenör paneli.
- Şut videosu kaydetme, tekrar izleme ve video paylaşma (skor kartı görseli MVP'de var).
- Türkçe dışında bir dil ve Türkiye dışında bir pazar.
- Rehberden arkadaş eşleştirme.

## 6. Özellikler

### 6.1 Hesap ve Profil

- Giriş yöntemleri: E-posta + şifre, Google ile giriş, Apple ile giriş.
- E-posta ile kayıtta e-posta doğrulaması ve şifre sıfırlama akışı bulunur.
- Kullanıcı kayıt sırasında doğum tarihini girer. 13 yaşından küçükler kayıt olamaz.
- Kullanıcı profilinde şehrini seçer. Ülke, MVP'de her zaman Türkiye'dir.
- Profilde kullanıcı adı, profil fotoğrafı, şehir, toplam puan, challenge bazında en iyi skorlar ve oyun geçmişi yer alır.
- Kullanıcı adı benzersizdir ve arkadaş eklemek için kullanılır.

### 6.2 Saha Kurulumu ve Tarama

- Kullanıcı önce telefonu elinde tutarak sahayı tarar. Pota ve saha çizgileri (üçlük çizgisi, serbest atış çizgisi, boyalı alan) tespit edilir ve ekran üzerinde gösterilir.
- Ardından uygulama telefonun konulacağı noktayı saha krokisinde ve kamera görüntüsü üzerinde gösterir. Telefon yerine konduktan sonra görüş açısını doğrular.
- Üçlük ve serbest atış çizgileri zorunludur. Bu çizgiler tespit edilemezse sahada tablolara giren bir oyun başlatılamaz. Kullanıcı yalnızca skorların tablolara girmediği antrenman modunda oynayabilir.
- Kurulum, aynı oturumda yeni bir oyuna geçerken tekrarlanmaz. Telefon yerinden oynarsa uygulama bunu fark eder ve yeniden tarama ister.
- Teknik ayrıntılar: [06-goruntu-isleme-ve-skorlama.md](06-goruntu-isleme-ve-skorlama.md)

### 6.3 Zamana Karşı Modu

- Oyuncu belirli bir süre içinde belirli bir görevi tamamlamaya çalışır (örneğin süre bitmeden üçlük çizgisinin dışından N basket).
- Ekranda kalan süre, ilerleme ve son şutun sonucu uzaktan okunabilir biçimde gösterilir.
- Görev tanımları: [07-oyun-modlari-ve-challenge-katalogu.md](07-oyun-modlari-ve-challenge-katalogu.md)

### 6.4 Challenge Modu

- Oyuncu bizim eklediğimiz hazır challenge'lardan birini seçer (örneğin sağ kanattan 3, sol kanattan 3, serbest atış çizgisinden 3 ve tepeden 3 şut).
- Uygulama oyuncuyu sesli ve görsel olarak sıradaki atış bölgesine yönlendirir.
- Yanlış bölgeden atılan şutlar sayılmaz ve oyuncuya anında bildirilir.
- Oyun sonunda isabet sayısı, bölge bazında döküm ve puan gösterilir.
- Oyuncu sonucunu bir skor kartı görseli olarak (skor, bölge dökümü, sıralama, indirme linki) diğer uygulamalarda paylaşabilir. Video paylaşılmaz.

### 6.5 Kullanıcılar Arası Challenge

**Gönderme**
- Kullanıcı bir arkadaşına ya da birkaç arkadaşına challenge gönderir. Oyuncular aynı challenge'da birbirleriyle yarışır ve en yüksek puanı alan kazanır.
- Hazır katalogdaki challenge'ları herkes gönderebilir.
- Alıcı bildirim alır, challenge'ı kabul edip oynar ya da reddeder. Kabul etmek ve oynamak ücretsizdir.
- Taraflar sonucu karşılaştırmalı olarak görür.

**Özel challenge oluşturma (Premium)**
- Premium kullanıcı, uygulamanın sunduğu seçenekleri birleştirerek kendi challenge'ını oluşturur: atış bölgeleri, bölge başına şut sayısı, süre sınırı vb.
- Yalnızca uygulamanın zaten doğrulayabildiği bölgeler ve kurallar seçilebilir. Bu yüzden görüntü işlemeye yeni bir yük binmez.
- Oluşturulan challenge arkadaşlara gönderilebilir ve kullanıcının profilinde kayıtlı kalır.

**Sıralamalar**
- Kullanıcılar arası challenge'lar karşılaşma sonucu olarak görünür. Bu challenge'lar için ayrı bir liderlik tablosu yoktur.
- Sıralama yalnızca özel liglerde ve bölgesel tablolarda puana göre yapılır. Bu tablolara yalnızca hazır katalog challenge'larının skorları girer.
- Ayrıntılar: [07-oyun-modlari-ve-challenge-katalogu.md](07-oyun-modlari-ve-challenge-katalogu.md)

### 6.6 Puanlama

- Her geçerli basket değerine göre puan getirir: üçlük 3, orta mesafe 2, serbest atış 1. Kurallar [07-oyun-modlari-ve-challenge-katalogu.md](07-oyun-modlari-ve-challenge-katalogu.md) dosyasında, şutun geçerliliğinin nasıl doğrulanacağı [06-goruntu-isleme-ve-skorlama.md](06-goruntu-isleme-ve-skorlama.md) dosyasında.
- Kullanıcının bir challenge'daki skoru, o challenge'daki en iyi denemesidir.
- Challenge modu ile zamana karşı modu ayrı tutulur ve her birinin kendi sıralamaları vardır.
  - **Challenge toplam puanı:** Kullanıcının bütün hazır challenge'lardaki en iyi skorlarının toplamı.
  - **Zamana karşı toplam puanı:** Kullanıcının bütün zamana karşı görevlerindeki en iyi skorlarının toplamı.
  - İki mod tek bir puanda birleştirilmez.
- Sezonluk tablolarda, ilgili sezon içindeki en iyi skorlar esas alınır.
- Yalnızca uygulamanın doğruladığı skorlar liderlik tablolarına girer. Elle skor girişi yapılamaz.

### 6.7 Özel Ligler

- Lig kurmak Premium bir özelliktir. Davet edilen herkes ücretsiz olarak katılabilir.
- Kurucu lige bir ad verir ve arkadaşlarını davet eder (arkadaş listesinden, davet linkiyle ya da QR kodla).
- Bir lig en fazla 50 üyeden oluşabilir.
- Lig iki bölümden oluşur: **Challenge** ve **Zamana Karşı**. Her bölümde tek tek challenge'lara/görevlere göre sıralama ve bölümün toplam puanına göre sıralama bulunur.
- Sıralamalar aylık sezon ve tüm zamanlar olarak görüntülenir.
- Kurucunun premium aboneliği biterse lig silinmez ve üyeler oynamaya devam eder. Kurucu yalnızca yeni lig kuramaz.
- Lig kurucusu üyeleri yönetebilir (çıkarma, davet iptali).
- Bir kullanıcı birden fazla lige üye olabilir.

### 6.8 Bölgesel Liderlik Tabloları (Şehir / Ülke)

- Şehir ve ülke bazında tablolar biz tarafından oluşturulur. Kullanıcı tablo kuramaz.
- Tablolar özel liglerdeki yapının aynısını izler: Challenge ve Zamana Karşı bölümleri; her bölümde tek tek challenge/görev sıralamaları ve bölümün toplam puan sıralaması.
- Kullanıcı kendi sırasını, tablo ne kadar uzun olursa olsun her zaman görebilir.
- Profili gizli olan kullanıcılar bölgesel tablolarda "Gizli oyuncu" olarak görünür ([08-gizlilik-ve-uyum.md](08-gizlilik-ve-uyum.md) §6).
- **Şehir:** Skor, kullanıcının profilinde seçtiği şehrin tablosuna yazılır. Manipülasyonu sınırlamak için şehir en fazla 30 günde bir değiştirilebilir. Şehir değişince eski şehirdeki tüm zamanlar skorları yeni şehre taşınır.
- **Ülke:** MVP'de tek ülke tablosu vardır: Türkiye.
- **Dönemler:** Aylık sezon (her ayın 1'inde 00:00'da Türkiye saatiyle sıfırlanır) ve tüm zamanlar.
- Sezon bitince ilk 3 kullanıcı profilinde sezon rozeti alır.

### 6.9 Arkadaşlar ve Sosyal Özellikler

- Kullanıcılar birbirini arkadaş olarak ekler. Arkadaşlık karşılıklı onayla kurulur.
- Arkadaş bulma yöntemleri:
  - **Kullanıcı adıyla arama**
  - **Davet linki:** WhatsApp vb. üzerinden paylaşılır. Uygulaması olmayan kişiyi önce mağazaya, kurulumdan sonra arkadaşlık isteğine yönlendirir.
  - **QR kod:** Sahada yan yana olan kullanıcılar için.
- Kullanıcı birini engelleyebilir ve şikâyet edebilir.
- Profil görünürlüğü Açık (varsayılan) ya da Gizli olarak ayarlanabilir. Gizli profiller kullanıcı adıyla aramada bulunamaz.

### 6.10 Bildirimler

- Gelen challenge, challenge sonucu, lig daveti, ligde birinin seni geçmesi ve bölgesel sıralamada önemli bir değişiklik bildirim olarak gelir.
- Kullanıcı her bildirim türünü ayrı ayrı kapatabilir.

## 7. Fonksiyonel Olmayan Gereksinimler

- **Gerçek zamanlılık:** Bir şutun sonucu, top potaya ulaştıktan sonra en geç 1 saniye içinde ekranda ve seste bildirilir.
- **Uzaktan kullanım:** Oyun sırasında telefon oyuncudan uzakta durur. Bu yüzden ekran bilgileri birkaç metreden okunabilir olmalı ve kritik geri bildirimler sesle de verilmelidir. Oyun başladıktan sonra telefona dokunmak gerekmemelidir.
- **Cihaz desteği:** Son 4-5 yılın orta segment telefonlarında akıcı çalışmalıdır.
- **Pil ve ısınma:** 30 dakikalık bir oturum, pilin %25'inden fazlasını tüketmemelidir.
- **Gizlilik:** Kamera görüntüsünün işlenmesi ve saklanması [08-gizlilik-ve-uyum.md](08-gizlilik-ve-uyum.md) dosyasında tanımlanan kurallara uyar.
- **Adalet:** Skorlama her cihazda aynı kurallarla yapılır ve hile girişimlerine karşı korunur.
- **Bağlantı:** Tablolara giren oyunları başlatmak için internet gerekir. İnternet yoksa yalnızca antrenman modu oynanabilir ([02-teknik-gereksinimler.md](02-teknik-gereksinimler.md) §7).

## 8. Gelir Modeli

Freemium abonelik.

| Özellik | Ücretsiz | Premium |
|---|---|---|
| Zamana karşı ve challenge modu (hazır katalog) | ✓ | ✓ |
| Bölgesel liderlik tabloları | ✓ | ✓ |
| Özel lige katılma | ✓ | ✓ |
| Hazır challenge gönderme, gelen challenge'ı kabul etme | ✓ | ✓ |
| Özel challenge oluşturma | — | ✓ |
| Özel lig kurma | — | ✓ |

- Aylık ve yıllık plan sunulur. Abonelikler App Store ve Google Play üzerinden alınır.
- İlk abonelikte 7 günlük ücretsiz deneme vardır.
- Fiyatlandırma lansmandan önce belirlenecek.

## 9. Riskler ve Varsayımlar

**Riskler**

| Risk | Etki | Azaltma |
|---|---|---|
| Görüntü işleme doğruluğu farklı ışıkta, sahada ve açılarda düşebilir | Puanlar adil olmaz, güven kaybedilir | Erken prototip, geniş test verisi, belirsiz basket kararlarını ıska sayma kuralı |
| Hile (video oynatma, kamera manipülasyonu, sahte konum) | Liderlik tabloları değersizleşir | Cihaz üzeri doğrulama, şüpheli skor işaretleme, ani skor sıçramalarında inceleme |
| Telefonun yere/yükseğe konulması zor olabilir | Kurulum aşamasında kullanıcı kaybedilir | Taramadan sonra uygulama yeri kendisi söyler, AR işaretçisi gösterir; tripod veya sabitleme önerileri |
| Pil tüketimi ve ısınma | Oturumlar kısalır | Cihaz üzeri model optimizasyonu, kare hızı yönetimi |
| Kamera ve konum verisi gizlilik kaygısı yaratır | İzin reddi, mağaza sorunları | Varsayılan olarak cihazda işleme, şeffaf izin metinleri |

**Varsayımlar**
- Oyuncunun telefonu sabit bir noktaya koyabileceği bir yer (tripod, çanta, duvar dibi) bulunur.
- Sahalarda standart çizgiler (üçlük, serbest atış) görülebilir durumdadır.
- Kullanıcıların çoğu açık sahada, gün ışığında oynar.

## 10. Yol Haritası

1. **Faz 0 — Teknik doğrulama:** Pota/top/şut tespiti ve bölge doğrulama prototipi. Doğruluk hedefleri tutturulmadan sonraki faza geçilmez.
2. **Faz 1 — MVP:** 5.1'deki kapsam.
3. **Faz 2 — Büyüme:** MVP dışında kalan özellikler, yeni challenge paketleri, sosyal paylaşım.

## 11. Açık Sorular

- Premium fiyatı (lansman öncesi belirlenecek).
