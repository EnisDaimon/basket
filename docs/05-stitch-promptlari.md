# Stitch Promptları

> Durum: Onay bekliyor · İlgili: [Tasarım](04-tasarim.md), [Kullanıcı akışları](03-kullanici-akislari.md)

## Seçilen Ekran

**B1 — Oyna sekmesi.** Uygulamanın ana ekranı: mod seçimi, öne çıkan challenge, bekleyen düello, son oynananlar ve alt sekme çubuğu.

**Promptlarda sabit tutulanlar** (yönler karşılaştırılabilsin diye her promptta aynı)
- İçerik ve Türkçe metinler (aşağıdaki liste)
- Koyu tema, iPhone 15 çerçevesi (393×852), dikey
- 4 sekmeli alt navigasyon
- Erişilebilir kontrast, Türkçe karakter desteği olan fontlar

**Promptlarda değişenler:** marka kişiliği, renk paleti, tipografi, yerleşim, şekil dili, görsel dil.

| # | Yön | Kişilik | Palet | Tipografi | Yerleşim |
|---|---|---|---|---|---|
| 1 | Gece Arcade | Rekabetçi, enerjik | Siyah + neon turuncu + limon | Barlow Condensed + Inter | Büyük kahraman kartı, çapraz kesimler |
| 2 | Performans Lab | Analitik, sakin | Lacivert + camgöbeği | IBM Plex Sans + Plex Mono | İstatistik paneli, yoğun liste |
| 3 | Oyun Bahçesi | Eğlenceli, samimi | Mor + şeker renkleri | Baloo 2 + Nunito | Yatay kaydırmalı kartlar, çıkartmalar |
| 4 | Editoryal | Sade, premium spor markası | Siyah + kemik beyazı + kırmızı | DM Serif Display + Manrope | Dergi düzeni, kartsız, ince çizgiler |
| 5 | Cam Gece | Sinematik, sürükleyici | Gece mavisi + indigo→pembe geçiş | Sora + Inter | Tam ekran fotoğraf, yüzen cam paneller, büyük dairesel "Başla" |

**Ekran içeriği (her promptta aynı)**
- Üst: avatar, "Selam, Deniz 👋", şehir sırası çipi "Ankara · #34", sezon bilgisi "Kasım sezonu · 11 gün kaldı"
- Mod seçimi: "Challenge — 10 challenge" ve "Zamana Karşı — 5 görev"
- Öne çıkan: "Sezonun Challenge'ı · Köşe Uzmanı" · Orta · "Sol köşe 5 + sağ köşe 5 üçlük" · "En iyin: 21 / 30" · buton "Oyna"
- Bekleyen düello: "Mert seni Dünya Turu'na çağırdı · 6 gün kaldı" · "Kabul et"
- Son oynananlar: "Dört Durak · 24/30 · Dün" · "Üçlük Yağmuru · 27 puan · 2 gün önce" · "Serbest Atış 10 · 8/10 · 3 gün önce"
- Alt sekme çubuğu: Oyna (aktif) · Sıralama · Düellolar (1 rozetli) · Profil

---

## Prompt 1 — Gece Arcade

