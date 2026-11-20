# Kullanıcı Akışları

> Durum: Onay bekliyor · İlgili: [PRD](01-prd.md), [Oyun modları ve challenge kataloğu](07-oyun-modlari-ve-challenge-katalogu.md), [Gizlilik ve uyum](08-gizlilik-ve-uyum.md)
>
> Ekranlar 6 bölüme ayrılmıştır (A-F). Figma'daki ekran tasarımları da bu bölümlere göre, bölüm bölüm yapılacak.

## 1. Ekran Envanteri

### A. Karşılama ve Hesap

| Kod | Ekran |
|---|---|
| A1 | Açılış (splash) |
| A2 | Tanıtım (3 sayfa) |
| A3 | Giriş seçenekleri: Apple / Google / E-posta |
| A4 | E-posta ile kayıt |
| A5 | E-posta ile giriş |
| A6 | Şifre sıfırlama |
| A7 | E-posta doğrulama bekleniyor |
| A8 | Profil oluşturma: kullanıcı adı, doğum tarihi, şehir, fotoğraf (isteğe bağlı) |
| A9 | Yaş engeli (13 yaşından küçük) |

### B. Oyna

| Kod | Ekran |
|---|---|
| B1 | Oyna sekmesi: mod seçimi, öne çıkan challenge, son oynananlar |
| B2 | Challenge kataloğu (zorluğa göre filtre) |
| B3 | Zamana karşı görev listesi |
| B4 | Challenge / görev detayı: adımlar, maksimum skor, en iyi skorum, sıralama özeti, "Oyna", "Düello gönder" |
| B5 | Kamera izni gerekçesi |
| B6 | Saha tarama |
| B7 | Telefon yerleşimi: saha krokisi + AR işaretçisi |
| B8 | Görüş doğrulama ve hazır ekranı ("Başla") |
| B9 | Oyun ekranı — Challenge (yatay) |
| B10 | Oyun ekranı — Zamana karşı (yatay) |
| B11 | Oyun içi katmanlar: geri sayım, duraklatma, uyarılar, yeniden doğrulama |
| B12 | Sonuç ekranı |
| B13 | Skor kartı paylaşma önizlemesi |
| B14 | Antrenman modu bilgilendirmesi (çizgi yok / internet yok) |

### C. Sıralama ve Ligler

| Kod | Ekran |
|---|---|
| C1 | Sıralama sekmesi: kapsam (Liglerim / Şehrim / Türkiye), mod (Challenge / Zamana karşı), dönem (Bu sezon / Tüm zamanlar), görünüm (Toplam / tek challenge) |
| C2 | Liglerim listesi |
| C3 | Lig detayı (tablo) |
| C4 | Lig kur (Premium) |
| C5 | Lig daveti: link paylaş, QR göster |
| C6 | Lig ayarları ve üye yönetimi |
| C7 | Davetle lige katılma onayı |

### D. Düellolar

| Kod | Ekran |
|---|---|
| D1 | Düellolar sekmesi: Gelen / Aktif / Biten |
| D2 | Düello gönder: challenge seç → arkadaş seç → gönder |
| D3 | Düello detayı: katılımcılar, anlık en iyi skorlar, kalan süre, "Oyna" |
| D4 | Gelen düello: kabul / reddet |
| D5 | Özel challenge oluşturucu (Premium) |
| D6 | Özel challenge'larım |

### E. Profil, Arkadaşlar ve Ayarlar

| Kod | Ekran |
|---|---|
| E1 | Profilim: toplam puanlar, en iyi skorlar, rozetler, son oyunlar |
| E2 | Başka bir oyuncunun profili |
| E3 | Oyun geçmişi ve deneme detayı (şut şut döküm) |
| E4 | Arkadaşlar ve istekler |
| E5 | Arkadaş ekle: kullanıcı adıyla ara, QR göster, QR tara, davet linki paylaş |
| E6 | Ayarlar |
| E7 | Profili düzenle (şehir değişikliği dahil) |
| E8 | Bildirim tercihleri |
| E9 | Gizlilik: profil görünürlüğü, analitik, veri dışa aktarma |
| E10 | Hesabı sil |
| E11 | Abonelik yönetimi |

