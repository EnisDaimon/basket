# Teknik Gereksinimler

> Durum: Onay bekliyor · İlgili: [PRD](01-prd.md), [Görüntü işleme ve skorlama](06-goruntu-isleme-ve-skorlama.md), [Oyun modları ve challenge kataloğu](07-oyun-modlari-ve-challenge-katalogu.md)

## 1. Platformlar ve Desteklenen Cihazlar

| Platform | En düşük sürüm | En düşük donanım |
|---|---|---|
| iOS | iOS 16 | A12 Bionic ve üstü (iPhone XS / XR ve sonrası) |
| Android | Android 10 (API 29) | ARCore desteği, 4 GB RAM, son 5 yılın orta segment yonga setleri |

- Yalnızca telefon desteklenir. Tablet MVP'de resmi olarak desteklenmez.
- Uygulama, oyun sırasında yatay; diğer ekranlarda dikey kullanılır.
- Desteklenen en düşük cihazlardan oluşan bir test listesi tutulur (§10).

## 2. Mimari Genel Bakış

```
┌──────────────────────── Mobil uygulama (React Native) ────────────────────────┐
│  Arayüz (TypeScript)  ──  durum/sorgu  ──  Supabase istemcisi  ──  RevenueCat  │
│          │ olaylar ▲                                                          │
│          ▼ komutlar│                                                          │
│  BasketVision native modülü (Swift / Kotlin)                                   │
│   kamera · ARKit/ARCore tarama · modeller (Core ML / LiteRT) · şut motoru      │
│   · imzalı oturum özeti                                                        │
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
| Native modüller | Expo Modules API |

### 3.2 Cihaz Üzeri Görüntü İşleme

| Alan | Seçim |
|---|---|
| Modül | `BasketVision`: iOS'ta Swift, Android'de Kotlin. Ortak geometri ve şut motoru C++ ile yazılır ve iki platformda paylaşılır |
| Kamera | iOS'ta AVFoundation, Android'de CameraX. Önizleme native bir görünüm olarak arayüze gömülür |
| Saha tarama ve AR işaretçisi | iOS'ta ARKit, Android'de ARCore |
| Model çalıştırma | iOS'ta Core ML (Neural Engine), Android'de LiteRT (GPU/NPU delegate) |
| Modeller | 1) Nesne tespiti: top, çember, panya. 2) Poz tahmini: ayak bileği ve ayak ucu noktaları. 3) Saha çizgisi segmentasyonu |
| Eğitim | PyTorch. Modeller Core ML ve LiteRT formatlarına dönüştürülür |
| Lisans | Uygulamaya giren bütün modeller ve kütüphaneler ticari kullanıma izin veren (Apache-2.0, MIT, BSD) lisanslı olmalı. AGPL/GPL lisanslı modeller kullanılmaz |
| Model güncelleme | Modeller uygulama paketine gömülür ve uygulama güncellemesiyle değişir. Her denemeye model sürümü yazılır |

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
| `attempts` | `id`, `user_id`, `challenge_id`, `session_id`, `mode`, `score`, `max_score`, `shots` (JSONB olay listesi), `telemetry` (JSONB), `model_version`, `app_version`, `started_at`, `completed_at`, `status` | `status` = `valid` / `under_review` / `rejected` / `practice` |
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
| `submit-attempt` | İmzayı, oturumu ve bütünlüğü doğrular; makullük kontrolü yapar; `attempts`, `best_scores`, `user_totals` ve ilgili düelloları günceller |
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
| Taramadan sonra kalibrasyon süresi | ≤ 10 sn |
| Şut sonucu bildirimi (p95) | ≤ 1 sn |
| Şut sırasında kare hızı | ≥ 30 kare/sn |
| 30 dakikalık oturumda pil tüketimi | ≤ %25 |
| Isınma | Telefon ısınırsa önce kare hızı ve model çözünürlüğü düşürülür; oyun kesilmez |
| Uygulama boyutu (indirme) | ≤ 120 MB |
| Liderlik tablosu yükleme süresi | ≤ 1 sn (önbellekten) |

## 9. Güvenlik ve Hile Önleme

- Bütün tablolarda RLS açık. Skorla ilgili tablolara (`attempts`, `best_scores`, `user_totals`) yalnızca servis rolü yazabilir.
- **Cihaz bütünlüğü:** `start-attempt` ve `submit-attempt` çağrılarında App Attest / Play Integrity doğrulaması yapılır.
- **İmzalı deneme:** Native modül deneme özetini, cihazın güvenli donanımında tutulan bir anahtarla imzalar. Sunucu imzayı ve `nonce`'u doğrular. Aynı oturumla ikinci bir gönderim reddedilir.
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
| Görüntü işleme | Çevrimdışı değerlendirme aracı (sabit test kümesi, [06](06-goruntu-isleme-ve-skorlama.md) §12) | Her model ve motor sürümü için doğruluk raporu |
| Saha | Gerçek sahalarda test oturumları | Desteklenen en düşük cihazlar dahil, en az 4 iOS ve 6 Android cihaz |

## 11. Dağıtım, Ortamlar ve CI/CD

- **Depo yapısı (monorepo):**
  - `apps/mobile`: React Native uygulaması
  - `apps/mobile/modules/basket-vision`: Native modül (Swift, Kotlin, C++)
  - `supabase/`: Migration'lar, Edge Function'lar, seed verisi (katalog, şehirler)
  - `ml/`: Model eğitimi, dönüştürme ve değerlendirme
  - `docs/`
- **Ortamlar:** `dev`, `staging`, `prod`. Her biri ayrı bir Supabase projesi ve ayrı bir RevenueCat ortamı.
- **CI:** GitHub Actions. Her PR'da lint, tip kontrolü, birim testleri ve backend testleri çalışır. Model değişikliklerinde görüntü işleme değerlendirmesi de çalışır.
- **Derleme ve yayın:** EAS Build ve EAS Submit. Test sürümleri TestFlight ve Google Play iç test kanalına gider.
- **OTA güncellemeler:** EAS Update yalnızca JavaScript katmanı için kullanılır. Native modül ya da model değişiklikleri mağaza güncellemesi gerektirir.
- **Migration'lar:** `staging` ortamında denendikten sonra `prod` ortamına uygulanır.