```
Design a single mobile app screen for "Basket", an iOS/Android app for people who play basketball alone. The user props their phone up at the court, the app scans the court and uses the camera to detect shots, verify shooting zones and score them; players compete in private friend leagues, city/country leaderboards and 1-to-1 "duels". This screen is the home tab, "Oyna" (Play).

Frame: iPhone 15, 393×852, portrait, dark theme. All UI text must be in Turkish exactly as written below (keep Turkish characters ç ğ ı İ ö ş ü).

CONTENT (top to bottom):
1. Header: round avatar, greeting "Selam, Deniz 👋", a chip "Ankara · #34" (city leaderboard rank) and small text "Kasım sezonu · 11 gün kaldı".
2. Hero card (the biggest element): label "Sezonun Challenge'ı", title "Köşe Uzmanı", difficulty tag "Orta", description "Sol köşe 5 + sağ köşe 5 üçlük", stat "En iyin: 21 / 30", a mini half-court diagram highlighting the two corner three-point zones, and a large primary button "Oyna".
3. Two mode cards side by side: "Challenge" with subtitle "10 challenge", and "Zamana Karşı" with subtitle "5 görev" and a stopwatch icon.
4. Duel banner: "Mert seni Dünya Turu'na çağırdı" + "6 gün kaldı" + small button "Kabul et".
5. Section "Son oynananlar" with 3 rows: "Dört Durak — 24/30 — Dün", "Üçlük Yağmuru — 27 puan — 2 gün önce", "Serbest Atış 10 — 8/10 — 3 gün önce".
6. Bottom tab bar with 4 tabs: "Oyna" (active), "Sıralama", "Düellolar" (red badge "1"), "Profil".

STYLE DIRECTION — "Night Arcade": competitive, loud, energetic streetball under floodlights; feels like an arcade sports game.
- Colors: near-black background #0B0B0F, raised surfaces #17171F, primary neon orange #FF5A1F, accent acid lime #C6FF3D used sparingly for highlights and the active tab, text #FFFFFF and #A1A1AA.
- Typography: "Barlow Condensed" ExtraBold, uppercase, tight tracking for headlines and big numbers (21 / 30 very large); "Inter" for body and labels. Tabular numerals.
- Shapes: sharp corners (4px radius), diagonal cuts / slanted edges on the hero card and buttons, thick 2px outlines, subtle scan-line or halftone texture on the hero.
- Layout: dense, bold, high contrast, the hero card takes ~40% of the screen height; strong visual hierarchy, 16px side margins, 4pt spacing grid.
- Imagery: no photos; graphic court lines and a glowing orange basketball icon.
- Accessibility: text contrast at least 4.5:1, touch targets at least 44pt.
```

## Prompt 2 — Performans Lab

```
Design a single mobile app screen for "Basket", an iOS/Android app for people who play basketball alone. The user props their phone up at the court, the app scans the court and uses the camera to detect shots, verify shooting zones and score them; players compete in private friend leagues, city/country leaderboards and 1-to-1 "duels". This screen is the home tab, "Oyna" (Play).

Frame: iPhone 15, 393×852, portrait, dark theme. All UI text must be in Turkish exactly as written below (keep Turkish characters ç ğ ı İ ö ş ü).

CONTENT (top to bottom):
1. Header: small round avatar, greeting "Selam, Deniz 👋", a chip "Ankara · #34" (city leaderboard rank) and small text "Kasım sezonu · 11 gün kaldı".
2. A row of 3 compact stat tiles: "Şehir sırası #34" with a small up-arrow "+5", "Challenge toplamı 214", "Zamana karşı toplamı 168"; each with a tiny sparkline.
3. Mode switch as a two-option segmented control: "Challenge · 10" and "Zamana Karşı · 5".
4. Featured card: label "Sezonun Challenge'ı", title "Köşe Uzmanı", difficulty tag "Orta", description "Sol köşe 5 + sağ köşe 5 üçlük", progress bar showing "En iyin: 21 / 30" (70%), a precise top-down half-court diagram with the two corner three-point zones outlined, and a primary button "Oyna".
5. Duel row: "Mert seni Dünya Turu'na çağırdı" + "6 gün kaldı" + text button "Kabul et".
6. Section "Son oynananlar" as a table-like list with aligned columns (name, score, date): "Dört Durak | 24/30 | Dün", "Üçlük Yağmuru | 27 puan | 2 gün önce", "Serbest Atış 10 | 8/10 | 3 gün önce".
7. Bottom tab bar with 4 tabs: "Oyna" (active), "Sıralama", "Düellolar" (badge "1"), "Profil".

STYLE DIRECTION — "Performance Lab": analytical, calm, precise; feels like a pro training tool / sports science dashboard.
- Colors: deep navy background #0E1726, surfaces #162235, hairline borders #24324A, primary cyan #3DD9EB, secondary soft blue #7AA2FF, text #E6EDF7 and #8A9BB5. Very restrained, no gradients.
- Typography: "IBM Plex Sans" for UI (Medium/SemiBold headings, Regular body); "IBM Plex Mono" for all numbers, ranks and scores. Small, information-dense type scale.
- Shapes: 8px radius cards, 1px hairline dividers, thin-stroke line icons, small charts and gridlines.
- Layout: dashboard-like, compact, information-dense, strict 8pt grid alignment, 16px side margins; more information above the fold, smaller hero.
- Imagery: no photos or illustrations; only data visualisations and the technical court diagram.
- Accessibility: text contrast at least 4.5:1, touch targets at least 44pt.
```