### F. Premium ve Sistem Durumları

| Kod | Ekran |
|---|---|
| F1 | Premium satın alma (paywall) |
| F2 | Bildirim izni gerekçesi |
| F3 | Çevrimdışı durumu |
| F4 | Boş durumlar (lig yok, arkadaş yok, düello yok, tablo boş) |
| F5 | Hata durumları |
| F6 | Zorunlu güncelleme |

## 2. Navigasyon Yapısı

```
Alt sekme çubuğu (dikey ekranlar)
├── Oyna       → B1 → B2/B3 → B4 → [kurulum: B5 → B6 → B7 → B8] → B9/B10 → B12
├── Sıralama   → C1 ⇄ C2 → C3 → C6
├── Düellolar  → D1 → D3 / D4 ;  D1 → D2 ;  D1 → D5/D6
└── Profil     → E1 → E3 / E4 → E5 ;  E1 → E6 → E7…E11
```

- Oyun akışı (B5–B12) tam ekrandır. Sekme çubuğu gizlenir. B8, B9 ve B10 yatay, diğer ekranlar dikeydir. B8'de telefon yerine konmuştur ve oyun boyunca yatay kalır ([06](06-goruntu-isleme-ve-skorlama.md) §1).
- Bir oyuncunun profili (E2) her yerden açılabilir: tablo satırları, düello katılımcıları, arkadaş listesi.
- Derin bağlantılar: `basket.app/i/<kod>` (arkadaş daveti), `basket.app/l/<kod>` (lig daveti), `basket.app/d/<id>` (düello). Bunlar uygulamayı ilgili ekranda açar.
- Düellolar sekmesinde yanıt bekleyen düello sayısı rozet olarak gösterilir.

## 3. Akışlar

### A. Karşılama ve Hesap

#### A-1 İlk açılış ve kayıt

1. A1 → A2: 3 sayfalık tanıtım. "Telefonunu koy → Şut at → Sıralamada yüksel". Atlanabilir.
2. A3: Apple / Google / E-posta. Altında aydınlatma metni linki ve onay.
3. E-posta seçilirse: A4 (e-posta, şifre) → A7 (doğrulama e-postası gönderildi; doğrulama linki uygulamayı açar).
4. A8: kullanıcı adı (anlık müsaitlik kontrolü), doğum tarihi, şehir (81 il listesi, aramalı), fotoğraf (isteğe bağlı).
   - 13 yaşından küçükse → A9. Hesap oluşturulmaz.
5. Bir davet linkiyle gelinmişse, kayıttan sonra ilgili arkadaşlık isteği ya da lig onayı (C7) gösterilir.
6. B1'e geçilir. İlk kez oynayan kullanıcıya "İlk oyunun" kartı gösterilir ve rehberli kurulum başlatılır (B-1).

#### A-2 Giriş ve şifre sıfırlama

- A3 → Apple/Google: tek dokunuşla giriş. Hesap yoksa A8'e yönlendirilir.
- A3 → E-posta → A5 → (Şifremi unuttum) → A6: sıfırlama linki gönderilir.
- Oturum açık kalır. Uygulama her açılışta doğrudan B1'den başlar.

### B. Oyna

#### B-1 Saha kurulumu (tarama → yerleşim → doğrulama)

1. B4'te "Oyna" ya da B1'de hızlı başlatma.
2. Kamera izni yoksa B5 (gerekçe) → sistem izni. Reddedilirse ayarlara yönlendiren bir açıklama gösterilir.
3. İnternet yoksa → B14 (antrenman modu) ve kullanıcının onayıyla devam.
4. **B6 Saha tarama:** Kullanıcı telefonu elinde tutup potadan tepeye doğru gezdirir. Tespit edilen çizgiler görüntünün üzerine çizilir ve ilerleme çubuğu dolar.
   - Gerekli çizgiler bulunamazsa: "Üçlük çizgisini göremiyorum" gibi yönlendirme, iki denemeden sonra B14 (antrenman modu).
   - Aynı sahaya geri dönüldüyse kayıtlı kalibrasyon önerilir ("Bu sahayı tanıyorum").
