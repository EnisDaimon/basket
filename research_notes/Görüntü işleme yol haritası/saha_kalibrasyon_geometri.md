# Court Calibration & Geometry for a Monocular Mobile Basketball Shot-Tracker (as of Nov 2026)

Scope: court line detection, camera-to-court homography, camera placement, error analysis, ARKit/ARCore, rim/backboard PnP, foot-on-line, phone-moved detection, calibration reuse. Setup assumed: phone on tripod in landscape, 2-4 m behind the top of the 3-pt arc on the court's central axis, 1-1.5 m high, hoop 9-11 m away.

Research budget note: about 16 tool calls. Several primary documents could not be read in full (the FIBA 2026 rules PDF was larger than the fetch limit, and Apple's AVCameraCalibrationData page returned only its title). These are flagged in Gaps. All numeric error figures in the geometry section are my own derivations, with the math shown. They are not sourced measurements.

---

## 1. Learned sports-field registration (keypoints / homography): methods, on-device feasibility, licenses

### Takeaway
State-of-the-art field registration is mostly soccer-broadcast work (HRNet-W48 heatmaps plus line refinement: PnLCalib/NBJW, TVCalib). The best-documented code (PnLCalib) is **GPL-2.0-or-later**, so it is excluded under the Apache/MIT/BSD rule. The licenses of TVCalib, NBJW and KaliCalib could not be confirmed. The basketball-specific KaliCalib recipe (ResNet-18 U-Net, 91 grid keypoints, RANSAC-DLT, about 14.5M params) is the most transferable design to re-implement and train yourself on permissively licensed data. It was trained on broadcast-style indoor images, though, so it does not transfer directly to tripod street courts.

### Cited Findings
- **PnLCalib** (Gutiérrez-Pérez & Agudo, arXiv 2404.08401) adds a refinement module that uses detected field lines in a non-linear optimization. It also integrates non-planar points for 3D calibration and extends to multi-view. Paper text is CC BY 4.0 — [arXiv](https://arxiv.org/abs/2404.08401v5); [search summary](https://arxiv.org/html/2404.08401v5)
- PnLCalib repo license: **code GPL-2.0-or-later; model weights CC BY 4.0**. The HRNet files are derived from HRNet-Image-Classification (MIT). The backbone configs are `hrnetv2_w48.yaml` / `hrnetv2_w48_l.yaml` (HRNetV2-W48). Training data: SoccerNet-Calibration 2022/2023, WorldCup 2014, TS-WorldCup, WorldPose. The README gives no runtime or size figures — [GitHub mguti97/PnLCalib](https://github.com/mguti97/PnLCalib)
- **No-Bells-Just-Whistles (NBJW)**, CVPR 2024 Workshops, uses encoder-decoder heatmaps for keypoints and line extremities. The README shows a LICENSE file but does not state its type, and gives no backbone, metrics or runtime — [GitHub mguti97/No-Bells-Just-Whistles](https://github.com/mguti97/No-Bells-Just-Whistles)
- **TVCalib** (Theiner & Ewerth, WACV 2023) treats registration as camera calibration (pose plus focal length) rather than homography estimation. Code is on GitHub, but I could not confirm its license — [project page](https://mm4spa.github.io/tvcalib); [WACV paper](https://openaccess.thecvf.com/content/WACV2023/papers/Theiner_TVCalib_Camera_Calibration_for_Sports_Field_Registration_in_Soccer_WACV_2023_paper.pdf)
- **KaliCalib** (MMSports 2022 basketball calibration challenge) — [ar5iv 2209.07795](https://ar5iv.arxiv.org/html/2209.07795):
  - The court template is sampled into **K = 91 keypoints** on a perspective-aware grid (near-camera spacing about 1.75 m). Extra heatmaps localize the two baskets; they help training but are not used in the homography.
  - The backbone is ResNet-18 with dilated convs and non-local blocks, plus a U-Net decoder, about **14.5M params**, running at about **9 ms/image on a GTX 1080 Ti**.
  - Keypoints are taken from heatmap centers of mass, followed by **RANSAC + DLT with a 35 px reprojection threshold**. When the result is degenerate it falls back to the mean training homography.
  - Data: the DeepSportRadar Basketball Instants dataset (480 train / 164 val / 84 test / 84 challenge images).
  - Accuracy: **MSE of 126.61 cm (test) and 140.14 cm (challenge)**, 4.7 times lower than the baseline. In ablation, color jitter cut error by about 18%, flips by about 30%, perspective-aware sampling by about 30%, and basket localization by about 3%.
  - Failure modes: 2 test images produced no homography. Others: only a small part of the court visible, multi-sport courts with confusing extra lines, player occlusion, motion blur, and too little arena variety to generalize to new court colors. The paper gives no code license.
  - KaliCalib builds on Nie et al. (2021, grid keypoints with pixel classification) and Chu et al. (2022, dynamic filters).
- "Real-Time Camera Pose Estimation for Sports Fields" (arXiv 2003.14109) evaluates soccer, basketball and volleyball, and recovers the homography, focal length and extrinsics from a single image — [ar5iv](https://ar5iv.labs.arxiv.org/html/2003.14109)
- An older Stanford CS231A basketball project used a dominant-color court mask with Hough. The author notes this fails across broadcasts because line colors are not regulated — [Stanford PDF](https://stanford.edu/class/cs231a/prev_projects_2015/basketball.pdf)
- **Roboflow Universe basketball-court keypoint datasets** carry mixed licenses:
  - CC BY 4.0: [val-aospz/court-keypoint](https://universe.roboflow.com/val-aospz/court-keypoint), [datamentors/court-keypoints](https://universe.roboflow.com/datamentors/court-keypoints-uwjr0), [ysal41/kbl_court](https://universe.roboflow.com/ysal41/kbl_court)
  - MIT: [hackolite/basket_court_keypoint](https://universe.roboflow.com/hackolite/basket_court_keypoint)
  - License not visible: [warriors_basketball_court_keyp](https://universe.roboflow.com/basketball-formations/warriors_basketball_court_keyp), [NBAKeypoint](https://universe.roboflow.com/yolo-hmsrd/nbakeypoint/dataset/)
  - The license shown on each project page should be re-checked before use.

### Inferences
- **License filter:** PnLCalib is GPL, so it cannot be shipped or linked. NBJW comes from the same author and repo family, so assume GPL until its LICENSE file is verified. TVCalib's and KaliCalib's code licenses are unknown. In practice: **re-implement the KaliCalib-style idea** (grid keypoints, heatmaps, RANSAC-DLT, an extra hoop heatmap) and train it on your own data plus CC BY / MIT Roboflow sets. Ultralytics YOLO-pose is AGPL, so avoid it as the trainer/runtime as well, unless you hold an enterprise license.
- **On-device:** HRNet-W48 (PnLCalib/NBJW) is too heavy for per-frame mobile use. A ResNet-18 U-Net with 14.5M params is feasible on Core ML / NNAPI / TFLite at low input resolution. It also only needs to run **once per calibration**, not per frame, because the tripod camera is static.
- **Accuracy:** KaliCalib's ~1.3 m MSE is far too coarse for the foot-on-line targets (needs ≤ ~5-10 cm). A learned detector should be treated as an initializer only. The final accuracy must come from geometric refinement on the detected lines, the same idea as PnLCalib's line refinement.
- Broadcast datasets are high-angle, indoor and well-lit. A low tripod view of a faded outdoor court is out of domain, so you will need your own labeled data (Turkish street courts, night, floodlights).

### Gaps
- SoccerNet Camera Calibration challenge 2023/2024 winning methods and their licenses were not researched in this pass.
- No permissively licensed, mobile-ready basketball court keypoint model was found.
- Exact licenses of TVCalib, NBJW and KaliCalib code remain unverified.

---

## 2. Classical line pipeline (segmentation, LSD/Hough, RANSAC, ellipse fitting) and OpenCV on React Native / Expo

### Takeaway
For a static tripod view with a known template and a user-assisted initialization, a classical pipeline is the pragmatic core:
1. white/colored line enhancement,
2. LSD or probabilistic Hough,
3. template-guided line association,
4. conic fit of the arc and FT semicircle,
5. a RANSAC/LM homography over point and line correspondences.

This pipeline is reachable from React Native through **react-native-fast-opencv (MIT, v1 July 2026, new architecture only, RN ≥ 0.85)** plus VisionCamera. It is not usable in Expo Go; it needs a development build.

### Cited Findings
- react-native-fast-opencv:
  - License: **MIT** ("MIT © 2024-2026 Lukasz Kurant"). Latest is **V1 (July 2026)**, which supports **only the new architecture** and was tested on **RN ≥ 0.85**. Users upgrading from 0.4.x need the migration guide.
  - It ports only "selected objects and functions"; the list is on a separate page — [GitHub](https://github.com/lukaszkurantdev/react-native-fast-opencv)
  - Usage pattern: create a Mat from a VisionCamera frame inside a frame processor, downscale first (resize plugin), and call `OpenCV.clearBuffers()` at the end to free memory — [usage docs](https://lukaszkurantdev.github.io/react-native-fast-opencv/usage); [VisionCamera integration](https://lukaszkurantdev.github.io/react-native-fast-opencv/installation/visioncamera)
- VisionCamera 5.x documents `useFrameOutput`, which requires `react-native-vision-camera-worklets` (built on `react-native-worklets`). Older worklets-core / Skia tutorials may not match it — [unpkg useFrameOutput.ts 5.0.11](https://app.unpkg.com/react-native-vision-camera@5.0.11/files/src/hooks/useFrameOutput.ts); [2024 tutorial](https://medium.com/@lukasz.kurant/fastopencv-how-to-easily-use-opencv-in-react-native-also-with-visioncamera-in-2024-1c96d918b6e8)
- There is an open issue about NativeBuffer → SkImage conversion in a frame processor — [issue #104](https://github.com/lukaszkurantdev/react-native-fast-opencv/issues/104)
- Color-mask plus Hough approaches break when court and line colors vary — [Stanford CS231A](https://stanford.edu/class/cs231a/prev_projects_2015/basketball.pdf). KaliCalib also lists multi-sport courts with extra lines as a failure mode — [KaliCalib](https://ar5iv.arxiv.org/html/2209.07795)

### Inferences
- **Recommended classical pipeline** (runs once per calibration on a few averaged frames, so it is not real-time critical):
  1. **Temporal median of 15-30 frames.** This removes moving players and noise. It is the biggest robustness win for a static tripod.
  2. **Line enhancement.** Use a top-hat or ridge filter (thin bright-on-dark structures) on the luma channel, plus a chroma-distance mask for painted colored lines (yellow/red street courts are common). Line width in pixels varies strongly with depth (see section 3), so use a multi-scale ridge filter.
  3. **Segments.** OpenCV LSD (`createLineSegmentDetector`) was removed in some 3.x/4.x versions for license reasons and later restored in 4.5.1+. Whether fast-opencv exposes it needs checking. Fallback: `HoughLinesP` on the ridge mask.
  4. **Template association.** Use the user's 4 taps (or the AR / learned prior) to get an initial H. Project the FIBA template into the image, gate segments by distance and angle to each projected template line, then fit each line by weighted least squares.
  5. **Arcs.** Fit a conic (`fitEllipse` or a direct least-squares conic) to ridge pixels near the projected 3-pt arc and FT semicircle. A circle on the ground maps to an ellipse under homography, so the conic gives extra constraints, especially on the radius-vs-template mismatch for street courts.
  6. **Final solve.** Run LM refinement minimizing point-to-line and point-to-conic distances, the same idea as PnLCalib's line refinement. Optionally solve for an intrinsics-aware pose (R, t, f) rather than a free 8-DOF H, using gravity as a prior (section 4).
- Since calibration is a one-shot step, running native OpenCV in a small Expo native module (Swift/Kotlin with OpenCV 4.x, Apache-2.0) is an equally valid alternative to fast-opencv. It avoids depending on which functions fast-opencv happens to expose.
- **Faded / painted-over street courts:** median plus ridge filtering helps with low contrast, but painted-over or duplicated lines (old 6.25 m arc plus new 6.75 m arc, or multiple sports) cause wrong associations. Mitigate by:
  1. requiring the user to confirm the overlay ("is the green line on your 3-pt line?"),
  2. allowing a manual drag-adjust of the arc,
  3. fitting a per-court template whose arc radius, corner offset and FT distance are free parameters within bounds.

### Gaps
- I did not confirm from primary docs whether react-native-fast-opencv V1 exposes `findHomography`, LSD, `fitEllipse`, ORB or `calcOpticalFlowPyrLK` (the function list page was not fetched).
- Expo SDK compatibility of fast-opencv V1 was not stated.
- I found no published robustness benchmark for line detection on faded outdoor courts.

---

## 3. Geometric error analysis: pixel → ground error, camera height, lens, intrinsics

### Takeaway
With a 1.2 m camera height, ground error along the line of sight grows roughly with D²/h:
- about **0.6 cm/px at the top of the arc**,
- about **10 cm/px at the baseline corners** (1080p, 1x lens).

At the corners, one pixel is about **one line width (5 cm)**, so foot-on-line calls in the corners are marginal at 1080p and 1.2 m height. Raising the camera to 2 m cuts corner error by about 40%, which is a meaningful gain. Shooting 4K halves all errors. The bigger hidden error is **which foot pixel you use**: an 8 cm ankle offset projects to about 0.9 m of ground error at the corners.

### Cited Findings (court dimensions, inputs to the math)
- FIBA court is 28 × 15 m. The 3-pt line is **6.75 m** from the basket, with **6.60 m in the corners**, where it runs straight **0.90 m from the sideline**. Key width 4.9 m (rectangular), key length 5.8 m. The FT line is 4.6 m from the point below the backboard. Center circle diameter 3.6 m (radius 1.8 m), restricted area radius 1.25 m, rim height 3.05 m. NBA values: 7.24 m top / 6.7 m corners / 0.91 m from sideline, 16 ft key — [Wikipedia: Basketball court](https://en.wikipedia.org/wiki/Basketball_court)
- FIBA lines are 50 mm wide — [FIBA venue guide](https://venueguide.fiba.basketball/vanue-design). The FIBA Official Rules 2026 v1.0 (Game and Equipment) are the primary source — [Rules PDF](https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2026-v1-0.pdf); [Equipment PDF](https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2026-equipment-v1-0.pdf)
- Android `LENS_INTRINSIC_CALIBRATION` and `LENS_DISTORTION` are optional float arrays that "may be null on some devices". Reports describe them as unpopulated (Magic Leap 2) or wrong / [0,0,0] (a Samsung color camera) — [Magic Leap forum](https://forum.magicleap.cloud/t/questions-about-camera/3201); [Samsung dev forum](https://forum.developer.samsung.com/t/get-the-calibration-parameters-of-the-color-camera/8854); [AOSP diff](https://gitlab.e.foundation/e/os/android_frameworks_base/-/commit/915f5041bbf9e82d30dbf5718aa4ba96823a4605)
- iOS `AVCameraCalibrationData` (intrinsicMatrix, lensDistortionLookupTable, inverse LUT, lensDistortionCenter, pixelSize) exists. I could not read the doc page, so device and delivery conditions (multi-camera, depth or photo output, opt-in delivery) are **unverified** — [Apple docs](https://developer.apple.com/documentation/avfoundation/avcameracalibrationdata)

### Derivation (my math, not sourced)
**Coordinates.** Origin is the point on the floor under the basket center. y points toward half court. The baseline is at y ≈ −1.575 m (FIBA value; see Gaps). The top of the arc is at y = 6.75, and the camera sits on the axis at y_c = 9.75 m (3 m behind the top) at height h.

**Angular size of a pixel.** Take a 1x main lens at about 26 mm equivalent, HFOV ≈ 2·atan(18/26) ≈ 69°.
- 1080p (1920 px wide): f ≈ 960 / tan(34.7°) ≈ **1387 px**, so δ ≈ 1/1387 ≈ **0.72 mrad/px (0.041°)**.
- 4K: f ≈ 2774 px, δ ≈ 0.36 mrad/px.
- 0.5x ultra-wide (13 mm eq, HFOV ≈ 108°) at 1080p: f ≈ 697 px, δ ≈ 1.43 mrad/px. This is twice as coarse.

**Error formulas.** A ground point at horizontal distance D from the camera foot has depression angle θ = atan(h/D).
- Along the line of sight (radial): **dD = (D² + h²)/h · δ**.
- Perpendicular to the line of sight (lateral): **dL ≈ √(D² + h²) · δ**.

**Reference points.** Distances to the camera at (0, 9.75):

| Point | Ground coords (m) | D (m) |
|---|---|---|
| A: top of arc | (0, 6.75) | 3.00 |
| B: FT line center | (0, 4.225) | 5.53 |
| C: 45° wing on arc | (4.77, 4.77) | 6.90 |
| D: corner 3-pt, basket level | (6.60, 0) | 11.77 |
| E: corner 3-pt at baseline | (6.60, −1.575) | 13.11 |

**Radial ground error per pixel, 1080p, 1x lens (cm/px):**

| Point (D) | h = 1.2 m | h = 1.5 m | h = 2.0 m | h = 3.0 m |
|---|---|---|---|---|
| A top of arc (3.0 m) | 0.63 | ~0.58 | 0.47 | ~0.47 |
| B FT center (5.5 m) | 1.92 | ~1.6 | 1.24 | ~1.0 |
| C wing (6.9 m) | 2.94 | ~2.4 | 1.86 | ~1.4 |
| D corner, basket level (11.8 m) | 8.4 | 6.8 | 5.1 | ~3.6 |
| E corner, baseline (13.1 m) | 10.4 | 8.4 | 6.3 | 4.4 |

At E with h = 1.2, lateral error is only 13.2 m × 0.72 mrad ≈ 0.95 cm/px. The error is strongly **anisotropic**: it is mostly along the line of sight.

**What matters is error along each line's normal:**
- **Corner 3-pt line.** The normal is the x-axis. The line of sight to E is (0.50, −0.86), so normal error ≈ 0.50 × 10.4 + 0.86 × 0.95 ≈ **5.3 cm/px at h = 1.2**, and about 3.3 cm/px at h = 2.0.
  - A 5 cm line therefore spans about 1 px (h = 1.2) or 1.5 px (h = 2.0) at 1080p, and 2-3 px at 4K.
  - Detecting a faded corner line at night at 1 px width is unreliable. Measuring whether a shoe overlaps it is essentially at the noise floor.
- **Wing.** The arc normal at 45° is (0.71, 0.71). The line of sight to C is (0.69, −0.72), giving a dot product of about −0.02, so the normal is nearly perpendicular to the line of sight. Error is therefore governed by lateral error, about **0.5 cm/px**. The wing is the easiest place.
- **Top of arc.** The normal is along the line of sight but D is small: **0.6 cm/px**. Easy.

**Foot-point height bias (the dominant error).** If the foot reference is an ankle keypoint about 8 cm above the floor instead of the shoe-sole contact, the projected ground point shifts by Δ = z / tan θ:
- At E with h = 1.2: θ = 5.2°, so Δ ≈ 0.08 × 10.9 ≈ **0.88 m**.
- With h = 2.0: θ = 8.7°, Δ ≈ 0.52 m.
- At A with h = 1.2: θ = 21.8°, Δ ≈ 0.20 m.

So use the lowest shoe pixel (sole/contact), or subtract a modeled ankle height in 3D using the camera pose. Never use the raw ankle position with the ground homography.

**Sensitivity to camera rotation (motivates phone-moved detection).** A 0.1° change in pitch is about 2.4 px at 1080p.
- Ground shift at E: dD = (D² + h²)/h · 0.001745 rad ≈ 144.4 × 0.001745 ≈ **25 cm** (h = 1.2).
- At A: about 1.5 cm.

**Field-of-view check, 1x lens, camera 3 m behind the top.**
- **Horizontal.** The corners at the baseline are atan(6.6/11.33) = 30.2° off-axis, so the 3-pt corners need **HFOV ≥ 60.5°**. The sideline corners (x = 7.5) need 67°. A 1x lens at about 69° (less with video stabilization crop) is **borderline**.
  - Moving to 4 m behind the top drops the requirement to about 56°.
- **Vertical** (16:9 VFOV ≈ 42.5° at 1x; h = 1.2):
  - The backboard top (3.95 m, y ≈ −0.375) is +15.2° above horizontal. This uses the FIBA backboard size; see Gaps.
  - A shooter's feet 0.5 m behind the top of the arc (D = 2.5) are −25.6° below.
  - The total span is about 41°, which fits only barely.
  - Recommendation: **4 m behind (hoop ≈ 10.75-11.3 m) with a 1x lens and stabilization off**, or the 0.5x lens with distortion correction.

**Lens distortion.** A homography assumes a pinhole camera. Ultra-wide lenses have strong barrel distortion, and the corners, where accuracy matters most, sit near the image edges where distortion is largest. Even 2-3 px of residual distortion at the edge means 10-30 cm at the corners. Options:
- (a) prefer the 1x lens,
- (b) use the platform's undistortion (on iOS, the device's geometric distortion correction is typically applied to ultra-wide output; verify),
- (c) estimate radial distortion k1 (and k2) jointly in the calibration LM, using the straightness of the baseline, sideline and paint lines (plumb-line constraint).

Because Android intrinsics are frequently missing or wrong (see Cited Findings), the app must be able to **self-calibrate focal length and k1 from the court itself**. That is possible because the template provides many lines plus two conics.

### Inferences
- **Recommended height is 1.8-2.0 m** (a standard light stand or tall tripod). That gives about a 40% reduction in corner error versus 1.2 m, halves the foot-height bias, and reduces player-on-player occlusion of feet. Going from 2 m to 3 m gives a further ~30%, but tripods that high are impractical and unstable in wind. Best effort per dollar: **2 m height plus 4K capture plus 1x lens**. That gives about 1.6-1.7 cm/px normal error at the corner 3-pt line versus 5.3 at baseline (1080p, 1.2 m).
- Raw position-on-line accuracy is fine everywhere except the corners and the baseline-side mid-range. The ±3° boundary rule (3° of arc = 35 cm at 6.75 m, 22 cm at the FT distance of about 4.2 m) is large compared with the wing/top errors (≤ 3 cm/px), so **angle-sector classification ≥ 90% is realistic**. The corner 3-vs-2 call is the bottleneck.
- Off-axis placement (e.g., 45° elevated from the wing) would help one corner and hurt the other. Keep the central axis but raise the camera.

### Gaps
- FIBA's exact basket-center offset (1.575 m from the baseline inner edge), backboard offset (1.20 m), backboard size (1.80 × 1.05 m), rim inner diameter (45 cm) and FT line 5.80 m from the baseline are **standard values I could not verify from the primary PDF** (it exceeded the fetch size). The Wikipedia figures (key length 5.8 m, FT 4.6 m from the point below the backboard) are consistent with them.
- FIBA's 2010 change from the old 6.25 m arc and trapezoidal key to 6.75 m and a rectangular key is my recollection, not verified here. It matters because older Turkish street courts may still have old markings.
- No empirical foot-keypoint error data (pixels) for shoe-sole localization at 10-13 m was found.
- Per-device HFOV in video mode with stabilization crop was not measured. The 69° figure is an approximation from the 26 mm equivalent.

---

## 4. ARKit / ARCore for ground plane and pose; React Native / Expo access

### Takeaway
AR world tracking gives a metric ground plane and a gravity-aligned pose cheaply. LiDAR range (about 5 m, sometimes 7 m) does not reach the hoop or corners, though, and AR drift and plane error are in the several-cm to dm range. Use AR for **coarse placement guidance and as an initializer**, not as the final court registration. In Expo, ViroReact 3.2.0 (Nov 2026, Expo SDK 58, new architecture, dev build only) is the main wrapper. A small custom ARKit/ARCore native module is likely leaner.

### Cited Findings
- `ARDepthData` gives depth in meters plus a per-pixel confidence map for filtering — [Apple ARDepthData](https://developer.apple.com/documentation/arkit/ardepthdata.md)
- Third-party reports put iPhone LiDAR range at about **5 m** (sometimes 7 m+) — [nomtek](https://www.nomtek.com/blog/getting-a-room-plan-with-arkit)
- Room-scale ARKit hit-test measurements had **3-20 cm error, 8.5 cm on average** versus tape. An earlier non-LiDAR version was 20-40 cm — [nomtek](https://www.nomtek.com/blog/getting-a-room-plan-with-arkit)
- iPhone 13 Pro Max LiDAR is reliable to about 1-2 cm at close range, and accuracy decreases with distance — [Vilnius Tech journal](https://journals.vilniustech.lt/index.php/GAC/article/download/20797/12792). An iPad Pro scan study reports RMSE < 2 cm — [ISPRS 2022](https://isprs-archives.copernicus.org/articles/XLIII-B4-2022/303/2022/isprs-archives-XLIII-B4-2022-303-2022.pdf)
- `ARGeoTrackingConfiguration` works only where Apple has localization imagery (over 20 countries, mainly metro areas in Australia, Europe, Japan and North America). Use `checkAvailability(at:)` at runtime — [Apple docs](https://developer.apple.com/documentation/arkit/argeotrackingconfiguration.md); [checkAvailability](https://developer.apple.com/documentation/arkit/argeotrackingconfiguration/checkavailability(completionhandler:).md)
- An Apple engineer stated geotracking is not always at least as accurate as world tracking. Accuracy drops where there is no street imagery — [Apple forums 745033](https://developer.apple.com/forums/thread/745033)
- **ViroReact 3.2.0** (published Nov 16, 2026) targets RN 0.88 / Expo SDK 58. It requires the new architecture, iOS 15.1+, and a dev client or prebuild, not Expo Go — [search summary / ReactVision](https://github.com/reactvision); [Viro Expo integration docs](https://viro-community.readme.io/docs/integrating-with-expo); [expo starter kit](https://github.com/reactvision/expo-starter-kit-typescript). Note: the version and date come from a search-result summary and were not opened at npm.
- ARCore's iOS SDK covers only Cloud Anchors and Augmented Faces — [newly.app guide](https://newly.app/guides/ar-apps)

### Inferences
- **Feasible AR flow:**
  1. The user walks the half court with AR world tracking.
  2. The user taps or aims at the 4-6 key points: basket base under the rim, the two corner 3-pt/baseline intersections, the FT line ends, the top of the arc. Use raycast to the detected horizontal plane.
  3. This yields a metric court frame in AR coordinates, so the app can compute and **show the optimal tripod spot** as an AR marker (e.g., 4 m behind the top, 2 m high).
  4. Points 10-13 m away get raycast error well beyond LiDAR range (plane extrapolation and drift). Expect dm-level errors, so use this only for guidance and initialization.
- Once the phone is on the tripod, **re-register from the image**, using lines plus taps plus gravity. AR session pose and fixed camera video are hard to share, because ARKit owns the camera at its own format. Video capture at 4K/60 for ball tracking usually means ending the AR session.
- **Gravity** from the accelerometer (CoreMotion / expo-sensors) gives pitch and roll for free. With known or estimated f, this reduces the homography from 8 DOF to about 4 (yaw, x, y, h), which makes 2-line or 2-point solutions possible and RANSAC more robust. But a 0.1° pitch error equals 25 cm at the corners (section 3), so the image must still refine pitch.
- **AR is optional for the MVP.** The tap-4-points plus line-snap flow (section 8) achieves the same final accuracy without an AR dependency.

### Gaps
- ARCore plane and Depth API accuracy at 10+ m was not researched.
- ARWorldMap relocalization reliability outdoors at night was not found.
- Whether Turkey has any ARGeoTracking coverage is unknown (Turkey is not named in the docs).

---

## 5. Rim and backboard as metric references (PnP)

### Takeaway
The rim (circle at a known 3.05 m height) and backboard (known rectangle) are excellent for locating the hoop in 3D and fixing scale/height. They are poorly conditioned for ground-plane orientation from this low, distant view. Combine them with gravity and ground lines rather than relying on them alone.

### Cited Findings
- Rim height 3.05 m (FIBA and NBA) — [Wikipedia](https://en.wikipedia.org/wiki/Basketball_court). Backboard and backstop specs are in the FIBA Equipment document — [FIBA Equipment 2026](https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2026-equipment-v1-0.pdf)
- KaliCalib found that adding basket heatmaps gave only a ~3% error reduction for the ground homography — [KaliCalib](https://ar5iv.arxiv.org/html/2209.07795)

### Inferences (math, using FIBA 45 cm rim / 1.80 × 1.05 m board, unverified)
- **Rim in the image.** At about 10.2 m slant, the rim's angular width is 0.45/10.2 = 44 mrad, about **61 px at 1080p** (122 px at 4K). The elevation to the rim is atan(1.85/9.75) ≈ 10.7°, so the rim ellipse's minor/major ratio is about sin(10.7°) ≈ 0.19, giving a **minor axis of about 11 px**.
  - With ±0.5 px major-axis error: about 0.8% scale error, so **±8 cm in distance to the hoop**. Acceptable for placement verification ("hoop is 10.6 m away").
  - The tilt from the ellipse ratio is badly conditioned, so do not use it for pitch.
- **Backboard.** About 1.80 m wide is about 245 px at 1080p. Its 4 corners give a good PnP for yaw and distance, but the board is vertical and near the image top, and street backboards vary (perforated metal, half-moon, missing). Use it optionally.
- **Minimal metric solve:** gravity (pitch/roll) + rim center at Z = 3.05 + rim scale (distance) + one ground line direction (FT or baseline gives yaw) → full camera pose → ground homography. Refine with all detected lines.
- **The rim must be detected reliably anyway** (a shot-tracking requirement), so the same detector doubles as a calibration and "hoop visible" check. Also check that the rim stays fully in frame with margin for the ball's arc above it.

### Gaps
- No published accuracy figures were found for basketball-rim-ellipse PnP in mobile apps.

---

## 6. Foot-on-line detection from a single camera

### Takeaway
Professional line calling (Hawk-Eye) relies on many synchronized high-speed cameras. A single camera at 1-2 m height, 10-13 m from the corners, puts the 5 cm line at 1-3 px. The ≥85% foot-on-line sensitivity target is plausible at the top and wings but **unlikely in the corners** without 4K, a ~2 m camera height, and shoe-sole (not ankle) localization. Even then, expect an "uncertain" band.

### Cited Findings
- KaliCalib notes player occlusion and motion blur as failure sources even in broadcast views — [KaliCalib](https://ar5iv.arxiv.org/html/2209.07795)
- I found no primary source in this pass quantifying single-camera foot-on-line accuracy.

### Inferences
- **The corner normal error is about 5.3 cm/px (1080p, h = 1.2).** A foot localization uncertainty of ±3 px means ±16 cm, roughly 3 line widths. At h = 2.0 with 4K, ±3 px is about ±5 cm, which is near what's needed.
- **Shoe-sole localization:** take the lowest foreground pixel of the shoe (segmentation mask or keypoint plus a local bottom-edge search), not the ankle keypoint. The ankle bias is 0.2-0.9 m (section 3).
- **Moment of decision:** evaluate the foot at the frame where both feet are planted, before the jump. Use a short window before release, and the median across frames to beat noise.
- **Line-occlusion test (image-space, more robust than ground math):** in the calibrated image, sample the line ridge profile along the projected 3-pt line near the foot. If the shoe pixels overlap the line ridge band (line visible on both sides, occluded under the shoe), mark "on the line". This turns a sub-pixel metric problem into a local occlusion and contrast test. It works only where the line is ≥ 2 px wide, so it needs a high camera or 4K at the corners.
- **Report three states:** behind / on (uncertain band ±k·σ) / inside. Count only confident decisions against the 85% target. Expose "uncertain" to the user, and allow a manual "it was a 3" override.
- **Far foot occlusion:** at a low depression angle (5° at the corners with h = 1.2), the far foot is often hidden by the near leg. Raising the camera helps.

### Gaps
- Hawk-Eye's camera count and accuracy (often quoted as ~10 cameras, ~3.6 mm mean error for tennis) were not sourced in this pass.
- No public dataset was found for basketball foot/3-pt-line contact.

---

## 7. Phone-moved detection and re-calibration; saving and reusing calibration

### Takeaway
Rotation sensitivity is extreme: 0.1° equals about 25 cm at the corners. Detection must therefore be image-based, with sub-pixel tracking of static background features, and the gyroscope used only as a fast trigger. Small pure rotations can be **auto-corrected** with a rotation-only homography (K R K⁻¹). Larger moves force re-calibration. Saved calibrations can be keyed by GPS plus visual fingerprint and verified by re-projecting the template on the new frame.

### Cited Findings
- expo-sensors / CoreMotion gyro thresholds for this use were not found in sources this pass.
- ARGeoTracking (a possible relocalization aid) is coverage-limited and not reliably better than world tracking — [Apple docs](https://developer.apple.com/documentation/arkit/argeotrackingconfiguration.md); [Apple forums](https://developer.apple.com/forums/thread/745033)

### Inferences
- **Gyro trigger (expo-sensors Gyroscope, ~50-100 Hz):** integrate angular rate in a sliding window. Flag a bump if |Δθ| > ~0.2° within 1 s, or if the rate exceeds ~2-3°/s for more than 50 ms. This is a heuristic; tune it per device, since gyro bias drift makes long integrations useless. Wind shake on a 2 m stand will produce oscillations, so watch the variance.
- **Image drift (authoritative):**
  - Store a reference frame (temporal median) at calibration time with ORB/FAST features on static regions: backboard, pole, fences, buildings, court lines away from players.
  - Every N frames (e.g., 1 Hz, low resolution), track them with pyramidal LK or match ORB, then RANSAC a homography between the reference and current frames.
  - For a tripod camera, small motion is mostly rotation, and a rotation induces an exact homography H = K R K⁻¹ independent of scene depth. So:
    - if the median reprojection shift is < 0.5 px, the camera is OK;
    - if it is 0.5-5 px and the rotation-only model fits, **compose the correction into the court homography automatically**;
    - if it is > 5 px or the fit is poor (translation), pause and ask to re-calibrate.
- **Re-verification:** periodically re-run the cheap line-snap step (project template lines and measure ridge alignment). Mean residual > 1-2 px triggers a warning.
- **Saved calibrations:**
  - Store GPS (± 10-30 m), heading, court template parameters (measured arc radius, corner offset, FT distance), a reference image thumbnail plus ORB descriptors, and the tripod placement (distance and height).
  - On return, match by GPS radius and then by visual descriptor similarity.
  - Show the stored tripod spot.
  - Re-solve only the camera pose with the stored court template, which is faster and more robust than full detection. The court geometry is reused, and only the camera changes.
  - Store templates server-side (Supabase) to share per-court among users.

### Gaps
- No sourced gyro noise or threshold numbers for iOS/Android phones were found.
- ARWorldMap persistence outdoors was not researched.

---

## 8. Recommended pragmatic approach (MVP → v2), with failure modes

### Takeaway
Ship an **assisted calibration** first:
1. The phone goes on the tripod.
2. The user taps 4 points with a magnifier.
3. The app auto-snaps to nearby line ridges.
4. It fits the FIBA template with free street-court parameters.
5. The user confirms the overlay.

Add learned detection and AR placement guidance later. Recommend 4 m behind the arc, 1.8-2 m high, 1x lens, 4K.

### Cited Findings
- RANSAC-DLT over detected keypoints is the standard core even in learned pipelines (KaliCalib: 35 px RANSAC threshold, fallback homography) — [KaliCalib](https://ar5iv.arxiv.org/html/2209.07795)
- Line-based non-linear refinement is what lifts the state of the art beyond keypoints alone — [PnLCalib](https://arxiv.org/abs/2404.08401v5)

### Inferences (recommended design)
**MVP (no ML, no AR):**
1. **Placement guide (static):** "Put the phone on the central axis, about 4 m behind the 3-pt arc top, about 11 m from the hoop, as high as possible (1.8-2 m ideal; minimum 1.2 m), landscape, 1x lens." A live overlay shows a target silhouette of the hoop and arc.
2. **Stability:** wait until the gyro is quiet for 2 s, then capture a 1-2 s temporal median frame.
3. **Tap 4 points** (with a loupe magnifier): the left and right corners where the 3-pt line meets the baseline, and the left and right FT-line ends (FT line ∩ lane lines). These are well spread, all on the ground, and present even on most street courts. Alternative points: the top of the arc, or the baseline ∩ lane lines.
4. **Auto-snap:** in a ROI around each tap, fit the two intersecting line ridges and use their intersection (sub-pixel). This fixes tap error, which would otherwise be 3 px × 10 cm/px = 30 cm at the corners.
5. **Fit the template:** initial H from the 4 points, then associate all ridge pixels to the template lines and arcs. Run LM over H (or pose plus f plus k1) **and** street-court parameters: arc radius r ∈ [6.0, 7.3], corner offset, corner-line length, FT distance, lane width.
6. **Verify (mandatory checks):**
   - rim detected and fully in frame;
   - 3-pt line and FT line fitted with mean residual < 1.5 px;
   - both corners in frame;
   - **predicted corner normal error ≤ 5 cm/px** (computed from the solved pose, using the section 3 formula). If it fails, tell the user to "raise the phone / move back / switch to 4K".
7. **Zones:** compute the 11 zones in **court coordinates** from the fitted (not nominal) lines. Use angle about the basket floor point, with the ±3° boundary band treated as ambiguous. Use distance classes from the fitted arc and FT line.
8. **Monitoring:** gyro trigger plus 1 Hz feature-drift check, with rotation-only auto-correction (section 7).

**v2:**
- A learned court keypoint/line model (KaliCalib-style ResNet-18/MobileNet U-Net, own training data, permissive license) to remove taps.
- AR walk-around to place the tripod spot.
- Saved per-court templates (GPS plus visual).
- Optional rim/backboard PnP plus gravity prior.

**Failure modes to design for:**

| Failure | Mitigation |
|---|---|
| Faded or missing corner lines | Fit from arc + FT + baseline; mark the corners "low confidence" |
| Double or old markings (6.25 m arc, other sports) | Template parameter bounds; user confirmation |
| Night floodlights (glare, hard shadows of poles crossing lines that look like lines) | Median frame; ridge width/contrast constraints |
| Wet court specular reflections | (same as above) |
| Non-planar or sloped court | Residual check |
| Players standing on lines during calibration | Median frame |
| Wind shake on tall stands | Drift monitor |
| Video stabilization changing the crop / pose frame-to-frame | **Disable stabilization** |
| Ultra-wide distortion | Prefer 1x |
| Android missing intrinsics | Self-calibrate f, k1 |

**Accuracy expectations (my estimate):**
- **Zone (angle sector):** ≥ 90-95% achievable outside the ±3° bands at h ≥ 1.2 m.
- **3-vs-2 distance at the top and wings:** high.
- **Corners:** the weak spot. At 1080p and h = 1.2 m, foot-on-line sensitivity will likely be well below 85%. At 4K and h ≈ 2 m with shoe-sole localization it becomes plausible. Validate with labeled field tests.

### Gaps
- None of these accuracy expectations is backed by a published single-phone basketball study. Validation on real Turkish street courts (day/night) is required.
