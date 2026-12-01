# Teknik Gereksinimler

> Durum: Onay bekliyor · İlgili: [PRD](01-prd.md), [Görüntü işleme ve skorlama](06-goruntu-isleme-ve-skorlama.md), [Oyun modları ve challenge kataloğu](07-oyun-modlari-ve-challenge-katalogu.md)
>
> Son güncelleme 2026-11-23: görüntü işleme araştırmasının önerileri işlendi (§1, §2, §3.1, §3.2, §4, §5, §8, §9, §10, §11).

## 1. Platformlar ve Desteklenen Cihazlar

| Platform | En düşük sürüm | En düşük donanım |
|---|---|---|
| iOS | iOS 16 (VisionCamera v5'in en düşük sürümüne göre doğrulanacak) | A12 Bionic ve üstü (iPhone XS / XR ve sonrası) |
| Android | Android 10 (API 29) | 4 GB RAM, son 5 yılın orta segment yonga setleri. ARCore şartı yok (MVP'de AR kullanılmıyor) |

- **Cihaz kademeleri:** Tablolara giren oyunların hangi cihazlarda açık olacağı gerçek cihaz ölçümüyle belirlenen bir kademe listesine bağlıdır ([06](06-goruntu-isleme-ve-skorlama.md) §5). C kademesindeki cihazlarda yalnızca antrenman modu çalışır.
- Yalnızca telefon desteklenir. Tablet MVP'de resmi olarak desteklenmez.
- Uygulama, oyun sırasında yatay; diğer ekranlarda dikey kullanılır.
- Desteklenen en düşük cihazlardan oluşan bir test listesi tutulur (§10).

## 2. Mimari Genel Bakış

```
┌──────────────────────── Mobil uygulama (React Native) ────────────────────────┐
│  Arayüz (TypeScript)  ──  durum/sorgu  ──  Supabase istemcisi  ──  RevenueCat  │
│          │ olaylar ▲                                                          │
│          ▼ komutlar│                                                          │
│  VisionCamera v5: kamera oturumu · önizleme · GPU kırpma/boyutlandırma         │
│          │ NativeCameraOutput (her kare, native tampon)                        │
│          ▼                                                                    │
│  BasketVision native modülü (Nitro: Swift / Kotlin + ortak C++)                │
│   kalibrasyon · modeller (Core ML / LiteRT) · C++ şut motoru · kayma izleme    │
│   · imzalı oturum özeti · kare kaynağı: canlı kamera | kayıtlı video (replay)  │
└──────────────────────────────────┬─────────────────────────────────────────────┘
                                   │ HTTPS (yalnızca olaylar ve telemetri, görüntü yok)
┌──────────────────────────────────▼─────────────────── Supabase (AB bölgesi) ───┐
│  Auth · PostgreSQL (+RLS) · Edge Functions · Realtime · Storage · pg_cron      │
└──────────────┬───────────────────────────┬──────────────────────┬──────────────┘
           APNs / FCM                 RevenueCat webhook      App Attest / Play Integrity
```

- Görüntü yalnızca native modülün içinde yaşar. JavaScript katmanına ve sunucuya yalnızca olaylar geçer: kalibrasyon durumu, şut olayları, uyarılar, deneme özeti.
- Skor yazma işlemleri yalnızca sunucu fonksiyonlarıyla yapılır. İstemci veritabanına doğrudan skor yazamaz.

## 3. Teknoloji Seçimleri

### 3.1 Mobil İstemci

| Alan | Seçim |
|---|---|
| Çatı | React Native (New Architecture), Expo (dev client + prebuild) |
| Dil | TypeScript (strict) |
| Navigasyon | Expo Router |
| Sunucu verisi | TanStack Query |
| Yerel durum | Zustand |
| Formlar ve doğrulama | React Hook Form + Zod |
| Metinler | i18next. MVP'de yalnızca Türkçe, ama bütün metinler dosyalardan gelir |
| Ses geri bildirimi | Önceden kaydedilmiş Türkçe ses dosyaları (expo-audio) |
| Derin bağlantılar | Universal Links / App Links (davet linki, QR, lig daveti) |
| Native modüller | Genel modüller için Expo Modules API. `BasketVision`, VisionCamera v5'e bağlanabilmek için Nitro Modules ile yazılır |

### 3.2 Cihaz Üzeri Görüntü İşleme

| Alan | Seçim |
|---|---|
| Modül | `BasketVision`: Nitro tabanlı native modül. iOS'ta Swift, Android'de Kotlin. Takip, parabol uydurma, çember geometrisi, homografi, bölge ve şut durum makinesi ortak C++ motorunda yazılır ve iki platformda paylaşılır. JavaScript tarafına yalnızca olaylar geçer |
| Kamera | **VisionCamera v5** (MIT). Kamera oturumu, önizleme, fps/çözünürlük kısıtları, pozlama ve beyaz dengesi kilidi ile GPU'da kırpma ve boyutlandırma VisionCamera'dadır. `BasketVision` kareleri `NativeCameraOutput` ile native tampon olarak alır. AVFoundation/CameraX elle yazılmaz. `expo-camera` kare başına erişim sunmadığı için oyunda kullanılmaz |
| Kalibrasyon | Klasik görüntü işleme: OpenCV 4.x (Apache-2.0) C++ motoruna gömülür. Ayrıntılar [06](06-goruntu-isleme-ve-skorlama.md) §2. MVP'de ARKit/ARCore kullanılmaz; AR ile tripod yeri işaretleme v2'ye ertelendi |
| Model çalıştırma | iOS'ta Core ML (Neural Engine). Android'de **LiteRT `CompiledModel`** (GPU/NPU); NNAPI'ye dayanılmaz. Yedek çalışma ortamı: ncnn (BSD-3) veya MNN (Apache-2.0). Çıkarım ayrı bir kuyrukta "meşgulse kareyi at" kuralıyla çalışır |
| Prototip araçları | react-native-executorch ve react-native-fast-tflite yalnızca V0 ölçümleri ve prototip için kullanılabilir, ürüne girmez. react-native-executorch iOS 17 ister ve hazır gelen YOLO26 ağırlıkları AGPL'dir |
| Modeller | 1) Nesne tespiti: top, çember, panya, kişi (NanoDet-Plus, PP-PicoDet, YOLOX ya da D-FINE-N/DEIM v1 boyutunda bir öğrenci model). 2) Poz tahmini: topuk ve ayak ucu noktaları (MediaPipe Pose Landmarker ya da RTMPose). 3) Zamansal basket sınıflandırıcısı (çember ROI'sinde 8–16 kare). Saha çizgileri model değil klasik görüntü işlemeyle bulunur; segmentasyon modeli v2'ye ertelendi |
| Takip | Top için kendi Kalman + parabol takipçimiz (C++). Kişi kilidi için ByteTrack veya OC-SORT (MIT) |
| Eğitim | PyTorch. Büyük bir Apache lisanslı öğretmen modelden (RF-DETR N/S/M/L ya da D-FINE-L) küçük öğrenci modele distilasyon. Dönüşüm: coremltools (BSD-3), litert-torch (Apache-2.0), onnx2tf (MIT). NMS ve kod çözme modelin dışında tutulur. Top başlığında INT8 yerine QAT ya da FP16 tercih edilir |
| Lisans | Uygulamaya giren bütün modeller ve kütüphaneler ticari kullanıma izin veren (Apache-2.0, MIT, BSD) lisanslı olmalı. Lisans **kod ve ağırlıklar için ayrı ayrı** kontrol edilir. Yalnızca şirket içinde kullanılan araçların (etiketleme, ön etiket modelleri) lisansı ve sürümü veri manifestinde kayıtlı tutulur |
| Hariç tutulanlar | Ultralytics YOLOv5/8/11/26 (pose dahil) ve YOLOv10/12/13: AGPL-3.0. YOLOv9 (WongKinYiu) ve Gold-YOLO: GPL-3.0. DEIMv2: 24.08.2026'dan itibaren ticari olmayan lisans. RF-DETR Atto/Femto/Pico/XL/2XL: Roboflow PML. PnLCalib (ve lisansı doğrulanana kadar NBJW): GPL-2.0+. SORT: GPL-3.0. BoxMOT: AGPL-3.0. Açık kaynak şut takip projeleri (avishah3, chonyy) ve SportsMOT veri seti (CC BY-NC) |
| Model güncelleme | Modeller uygulama paketine gömülür ve uygulama güncellemesiyle değişir. Her model için SHA-256 ve imza manifesti tutulur. Her denemeye model, motor ve kalibrasyon sürümü yazılır; sorunlu bir model sürümünün denemeleri geriye dönük karantinaya alınabilir |

### 3.3 Backend ve API

- **Supabase:** PostgreSQL, Auth, Edge Functions (Deno/TypeScript), Realtime, Storage, pg_cron.
- **Bölge:** AB (Frankfurt). Yurt dışına veri aktarımına ilişkin KVKK yükümlülükleri [08-gizlilik-ve-uyum.md](08-gizlilik-ve-uyum.md) dosyasında ele alınacak.
- Okumalar, satır düzeyi güvenlik (RLS) altında doğrudan PostgREST üzerinden yapılır. Yazmaların kritik olanları (skor, lig, challenge) Edge Function üzerinden geçer.

### 3.4 Veritabanı ve Depolama

- PostgreSQL (Supabase). Şema değişiklikleri sürüm kontrollü migration dosyalarıyla yapılır.
- Profil fotoğrafları Supabase Storage'da, sıkıştırılmış olarak (en fazla 512×512, WebP) saklanır.

### 3.5 Kimlik Doğrulama

- Supabase Auth: e-posta + şifre (e-posta doğrulama zorunlu), Google ile giriş, Apple ile giriş.
- iOS'ta native Apple girişi, Android'de Google Credential Manager kullanılır.
- Oturum token'ları cihazın güvenli deposunda (Keychain / Keystore) saklanır.

### 3.6 Bildirim Altyapısı

- Expo Notifications (APNs + FCM).
- Bildirimler Edge Function'lardan ve zamanlanmış işlerden gönderilir. Kullanıcının bildirim tercihleri sunucuda kontrol edilir.

### 3.7 Abonelik

- RevenueCat (App Store + Google Play).
- Premium durumu, RevenueCat webhook'u ile sunucuda güncellenir. Premium kontrolleri istemcide değil sunucuda yapılır (lig kurma, özel challenge oluşturma).

### 3.8 Analitik ve Hata İzleme

- **Hata izleme:** Sentry (JS ve native çökmeler).
- **Ürün analitiği:** PostHog (AB bulutu). PRD'deki metrikler için olay şeması ayrıca tanımlanacak.
- Kamera görüntüsü hiçbir analitik ya da hata raporuna eklenmez.

## 4. Veri Modeli

```
profiles ─┬─< friendships >─┬─ profiles
          ├─< attempts >── challenges
          ├─< best_scores >─ challenges
          ├─< user_totals
          ├─< league_members >── leagues
          ├─< duel_participants >── duels ── challenges
          └─< push_tokens, notification_prefs, blocks, reports
cities ──< profiles
```

| Tablo | Temel alanlar | Notlar |
|---|---|---|
| `profiles` | `id` (auth.users), `username` (benzersiz, küçük harf), `display_name`, `avatar_path`, `birth_date`, `city_id`, `city_changed_at`, `is_premium`, `visibility` (`public`/`private`), `analytics_opt_out`, `deleted_at`, `created_at` | `is_premium` yalnızca webhook ile değişir |
| `cities` | `id`, `name`, `plate_code` | 81 il, sabit veri |
| `friendships` | `user_low`, `user_high`, `status` (`pending`/`accepted`), `requested_by`, `created_at` | Her çift için tek satır |
| `blocks` | `blocker_id`, `blocked_id` | Engelleme, arkadaşlığı ve görünürlüğü kaldırır |
| `challenges` | [07](07-oyun-modlari-ve-challenge-katalogu.md) §3'teki alanlar; `steps`, `allowed_zones` ve `extra_rules` JSONB | `source` = `CATALOG` / `CUSTOM`, `status` = `active` / `archived` |
| `attempt_sessions` | `id`, `user_id`, `challenge_id`, `nonce`, `issued_at`, `expires_at` | Tablolara giren her deneme sunucudan alınan bir oturumla başlar |
| `attempts` | `id`, `user_id`, `challenge_id`, `session_id`, `mode`, `score`, `max_score`, `shots` (JSONB olay listesi), `telemetry` (JSONB, sıkıştırılmış), `model_version`, `pipeline_version`, `calibration_version`, `device_model`, `os_version`, `integrity_tier`, `app_version`, `started_at`, `completed_at`, `status` | `status` = `valid` / `under_review` / `rejected` / `practice`. `integrity_tier` = `strong` / `basic` / `none`; genel tablolara yalnızca `strong` girer |
| `best_scores` | `user_id`, `challenge_id`, `period` (`all` ya da `2026-12`), `score`, `achieved_at`, `attempt_id` | Geçerli bir deneme bu tabloyu günceller |
| `user_totals` | `user_id`, `mode` (`CHALLENGE`/`ZAMANA_KARSI`), `period`, `total`, `updated_at` | Yalnızca katalog challenge'larından hesaplanır |
| `leagues` | `id`, `name`, `owner_id`, `created_at` | Kurulurken sahibinin premium olması gerekir |
| `league_members` | `league_id`, `user_id`, `role` (`owner`/`member`), `joined_at` | En fazla 50 üye |
| `league_invites` | `code`, `league_id`, `created_by`, `expires_at` | Davet linki ve QR bu kodu taşır |
| `duels` | `id`, `challenge_id`, `creator_id`, `created_at`, `ends_at` (+7 gün), `status` (`open`/`finished`) | Kullanıcılar arası challenge |
| `duel_participants` | `duel_id`, `user_id`, `status` (`invited`/`accepted`/`declined`), `accepted_at`, `best_score`, `best_at` | En fazla 11 katılımcı (gönderen + 10) |
| `season_badges` | `user_id`, `period`, `board` (şehir/ülke + mod), `rank` | Sezon sonunda ilk 3 |
| `push_tokens`, `notification_prefs` | Cihaz token'ları; bildirim türü başına açık/kapalı | |
| `reports` | `reporter_id`, `target_user_id`, `reason`, `created_at` | |

## 5. API Tasarımı

**Doğrudan okumalar (PostgREST + RLS):** profiller, arkadaşlar, katalog, ligler, tablolar (view'lar üzerinden), challenge geçmişi.

**Edge Function'lar**

| Fonksiyon | Görev |
|---|---|
| `start-attempt` | Cihaz bütünlüğünü doğrular, `nonce` içeren bir deneme oturumu açar |
| `submit-attempt` | İmzayı, oturumu ve bütünlüğü doğrular; skoru telemetriden yeniden hesaplar; makullük kontrolü yapar; `integrity_tier` atar; `attempts`, `best_scores`, `user_totals` ve ilgili düelloları günceller. Şut başına yaklaşık 1–2 KB telemetriyle istek gövdesi sınırı (bugün 256.000 karakter, en fazla 400 şut) yetmez: telemetri nicemlenmiş tamsayı dizileri olarak kodlanır ya da sınır yükseltilir |
| `friend-request` / `friend-respond` | Arkadaşlık isteği gönderir ve yanıtlar |
| `create-league` | Premium kontrolü yapar, lig kurar |
| `create-invite` / `accept-invite` | Lig ve arkadaşlık davet kodlarını üretir ve kullanır |
| `create-custom-challenge` | Premium kontrolü ve [07](07-oyun-modlari-ve-challenge-katalogu.md) §5.5'teki sınırların doğrulanması |
| `send-duel` / `respond-duel` | Kullanıcılar arası challenge gönderir ve yanıtlar |
| `change-city` | 30 günlük sınırı uygular |
| `revenuecat-webhook` | `is_premium` alanını günceller |
| `delete-account` | Hesabı ve kişisel verileri siler |

**Zamanlanmış işler (pg_cron)**
- Her ayın 1'i, 00:00 (Türkiye saati): sezonu kapatır, rozetleri dağıtır.
- Her 5 dakikada bir: süresi dolan düelloları sonuçlandırır ve bildirim gönderir.
- Her gece: süresi geçmiş deneme oturumlarını ve davetleri temizler.

## 6. Liderlik Tablosu Hesaplama

- Her geçerli deneme, aynı transaction içinde `best_scores` (`all` ve o ayın dönemi) ve `user_totals` tablolarını günceller.
- **Bölgesel tablolar:** `user_totals` / `best_scores` ile `profiles.city_id` birleştirilir. Şehir değişikliği skorları otomatik olarak taşır, çünkü sıralama kullanıcının o anki şehrine göre yapılır.
- **Özel lig tabloları:** Aynı tabloların lig üyeleriyle sınırlandırılmış hali.
- **Kullanıcının kendi sırası:** `COUNT(*) WHERE total > benim_toplamım` + eşitlik kuralı (skora önce ulaşan). Uygun indekslerle bu sorgu her ölçekte hızlı kalır.
- İlk 100 satır her tablo için 60 saniye önbelleğe alınır.
- `under_review` durumundaki denemeler, onaylanana kadar hiçbir tabloya girmez.

## 7. Çevrimdışı Çalışma ve Senkronizasyon

- **Tablolara giren oyunlar internet gerektirir.** Oyun başlarken `start-attempt` ile oturum alınır. Bağlantı yoksa kullanıcı antrenman moduna yönlendirilir.
- Oyun sırasında bağlantı koparsa oyun devam eder. İmzalı deneme cihazda bekletilir ve bağlantı geldiğinde gönderilir. Oturum, açıldıktan sonra 2 saat içinde gönderilmezse deneme antrenman olarak kaydedilir.
- **Antrenman modu tamamen çevrimdışı çalışır.** Antrenman skorları yalnızca kişisel geçmişe yazılır ve bağlantı geldiğinde senkronize edilir.
- Katalog ve kullanıcı profili cihazda önbelleğe alınır. Çevrimdışıyken uygulama açılabilir ve geçmiş görüntülenebilir.

## 8. Performans, Pil ve Isınma Hedefleri

| Metrik | Hedef |
|---|---|
| Uygulamanın soğuk açılışı | ≤ 2,5 sn (desteklenen en düşük cihazda) |
| Kalibrasyon süresi (4 dokunuştan onaya) | ≤ 10 sn |
| Şut sonucu bildirimi (p95) | ≤ 1 sn |
| Kare hızı | Kamera ve takip ≥ 30 Hz; tespit atış penceresinde kademeye göre 15–30 Hz, boşta ≈ 5 Hz ([06](06-goruntu-isleme-ve-skorlama.md) §5) |
| 30 dakikalık oturumda pil tüketimi | ≤ %25 |
| Isınma | Termal durum izlenir (iOS `ProcessInfo.thermalState`, Android `PowerManager` termal durumu). Telefon ısınırsa önce tespit hızı ve model çözünürlüğü düşürülür; oyun kesilmez. Her kademe için 20 dakikalık sürekli replay testinde fps ve termal durum kaydedilir |
| Uygulama boyutu (indirme) | ≤ 120 MB |
| Liderlik tablosu yükleme süresi | ≤ 1 sn (önbellekten) |

## 9. Güvenlik ve Hile Önleme

- Bütün tablolarda RLS açık. Skorla ilgili tablolara (`attempts`, `best_scores`, `user_totals`) yalnızca servis rolü yazabilir.
- **Cihaz bütünlüğü:** `start-attempt` ve `submit-attempt` çağrılarında App Attest / Play Integrity doğrulaması yapılır. İstemcide SDK 58'deki `@expo/app-integrity` modülü kullanılır. App Attest simülatörde çalışmaz.
- **Sunucu doğrulaması:** iOS'ta App Attest doğrulaması Edge Function içinde yapılır (`@bradford-tech/supabase-integrity-attest` aday; az kullanıldığı için güvenlik denetiminden geçirilmeli). Android'de Play Integrity token'ı Google'ın `decodeIntegrityToken` sunucu çağrısıyla çözülür; Deno'dan çalıştığı doğrulanacak. `appAccessRiskVerdict` ve `recentDeviceActivity` alanları risk puanına girer.
- **İmzalı deneme:** `start-attempt` en az 16 baytlık bir `nonce` üretir. Native modül kanonik deneme özetini oluşturur ve SHA-256(özet ‖ nonce) değerini iOS'ta assertion'a, Android'de `requestHash`'e bağlar. Sunucu imzayı ve `nonce`'u doğrular. Aynı oturumla ikinci bir gönderim reddedilir.
- **Bütünlük kademeleri:** `strong` / `basic` / `none`. Genel tablolara yalnızca `strong` denemeler girer; diğerleri kişisel geçmişe yazılır. Hiçbir sinyal tek başına engelleme yapmaz.
- **Makullük kontrolleri:** [06-goruntu-isleme-ve-skorlama.md](06-goruntu-isleme-ve-skorlama.md) §10.
- **Hız sınırı:** Kullanıcı ve IP başına (deneme başlatma, arkadaşlık isteği, düello gönderme).
- **Kullanıcı içeriği:** Kullanıcı adı, lig adı ve challenge adı küfür/hakaret filtresinden geçer.
- Gizli anahtarlar (servis rolü, RevenueCat) yalnızca sunucuda tutulur.

## 10. Test Stratejisi

| Katman | Araç | Kapsam |
|---|---|---|
| Birim | Jest (TS), XCTest, JUnit, GoogleTest (C++ şut motoru) | Puanlama, bölge geometrisi, kurallar |
| Bileşen | React Native Testing Library | Ekranlar ve bileşenler |
| Uçtan uca | Maestro | Kayıt, lig, challenge gönderme vb. ana akışlar |
| Backend | pgTAP + Deno testleri | RLS politikaları, Edge Function'lar, sezon işleri |
| Görüntü işleme | **Native replay düzeneği**: kayıtlı videoyu (iOS AVAssetReader, Android MediaCodec) canlı yolla aynı C++ motoru ve modellerden geçirir. Sabit test kümesi `eval-v1` ([06](06-goruntu-isleme-ve-skorlama.md) §12) | Her model ve motor sürümü için doğruluk raporu (güven sınırlarıyla), McNemar testiyle üretimdeki sürüme göre gerileme kontrolü |
| Cihaz laboratuvarı | 8–12 fiziksel telefon ve ekransız sabit bir test düzeneği | Kademe başına gecikme, fps, ısınma ve pil. Bulut cihaz çiftlikleri kameraya kontrollü görüntü veremediği için yalnızca replay performansında kullanılır |
| Saha | Gerçek sahalarda test oturumları | Desteklenen en düşük cihazlar dahil, en az 4 iOS ve 6 Android cihaz |

## 11. Dağıtım, Ortamlar ve CI/CD

- **Depo yapısı (düz):**
  - `src/`: React Native uygulaması (Expo Router ekranları `src/app/`)
  - `modules/basket-vision`: Native modül (Swift, Kotlin, C++)
  - `supabase/`: Migration'lar, Edge Function'lar, seed verisi (katalog, şehirler)
  - `ml/`: Model eğitimi, dönüştürme ve değerlendirme. Veri seti sürümleme DVC, deney takibi MLflow (ikisi de Apache-2.0)
  - `docs/`
- **Ortamlar:** `dev`, `staging`, `prod`. Her biri ayrı bir Supabase projesi ve ayrı bir RevenueCat ortamı.
- **CI:** GitHub Actions. Her PR'da lint, tip kontrolü, birim testleri ve backend testleri çalışır. Model ya da motor değişikliklerinde replay düzeneğiyle görüntü işleme değerlendirmesi de çalışır ve [06](06-goruntu-isleme-ve-skorlama.md) §12 hedefleri, en düşük kademedeki gecikme ve McNemar gerileme testi bir kapı olarak uygulanır.
- **Development build:** VisionCamera ve `BasketVision` native kod içerdiği için uygulama Expo Go'da değil development build ile çalışır (`eas build --profile development`).
- **Derleme ve yayın:** EAS Build ve EAS Submit. Test sürümleri TestFlight ve Google Play iç test kanalına gider.
- **OTA güncellemeler:** EAS Update yalnızca JavaScript katmanı için kullanılır. Native modül ya da model değişiklikleri mağaza güncellemesi gerektirir.
- **Migration'lar:** `staging` ortamında denendikten sonra `prod` ortamına uygulanır.