5. **B7 Telefon yerleşimi:** Kroki üzerinde ve AR görüntüsünde hedef nokta gösterilir. Kullanıcı o noktaya yürür. Yükseklik önerisi (1-1,5 m) ve tripod/çanta ipucu verilir.
6. **B8 Doğrulama:** Telefon yere konduktan sonra pota, çizgiler ve sabitlik kontrol edilir. Her kontrol yeşil olunca "Başla" butonu aktif olur.
   - Bazı bölgeler görülmüyorsa: "Sol köşe görünmüyor; bu bölgeyi içeren challenge'lar kapalı" uyarısı ve B4'e dönme seçeneği.

#### B-2 Challenge oynama

1. B8'de "Başla" → B11: **10 saniyelik geri sayım** (sesli: "10… 3, 2, 1, başla"). Oyuncu bu sırada yerine yürür.
   - Oyuncu sahada elini kaldırırsa geri sayım durur. Tekrar el kaldırınca devam eder.
2. **B9:** Ekranda uzaktan okunabilen büyük öğeler: sıradaki bölge (kroki + ad), bölgedeki kalan şut, toplam skor, son şutun sonucu.
   - Her şuttan sonra: ses (basket / ıska), ekranda renk geri bildirimi, skor güncellemesi.
   - Bölgenin şutları bitince: sesli yönlendirme, "Şimdi sağ kanat, üçlük".
   - Yanlış bölge ya da çizgiye basma: uyarı sesi + "Çizgiye bastın, sayılmadı" metni. Hak harcanmaz.
3. **B11 durumları:**
   - 60 sn şut atılmazsa: duraklatma.
   - Telefon yerinden oynarsa: duraklatma ve yeniden doğrulama (B8).
   - Oyuncu kadrajdan çıkarsa: "Seni göremiyorum" uyarısı.
   - Kullanıcı telefona dokunursa: duraklatma menüsü (Devam / Yeniden başla / Çık). Çıkış, denemeyi kaydetmez.
4. Son şut → B12.

#### B-3 Zamana karşı oynama

1. B-2'deki adımın aynısıyla 10 saniyelik geri sayım.
2. **B10:** Kalan süre (çok büyük), skor, izinli bölgeler, son şutun sonucu ve değeri (+3 / +2 / +1).
   - Son 10 saniye sesli olarak sayılır.
   - İzin verilmeyen bölgeden atılan şut: uyarı, sayılmaz.
3. Süre dolar → havadaki şut sonuçlanır → B12.

#### B-4 Sonuç ve paylaşım

1. **B12 Sonuç:** Skor / maksimum skor, bölge bazında isabet dökümü (kroki üzerinde ısı haritası), kişisel rekor işareti, şehir ve lig sıralamasındaki yeni yer ("Ankara'da 34. sıraya yükseldin").
   - Deneme gönderiliyorsa "Kaydediliyor…". Bağlantı yoksa "Bağlantı gelince kaydedilecek".
   - Deneme incelemeye alınırsa: "Skorun inceleniyor, kısa süre içinde tablolara eklenecek".
   - Antrenman modundaysa: "Antrenman — tablolara girmez".
2. Aksiyonlar: **Tekrar oyna** (kurulum atlanır, doğrudan B8) · **Düello gönder** (D2'ye, challenge seçili olarak) · **Paylaş** (B13) · **Kapat** (B4'e).
3. **B13:** Skor kartı görseli (skor, challenge adı, bölge dökümü, sıralama, uygulama indirme linki) → sistem paylaşım menüsü.

### C. Sıralama ve Ligler

