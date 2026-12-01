# Data, evaluation, MLOps and anti-cheat for on-device basketball shot tracking (as of Nov 2026)

Scope: the Basket app (Expo SDK 58, Supabase). Shot tracking runs on the phone, frames never leave it, and the server re-scores from telemetry. Turkey (KVKK) first, EU (GDPR) possibly later, and minors may use the app. Shipped code and models must be Apache, MIT or BSD.
Method note: 18 web searches and fetches, plus a local Clopper-Pearson calculation (scipy). Where a source is secondary, or not something I opened in full, the entry says so.

---

## 1. Data collection protocol: volume, diversity, capture settings, consent (KVKK/GDPR, biometrics, minors)

### Takeaway
Use two separate corpora. The training corpus should be broad and cheap, with event labels plus sparse boxes. The eval corpus should be frozen, held out by court and by participant, with ≥30 courts and ≥10k shots. Under KVKK, plain video of identifiable people is ordinary personal data. It only becomes special-category biometric data if it is processed to uniquely identify someone. That argues for keeping all processing at the "detect body and ball, no identity" level. Collection still needs a written explicit-consent form, a separate information notice (aydınlatma), and parental consent for minors. The recommendation is to exclude under-18s from the first collection wave.

### Cited Findings
- **KVKK biometric guidance:** KVKK published "Biyometrik Verilerin İşlenmesinde Dikkat Edilmesi Gereken Hususlara İlişkin Rehber" (KVKK Yayınları No: 55, March 2025; there is an earlier 2021 version). Biometric data is özel nitelikli (special category). Explicit consent is "belirli bir konuya ilişkin, bilgilendirmeye dayanan ve özgür iradeyle açıklanan rıza". People who refuse should be offered an alternative with no restriction or extra cost. — [KVKK rehber PDF](https://www.kvkk.gov.tr/SharedFolderServer/CMSFiles/bd06f5f4-e8cc-487e-abe1-d32dc18e2d7e.pdf); [alomaliye summary](https://www.alomaliye.com/2021/09/16/biyometrik-verilerin-islenmesinde-dikkat-edilecek-hususlara-iliskin-rehber/) (I did not open the full PDF text in this session.)
- **KVKK 2026/921 principle decision (29.04.2026):** Using biometrics (fingerprint, face, iris) for employee attendance is not lawful *even with explicit consent*. The reasons are proportionality, necessity and data minimisation, plus the power imbalance between employer and employee. — [KVKK duyuru](https://www.kvkk.gov.tr/Icerik/8762/mesai-takibi-amaciyla-biyometrik-veri-islenmesi-hakkinda-kisisel-verileri-koruma-kurulunun-29-04-2026-tarihli-ve-2026-921-sayili-ilke-kararina-iliskin-kamuoyu-duyurusu); [hukukihaber](https://hukukihaber.net/calisanin-acik-rizasi-bulunsa-dahi-isyerlerinde-parmak-izi-taramasiyla-mesai-takibi-yapilamayacak)
  - This matters directly for paid collectors. If you hire players or coaches, or use club members who depend on the club, their consent may not count as freely given.
- **EDPB Guidelines 3/2019 (v2.0, adopted 29 Jan 2020):** Video footage is not biometric data under Art. 9 *unless it is specifically technically processed to uniquely identify a person*. Processing that only distinguishes categories of people, without unique identification, falls outside Art. 9. When Art. 9 does apply, the controller needs both an Art. 9 exception and an Art. 6 basis, and service access cannot be made conditional on biometric consent. — [EDPB guidelines PDF](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_201903_video_devices_en.pdf); [Hunton summary](https://www.hunton.com/privacy-and-cybersecurity-law-blog/edpb-adopts-guidelines-on-data-processing-through-video-devices/); [Mayer Brown summary](https://www.mayerbrown.com/-/media/files/perspectives-events/publications/2020/02/10-commandments_v12.pdf)
- **Minors:** Turkish law sets no specific age of consent for processing children's data, and the doctrinal debate is unresolved. GDPR Art. 8 sets 16, and member states may lower it to 13. KVKK decision 2022/776 investigated a company that processed a child's data for marketing without parental consent. — [hukukihaber analysis](https://www.hukukihaber.net/gdpr-ve-kvkk-bakimindan-cocuklarin-kisisel-verilerinin-korunmasi-ve-konuya-iliskin-kurul-kararinin-degerlendirilmesi); [KVKK 2022/776](https://www.kvkk.gov.tr/Icerik/7572/2022-776)
- **Cross-border transfer (cloud labeling vendors, US SaaS):** The amended KVKK Art. 9 regime uses Board standard contracts (decision 2024/959, 04.06.2024). A signed standard contract must be notified to the Authority within **5 business days**, physically, by KEP, or through the online module. Only optional clauses may be changed. — [KVKK Yurt Dışına Aktarım](https://www.kvkk.gov.tr/Icerik/2053/Yurtdisina-Aktarim); [KVKK standart sözleşme duyurusu](https://www.kvkk.gov.tr/Icerik/8170/Yurt-Disina-Kisisel-Veri-Aktariminda-Kullanilacak-Standart-Sozlesmelerde-Dikkat-Edilmesi-Gereken-Hususlara-Iliskin-Kamuoyu-Duyurusu); [Bildirim modülü](https://www.kvkk.gov.tr/Icerik/8043/Standart-Sozlesme-Bildirim-Modulu-Hakkinda-Kamuoyu-Duyurusu)

### Inferences
- **Training vs eval volume (engineering judgment, no single source):**
  - *Detector (ball, rim, backboard, person/feet keypoints):* ~20–40k annotated frames from ~60–100 sessions is a typical bootstrap for small-object YOLO-class models. Diversity matters more than raw count, so prefer many courts with few shots each over a few courts with many.
  - *Event model (make/miss/ambiguous) and zone:* label every shot at event level. 30–50k event-labelled shots is cheap if labels are timestamps plus outcome (see §2).
  - *Eval set:* ≥10k shots across ≥30 courts, with courts and participants fully disjoint from training. The sample-size math is in §5.
- **Diversity matrix.** Sample stratified, with a minimum of ~300 shots per cell for any cell you want to report on.
  - Venue: indoor wood, indoor sport-court, outdoor asphalt, outdoor rubber.
  - Lighting: midday sun, low sun or glare toward the camera, dusk, night under floodlights, indoor LED (flicker), mixed.
  - Net: nylon white, chain, torn or none, coloured.
  - Backboard: glass, acrylic, metal, wood.
  - Ball: orange composite, worn rubber, multicolour, plus two balls in frame.
  - Background: busy (other players), crowd, fence, sky.
  - Phone tier: low, mid, flagship, on both iOS and Android, with 0.5x ultra-wide vs 1x lens.
  - Tripod: height 1.0, 1.4, 1.8 m; distance 7–10 m behind the 3-pt arc; angle centre, 30° and 45° off-axis.
  - Shooter: height, skill, left or right hand, clothing colour vs ball colour, and shot type (catch-and-shoot, pull-up, set shot, bank shot).
  - Weather: wind, rain-wet ball.
  - Distractors: rebound bounces, passes, ball rolling under the rim, a second hoop visible.
- **Capture settings:** Record at the highest frame rate the target pipeline will actually see. Capture 1080p60 as the master, and also record 4K30 or 1080p120 on a subset so you can test downsampling and frame-rate robustness. Lock exposure where possible and log lens, zoom, fps, resolution and EXIF.
  - Use a dedicated internal capture build of your own app (same camera config as production) plus the stock camera app. This makes recorded clips match production frames.
  - Save sidecar JSON for IMU/gyro, tripod height, and court geometry (measured 3-pt line distance).
- **Consent design (KVKK):**
  - Paper or e-form *açık rıza* specific to "video recording to train and test the shot-detection model", kept separate from the *aydınlatma metni* (Art. 10).
  - Stated retention period, opt-out and deletion route, and no conditioning on payment where possible.
  - Avoid face identification entirely. Never run face recognition or re-identification on collected data. Blur bystanders' faces at ingestion (blurring the shooter too is optional; most labels do not need faces).
  - Person IDs should be pseudonymous participant codes used only for the train/eval split.
  - Pose keypoints extracted only for foot location and shot mechanics are *probably* not biometric under the EDPB "unique identification" test. Treat this as an inference and get a Turkish lawyer's opinion. Document the purpose limitation in a VERBİS/ROPA entry and a DPIA-style memo.
- **Minors:** For the first wave, collect adults (18+) only. If youth data is needed later (youth players differ in size and shot arc), get written parental or guardian consent plus the child's assent, use a separate retention policy, and avoid club or school settings where pressure undermines free consent (by analogy with 2026/921).
- **Storage:** Keep raw video in a Turkey or EU region bucket. If US labeling SaaS or contractors see the frames, a KVKK standard contract and its 5-business-day notification are required.

### Gaps
- I found no official KVKK statement on whether *body pose / gait keypoints* count as biometric. Only the EDPB "specific technical processing for unique identification" test was found.
- I did not open the full text of the March 2025 KVKK biometric guide, so no direct quotes from it are included.
- I found no published study on the court or shot counts actually needed for basketball shot detectors specifically. The volume estimates above are judgment.

---

## 2. Labeling tools, licenses, AI-assisted labeling, and cost

### Takeaway
Self-host CVAT (MIT) or Label Studio (Apache-2.0) in an EU or TR region. Pre-label with Grounding DINO (Apache-2.0) or Florence-2 (MIT), then track through video with SAM 2 (permissive). These tools are internal-only, so their licenses do not affect the shipped model, but SAM 3's custom license should be reviewed. Label make/miss at *event level* (a timestamp plus an outcome), not with per-frame boxes. That is roughly 10x cheaper and is what the eval metrics need.

### Cited Findings
- **CVAT:** MIT licensed. It has a SAM 2 interactor (mask on the first frame) and a SAM 2 tracker that propagates masks or polygons across frames, but not rectangles. A CVAT blog said the tracker was limited to paid On-Prem Enterprise. Newer docs describe an "AI agent" SAM 2 tracker for CVAT Online/Enterprise. Either way, the self-hosted free edition may lack it. — [CVAT GitHub](https://github.com/cvat-ai/cvat); [CVAT SAM2 tracker docs](https://docs.cvat.ai/docs/annotation/auto-annotation/segment-anything-2-tracker/); [CVAT blog](https://www.cvat.ai/resources/blog/video-annotation-sam-2)
- **SAM 3 (Meta, 19 Nov 2025):** released under a custom "SAM License", not Apache like SAM/SAM 2. It is royalty-free and allows commercial use. It prohibits reverse engineering, and the license terminates if you sue Meta over IP. Some mirrors list additional use restrictions, which I did not verify in the official text. — [facebookresearch/sam3](https://github.com/facebookresearch/sam3); [HF LICENSE](https://huggingface.co/facebook/sam3/blob/main/LICENSE); [Roboflow license summary](https://roboflow.com/model-licenses/segment-anything-3); [ScanCode entry](https://scancode-licensedb.aboutcode.org/sam-2025-11-19.html)
- **Grounding DINO** is Apache-2.0 (HF card). **Florence-2** is MIT. **OWLv2** is listed as Apache-2.0 only by secondary sources. Zero-shot detectors are best for bootstrapping labels, and a specialised trained detector beats them in production. — [Grounding DINO HF](https://huggingface.co/ShilongLiu/GroundingDINO/blob/main/README.md); [Roboflow Florence-2 vs GDINO](https://roboflow.com/compare/florence-2-vs-grounding-dino); [Roboflow GDINO vs OWLv2](https://roboflow.com/compare/grounding-dino-vs-owlv2); [NVIDIA TAO Grounding DINO auto-label](https://docs.nvidia.com/tao/tao-toolkit/latest/text/data_services/auto-label/grounding_dino.html)
- **SAM 2:** the authors describe "permissive open licences" (the repo is Apache-2.0 for code and checkpoints; I did not re-verify this in this session). — [SAM 2 paper](https://arxiv.org/pdf/2408.00714.pdf)
- **Roboflow data ownership:** Roboflow states users keep ownership ("Your data remains yours"). Private workspaces are not visible to Roboflow staff unless you grant access. Public workspaces publish to Universe under a licence you choose. Public plans do not include commercial use of hosted inference. A forum post says the free plan became private-by-default in Sept 2026, which is unverified. The live ToS date is ambiguous (May 2024 vs March 2023 archive). — [Roboflow data policy](https://help.roboflow.com/get-started/data-policy); [Roboflow FAQ](https://docs.roboflow.com/faq); [Roboflow terms](https://roboflow.com/terms); [forum thread](https://discuss.roboflow.com/t/does-roboflow-jointly-own-my-image-data/4245)

### Inferences
- **Licensing implication:** Labels made with SAM 3, or any internal tool, do not carry the tool's licence into your trained model in any standard reading. Still, keep provenance: record the tool and version per label in the dataset manifest. That way, if SAM 3's licence changes ("Meta can change the terms"), you can re-label. Prefer SAM 2 (permissive) as the default tracker, and use SAM 3 only where text-prompt segmentation clearly saves time.
- **The KVKK angle on Roboflow and cloud CVAT** is a cross-border transfer and needs a standard contract (§1). Self-hosted CVAT or Label Studio on a TR/EU VM avoids this.
- **Recommended pipeline:**
  1. Ingest: face-blur bystanders, then split by session.
  2. Event pass (human, in Label Studio or CVAT tags). Per shot, mark t_release, t_rim/apex, and t_outcome, plus outcome (make / miss / airball / blocked / ambiguous), zone (from court-plane mapping), and foot-on-line (yes / no / unclear). Mark at 0.5x video speed. This takes about **15–30 s per shot**, so 10k shots is ~40–80 annotator-hours. That is an estimate, not sourced.
  3. Box/keypoint pass, only on sampled frames (e.g., 1 in 5 frames in the release→outcome window). Grounding DINO or Florence-2 propose ball, rim and backboard boxes. SAM 2 tracks the ball, and the box is taken from the mask. A human corrects ~10–20% of frames. Feet keypoints come from an Apache/MIT pose model (e.g., RTMPose under Apache-2.0, not verified here), with humans correcting only the frame where feet touch the line.
  4. Second-annotator double-labels 10% of eval shots, plus *all* shots the model or first annotator flagged as ambiguous. Report Cohen's κ. Label noise near the rim sets a ceiling on the measurable false-make rate.
- **Cost:** At Turkish student-annotator rates, event-level eval labeling for 10k shots is a few hundred annotator-hours including QA. Boxes for ~30k frames with tracking assist is comparable. Verify against local quotes.

### Gaps
- I found no published per-shot labeling cost benchmarks for sports event annotation.
- I did not check the OWLv2 primary repo licence or the SAM 2 checkpoint licence text directly in this session.

---

## 3. Synthetic data

### Takeaway
Synthetic data helps as pretraining or augmentation in low-data regimes, but synthetic-only training underperforms real data for small, fast balls. Use it narrowly: rare conditions (night glare, odd nets, ball occluded by the rim) and pretraining. Never use it in the eval set.

### Cited Findings
- **Domain randomization origin:** Tremblay et al. (NVIDIA) showed detectors can be trained on randomized synthetic scenes. Adding even a small amount of real data gives substantial improvements. — [arXiv 1804.06516](https://arxiv.org/pdf/1804.06516)
- **Ball detection for mobile robots:** a simulated ball dataset gave good precision and recall but *underperformed real data*. 3D Gaussian Splatting-generated data did better than plain simulation. — [arXiv 2506.05092](https://arxiv.org/pdf/2506.05092)
- **RoboCup small-ball detection with Unity Perception:** synthetic-only training gives poor performance compared to comparable amounts of real images. — [UvA thesis](https://staff.fnwi.uva.nl/a.visser/education/bachelorINF/Bachelor_Thesis_Tobie_Werner.pdf)
- **SoccerSynth-Detection** (randomized lighting, textures, motion blur): pretraining on it improves performance, especially in low-data settings. — [arXiv 2501.09281](https://ar5iv.labs.arxiv.org/html/2501.09281)
- **YOLOv11 sim-to-real:** synthetic validation metrics were high but were poor predictors of real-world performance. — [arXiv 2509.15045](https://arxiv.org/html/2509.15045v1)
- **Physically based lighting and indirect illumination** matter for synthetic-to-real generalization. — [arXiv 2606.22574](https://arxiv.org/pdf/2606.22574); [arXiv 2610.00030 (DG survey)](https://arxiv.org/pdf/2610.00030)

### Inferences
- Use Blender (GPL tool, but rendered images are yours) or Unity Perception for a parametric hoop scene. Randomize net mesh, backboard, sun position, HDRI skies and floodlights, ball texture, motion blur, rolling-shutter skew, and JPEG/HEVC compression. Generate ball trajectories from projectile physics plus rim/backboard collisions, so make/miss ground truth is free.
- The highest-value synthetic use is not the detector but the **event/trajectory classifier and server physics checker**. Simulated 2D/3D trajectories (with noise models fitted to real tracks) can train the make/miss-from-trajectory logic and set plausibility thresholds for anti-cheat (§6).
- Validate synthetic gains only on the real held-out eval set, since synthetic validation is misleading per 2509.15045.

### Gaps
- I found no basketball-specific synthetic-to-real study.

---

## 4. Improving without user video: hard-example mining, opt-in clips, federated learning

### Takeaway
The main loop should be **telemetry-only hard-example mining** that steers new *consented* collection sessions, plus an optional, separately consented "contribute clip" program (short, on-device trimmed, faces blurred, adults only). Federated learning for detectors on phones is not production-ready for a small team in 2026. Skip it.

### Cited Findings
- **Flower on-device FL:** ran on Android and Jetson using TF Lite client training. The authors note Android lacked extensive on-device training support in TF/PyTorch, and the workloads were not detection. — [arXiv 2104.03042](https://arxiv.org/pdf/2104.03042)
- **Federated detection work in 2025** targets vehicles and edge boxes (YOLOv8n). I found no smartphone-scale federated detection deployment study. — [arXiv 2509.01868](https://arxiv.org/pdf/2509.01868); [UltraFlwr 2503.15161](https://arxiv.org/abs/2503.15161v1)

### Inferences
- **Hard-example mining from telemetry.** Send these per shot:
  - model confidence for make/miss, zone and foot-on-line
  - an "ambiguous" flag
  - number of frames where the ball was lost near the rim
  - lighting bucket (mean luma histogram, 8 bins)
  - fps achieved, and device model
  - calibration residual (reprojection error)

  Aggregate server-side to find failing conditions (e.g., "Android mid-tier + night + chain net → 3x ambiguous"). Then schedule targeted collection sessions for those conditions. No user frames are needed.
- **User feedback as weak labels:** have an "Was this a make?" correction button (rate-limited). Corrections become *labels without pixels*: the trajectory telemetry plus the corrected outcome trains the trajectory-level classifier and the server re-scorer. These are also anti-cheat signals.
- **Opt-in clip donation**, if it is ever done:
  - Use a separate explicit-consent screen, not bundled with the ToS.
  - Adults only, gated by age-gate status.
  - Upload a ≤4 s clip around the release→outcome window, at low resolution, with on-device face blur.
  - Delete after labeling or within N months, store in TR/EU, and have a DPIA.

  This contradicts the current "frames never leave the phone" promise, so it has to be a clearly separate feature, and the privacy policy must be updated.
- **On-device embeddings** (e.g., uploading feature vectors) are risky. They may be invertible or identifying, so prefer scalar summaries.

### Gaps
- I found no evidence on user opt-in rates for clip donation in fitness/sports apps.

---

## 5. Evaluation methodology

### Takeaway
Report event-level metrics with **Clopper-Pearson intervals** and **cluster-aware (by court/session) bootstrap**. Gate on the *upper* 95% bound of false-make, not on the point estimate. 10k shots is enough overall, but per-slice claims need ≥500–1,000 shots per slice. Latency and thermal testing need a physical device lab plus a **video-replay harness** that injects recorded frames into the same native pipeline. Cloud device farms cannot feed a controlled camera scene.

### Cited Findings
- **Rule of three / exact bound:** with 0 events in n trials, the one-sided 95% upper bound is 1−0.05^(1/n) ≈ 3/n, valid for large n (≥100). It underestimates for small n. — [Wikipedia: Rule of three](https://en.wikipedia.org/wiki/Rule_of_three_(statistics)); [Tuyl et al., Int. Stat. Review 2009](https://econpapers.repec.org/RePEc:bla:istatr:v:77:y:2009:i:2:p:266-275); [Scholz UW slides](https://faculty.washington.edu/fscholz/DATAFILES/ConfBoundsSlides.pdf)
- **Clopper-Pearson calculations** (own calculation, scipy beta quantiles). This is the maximum number of observed false makes that still gives a one-sided 95% upper bound ≤1%, where n is the number of true-miss shots (the false-make denominator):
  - n=300: 0 allowed (rule of three)
  - n=500: 1
  - n=1,000: 4 (0.4%)
  - n=2,000: 12 (0.6%)
  - n=3,000: 20 (0.67%)
  - n=5,000: 38 (0.76%)
- **Overall accuracy CIs** (own calculation):
  - 95% observed on n=10,000 gives 95% CI 94.6–95.4%.
  - On n=1,000: 93.5–96.3%.
  - On n=500: 92.7–96.7%.
  - On n=200: 91.0–97.6%.
- **Cloud device farms:** AWS Device Farm has no in-house camera-input mocking (re:Post answer, several years old). Physical cameras exist, but photos are "dark and blurry" because of how devices are mounted. There is a 150-min test-run limit. — [AWS re:Post](https://repost.aws/questions/QUNTY6td-HQHWHRi1QBDQvUw/is-mocking-camera-input-possible-with-aws-device-farm); [AWS Device Farm limits](https://docs.aws.amazon.com/devicefarm/latest/developerguide/limits.html); [AWS Device Farm FAQ](https://aws.amazon.com/device-farm/faqs/)

### Inferences
- **Define false-make precisely.** Use FMR = (#true-miss predicted make) / (#true misses). Recreational players miss about 50–65% of 3s, so 10k shots gives ~5–6k misses. That is enough to certify FMR ≤1% if the observed FMR is ≤~0.75%.
  - Shots are clustered (same court, shooter, lighting), so the effective n is smaller. Compute a **court-level cluster bootstrap** CI as well, and gate on the worse of the two.
  - Also report false-make per **1,000 shots** for product intuition.
- **Ambiguous handling.** The ambiguous rate (≤5%) is reported separately. Accuracy, FMR and zone metrics are computed on *non-ambiguous* shots, *and* separately with ambiguous counted as wrong. This stops the model from gaming the metrics by abstaining. Track coverage vs. accuracy curves.
- **Metrics set:**
  - make/miss confusion matrix (plus airball/blocked)
  - FMR and false-miss rate (FMR is the leaderboard-critical one)
  - zone confusion matrix (2-pt / 3-pt / per-spot), plus *adjacent-zone* errors separately
  - foot-on-line sensitivity and specificity, evaluated only on shots with feet within ±30 cm of the line, since that is where it matters
  - calibration first-try success (session-level, needs ≥300 calibration attempts across ≥30 courts for ±~4 pts CI)
  - shot-detection recall (missed shots) and phantom shots per hour
  - latency p50/p95 from outcome frame to UI result
- **Slices:** every diversity-matrix axis from §1. Gate overall; *warn* on any slice with n≥300 whose CI upper bound on error exceeds 2x target.
- **Offline replay harness, the key infrastructure:**
  - Build a native frame-source abstraction (iOS AVAssetReader → CVPixelBuffer, Android MediaCodec → Image/HardwareBuffer) that feeds the *same* frame processor, model, tracker and event logic used live, at real-time pace or as-fast-as-possible.
  - Run it in a dev build (not Expo Go) and in a desktop or CI port of the same C++/model where possible.
  - Outputs are the same telemetry JSON as production, so the server re-scorer is also tested end-to-end.
- **Device lab:** keep 8–12 physical phones covering iOS low/mid/high and Android low/mid/high (Snapdragon, MediaTek, Exynos/Tensor).
  - Run live-camera tests against a **fixed screen-free test rig** (a real hoop, or a looping physical ball rig).
  - Run replay-harness tests for latency, fps and thermals: 20-min sustained session, record thermal state (iOS ProcessInfo.thermalState, Android PowerManager thermal status), fps drop, and battery %/10 min.
  - Cloud farms (Firebase Test Lab, BrowserStack, AWS) are useful only for replay-harness performance across more SKUs, not for camera realism.

### Gaps
- I did not verify whether BrowserStack or Firebase Test Lab offer camera image injection as of Nov 2026. BrowserStack has historically advertised "camera image injection" for photo or QR use cases, which is not suitable for 60fps video. Unverified.

---

## 6. MLOps: tracking, versioning, registry, rollout, CI gate

### Takeaway
A lightweight Apache-licensed stack is enough:
- DVC (Apache-2.0) for dataset and label versioning on a TR/EU S3-compatible bucket.
- MLflow (Apache-2.0) for experiments and model registry. W&B is fine internally, but it is US SaaS (KVKK transfer if any frames or thumbnails are logged).
- A CI job that runs the frozen eval and the replay harness and blocks a release unless the gates pass.
- `model_version` and `pipeline_version` stamped on every attempt row in Supabase.
- Staged rollout via app store phased release and EAS Update channels, plus a server-side shadow re-score.

### Cited Findings
- I found no new sources in this session for MLflow, DVC or W&B specifics. Licences are as stated in the project repos: [MLflow](https://github.com/mlflow/mlflow), [DVC](https://github.com/iterative/dvc) (not re-verified here).
- The Expo `@expo/app-integrity` module ships in SDK 58 and works in Expo Go. This makes a model-agnostic attestation step possible in the same release pipeline (§7). — [Expo SDK 58 app-integrity docs](https://docs.expo.dev/versions/v58.0.0/sdk/app-integrity/)

### Inferences
- **Dataset manifest:** stored in DVC, versioned as `eval-vX`. Per shot it records shot_id, session_id, court_id, participant code, condition tags, label tool+version, annotator, and κ flag. Eval is **frozen**, and any change makes a new version. Never train on eval courts.
- **Model artifact:** CoreML/TFLite/ONNX files, each with SHA-256. The registry stores eval report JSON, slice table, latency table, and training data version.
- **Release gate (CI, e.g., GitHub Actions on a self-hosted Mac mini plus a few USB phones).** A model passes only if all of these hold:
  - FMR 95% upper bound ≤1.0%, both Clopper-Pearson and cluster bootstrap
  - make/miss ≥95%, with the lower CI ≥94%
  - zone ≥90%
  - foot-line sensitivity ≥85%
  - ambiguous ≤5%
  - p95 latency ≤1 s on the lowest supported device tier, via the replay harness
  - no slice regression >2 pts vs the current production model (paired comparison on the same shots, McNemar test)
- **Model delivery:** ship models inside the binary (store review), or download them signed from Supabase Storage, keyed by `model_version`. The app verifies the hash and signature before loading.
  - EAS Update can ship JS and assets. Check the SDK 58 docs for asset size limits, which I did not verify.
- **Each `attempt` row** gets app_version, model_version, pipeline_version, calibration_version, device_model, os_version, and the attestation verdict summary. Leaderboards can then be filtered or recomputed per model version, and a bad model can be retroactively quarantined.
- **Shadow mode:** a new on-device model runs alongside the old one on a % of sessions (if compute allows), or only the server re-scorer v2 runs in shadow. Log disagreement rate. Promote when disagreement is explained and the eval gates pass.
- **Staged rollout:** iOS phased release over 7 days, Play staged rollout at 1→5→20→100%. Watch production health metrics (ambiguous rate, correction-button rate, calibration failure rate, p95 latency) per model_version. Auto-halt on regressions.

### Gaps
- I did not verify EAS Update size limits for model files, or Supabase Storage egress costs, in this session.

---

## 7. Anti-cheat for leaderboards without video

### Takeaway
Use layered defences:
1. **Device and app attestation** per session: App Attest assertion, and the Play Integrity standard request with a requestHash bound to the session summary.
2. **Signed session summaries** from a hardware-backed key, so payloads cannot be forged from scripts.
3. **Server re-scoring and physics plausibility checks** on trajectories.
4. **Statistical anomaly detection** (cadence, skill jumps).
5. **Optional "verified run"** with a short encrypted clip only for the top-N or prize spots, under separate consent.

Screen-replay detection on-device (moiré, flicker, IMU consistency) is a useful extra signal but cannot be relied on alone. Competitor HomeCourt's leaderboards are publicly criticised as "plagued by cheating".

### Cited Findings
- **Expo SDK 58 `@expo/app-integrity`** (works in Expo Go):
  - Android: `prepareIntegrityTokenProviderAsync(cloudProjectNumber)`, `requestIntegrityCheckAsync(requestHash)`, plus hardware key attestation (`generateHardwareAttestedKeyAsync`, `getAttestationCertificateChainAsync`).
  - iOS: `isSupported`, `generateKeyAsync`, `attestKeyAsync(keyId, challenge)`, `generateAssertionAsync(keyId, challenge)`.
  - Guidance: store the key ID, use challenges of ≥16 bytes, and don't share a key across users. App Attest doesn't work on the Simulator.
  - — [Expo docs v58](https://docs.expo.dev/versions/v58.0.0/sdk/app-integrity/)
- **Play Integrity verdict:**
  - Check `requestDetails` (package, requestHash, timestamp freshness) first.
  - `appRecognitionVerdict` is PLAY_RECOGNIZED / UNRECOGNIZED_VERSION / UNEVALUATED.
  - `MEETS_DEVICE_INTEGRITY` is hardware-backed on Android 13+.
  - `MEETS_STRONG_INTEGRITY` needs a security patch from the last year on Android 13+.
  - The optional `recentDeviceActivity` levels (standard: LEVEL_1 ≤10/h … LEVEL_4 >50/h) detect token farms.
  - `appAccessRiskVerdict` flags apps that are CAPTURING, CONTROLLING or OVERLAYS (useful against automation or injection).
  - Play Protect verdict; `appLicensingVerdict`.
  - — [Android Play Integrity verdicts](https://developer.android.com/google/play/integrity/verdicts)
- **App Attest receipts:** the server can exchange the receipt for a refreshed one carrying a **risk metric** (field 17), an approximate 30-day count of attested keys per device. Apple keeps the data 30 days and gives no threshold guidance. Developers report the metric is noisy. WWDC21 advice is to treat failures as a risk signal, not an outright block. — [Apple: Assessing fraud risk](https://developer.apple.com/documentation/devicecheck/assessing-fraud-risk.md); [Apple forum 743431](https://developer.apple.com/forums/thread/743431); [Apple forum 748312](https://developer.apple.com/forums/thread/748312); [WWDC26 session 201](https://developer.apple.com/videos/play/wwdc2026/201/); [Apple: validating apps](https://developer.apple.com/tutorials/data/documentation/devicecheck/validating-apps-that-connect-to-your-server.md)
- **Supabase Edge Functions (Deno):** `@bradford-tech/supabase-integrity-attest` (JSR) implements App Attest attestation and assertion verification with WebCrypto, including CBOR, cert chain and nonce. It is small, with low adoption, so audit it. I found no Supabase-specific Play Integrity verifier. The standard approach is the server-to-server `decodeIntegrityToken` call to Google with a service account. — [JSR package](https://jsr.io/@bradford-tech/supabase-integrity-attest); [Go device-attestation reference](https://pkg.go.dev/github.com/kacy/device-attestation); [veehaitch/devicecheck-appattest (Kotlin ref)](https://redirect.github.com/veehaitch/devicecheck-appattest)
- **Screen recapture / replay detection literature:**
  - Moiré aliasing from filming a screen is a "strong generalizable cue" for replay attacks.
  - Specular reflection and planar depth cues are also used.
  - The most common real-world presentation attack is a second smartphone held up to the camera.
  - Moiré plus compression also *degrades* detectors (DeepMoiréFake, NeurIPS 2025).
  - Results are face-PAD benchmarks (Replay-Attack, CASIA, MSU-MFSD), not sports scenes.
  - — [Eurecom/SURYS](https://www.eurecom.fr/publication/7153/download/sec-publi-7153.pdf); [arXiv 2202.10187](https://arxiv.org/pdf/2202.10187); [arXiv 1907.12400](https://arxiv.org/pdf/1907.12400); [arXiv 2510.23225](https://arxiv.org/html/2510.23225v1)
- **Competitor (HomeCourt):** App Store review aggregators say its leaderboards are "plagued by cheating", that cheaters return after penalties, and that drills were gamed (e.g., crossovers inflating counts). There is also miscounting (a 30-shot drill recorded as 19). I found no public description of HomeCourt's verification system. — [AppsHunter](https://appshunter.io/ios/app/1258520424); [JustUseApp reviews](https://justuseapp.com/en/app/1258520424/homecourt-basketball-training/reviews); [App Store listing](https://apps.apple.com/us/app/homecourt-basketball-training/id1258520424)

### Inferences
- **Session protocol:**
  1. Edge Function `session-start` issues a nonce of ≥16 bytes.
  2. The client runs the session and builds a canonical summary JSON (all shots plus telemetry, see §8), then computes SHA-256(summary‖nonce).
  3. iOS: `generateAssertionAsync(keyId, hash)`. Android: `requestIntegrityCheckAsync(hash)`. Optionally also sign with a hardware-attested Android key.
  4. Edge Function `session-submit` verifies the assertion and counter (iOS) or decodes the token (Android), re-scores from telemetry, and writes the attempt with `integrity_tier`.
  5. Leaderboard eligibility requires `integrity_tier ≥ verified_device` and passing plausibility checks. Others still get personal stats.
- **Tiers.** Don't hard-block, to avoid excluding rooted users or GrapheneOS from basic use.
  - `strong`: iOS attested with a low risk metric; Android PLAY_RECOGNIZED + MEETS_DEVICE_INTEGRITY (+STRONG), with no CAPTURING/CONTROLLING.
  - `basic`: anything that passes attestation but misses part of the strong criteria.
  - `none`.
  - Public global leaderboard = strong only.
- **Physics and plausibility checks server-side** (thresholds fitted on the eval set and synthetic sims):
  - Ball trajectory fits a parabola in image or court-plane coordinates (residual RMS bounded, gravity consistent with camera calibration scale and fps).
  - Release point near the shooter's hand/feet location.
  - Apex height and entry angle within human ranges.
  - Inter-shot interval ≥ ~2–3 s given rebound time, with a realistic fatigue/streak distribution.
  - Make-streak likelihood under the player's historical rate (e.g., a 50-for-50 from 3 at a 35% prior gets flagged).
  - Foot coordinates consistent between frames.
  - Calibration geometry (rim height 3.05 m, 3-pt radius 6.75 m FIBA) consistent.
  - Device motion near zero (tripod).
  - Sudden skill jumps: z-score vs rolling personal baseline, plus a peer distribution by level.
- **Replay-in-front-of-camera** (someone films a video of makes on a monitor):
  - Cheap on-device checks: a temporal luminance flicker spectrum (LED/PWM and refresh beating at 50/60/120 Hz), a moiré energy score in high-frequency bands, and the screen-bezel or rectangular-highlight ratio.
  - Gyro/accelerometer: a tripod should show near-zero motion, while a handheld phone pointed at a screen jitters. Correlate image global motion vs IMU.
  - LiDAR/depth on Pro iPhones: the scene should have a rim at ~7–10 m, not a planar surface at <1.5 m.
  - Ship these as scalar summaries in telemetry, and use them in the anomaly model rather than as hard blocks.
- **Verified run** (top-N / prize spots only):
  - Separate explicit consent, adults only (or guardian consent).
  - A ≤N-shot clip, encrypted client-side with a server public key, uploaded to a TR/EU bucket, reviewed by a human or server model, and deleted after a fixed period (e.g., 30 days).
  - Under KVKK this is ordinary personal data (video of a person). It becomes biometric only if you identify people from it, which you should not.
  - It undercuts the "frames never leave the phone" message, so frame it as optional and limited.
- **Other cheap controls:** rate limits per account and device (Play `recentDeviceActivity`, Apple risk metric), account age plus email verification before leaderboard eligibility, a report button, seasonal resets, and a moderation queue with shadow-bans.

### Gaps
- I did not confirm that Google's Play Integrity `decodeIntegrityToken` call works from Deno (it should, as plain HTTPS plus an OAuth service-account JWT, but this is unverified).
- I found no sports-specific screen-replay detection paper. All evidence is from face anti-spoofing.
- I found no public details on how other basketball apps (HomeCourt, ShotTracker, Hoopsalytics, etc.) verify leaderboards.

---

## 8. Telemetry design (useful for anti-cheat and model improvement, minimally personal)

### Takeaway
Send compact numeric per-shot and per-session features in court-plane coordinates, plus model confidences and environment buckets. Leave out pixels, embeddings, faces and full-body skeletons. Under the EDPB test, this kind of data is not biometric because it is not processed to uniquely identify anyone. It is still personal data, since it is linked to an account, so it needs a notice, retention limits and minimisation.

### Cited Findings
- **EDPB:** Art. 9 is triggered by processing for unique identification (templates). Categorisation without identification is outside Art. 9. — [EDPB Guidelines 3/2019](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_201903_video_devices_en.pdf)
- **KVKK 2026/921** stresses proportionality and minimisation even where there is consent. — [KVKK duyuru](https://www.kvkk.gov.tr/Icerik/8762/mesai-takibi-amaciyla-biyometrik-veri-islenmesi-hakkinda-kisisel-verileri-koruma-kurulunun-29-04-2026-tarihli-ve-2026-921-sayili-ilke-kararina-iliskin-kamuoyu-duyurusu)
- **Play Integrity's own signals** (device activity level, SDK version, app access risk) can be stored as categorical fields rather than raw device identifiers. — [Play Integrity verdicts](https://developer.android.com/google/play/integrity/verdicts)

### Inferences
- **Per shot (~1–2 KB compressed):**
  - t_release, t_outcome (ms, relative to session start)
  - ball track: 20–40 points (court-plane x,y,z or image u,v normalised to the rim), each with frame timestamp and detection confidence
  - fitted parabola params plus residual
  - entry angle
  - rim interaction class (swish / rim / board) with confidences
  - outcome, zone, foot-on-line, each with class probabilities
  - ambiguous flag and reason code
  - foot position: 2 points (left and right toe/heel centroid) in court coordinates *at release only*, not a skeleton time series
  - frames lost, achieved fps
- **Per session:**
  - calibration: homography/intrinsics summary, reprojection error, rim pixel size, camera height estimate
  - device model, OS, app, model and pipeline versions
  - lens and fps setting
  - thermal state transitions
  - lighting histogram bucket
  - IMU summary: RMS angular velocity, max accel, tripod-stability score
  - anti-replay scalars: flicker peak frequency and power, moiré score, LiDAR median depth bucket where available
  - attestation result
  - latency p50/p95
- **Deliberately excluded:** images, crops, embeddings, face or body keypoint sequences (gait/shooting-form time series could become identifying), GPS (use coarse city or court ID only if the user opts in for court leaderboards), and raw device identifiers beyond what attestation needs.
- **Retention:** keep raw telemetry 12–24 months for model and anti-cheat analytics, then aggregate. Leaderboard-relevant attempt records live as long as the account does. Document this in the aydınlatma metni and VERBİS.
- **Shooting-form analytics:** if this is added later (elbow angle and similar), treat it as a new purpose with new notice and consent. Keep it on-device by default.

### Gaps
- I found no regulator guidance (KVKK or EDPB) specifically on sports-tracking telemetry or 2D/3D pose keypoints as biometric data. Get a legal opinion before shipping any pose-sequence telemetry.
