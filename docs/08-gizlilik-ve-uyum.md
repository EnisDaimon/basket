# Gizlilik ve Uyum

> Durum: Onay bekliyor · İlgili: [PRD](01-prd.md), [Teknik gereksinimler](02-teknik-gereksinimler.md), [Görüntü işleme ve skorlama](06-goruntu-isleme-ve-skorlama.md)
>
> ⚖️ Bu doküman ürün ve mühendislik kararlarını tanımlar, hukuki görüş değildir. §4, §5 ve §8'deki maddeler lansmandan önce bir KVKK danışmanıyla teyit edilmelidir.

## 1. Toplanan Veriler

| Veri | Amaç | Hukuki dayanak (KVKK md. 5) | Nerede | Saklama |
|---|---|---|---|---|
| E-posta, giriş sağlayıcı kimliği | Hesap, giriş | Sözleşmenin ifası | Supabase (AB) | Hesap silinene kadar |
| Kullanıcı adı, görünen ad, profil fotoğrafı | Profil, tablolar, arkadaşlık | Sözleşmenin ifası | Supabase (AB) | Hesap silinene kadar |
| Doğum tarihi | 13 yaş sınırının uygulanması | Hukuki yükümlülük / sözleşmenin ifası | Supabase (AB) | Hesap silinene kadar |
| Şehir (profilde seçilen) | Bölgesel tablolar | Sözleşmenin ifası | Supabase (AB) | Hesap silinene kadar |
| Skorlar, deneme özetleri, şut olayları | Puanlama, tablolar, geçmiş | Sözleşmenin ifası | Supabase (AB) | Hesap silinene kadar |
| Deneme telemetrisi (top yörüngesi, ayak koordinatları) | Hile önleme | Meşru menfaat | Supabase (AB) | 12 ay, sonra silinir |
| Arkadaşlıklar, lig üyelikleri, düellolar | Sosyal özellikler | Sözleşmenin ifası | Supabase (AB) | Hesap silinene kadar |
| Cihaz bütünlüğü sonuçları, uygulama/model sürümü | Hile önleme, destek | Meşru menfaat | Supabase (AB) | 12 ay |
| Bildirim token'ı | Bildirim | Sözleşmenin ifası | Supabase (AB), APNs/FCM | Token geçersizleşene kadar |
| Abonelik durumu | Premium | Sözleşmenin ifası | RevenueCat, Supabase | Hesap silinene kadar (fatura kayıtları mağazalarda) |
| Çökme raporları | Hata giderme | Meşru menfaat | Sentry (AB) | 90 gün |
| Ürün analitiği olayları | Ürünü geliştirme | Bkz. §4.3 | PostHog (AB) | 12 ay |
| Şikâyetler | Moderasyon | Meşru menfaat | Supabase (AB) | 2 yıl |

**Toplanmayan veriler:** kamera görüntüsü, ses, GPS konumu, rehber, reklam kimliği (IDFA/AAID).

## 2. Kamera Görüntüsü: İşleme ve Saklama

- Kamera görüntüsü yalnızca cihazda, gerçek zamanlı olarak işlenir. Kaydedilmez, saklanmaz ve sunucuya, analitiğe ya da hata raporlarına gönderilmez.
- Poz tahmini yalnızca ayak noktalarını kullanır. Kimlik tespiti, yüz tanıma ya da biyometrik şablon üretimi yapılmaz.
- Sunucuya giden telemetri (top yörüngesi, ayak koordinatları) saha düzlemindeki sayısal konumlardan oluşur ve bir kişiyi tanımlamaya yaramaz.
- Kamera izni metni: "Basket, şutlarını saymak için kamerayı kullanır. Görüntü telefonundan çıkmaz ve kaydedilmez."
- Kamerada başka kişiler görünebilir. Bu kişiler takip edilmez, görüntüleri saklanmaz.
- Model eğitimi için kullanılan videolar, uygulamadan bağımsız ve yazılı açık rıza alınmış katılımcılarla toplanır ([06](06-goruntu-isleme-ve-skorlama.md) §12).

