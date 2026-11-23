# Competitors and Prior Art in Camera-Based Basketball Shot Tracking (as of Nov 2026)

Research scope: products and prior art in camera, sensor, and video-AI basketball shot tracking, and the lessons for an on-device React Native/Expo app that tracks make/miss and an 11-zone shot location from a tripod-mounted phone, with public leaderboards.

Note on recency: most of the substantive public material on HomeCourt, Noah, ShotTracker, and Wilson X dates from 2015 to 2022. Searches found very little dated news from 2024 to 2026 for the established players. The App Store listings retrieved in Nov 2026 show "© 2026" in page chrome, but the HomeCourt version history itself ends at 2022. Treat "current status" claims below as unverified unless a 2024 to 2026 source is cited.

---

## 1. HomeCourt (NEX Team): technology, setup, accuracy, reviews, business model, status

### Takeaway
HomeCourt is still the benchmark and the closest analog to our product: a phone camera on a tripod, no sensors, make/miss plus shot location, gamified drills, Teams and leaderboards. It is iPhone/iPad only. The vendor claims 99% accuracy but there is no independent validation. Its setup rules (about 5 ft height; hoop, shooter and 3-pt line visible at all times; clear court lines; low background motion; good light) set the baseline we should expect to need. Its public development appears to have slowed (the App Store version history ends at 3.34, Jan 2022, and the site footer reads 2017 to 2022), which leaves an opening.