## Prompt 3 — Oyun Bahçesi

```
Design a single mobile app screen for "Basket", an iOS/Android app for people who play basketball alone. The user props their phone up at the court, the app scans the court and uses the camera to detect shots, verify shooting zones and score them; players compete in private friend leagues, city/country leaderboards and 1-to-1 "duels". This screen is the home tab, "Oyna" (Play).

Frame: iPhone 15, 393×852, portrait, dark theme. All UI text must be in Turkish exactly as written below (keep Turkish characters ç ğ ı İ ö ş ü).

CONTENT (top to bottom):
1. Header: round avatar with a colourful ring, greeting "Selam, Deniz 👋", a playful chip "Ankara · #34" (city leaderboard rank) and small text "Kasım sezonu · 11 gün kaldı".
2. Horizontally scrolling carousel of large mode cards (first one fully visible, second peeking): "Challenge" with "10 challenge" and an illustration of a ball swishing through a hoop; "Zamana Karşı" with "5 görev" and an illustration of a cartoon stopwatch.
3. Featured card: sticker-style label "Sezonun Challenge'ı", title "Köşe Uzmanı", difficulty tag "Orta", description "Sol köşe 5 + sağ köşe 5 üçlük", stat "En iyin: 21 / 30" shown as a chunky progress pill, a friendly illustrated half-court with the two corners glowing, and a big pill button "Oyna".
4. Duel bubble (like a chat message): small avatar of Mert, text "Mert seni Dünya Turu'na çağırdı", "6 gün kaldı", button "Kabul et".
5. Section "Son oynananlar" with 3 rounded rows, each with a coloured icon tile: "Dört Durak — 24/30 — Dün", "Üçlük Yağmuru — 27 puan — 2 gün önce", "Serbest Atış 10 — 8/10 — 3 gün önce".
6. Bottom tab bar with 4 tabs and chunky icons: "Oyna" (active), "Sıralama", "Düellolar" (badge "1"), "Profil".

STYLE DIRECTION — "Playground": fun, friendly, warm; a game for teenagers and hobby players, never childish.
- Colors: deep purple background #1C1238, surfaces #2A1D4E, coral #FF6B6B as primary, sunny yellow #FFD23F and mint #3EE6C1 as accents (each card gets its own colour), text #FFFFFF and #C9BFE6.
- Typography: "Baloo 2" ExtraBold for headings and numbers (rounded, bouncy); "Nunito" for body and labels.
- Shapes: very rounded (20–28px radius), pill buttons, soft inner shadows, cards slightly rotated stickers and badges, emoji-like icons.
- Layout: airy and playful, horizontal carousel, overlapping elements, 16px side margins, 4pt spacing grid.
- Imagery: flat vector illustrations with bold outlines (ball, hoop, stopwatch, sneakers), confetti details.
- Accessibility: text contrast at least 4.5:1, touch targets at least 44pt.
```

## Prompt 4 — Editoryal

```
Design a single mobile app screen for "Basket", an iOS/Android app for people who play basketball alone. The user props their phone up at the court, the app scans the court and uses the camera to detect shots, verify shooting zones and score them; players compete in private friend leagues, city/country leaderboards and 1-to-1 "duels". This screen is the home tab, "Oyna" (Play).

Frame: iPhone 15, 393×852, portrait, dark theme. All UI text must be in Turkish exactly as written below (keep Turkish characters ç ğ ı İ ö ş ü).

CONTENT (top to bottom):
1. Header: small avatar, small caps text "Kasım sezonu · 11 gün kaldı", a large editorial headline "Selam, Deniz." and next to it a minimal label "Ankara · #34" (city leaderboard rank).
2. Feature story block (no card, separated by hairlines): overline "Sezonun Challenge'ı", huge serif title "Köşe Uzmanı", meta line "Orta · Sol köşe 5 + sağ köşe 5 üçlük", a large number "21/30" with caption "En iyin", a minimal line-drawn half-court diagram with the two corners filled, and a full-width rectangular button "Oyna".
3. Two modes as a numbered editorial list: "01 Challenge — 10 challenge →" and "02 Zamana Karşı — 5 görev →".
4. Duel as a pull-quote style line: "Mert seni Dünya Turu'na çağırdı." + "6 gün kaldı" + underlined text link "Kabul et".
5. Section "Son oynananlar" as a typographic list with hairline separators: "Dört Durak — 24/30 — Dün", "Üçlük Yağmuru — 27 puan — 2 gün önce", "Serbest Atış 10 — 8/10 — 3 gün önce".
6. Minimal bottom tab bar with text labels and thin icons: "Oyna" (active, underlined), "Sıralama", "Düellolar" (small dot badge "1"), "Profil".

STYLE DIRECTION — "Editorial": a premium sports brand / sports magazine; confident, minimal, timeless.
- Colors: pure black background #000000, bone white text #F2EFE9, secondary text #8C877F, hairlines #2A2826, a single accent signal red #E63946 used only for the primary button, the active tab and the duel badge.
- Typography: "DM Serif Display" for headlines and big numbers (very large, high contrast); "Manrope" for body, labels and small caps overlines with wide letter spacing.
- Shapes: no cards, no shadows, square corners (0–2px), 1px hairline dividers, generous whitespace.
- Layout: asymmetric magazine grid, strong typographic hierarchy, large margins (20px), lots of negative space, content flows like an article.
- Imagery: one monochrome, high-grain close-up photo of a basketball net / court texture used as a narrow strip or behind the headline at low opacity.
- Accessibility: text contrast at least 4.5:1, touch targets at least 44pt.
```