## 3. Konum Verisi

- Uygulama GPS ya da cihaz konum izni kullanmaz.
- Bölgesel tablolar için kullanıcının profilinde seçtiği şehir kullanılır ([PRD](01-prd.md) §6.8).

## 4. KVKK

### 4.1 Aydınlatma ve Kayıt

- Kayıt ekranında aydınlatma metni linki ve onay kutusu bulunur. Kayıt, metnin okunduğunun kabulüyle tamamlanır.
- Aydınlatma metni ve gizlilik politikası uygulamada (Ayarlar) ve web sitesinde her zaman erişilebilir olur.
- Veri sorumlusu: Basket'i yayınlayan şirket (bilgileri lansman öncesi eklenecek).
- VERBİS kayıt yükümlülüğü şirketin çalışan sayısı ve bilançosuna göre değerlendirilecek.

### 4.2 Yurt Dışına Aktarım

Bütün altyapı sağlayıcıları Türkiye dışındadır (Supabase AB, Sentry AB, PostHog AB, RevenueCat ABD, Expo/APNs/FCM ABD).

- Her sağlayıcıyla KVKK standart sözleşmesi imzalanır ve sözleşme, imzadan sonraki 5 iş günü içinde Kurul'a bildirilir.
- Sağlayıcılar listesi aydınlatma metninde yer alır.

### 4.3 Ürün Analitiği

- Analitik varsayılan olarak **açıktır**. Kullanıcı Ayarlar > Gizlilik'ten kapatabilir. Kapattığı anda olay gönderimi durur.
- Onboarding'de analitiğin açık olduğu ve nasıl kapatılacağı tek satırlık bir bilgiyle gösterilir.
- Analitikte kullanıcı kimliği yerine rastgele bir kimlik kullanılır. E-posta, kullanıcı adı ve doğum tarihi analitiğe gönderilmez.
- ⚠️ **Risk:** KVKK, zorunlu olmayan analitik için açık rıza aranmasını öngörebilir. Varsayılanı açık analitik bu açıdan risk taşır ve danışmanla teyit edilmelidir. Gerekirse varsayılan kapalıya geçilir.

### 4.4 Veri Güvenliği ve İhlal

- Bütün trafik TLS ile şifrelidir. Veritabanı ve yedekler şifrelidir. Erişim kuralları (RLS) ve en az yetki ilkesi uygulanır ([02](02-teknik-gereksinimler.md) §9).
- Üretim verisine yalnızca yetkili kişiler, kayıt altında erişebilir.
- Veri ihlali, öğrenildikten sonra en geç 72 saat içinde Kurul'a, ardından etkilenen kullanıcılara bildirilir.

### 4.5 GDPR

- Uygulama yalnızca Türkiye pazarında yayınlanır ve AB'deki kişilere yönelik değildir. GDPR'ın uygulanmadığı varsayılır.
- Sunucular AB'de olduğu için sağlayıcıların GDPR standartları da sağlanmış olur. AB pazarına açılmadan önce bu bölüm yeniden ele alınacak.

## 5. Yaş Sınırı ve Reşit Olmayanlar

- En düşük yaş **13**. Kayıtta doğum tarihi alınır. 13 yaşından küçükler kayıt olamaz ve aynı cihazdan 24 saat boyunca yeniden kayıt denemesi engellenir.
- 13-17 yaş arasındaki kullanıcılar için ayrı bir kural, veli onayı ya da varsayılan ayar yoktur. Bütün kullanıcılar aynı deneyimi yaşar.
- Doğum tarihi hiçbir zaman başka kullanıcılara gösterilmez.
- ⚠️ **Risk:** Reşit olmayanların kişisel verilerinin işlenmesinde Kurul ek özen bekleyebilir. Mağazalar da 18 yaşından küçük kullanıcılara yönelik sosyal özelliklerde ek önlem arayabilir. Bu karar danışmanla teyit edilmelidir.