### Cited Findings
**Company and funding**
- NEX Team describes itself as a mobile AI company founded by former Apple, Google and Facebook engineers, focused on computer vision for athletes. — [NBA PR](https://pr.nba.com/nba-partnership-nex-team-homecourt-app)
- The NBA announced a strategic partnership with NEX Team, including an equity stake (2019). — [NBA PR](https://pr.nba.com/nba-partnership-nex-team-homecourt-app); [SportsVideo 2019](https://www.sportsvideo.org/2019/07/12/nba-enters-partnership-with-nex-team-for-homecourt-player-development-app/)
- A $4M round was raised in 2018, with investors reported as including Mark Cuban, Sam Hinkie, Steve Nash and Jeremy Lin. — [TechCrunch 2018](https://techcrunch.com/2018/07/17/an-app-that-uses-ai-to-help-you-improve-your-basketball-shot-just-raised-4-million); [SportsBusinessDaily 2018](https://www.sportsbusinessdaily.com/Daily/Issues/2018/07/17/Technology/homecourt-basketball-artificial-intelligence-computer-vision-ios-apple-cuban-hinkie-nash-lin.aspx)
- The site cites Time's 2019 best inventions list and coverage in Wired and Fast Company. It mentions NBA Global Scout and Combine Experiences (virtual scouting). — [homecourt.ai](https://www.homecourt.ai/)

**Platform and technology**
- At launch the app needed an iPhone 6s, a 2016 iPad Pro, or newer. — [Cult of Mac](https://www.cultofmac.com/572457/basketball-app-ai-jeremy-lin/)
- The current App Store listing requires iOS/iPadOS 12+ and watchOS 5+ for Apple Watch heart-rate tracking. The app is 1 GB. — [App Store](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424)
- The site links only to the App Store ("All you need is a basketball and an iPhone or iPad"). No Android version was found. — [homecourt.ai](https://www.homecourt.ai/)
- A third-party 2026 comparison also lists HomeCourt as "iPhone or iPad camera" only. — [Kima (vendor)](https://kima.coach/learn/best-ai-basketball-shooting-coach-apps-2026)
- The app uses three setups: front camera for ball handling, the device propped against a water bottle for basic shooting, and the rear camera on a tripod for advanced shot tracking. — [homecourt.ai](https://www.homecourt.ai/)
- A 2018 article noted that the app does not track every motion of the player, but tracks the trajectory and form of made shots. — [TechCrunch 2018](https://techcrunch.com/2018/07/17/an-app-that-uses-ai-to-help-you-improve-your-basketball-shot-just-raised-4-million)
- HomeCourt was featured by Apple ("Meet the Developer" story). — [App Store story](https://apps.apple.com/us/story/id1466719164)

**Technical approach from NEX Team patents (prior art directly relevant to us)**
- US 10748376, "Real-time game tracking with a mobile device using AI": runs per-frame pose estimation to find player poses, then locks onto the ball trajectory relative to the basket to detect shot attempts. It identifies the shooter by matching player location to shot location. — [USPTO 10748376](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10748376)
- US 11638854, "Generating sports analytics with a mobile device": tracks ball(s) and shooter(s) in the input video, detects shot-attempt ball flows, then backtracks each attempt to recover the player's form and ball motion before the shot. It also determines shot type. — [Google Patents US11638854](https://patents.google.com/patent/US11638854)
- US 11380100 / 10489656, "Ball game analytics with a mobile device": uses a CNN to find backboard feature points, then a perspective-n-point solve to estimate the camera projection and court model. — [USPTO 11380100](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11380100); [USPTO 10489656](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10489656)
- US 11594029, "Determining ball shot attempt location on ball court": determines the shooter's foot location from the most probable pair of legs, then applies the camera projection to get the shot location on the court. This is essentially our zone-from-foot-position approach. — [USPTO 11594029](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11594029)
- US 12478848, "Object trajectory reconstruction": combines pose estimation of players and ball positions with "court rectification" (camera pose plus the court's projection matrix). — [USPTO 12478848](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12478848)
- Multiplayer tagging patents (US 11157742, US 11810321) cover attributing shots to several players with a single mobile device. — [USPTO 11157742](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11157742); [USPTO 11810321](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11810321)

**Setup requirements (official "Ideal Recording Conditions")**
- The device must stay in one stable location (stable surface or mount) while recording. — [HomeCourt getting started](https://www.homecourt.ai/in-app/gettingstarted)
- The device should be about 5 ft above the ground. — [HomeCourt getting started](https://www.homecourt.ai/in-app/gettingstarted)
- The hoop, the player and the 3-point line should be visible at all times. — [HomeCourt getting started](https://www.homecourt.ai/in-app/gettingstarted)
- The hoop should be a standard 10 ft. The court should have clearly drawn lines and the ball should be standard colors. — [HomeCourt getting started](https://www.homecourt.ai/in-app/gettingstarted)
- It asks for a well-lit environment with minimal background movement around the basket (trees, traffic). — [HomeCourt getting started](https://www.homecourt.ai/in-app/gettingstarted)
- Recommended mounts are a selfie stick with a built-in stand (iPhone) or a tripod with a device mount (iPhone and iPad). — [HomeCourt getting started](https://www.homecourt.ai/in-app/gettingstarted)
- The guidance page does not mention a net requirement or a specific distance or angle. — [HomeCourt getting started](https://www.homecourt.ai/in-app/gettingstarted)
- The FAQ tells users to shake the phone and tap "Report a Problem" when shots are misclassified. This is an in-app feedback loop that could feed training data. — [HomeCourt FAQ (old)](https://www.homecourt.ai/faq-old)
- The help center has a dedicated article, "My shots are not being detected well," which signals that detection is a recurring support topic. (WebFetch returned 403, so the content was not read.) — [HomeCourt help](https://help.homecourt.ai/hc/en-us/articles/7018295384467-My-shots-are-not-being-detected-well-in-HomeCourt)

**Accuracy: claimed vs reported**
- Claimed: a cofounder said shot tracking was "99 percent accurate" (2019). No methodology was published. — [VentureBeat](https://venturebeat.com/ai/homecourt-helps-basketball-players-improve-their-game-with-ai)
- Reported by a user: "only a few" shots were tracked incorrectly out of 167 attempts indoors. Outdoors, with a double rim and sometimes wind, "I just don't have the same stats." — [justuseapp reviews aggregator](https://justuseapp.com/en/app/1258520424/homecourt-basketball-training/reviews)
- Reported by a low-authority review site: about 90% in a well-lit gym with the phone at mid-court, and about 80% in a driveway with variable light. Treat this with caution. — [Sports Gadget Review mirror](https://sportsgadgetreview-com.pages.dev/blog/smart-basketball-training-aids/)
- Independent blog: "surprisingly accurate, especially shot tracking," but results depend on lighting, camera angle and phone camera quality. — [oembed.org blog](https://oembed.org/blog/homecourt-basketball-app-a-detailed)
- Users complain about battery drain and the phone overheating with Shot Science enabled. — [justuseapp](https://justuseapp.com/en/app/1258520424/homecourt-basketball-training/reviews)

**Business model and features**
- The base app is free with in-app purchases. The free tier includes 100+ drills and unlimited shot tracking. HomeCourt Plus costs $7.99/month or $69.99/year and adds workout history, skill ratings, a training club and up to 4 profiles. A Global Camp (2020) costs $29.99. — [App Store](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424)
- In 2018 the free tier was capped at 300 shots/month and paid was $7.99/month. Tracking is now unlimited on the free tier. — [TechCrunch 2018](https://techcrunch.com/2018/07/17/an-app-that-uses-ai-to-help-you-improve-your-basketball-shot-just-raised-4-million); [App Store](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424)
- The app has a 4.8 average from about 15K ratings. — [App Store](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424)
- Social and competitive features: virtual Teams, a head-to-head "Battle Mode," trophies and coins, leaderboards (e.g., a freestyle ball-handling leaderboard in v3.25.1), and AR drills with virtual targets. — [App Store](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424)
- B2B offerings: For Teams (free), For Camps, and For PE Teachers. — [homecourt.ai](https://www.homecourt.ai/)
- A 2020 reviewer asked for leaderboard filters by age and height so they could compare against similar players. — [App Store](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424)
- In v3.34 (Jan 20, 2022), the latest version listed, trainer and coach feedback requests were removed. — [App Store](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424)
- A parent and youth coach praised the game-style drills ("plays this until the batteries... die"). — [App Store](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424)

**Status in 2026**
- The App Store version history ends at 3.34 (Jan 2022), and the homecourt.ai footer reads "© 2017 - 2022." No dated news from 2023 to 2026 was found. — [App Store](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424); [homecourt.ai](https://www.homecourt.ai/)

### Inferences
- NEX's patent stack matches our planned pipeline closely: rim/backboard keypoints, then a PnP homography to the court, then foot keypoints to the court location, plus ball trajectory relative to the rim for make/miss. Pursuing this is technically validated, but we should get an FTO (freedom-to-operate) review on US 11594029 (foot location to shot location via camera projection) and US 10748376 before launching in the US. Turkey and EU exposure depends on whether foreign counterparts exist (not checked).
- The "3-pt line must be visible at all times" requirement implies that zone detection depends on seeing court lines for calibration. On Turkish outdoor courts with faded lines, we need a fallback calibration: rim/backboard keypoints plus a known rim height of 3.05 m and a standard backboard size, or a manual tap-to-mark-the-arc step.
- The phone overheating and battery complaints are a direct warning for on-device ML at 30 to 60 fps. Plan for adaptive frame rates (low-fps idle detection, then a burst during ball flight) and thermal-state monitoring.
- The version history and site footer suggest HomeCourt's consumer product stopped evolving, so the Android market and the outdoor and social niches are open.
- The 99% claim is vendor-only. User anecdotes suggest roughly 95%+ in good indoor conditions and noticeably worse outdoors (double rims, wind, chain or no nets). Our ≥95% make/miss target is realistic indoors. Outdoors it needs explicit work.

### Gaps
- No Reddit threads were surfaced by the search tools (r/Basketball, r/BasketballTips, r/Hooping). Real community sentiment on HomeCourt accuracy remains unverified.
- I could not confirm whether HomeCourt ever shipped on Android, or whether NEX pivoted to B2B, school PE, or other sports (e.g., NEX Playground) after 2022. No 2024 to 2026 source was found.
- I could not verify the WWDC 2018 or Apple keynote stage demo details or which Apple frameworks were used (Core ML/Vision). No source was retrieved in this session.
- The help-center article content was not accessible (403).
- How HomeCourt verifies leaderboard entries (anti-cheat) is not documented on any page I could retrieve.

---

## 2. Rest of the landscape: sensor systems, pro tracking, smart balls, other AI apps

### Takeaway
The market splits into four categories. (a) Expensive fixed installs: Noah (an overhead optical sensor about 13 ft above the rim) and ShotTracker (ball plus wearable plus court sensors, about $45k). (b) Pro multi-camera tracking: Hawk-Eye has done NBA tracking since 2023-24. (c) Smart balls: Wilson X (mixed accuracy, likely stale) and DribbleUp (camera plus a passive ball, subscription backlash). (d) A long tail of small phone-camera AI apps, nearly all iOS-only, with no independent accuracy data and recurring make-classified-as-miss complaints. Android options are rare (GetBuckets, SpotBasket, Kima).

### Cited Findings
**Noah Basketball (fixed overhead sensor)**
- The sensor is mounted about 13 ft above the rim. Another report says it attaches to the top of the shot clock. — [SI 2016](https://www.si.com/media/2016/06/14/noah-basketball-system-shooting); [FiveThirtyEight](https://fivethirtyeight.com/features/how-shot-tracking-is-changing-the-way-basketball-players-fix-their-game)
- It tracks the ball centerpoint 30 times per second to compute arc, depth and left-right position. — [Ramblin' Wreck / Georgia Tech](https://ramblinwreck.com/tgw-noahs-shooting-arc/); [AJC](https://ajc.com/sports/college/georgia-tech-seeks-technological-edge-hone-shooting/Cy2GShAbYfCjt9Do6rDIpO)
- Noah's guidance: most jumpers enter between 35 and 55 degrees, the ideal is about 45 degrees, and ideal depth is about 11 inches past the front of the rim. Some sources cite 46 to 47 degrees, so the figure varies by source. — [FiveThirtyEight](https://fivethirtyeight.com/features/how-shot-tracking-is-changing-the-way-basketball-players-fix-their-game); [Front Office Sports](https://frontofficesports.com/article/how-noah-basketball-is-perfecting-amateur-and-professional-jump-shots-in-real-time/)
- The CEO claims left-right consistency is the top predictor of a great shooter, with arc consistency second (based on 21M+ shots in an earlier figure). — [FiveThirtyEight](https://fivethirtyeight.com/features/how-shot-tracking-is-changing-the-way-basketball-players-fix-their-game)
- Noah holds a KPI patent family. — [USPTO 11305176](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11305176); [USPTO 12602817](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12602817)
- No independent accuracy test of Noah was found, and some coaches were skeptical (e.g., Georgia Tech's Pastner). — [AJC](https://ajc.com/sports/college/georgia-tech-seeks-technological-edge-hone-shooting/Cy2GShAbYfCjt9Do6rDIpO)

**ShotTracker (sensor ball, wearables, court sensors)**
- The system has three parts: a sensor-enabled ball, player-worn sensors, and court-mounted sensors that map the court in 3D. — [Front Office Sports](https://frontofficesports.com/shottrackers-new-backers/)
- It has raised $25M (investors including Magic Johnson and David Stern) and $11M led by Verizon Ventures and Evertz. — [Front Office Sports](https://frontofficesports.com/shottrackers-new-backers/)
- Installation costs about $45,000, with 60+ NCAA programs using it (date unclear). — [Front Office Sports](https://frontofficesports.com/?p=46641)
- Its patent family covers a basketball shot-tracking system. — [USPTO 9254432](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9254432)
- G2 has a reviews page. — [G2](https://www.g2.com/products/shottracker/reviews)
- No public accuracy figure was found.

**Pro multi-camera: Hawk-Eye (Sony) and Second Spectrum**
- The NBA adopted Sony's Hawk-Eye for tracking starting in 2023-24. It replaced Second Spectrum's "center of mass" data and added pose tracking for officiating. — [ESPN](https://www.espn.com/nba/story/_/id/35818363/nba-use-hawk-eye-tracking-system-follow-players-ball); [SportsVideo 2023](https://www.sportsvideo.org/2023/03/09/nba-taps-sonys-hawk-eye-for-data-tracking-beginning-with-2023-24-season)
- Second Spectrum kept roles as a League Pass augmentation provider and a team analytics provider. — [ESPN](https://www.espn.com/nba/story/_/id/35818363/nba-use-hawk-eye-tracking-system-follow-players-ball)
- Team staffers reported early problems with the Hawk-Eye 3D system. Even pro multi-camera systems had a rocky rollout. — [Yardbarker](https://www.yardbarker.com/nba/articles/nba_team_staffers_had_contentious_call_with_league_over_hawk_eye_concerns/s1_13132_39432086)

**Smart balls**
- Wilson X Connected (2015) gets it right "most of the time, but not always." It does not count layups or dunks, needs shots of at least about 7 ft, and requires a net on the hoop. Accuracy drops on non-regulation hoops. — [JamesGames](https://www.jamesgames.com/Story/review-wilson-x-connected-football-and-wilson-x-connected-basketball); [Gadgets & Wearables](https://gadgetsandwearables.com/?p=6318)
- Engadget called it "fun, but not ready for prime time." Prices were reported at $149 to $200. — [Engadget](https://www.engadget.com/2015-11-03-wilson-x-connected-basketball.html); [SLAM](https://slamonline.com/?p=377159); [MaxPreps](https://www.maxpreps.com/m/news/Xax0sxWZMEmI4wtsXsUSrQ/review-wilson-x-connected-basketball.htm)
- A Best Buy customer listed data accuracy as a con. — [Best Buy reviews](https://www.bestbuy.com/site/reviews/wilson-x-connected-29-5-basketball-orange/5624508?rating=1)
- No discontinuation notice was found, but all reviews date from 2015 to 2017, so the product is likely stale.
- DribbleUp has no battery or sensor in the ball. The phone camera does the tracking, and the ball's MSRP was about $59.99. — [Digital Trends](https://digitaltrends.com/cool-tech/dribbleup-review)
- DribbleUp membership costs $16.99/month or $119/year, and cancellations are not refunded. — [App Store](https://apps.apple.com/us/app/id1451878715?l=en-us); [DribbleUp](https://dribbleup.com/products/smart-basketball-mp)
- Trustpilot (about 3.5/5): users complain they were not told about the recurring fee and were charged after cancelling. — [Trustpilot](https://ca.trustpilot.com/review/dribbleup.com)
- A personal blog reports crashes and tracking that depends on lighting and space. — [blog](https://sheldonwangrjt.github.io/life/dribbleup-app-review)

**Ballogy**
- Ballogy has AI computer-vision shot tracking with a real-time per-zone heat map. It announced "patented vision technology" in Dec 2024. — [BusinessWire Dec 2024](https://www.businesswire.com/news/home/20241203208003/en/Ballogy-Integrates-Patented-Vision-Technology-to-Further-Enhance-Athlete-Development)
- The app is free with in-app purchases and covers automatic shot detection, make/miss, heat maps, AI coaching and skills assessments. — [App Store](https://apps.apple.com/us/app/id1276974145)
- It also offers team and leaderboard features. — [Kima (vendor)](https://kima.coach/learn/best-ai-basketball-shooting-coach-apps-2026)

**"Swish" name collision (several unrelated products)**
- Swish Hoop Player needs a Swish Hoop Shot Monitor sensor on the net, so it is not camera-based. — [App Store](https://apps.apple.com/us/app/id1332794224)
- Swish AI analyzes uploaded clips for coaching (cloud and asynchronous), and every feature requires a subscription. — [App Store](https://apps.apple.com/us/app/-/id6756793268)
- Swish Lab analyzes form from uploaded videos and needs a subscription. — [App Store](https://apps.apple.com/us/app/id6758567379)

**Long tail of phone-camera AI apps (mostly iOS)**
- Shot Count (Basketball AI) places the phone courtside and claims to work indoors and outdoors. It offers automatic detection, make/miss, heat maps and video review, and its 2025 notes mention improved detection accuracy. — [App Store](https://apps.apple.com/us/app/shot-count-basketball-ai/id1486237449)
- Basketball ShotBot: in a Mar 2025 review, six straight makes were all counted as misses. The developer retrained the model and v2.0.8 (Jun 2025) lists "improved make/miss detection." — [App Store](https://apps.apple.com/us/app/basketball-shotbot/id6468635440)
- ArcVision recommends a tripod with the phone near half-court, facing the front of the hoop. — [App Store](https://apps.apple.com/app/id6450125219)
- SPEEDUP Basketball uses a phone or tablet on a tripod to track ball trajectory. It is iPhone-only. — [App Store](https://apps.apple.com/us/app/id1546761055)
- Ball AI is an Apple Watch motion-sensor shot tracker, with an optional phone-on-tripod mode. — [App Store](https://apps.apple.com/us/app/-/id6450125219)
- Other iOS entries: ShotAI, Hoops: AI Basketball Training, ShotBuddy Lite, SpotBasket, Kima, Tally Hoops, HoopTeller. — [App Store ShotAI](https://apps.apple.com/app/id6760011504); [Hoops AI](https://apps.apple.com/us/app/id1563442235); [SpotBasket](https://apps.apple.com/app/id6449407011); [Kima](https://apps.apple.com/us/app/id6749929687)
- GetBuckets (Android 10+, free, no ads or IAP) runs on-device AI that watches the ball through the ring. Its setup is a tripod 5 to 10 m from the hoop, facing it, with the ring and some sky in frame, and the ring is auto-detected. Rattle-ins count as makes. The app admits it "gets the odd one wrong," so users can swap the last make/miss with a double-tap on an earbud and delete a shot with a triple-tap. Multi-shooter gyms and chain nets are "still being tuned." Clips stay on the device and only anonymous summaries are uploaded. It has no zones or leaderboards, and an iOS version is "coming soon." — [getbuckets.fyi](https://getbuckets.fyi/)
- SpotBasket (iPhone and Android, free) finds the ball and rim with the camera, counts makes and misses, and places each shot on a court map. — [spotbasket.com](https://spotbasket.com/basketball-app)
- Kima (iPhone and Android) focuses on form with real-time audio cues through headphones, not on a social layer. — [Kima](https://kima.coach/learn/best-ai-basketball-shooting-coach-apps-2026)
- Neither the Google Play search nor the App Store search found any independent accuracy test for these apps. — [search summary; see the GetBuckets and ShotBot sources above]

### Inferences
- The "phone behind the arc facing the hoop" geometry is the standard (HomeCourt about 5 ft high, ArcVision at half-court, GetBuckets 5 to 10 m). Our "tripod behind the 3-pt arc" plan fits industry practice. Including some sky behind the rim (GetBuckets) helps ball-rim separation outdoors.
- Known hard cases across products: double rims and wind outdoors, chain nets or missing nets, multiple shooters, poor or variable lighting, background motion (trees, traffic), and rattle-ins. Our test set should deliberately include each of these, especially chain and no-net hoops, which are common on Turkish outdoor courts.
- Make-counted-as-miss errors are the most visible complaint (ShotBot). Our ≤1% false-make target protects leaderboard integrity, but false misses hurt user trust. The GetBuckets one-tap correction is a good UX model for practice mode. For ranked mode, user corrections must be disabled or flagged.
- Sensor and fixed systems (Noah, ShotTracker) win on precision but cost tens of thousands of dollars and serve institutions. No consumer product combines public competitive leaderboards with verification.
- Subscription backlash (DribbleUp) argues for a generous free tier, as HomeCourt does now with unlimited tracking.
- Arc and entry angle (Noah's 45-degree ideal) is a cheap derived metric once we have a ball trajectory near the rim. It could add value later.

### Gaps
- Hoopsalytics, "Hoopr," "HoopTrack," "Shot Tracker AI" and "Siualz" were not found by the searches (Hoopsalytics is likely a game-video analytics SaaS, but this is unconfirmed).
- No source was retrieved on Hudl or Balltime. Balltime is believed to be volleyball-focused and Hudl-acquired, but that is unverified. No source was retrieved on Second Spectrum's ownership either (believed to be Genius Sports).
- ShotTracker's 2024 to 2026 status (acquisition, NCAA deployment) and accuracy were not confirmed.
- I found no Google Play review data for Android AI shot trackers. Play Store pages were not fetched.
- I found no academic paper comparing tracking systems' accuracy.

---

## 3. Leaderboards, competition and anti-cheat or verification

### Takeaway
Existing consumer products (HomeCourt, Ballogy) have leaderboards, teams and head-to-head battles, but none of the retrieved sources describes a verification or anti-cheat mechanism. This is a clear gap and a differentiator for us. Fixed systems (Noah, ShotTracker) get trust from institutional installs rather than from verification.

### Cited Findings
- HomeCourt has leaderboards, Battle Mode head-to-heads, Teams, trophies and coins. — [App Store](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424)
- The HomeCourt site describes worldwide challenges and teams and does not describe any verification of stats. — [homecourt.ai](https://www.homecourt.ai/)
- Users asked for leaderboard filtering by age and height (cohort-based fairness). — [App Store](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424)
- Ballogy lists team and leaderboard features. — [Kima (vendor)](https://kima.coach/learn/best-ai-basketball-shooting-coach-apps-2026)
- GetBuckets keeps per-shot clips locally and lets the user choose whether to keep them. It manually corrects make/miss via earbud taps, which would be unsafe for ranked play. — [getbuckets.fyi](https://getbuckets.fyi/)
- HomeCourt's "Report a Problem" flow (shake the phone) exists for misclassifications. — [HomeCourt FAQ (old)](https://www.homecourt.ai/faq-old)
- NBA Global Scout used HomeCourt-captured drills for virtual scouting. Stakes existed, but the verification method is not documented. — [homecourt.ai](https://www.homecourt.ai/); [App Store](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424)

### Inferences
- Anti-cheat design for our app, synthesized from these gaps:
  1. Store per-shot short clips or keyframe proof for top-N leaderboard entries only, which keeps storage and privacy costs low (following GetBuckets' local-clip model).
  2. Disallow manual make/miss edits in ranked mode.
  3. Run on-device plausibility checks: calibration must see the rim and arc, plus checks for a fixed-camera stability signal, consistent rim height, shot cadence limits, and a single shooter present.
  4. Signed session summaries.
  5. Human or second-model review of flagged or record-breaking runs.
  6. Cohort leaderboards (age, city), per HomeCourt user requests.
- Duels between two physically separate users are the hardest to trust. Consider "verified" badges only for sessions with uploaded proof.

### Gaps
- None of the retrieved sources describes how HomeCourt, Ballogy or others handle fraudulent leaderboard entries. It is unknown whether they use video proof or manual review.

---

## 4. Market gaps our app could exploit

### Takeaway
There are five gaps: (1) Android quality, since HomeCourt and most AI trackers are iOS-only; (2) robustness on outdoor courts (double rims, chain or no nets, faded lines, wind, night lighting); (3) verified competitive play and leaderboards by city or country; (4) localization and local market focus (no Turkish-specific competitor surfaced); (5) a stale incumbent (HomeCourt's public versions end in 2022).

### Cited Findings
- HomeCourt supports only iPhone/iPad. — [homecourt.ai](https://www.homecourt.ai/); [Kima (vendor)](https://kima.coach/learn/best-ai-basketball-shooting-coach-apps-2026)
- Most AI shot-tracker search results were iOS-only. GetBuckets is Android-first (iOS "coming soon") and SpotBasket and Kima are cross-platform. — [getbuckets.fyi](https://getbuckets.fyi/); [spotbasket.com](https://spotbasket.com/basketball-app); [Kima](https://kima.coach/learn/best-ai-basketball-shooting-coach-apps-2026)
- Outdoor degradation: a user reports worse stats with outdoor double rims and wind. HomeCourt asks for minimal background motion such as trees and traffic. — [justuseapp](https://justuseapp.com/en/app/1258520424/homecourt-basketball-training/reviews); [HomeCourt getting started](https://www.homecourt.ai/in-app/gettingstarted)
- GetBuckets is still tuning for chain nets and multi-shooter gyms. — [getbuckets.fyi](https://getbuckets.fyi/)
- HomeCourt's latest App Store version listed is from Jan 2022. — [App Store](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424)
- HomeCourt's App Store listing exists in the Turkish storefront. Localization quality was not checked. — [App Store TR](https://apps.apple.com/tr/app/homecourt-basketball-training/id1258520424)

### Inferences
- A good Android experience is a real wedge in Turkey, where Android has a large share of the phone market (share figure not sourced here). It requires per-device model performance testing (NNAPI/GPU delegates), which is harder than Core ML on iPhone and is probably why competitors are iOS-only.
- Night and floodlight performance on outdoor courts is effectively unaddressed by anyone, so it is a differentiator if we solve it (a low-light ball detector, exposure locking).
- City and country leaderboards plus duels, with verification, is a combination none of the retrieved competitors offers.

### Gaps
- I found no data on the Turkish basketball app market or local competitors. A Turkish-language search was not done.
- I found no data on HomeCourt's Turkish user base or localization.