## Prompt 5 — Cam Gece

```
Design a single mobile app screen for "Basket", an iOS/Android app for people who play basketball alone. The user props their phone up at the court, the app scans the court and uses the camera to detect shots, verify shooting zones and score them; players compete in private friend leagues, city/country leaderboards and 1-to-1 "duels". This screen is the home tab, "Oyna" (Play).

Frame: iPhone 15, 393×852, portrait, dark theme. All UI text must be in Turkish exactly as written below (keep Turkish characters ç ğ ı İ ö ş ü).

CONTENT (top to bottom):
1. Header floating on the background: round avatar, greeting "Selam, Deniz 👋", a frosted-glass chip "Ankara · #34" (city leaderboard rank) and small text "Kasım sezonu · 11 gün kaldı".
2. Center hero: a large circular "Oyna" button (about 160px) with a glowing gradient ring, and above it the featured challenge: label "Sezonun Challenge'ı", title "Köşe Uzmanı", difficulty tag "Orta", description "Sol köşe 5 + sağ köşe 5 üçlük", stat "En iyin: 21 / 30" shown as a circular progress ring around the button. A small glowing half-court diagram highlights the two corner zones.
3. Two frosted-glass mode tiles side by side: "Challenge — 10 challenge" and "Zamana Karşı — 5 görev".
4. Glass notification capsule: "Mert seni Dünya Turu'na çağırdı · 6 gün kaldı" + button "Kabul et".
5. Glass panel "Son oynananlar" with 3 rows: "Dört Durak — 24/30 — Dün", "Üçlük Yağmuru — 27 puan — 2 gün önce", "Serbest Atış 10 — 8/10 — 3 gün önce".
6. Floating pill-shaped glass tab bar above the bottom edge with 4 tabs: "Oyna" (active), "Sıralama", "Düellolar" (badge "1"), "Profil".

STYLE DIRECTION — "Glass Night": cinematic, immersive, modern; like standing on an empty outdoor court at night under city lights.
- Background: full-bleed, heavily blurred photo of an outdoor basketball court at night with bokeh city lights, darkened with a gradient overlay from #070A1A.
- Colors: night base #070A1A, glass panels white at 8–12% opacity with background blur and 1px white 15% borders, brand gradient from indigo #4F46E5 to pink #EC4899 for the main button ring, active tab and highlights, text #FFFFFF and #B4B8D6.
- Typography: "Sora" SemiBold/Bold for headings and numbers; "Inter" for body and labels.
- Shapes: large radii (20–24px), circular primary action, pill chips, soft glows instead of shadows.
- Layout: centered, focused and immersive; the circular "Oyna" button is the focal point; fewer, larger elements; 16px side margins.
- Accessibility: keep text contrast at least 4.5:1 on glass (use darker glass where needed), touch targets at least 44pt.
```

## Seçim Notları

_(Stitch'te çalıştırıp seçim yaptıktan sonra doldurulacak: seçilen yön, yapılan değişiklikler, diğer yönlerden alınacak öğeler.)_