## 6. Profil Görünürlüğü

- Kullanıcı profilini **Açık** ya da **Gizli** olarak ayarlayabilir. Varsayılan ayar **Açık**.

| | Açık | Gizli |
|---|---|---|
| Bölgesel tablolar | Kullanıcı adı ve fotoğraf görünür | "Gizli oyuncu" olarak görünür, fotoğraf yerine varsayılan avatar |
| Özel ligler | Kullanıcı adı ve fotoğraf | Kullanıcı adı ve fotoğraf (lig üyeleri birbirini tanır) |
| Kullanıcı adıyla arama | Bulunabilir | Bulunamaz. Davet linki ve QR ile eklenebilir |
| Profil detayları (geçmiş, istatistik) | Herkese | Yalnızca arkadaşlara |

- Gizli kullanıcı kendi sırasını her zaman kendi adıyla görür.
- Engellenen bir kullanıcı, engelleyen kişiyi hiçbir tabloda ve aramada göremez.

## 7. Mağaza Gereksinimleri

**App Store**
- Uygulama içinden hesap silme (zorunlu).
- Başka bir sosyal girişin yanında Apple ile giriş bulunur.
- Gizlilik etiketleri (App Privacy) §1'deki tabloya göre doldurulur.
- App Tracking Transparency gerekmez, çünkü uygulamalar arası takip yapılmaz.
- Kullanıcı içeriği bulunduğu için (kullanıcı adı, lig adı, challenge adı, profil fotoğrafı): içerik filtresi, şikâyet, engelleme ve şikâyetlerin 24 saat içinde incelenmesi.
- Yaş derecelendirmesi formu, sosyal özellikler ve kullanıcı içeriği dikkate alınarak doldurulur.

**Google Play**
- Veri güvenliği formu §1'e göre doldurulur.
- Uygulama içinden ve web üzerinden hesap silme talebi.
- Hedef kitle 13 yaş ve üzeri olarak beyan edilir. Uygulama Families programına dahil edilmez.
- Kullanıcı içeriği politikası: App Store maddeleriyle aynı.

**İzinler**

| İzin | Ne zaman istenir |
|---|---|
| Kamera | İlk saha taramasından hemen önce, gerekçe ekranıyla |
| Bildirim | İlk arkadaş eklendiğinde, ilk düello gönderildiğinde ya da ilk lige katılındığında |
| Fotoğraflar | Yalnızca kullanıcı galeriden profil fotoğrafı seçerken (sistem seçicisiyle, tam erişim istenmeden) |

## 8. Hesap Silme ve Veri Talepleri

- **Hesap silme:** Ayarlar > Hesap > Hesabı sil. Kullanıcı onayladıktan sonra hesap hemen devre dışı kalır ve bütün tablolardan, liglerden ve düellolardan kaldırılır. Kişisel veriler 30 gün içinde kalıcı olarak silinir. Bu süre içinde kullanıcı tekrar giriş yaparsa silme işlemi iptal edilebilir.
- Kullanıcı kurucusu olduğu bir ligi silerse lig, en eski üyeye devredilir. Lig boş kalırsa silinir.
- Silinen kullanıcının geçmiş düellolardaki sonuçları "Silinmiş kullanıcı" olarak görünür.
- **KVKK md. 11 talepleri** (erişim, düzeltme, silme, itiraz): Uygulama içi form ve e-posta adresiyle alınır ve en geç 30 gün içinde yanıtlanır.
- **Veri dışa aktarma:** Kullanıcı Ayarlar'dan bütün verisini (profil, skorlar, geçmiş) JSON dosyası olarak isteyebilir.
- Abonelik, hesap silinince otomatik iptal edilmez (mağaza kuralı). Silme ekranında kullanıcıya aboneliğini mağazadan iptal etmesi gerektiği hatırlatılır.