#### C-1 Tabloları görüntüleme

1. C1 açılır. Varsayılan seçim: Şehrim · Challenge · Bu sezon · Toplam.
2. Kullanıcı 4 seçiciyle tabloyu değiştirir. "Tek challenge" görünümünde bir challenge seçilir.
3. Tablonun alt kısmında kullanıcının kendi satırı her zaman sabit durur (kaçıncı olduğu, puanı).
4. Bir satıra dokununca E2 (gizli profillerde açılmaz).
5. Sezonun bitmesine kalan süre başlıkta gösterilir.

#### C-2 Lig kurma ve davet

1. C2 → "Lig kur".
   - Kullanıcı premium değilse → F1 (paywall). Satın alırsa C4'e devam edilir.
2. C4: lig adı → oluştur.
3. C5: arkadaş listesinden seç ve/veya davet linkini paylaş ve/veya QR kodu göster.
4. C3: lig tablosu (C1'deki seçicilerle aynı yapı, kapsam bu lige sabit).

#### C-3 Lige katılma

1. Davet linki / QR → C7: lig adı, kurucu, üye sayısı → "Katıl".
   - Uygulama kurulu değilse: mağaza → kurulum → kayıt (A-1) → C7.
   - Lig doluysa (50 üye): "Bu lig dolu".
2. Arkadaş listesinden davet edildiyse: bildirim → C7.

#### C-4 Lig yönetimi

- C6 (yalnızca kurucu): üyeyi çıkar, davet linkini yenile, ligi yeniden adlandır, ligi sil.
- C6 (üye): ligden ayrıl.

### D. Düellolar

#### D-1 Düello gönderme

1. D1 → "Düello gönder" ya da B4 / B12'deki "Düello gönder".
2. D2: challenge seç (Katalog / Zamana karşı / Özel challenge'larım) → arkadaş seç (en fazla 10) → gönder.
3. D3: düello oluşur, 7 günlük sayaç başlar. Gönderen hemen oynayabilir.

#### D-2 Düelloya yanıt verme ve oynama

1. Bildirim ya da D1 > Gelen → D4: gönderen, challenge, katılımcılar, kalan süre → Kabul et / Reddet.
2. Kabul → D3 → "Oyna" → kurulum (B-1) → oyun (B-2 / B-3) → B12. B12'de düellodaki yeni sıra da gösterilir.
3. D3'te katılımcıların anlık en iyi skorları gerçek zamanlı güncellenir. Kullanıcı süre bitene kadar istediği kadar tekrar oynayabilir.

#### D-3 Düellonun sonuçlanması

1. 7 gün dolar → bütün katılımcılara bildirim gider ("Düelloyu Mert kazandı").
2. D1 > Biten → D3 (sonuç görünümü): sıralama, kazanan, "oynamadı" olanlar, "Rövanş" butonu (aynı challenge ve aynı kişilerle yeni bir düello).

#### D-4 Özel challenge oluşturma (Premium)

1. D1 ya da D2 → "Özel challenge oluştur".
   - Kullanıcı premium değilse → F1.
2. D5: tür (Şut sayılı / Süreli) → bölgeleri kroki üzerinde seç → şut sayısı / süre → ek kural → ad → önizleme (maksimum skor, otomatik zorluk) → kaydet.
3. Kaydedilen challenge D6'da durur ve doğrudan D2'ye gönderilebilir.

### E. Profil, Arkadaşlar ve Ayarlar

#### E-1 Profil ve geçmiş

1. E1: kullanıcı adı, fotoğraf, şehir; Challenge ve Zamana karşı toplam puanları; challenge bazında en iyi skorlar; sezon rozetleri; son oyunlar.
2. Son oyunlar → E3: şut şut döküm (bölge, sonuç, ihlal), kroki üzerinde gösterim.
3. E2 (başkası): açık profilde herkes, gizli profilde yalnızca arkadaşlar detayları görür. Aksiyonlar: Arkadaş ekle, Düello gönder, Engelle, Şikâyet et.

#### E-2 Arkadaş ekleme

1. E4 → "Arkadaş ekle" → E5:
   - **Ara:** kullanıcı adıyla arama (gizli profiller sonuçlarda çıkmaz) → istek gönder.
   - **QR göster:** kullanıcının kişisel QR kodu.
   - **QR tara:** kamera açılır → profil → istek gönder.
   - **Link paylaş:** sistem paylaşım menüsü.
2. Karşı taraf bildirim alır → E4 > İstekler → Kabul / Reddet.

#### E-3 Ayarlar

- E7 Profili düzenle: görünen ad, fotoğraf, şehir. Şehir son 30 gün içinde değiştirildiyse kilitli olur ve bir sonraki değişiklik tarihi gösterilir.
- E8 Bildirimler: tür başına açık/kapalı.
- E9 Gizlilik: profil Açık/Gizli, analitik açık/kapalı, verilerimi indir.
- E11 Abonelik: plan, yenilenme tarihi, mağazada yönet.
- E10 Hesabı sil: sonuçların açıklaması → abonelik hatırlatması → onay (kullanıcı adını yazarak) → çıkış.
- Ayrıca: Çıkış yap, Gizlilik politikası, Aydınlatma metni, Yardım, Uygulama sürümü.

### F. Premium ve Sistem Durumları

#### F-1 Premium satın alma

1. Tetikleyiciler: lig kur (C2), özel challenge oluştur (D1/D2), E1'deki Premium kartı.
2. F1: Premium'un getirdikleri (lig kurma, özel challenge), aylık/yıllık plan, 7 gün ücretsiz deneme → mağaza ödeme sayfası.
3. Başarılı olursa kullanıcı tetikleyen ekrana döner ve işlemine devam eder.

#### F-2 Bildirim izni

- İlk arkadaş isteği gönderildiğinde, ilk düello gönderildiğinde ya da ilk lige katılındığında F2 (gerekçe) → sistem izni.

## 4. Hata ve Kenar Durumları

| Durum | Davranış |
|---|---|
| İnternet yok (uygulama açılışı) | Önbellekteki veriler gösterilir, üstte "Çevrimdışısın" bandı. Oyun yalnızca antrenman modunda |
| İnternet yok (oyun sonu) | Deneme cihazda bekler, 2 saat içinde gönderilir. Gönderilemezse antrenman olarak kaydedilir |
| Kamera izni reddedildi | Oyun başlatılamaz. Ayarlara giden buton |
| Saha çizgileri bulunamadı | İki denemeden sonra antrenman modu önerilir |
| Işık yetersiz | Oyun başlatılmaz, açıklama gösterilir |
| Belirsiz şut oranı yüksek | Oyun sırasında bir kez "Telefonun konumunu ya da ışığı kontrol et" uyarısı |
| Pil %15'in altında | Oyun başlamadan uyarı |
| Telefon ısındı | Oyun kesilmez. Kalite düşürülür. Gerekirse oyun sonunda bilgi verilir |
| Deneme incelemeye alındı | B12'de bilgi, sonuç bildirimle gelir |
| Cihaz bütünlüğü doğrulanamadı | Yalnızca antrenman modu. Açıklama gösterilir |
| Lig dolu (50) | Katılma engellenir |
| Düellonun süresi dolmuş | D4'te "Bu düello sona erdi", sonuca yönlendirir |
| Kullanıcı adı alınmış | A8'de anlık uyarı ve öneriler |
| Şehir değiştirme kilidi | E7'de kilit ve bir sonraki değişiklik tarihi |
| Premium aboneliği bitti | Mevcut ligler ve özel challenge'lar kalır. Yeni lig/özel challenge için F1 |
| Uygulama sürümü artık desteklenmiyor | F6, mağazaya yönlendirme |
| Engellenen kullanıcı | Tablolarda, aramada, düello ve arkadaş listelerinde görünmez |
