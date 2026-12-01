# On-device basketball shot tracking: models, algorithms and licenses (as of 2026-11-23)

Scope: ball/rim/backboard detection, ball tracking, make/miss decision, feet/pose estimation, release detection, player locking, datasets, compression/export. Licenses were checked directly against the GitHub REST API (`/repos/{owner}/{repo}` and `/license`) and the raw LICENSE/README files on 2026-11-23, unless noted. Allowed: Apache-2.0, MIT, BSD. Banned: GPL, AGPL, non-commercial.

## 1. Object detectors: licenses, size, accuracy, latency

### Takeaway
The safest commercially usable detectors are **RF-DETR Nano/Small/Medium/Large (Apache-2.0)**, **D-FINE (Apache-2.0)**, **DEIM v1 (Apache-2.0)**, **RT-DETR/RT-DETRv2 (Apache-2.0)**, **LW-DETR (Apache-2.0)**, **YOLOX (Apache-2.0)**, **NanoDet-Plus (Apache-2.0)**, **PP-PicoDet (Apache-2.0)**, **DAMO-YOLO (Apache-2.0)**, **EfficientDet/automl (Apache-2.0)** and the MIT-licensed "YOLO" (MultimediaTechLab). The 2026 traps are: **DEIMv2 switched to a non-commercial license on 2026-08-24**, **RF-DETR Atto/Femto/Pico/XL/2XL are under Roboflow PML 1.0 (not Apache)**, **YOLOv9 (WongKinYiu) is GPL-3.0**, **YOLOv10, YOLOv12, YOLOv13 and all Ultralytics models (YOLOv5/8/11/26) are AGPL-3.0**, and **Gold-YOLO is GPL-3.0**. For a fixed-hoop, ROI-cropped pipeline, a CNN detector such as NanoDet-Plus, PicoDet, YOLOX-Nano/Tiny or D-FINE-N is the most mobile-friendly option. The DETR family is stronger on accuracy but harder to export and quantize.

### Cited Findings: license table (verified)
| Model / repo | License (verified) | Notes |
|---|---|---|
| YOLOX (Megvii-BaseDetection/YOLOX) | Apache-2.0 | last push 2025-06-08 — [GitHub](https://github.com/Megvii-BaseDetection/YOLOX) |
| NanoDet / NanoDet-Plus (RangiLyu/nanodet) | Apache-2.0 | last push 2024-08 (inactive) — [GitHub](https://github.com/RangiLyu/nanodet) |
| PP-PicoDet (PaddlePaddle/PaddleDetection) | Apache-2.0 | — [GitHub](https://github.com/PaddlePaddle/PaddleDetection) |
| RT-DETR / RT-DETRv2 (lyuwenyu/RT-DETR) | Apache-2.0 | active (2026-10) — [GitHub](https://github.com/lyuwenyu/RT-DETR) |
| D-FINE (Peterande/D-FINE) | Apache-2.0 | active (2026-10) — [GitHub](https://github.com/Peterande/D-FINE) |
| DEIM v1 (Intellindust-AI-Lab/DEIM, formerly ShihuaHuang95/DEIM) | Apache-2.0 (LICENSE text: "DEIM is licensed under the Apache License"; GitHub shows NOASSERTION because of the custom header) | — [GitHub](https://github.com/Intellindust-AI-Lab/DEIM) |
| **DEIMv2** (Intellindust-AI-Lab/DEIMv2) | **Custom "DEIMv2 License", NON-COMMERCIAL ONLY.** "No rights are granted for Commercial Use"; weights also non-commercial; commercial license via shenxi@intellindust.com. LICENSE commit "docs: update license information" dated 2026-08-24 (earlier LICENSE dated 2025-09). | **EXCLUDED** — [LICENSE.md](https://github.com/Intellindust-AI-Lab/DEIMv2/blob/master/LICENSE.md) |
| RF-DETR N/S/M/L detection, all RF-DETR-Seg sizes, RF-DETR Keypoint (roboflow/rf-detr) | Apache-2.0 | — [README](https://github.com/roboflow/rf-detr) |
| **RF-DETR Atto/Femto/Pico/XL/2XL detection** (`rfdetr[plus]`) | **Roboflow Platform Model License (PML 1.0)**: commercial use only when deploying on Roboflow; commercial self-hosting needs the Enterprise add-on | **EXCLUDED** (on-device = self-hosting) — [README](https://github.com/roboflow/rf-detr), [PML](https://github.com/roboflow/rf-detr_plus/blob/main/LICENSE) |
| LW-DETR (Atten4Vis/LW-DETR) | Apache-2.0 | — [GitHub](https://github.com/Atten4Vis/LW-DETR) |
| YOLOv9 (WongKinYiu/yolov9) | **GPL-3.0** | **EXCLUDED** — [GitHub](https://github.com/WongKinYiu/yolov9) |
| "YOLO" (MultimediaTechLab/YOLO: MIT re-implementation of YOLOv9/v7/RT by the YOLOv9 authors' group) | MIT | possible permissive route to YOLOv9-style models; maturity not verified — [GitHub](https://github.com/MultimediaTechLab/YOLO) |
| YOLOv10 (THU-MIG/yolov10) | **AGPL-3.0** (confirmed) | **EXCLUDED** — [GitHub](https://github.com/THU-MIG/yolov10) |
| YOLOv12 (sunsmarterjie/yolov12) | **AGPL-3.0** | **EXCLUDED** — [GitHub](https://github.com/sunsmarterjie/yolov12) |
| YOLOv13 (iMoonLab/yolov13) | **AGPL-3.0** | **EXCLUDED** — [GitHub](https://github.com/iMoonLab/yolov13) |
| Ultralytics (YOLOv5/v8/11/26) | **AGPL-3.0** | **EXCLUDED** — [GitHub](https://github.com/ultralytics/ultralytics) |
| Gold-YOLO (huawei-noah/Efficient-Computing/Detection/Gold-YOLO) | **GPL-3.0** (subfolder LICENSE) | **EXCLUDED** — [LICENSE](https://github.com/huawei-noah/Efficient-Computing/blob/master/Detection/Gold-YOLO/LICENSE) |
| DAMO-YOLO (tinyvision/DAMO-YOLO) | Apache-2.0 | inactive since 2024-05 — [GitHub](https://github.com/tinyvision/DAMO-YOLO) |
| EfficientDet (google/automl) | Apache-2.0 | — [GitHub](https://github.com/google/automl) |
| MediaPipe (google-ai-edge/mediapipe) | Apache-2.0 | — [GitHub](https://github.com/google-ai-edge/mediapipe) |

- **Ultralytics Enterprise price is not public.** It is an annual subscription with a price "tailored to your specific use case and organization size". The ESLA has a one-year term that auto-renews at an "Annual Fee". Ultralytics Platform Pro ($29/seat/month or $290/seat/year) is a different product and does not grant a software license — [Ultralytics forum](https://community.ultralytics.com/t/unable-to-submit-license-inquiry-via-website-requesting-commercial-license-information/1219), [ESLA](https://www.ultralytics.com/legal/enterprise-software-license), [billing docs](https://docs.ultralytics.com/platform/account/billing), [licensing page](https://www.ultralytics.com/licensing). Roboflow resells Ultralytics commercial rights when you deploy on Roboflow; self-hosting is an Enterprise add-on — [RF-DETR README](https://github.com/roboflow/rf-detr).

### Cited Findings: accuracy / size / latency (COCO val2017, AP50:95)
- RF-DETR (T4 GPU, TensorRT FP16, bs=1, measured by Roboflow): N 48.4 AP @384px, 2.3 ms, 30.5 M params; S 53.0 @512, 3.5 ms, 32.1 M; M 54.7 @576, 4.4 ms; L 56.5 @704, 6.8 ms. All are Apache. These are DINOv2-backbone models with about 30 M params even at Nano, which is heavy for low-end phones. The small PML models (Atto 30.5 AP, 7.4 M; Pico 41.6 AP, 8.4 M) are the mobile-size ones, and they are excluded — [RF-DETR README](https://github.com/roboflow/rf-detr).
- Same table: D-FINE-N 42.7 AP, 3.8 M params, 2.1 ms; D-FINE-S 50.6, 10.2 M, 3.5 ms; LW-DETR-T 42.9, 12.1 M, 1.9 ms. For comparison, YOLO11-N 37.4 and YOLO26-N 40.3 (both AGPL) — [RF-DETR README](https://github.com/roboflow/rf-detr).
- D-FINE official: D-FINE-N 42.8 AP, 4 M params, 2.12 ms T4, 7 GFLOPs. Objects365-pretrained S/M/L/X reach 50.7/55.1/57.3/59.3. The authors recommend Objects365 weights for fine-tuning — [D-FINE README](https://github.com/Peterande/D-FINE).
- DEIM v1 (Apache): DEIM-D-FINE-N 43.0 AP, 4 M, 2.12 ms; S 49.0, 10 M, 3.49 ms; DEIM-RT-DETRv2-S 49.0, 20 M — [DEIM README](https://github.com/Intellindust-AI-Lab/DEIM).
- DEIMv2 (non-commercial, excluded): Atto 23.8 AP / 0.5 M; Femto 31.0 / 1.0 M; Pico 38.5 / 1.5 M — [DEIMv2 README](https://github.com/Intellindust-AI-Lab/DEIMv2).
- RT-DETRv2-S (R18): 48.1 AP @640, 20 M params, 217 FPS on T4 — [RT-DETRv2 README](https://github.com/lyuwenyu/RT-DETR/tree/main/rtdetrv2_pytorch).
- NanoDet-Plus-m: 27.0 AP @320 (11.97 ms on 4×Cortex-A76 ARM CPU, 1.17 M params, 0.9 GFLOPs, 1.2 MB INT8); 30.4 AP @416 (19.77 ms ARM). NanoDet-Plus-m-1.5x @416: 34.1 AP, 25.49 ms ARM, 2.44 M. YOLOX-Nano @416: 25.8 AP, 23.08 ms ARM — [NanoDet README](https://github.com/RangiLyu/nanodet).
- YOLOX-Nano: 25.8 AP @416, 0.91 M params, 1.08 GFLOPs. YOLOX-Tiny: 32.8 AP @416, 5.06 M, 6.45 GFLOPs — [YOLOX README](https://github.com/Megvii-BaseDetection/YOLOX).
- PP-PicoDet (LCNet), mobile CPU latency columns from the README: XS @320 23.5 AP (0.70 M params, 3.9 ms / 7.81 ms); XS @416 26.2; S @320 29.1 (1.18 M); S @416 32.5 (6.6 / 15.2 ms); M @416 37.5 (3.46 M); L @416 39.4 (5.8 M) — [PicoDet README](https://github.com/PaddlePaddle/PaddleDetection/blob/release/2.8/configs/picodet/README_en.md).
- RTMDet-nano person detector (from mmpose, Apache): 320×320, 40.3 person AP, 0.99 M params, 0.31 GFLOPs — [RTMPose README](https://github.com/open-mmlab/mmpose/tree/main/projects/rtmpose).

### Inferences
- With a fixed hoop, the ball only needs to be detected reliably in two places: (a) a rim ROI crop, about 3–4 rim widths, roughly 200–300 px native at 1080p, fed to the model near native resolution so the ball stays ~25–30 px; and (b) the release zone near the locked player. A 1.2–4 M-param CNN (NanoDet-Plus, PicoDet-S, YOLOX-Nano/Tiny, D-FINE-N/DEIM-N) at 320–416 px on these crops should fit within the 30 fps budget on low-end phones. This is an inference from the ARM latencies above, not from device measurements.
- The DETR-family models (D-FINE, DEIM, RT-DETR, RF-DETR) use deformable attention or grid_sample. These ops are historically fragile in Core ML / LiteRT conversion and INT8 quantization. YOLOX, NanoDet and PicoDet are plain-conv models and convert easily.
- COCO "sports ball" AP-small per model was not found in any repo, so a custom fine-tune on basketball and rim data is mandatory anyway.

### Gaps
- No per-class "sports ball" AP-small numbers were found for any model.
- No verified on-phone latencies (iPhone ANE / Android NPU) were found for D-FINE-N or DEIM-N. Benchmark these in-house.
- The mobile-CPU device used for the PicoDet latency columns was not captured in this fetch. Check the README header.
- The full text of Roboflow PML 1.0 was not read. The terms above come from the README summary.
- The MediaPipe Object Detector default models (EfficientDet-Lite0/2) were not re-verified this session. Check their model-card license.

## 2. Small-object strategies

### Takeaway
Use **fixed-ROI high-res crops** around the calibrated rim plus **motion candidates** (frame differencing / background subtraction) rather than full-frame 640 px inference. SAHI (MIT) is usable as a tool, but full tiling is too slow for 30 fps. **TrackNetV3 is MIT** (code plus checkpoints), but it is a shuttlecock model. The original TrackNet ports have no license.

### Cited Findings
- SAHI (obss/sahi): **MIT**, active (2026-11) — [GitHub](https://github.com/obss/sahi).
- TrackNet (2019) is a heatmap network on 640×360 multi-frame input for "tiny and blurry" fast balls. Reported tennis P/R/F1 was 95.3/75.7/84.3, revised to 99.7/97.3/98.5 in a later version — [arXiv 1907.03698](https://arxiv.org/abs/1907.03698).
- TrackNetV3 (qaz812345/TrackNetV3): **MIT, explicitly covering "this software, pretrained model checkpoints"**. It adds an estimated background as auxiliary input, mixup augmentation, and trajectory rectification (inpainting) for occlusions. Shuttlecock dataset only — [GitHub](https://github.com/qaz812345/TrackNetV3).
- TrackNetV4 adds motion-attention maps for small, blurry, near-invisible balls — [arXiv 2409.14543](https://arxiv.org/pdf/2409.14543).
- yastrebksv/TrackNet and ChgygLin/TrackNetV2-pytorch: **no LICENSE file** (GitHub API license = null), which means all rights reserved. **Do not reuse** — [yastrebksv](https://github.com/yastrebksv/TrackNet), [ChgygLin](https://github.com/ChgygLin/TrackNetV2-pytorch).
- No published TrackNet work on basketball was found — [search, TrackNet arXiv](https://arxiv.org/abs/1907.03698).
- The TrackNetV3 idea of using the background as input matches a static tripod camera. Apple's VNDetectTrajectoriesRequest likewise assumes a static background (per a third-party project) — [MIZUNO project](https://github.com/MIZUNO-CORPORATION/IdentifyingBallTrajectoriesinVideo).

### Inferences
- Recommended cascade: (1) a cheap motion mask (frame diff / MOG-style background model) over a low-res full frame proposes moving blobs; (2) the detector runs only on native-resolution crops at the rim ROI and at the predicted ball position from the tracker; (3) the full-frame detector runs at low rate (e.g., 5–10 Hz) for re-acquisition. This keeps the ball at about 25–30 px, versus about 10 px in a full-frame 640 downscale.
- A TrackNet-style heatmap model trained from scratch on basketball (with TrackNetV3's MIT code as a base) is a viable second-stage option for ball localization in the rim ROI. Training data would have to be self-collected.

### Gaps
- No mobile latency figures were found for TrackNetV3. Its U-Net-style network on 3 frames at 288×512 is likely heavy (unverified).

## 3. Ball tracking

### Takeaway
Use a **Kalman filter (constant-acceleration / ballistic model in image space) plus parabolic fitting** for a single-ball track. Use generic MOT trackers only for people. Permissive trackers: **ByteTrack (MIT)**, **OC-SORT (MIT)**, **BoT-SORT (MIT)**, **roboflow/trackers (Apache-2.0)**, **supervision (MIT)**. Avoid **SORT (GPL-3.0)** and **BoxMOT (AGPL-3.0)**.

### Cited Findings
- ByteTrack (now FoundationVision/ByteTrack): MIT — [GitHub](https://github.com/FoundationVision/ByteTrack).
- OC-SORT (noahcao/OC_SORT): MIT — [GitHub](https://github.com/noahcao/OC_SORT).
- BoT-SORT (NirAharon/BoT-SORT): MIT — [GitHub](https://github.com/NirAharon/BoT-SORT).
- SORT (abewley/sort): **GPL-3.0**, excluded — [GitHub](https://github.com/abewley/sort).
- BoxMOT (mikel-brostrom/boxmot): **AGPL-3.0**, excluded — [LICENSE](https://github.com/mikel-brostrom/boxmot/blob/master/LICENSE).
- roboflow/trackers: Apache-2.0; roboflow/supervision: MIT; roboflow/sports: MIT — [trackers](https://github.com/roboflow/trackers), [supervision](https://github.com/roboflow/supervision), [sports](https://github.com/roboflow/sports).
- Off-the-shelf detectors "struggle to track the ball all the way to the rim". One trajectory-optimization work relies on detecting the ball in the net plus a rim-rectangle check — [ResearchGate 383027674](https://www.researchgate.net/publication/383027674_Optimizing_Basketball_Shot_Trajectory_using_Image_Segmentation_Techniques_for_Training_Feedback).
- Apple Vision `VNDetectTrajectoriesRequest` (iOS 14+) detects parabolic trajectories of moving objects from a static camera, with min/max normalized object radius and trajectory length parameters — [Apple docs](https://developer.apple.com/documentation/vision/vndetecttrajectoriesrequest), [MIZUNO sample](https://github.com/MIZUNO-CORPORATION/IdentifyingBallTrajectoriesinVideo). The details of the Apple page could not be fetched as text, so verify the parameters.

### Inferences
- A single ball in flight follows a parabola in image space under a fixed camera (ignoring perspective distortion over short spans). Fitting y = at² + bt + c over the last N detections bridges gaps from rim, net or player occlusion and rejects outlier detections, such as other balls and heads.
- The Apple trajectory request is iOS-only, so use it at most as a cross-check. The cross-platform pipeline needs its own tracker.

### Gaps
- No quantitative benchmark of Kalman vs. parabolic fit for basketball near-rim occlusion was found.

## 4. Make/miss decision

### Takeaway
None of the public open-source shot detectors is reusable. **avishah3** has no license file and depends on YOLOv8 (AGPL). **chonyy** is effectively non-commercial (OpenPose license). The recommended design is a **rule-based rim-plane crossing test** in the calibrated rim frame (ball center above the rim → passes within the rim ellipse → reappears below, with downward velocity). For the <=1% false-make target, add a **second-stage classifier** on a short rim-ROI clip (net motion / ball-below-rim), trained in-house.

### Cited Findings
- avishah3/AI-Basketball-Shot-Detection-Tracker claims "Score Detection Accuracy: 95%, Shot Detection Accuracy: 97%". It uses YOLOv8 (Ultralytics, AGPL) for ball and hoop, data cleaning, and "linear regression ... if the projected trajectory intersects with the hoop" → make. The **repo has no LICENSE file** (GitHub license = null) and ships `best.pt` trained with Ultralytics — [GitHub](https://github.com/avishah3/AI-Basketball-Shot-Detection-Tracker). Accuracy is self-reported, test-set size is unknown, and there is no published false-make rate.
- chonyy/AI-basketball-analysis: the README shows an MIT badge, but the LICENSE file is the **CMU OpenPose "ACADEMIC OR NON-PROFIT ... NONCOMMERCIAL RESEARCH USE ONLY"** agreement, and the README says "for noncommercial research use only". It uses Faster R-CNN (TF model zoo) plus OpenPose and requires a CUDA GPU — [GitHub](https://github.com/chonyy/AI-basketball-analysis). The badge and the LICENSE conflict, so treat it as non-commercial.
- Academic: an RNN on ball-tracking data gives make/miss AUC 0.843 using 0.5 s of tracking when the ball is about 8 ft from the basket (prediction before the rim, not detection) — [arXiv 1608.03793](https://arxiv.org/html/1608.03793.pdf).
- Situated-AR free-throw system: estimates launch angle, release point and rim endpoint from roughly 250 ms of tracking and labels make/miss — [arXiv 2104.04118](https://arxiv.org/pdf/2104.04118).
- Patents (NEX Team / HomeCourt and others) define a make as the ball center passing through a hoop-entry zone and note that trajectory prediction "may not be 100% accurate". NEX/HomeCourt patents cover mobile-device shot analytics, which is a **freedom-to-operate concern** — [US 11638854](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11638854), [US 12576307](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12576307), [US 10610757](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10610757), [US 11123605](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11123605).

### Inferences
- Rule logic in rim coordinates, using the calibrated rim ellipse from homography: state machine ABOVE (ball center above the rim line inside the expanded rim box) → ENTRY (crosses the rim plane with |x offset| < rim radius minus a margin) → BELOW (detected below the rim within about 0.3–0.5 s, inside the net region). Anything else is a miss. Treat "rattle" cases (multiple up/down crossings) with a timeout. Reject backboard-only bounces that never cross the rim plane.
- False makes come mainly from balls passing in front of or behind the rim in 2D, since depth is ambiguous from behind the arc. A second-stage tiny temporal classifier (e.g., a 2D CNN on a stack of 8–16 grayscale rim-ROI frames, or a small 3D CNN) that sees net deformation and ball emergence below the net should be the gate. Bias its threshold toward "miss" to meet the <=1% false-make rate, and log uncertain cases.
- The camera sits behind the shooter, facing the hoop, so the ball passes the rim roughly along the optical axis. Front/back-rim depth ambiguity is the dominant hard case. Net motion is the strongest disambiguating cue.

### Gaps
- No peer-reviewed 2023–2026 paper reporting make/miss accuracy with false-make rate from a phone behind the shooter was found. HomeCourt's methods are only visible through patents.
- Whether HomeCourt uses Apple's trajectory API is unconfirmed.

## 5. Pose models for feet/ankles

### Takeaway
**MediaPipe Pose Landmarker (Apache-2.0)** is the most practical cross-platform choice because it outputs **ankle (27/28), heel (29/30) and foot_index/toe (31/32)**. **RTMPose (mmpose, Apache-2.0)** with the Halpe26 "body8" models also has feet keypoints and better accuracy per FLOP, but it needs its own person detector (RTMDet-nano, Apache) and a custom runtime. YOLO-pose (AGPL) is excluded. MoveNet has only 17 COCO keypoints (ankles, no heel or toe).

### Cited Findings
- MediaPipe Pose Landmarker: landmarks left/right ankle 27/28, heel 29/30, foot_index 31/32. Lite/Full/Heavy variants, detector input 224×224, landmarker input 256×256, float16. `num_poses` defaults to 1. IMAGE/VIDEO/LIVE_STREAM modes (LIVE_STREAM drops frames while busy). Model cards are hosted on Hugging Face (litert-community) — [Google docs](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker). The framework is Apache-2.0 — [GitHub](https://github.com/google-ai-edge/mediapipe).
- RTMPose (17 kp, AIC+COCO): t 68.5 AP / 3.34 M / 0.36 GFLOPs / 9.02 ms ncnn FP16 on Snapdragon 865; s 72.2 / 5.47 M / 13.89 ms; m 75.8 / 13.59 M / 26.44 ms — [RTMPose README](https://github.com/open-mmlab/mmpose/tree/main/projects/rtmpose).
- RTMPose body8-Halpe26 (26 kp, including feet): t 256×192 PCK@0.1 91.89, 3.51 M params; s 93.01, 5.70 M; m 94.75, 13.93 M — [RTMPose README](https://github.com/open-mmlab/mmpose/tree/main/projects/rtmpose). (Halpe26 includes big-toe, small-toe and heel points per the Halpe definition. The README itself does not state this.)
- mmpose: Apache-2.0; ViTPose: Apache-2.0 (too heavy for mobile at 30 fps, an inference) — [mmpose](https://github.com/open-mmlab/mmpose), [ViTPose](https://github.com/ViTAE-Transformer/ViTPose).
- MoveNet Lightning/Thunder (tfjs-models, Apache-2.0 repo): single-pose, with Lightning for latency-critical use — [tfjs-models MoveNet](https://github.com/tensorflow/tfjs-models/tree/master/pose-detection/src/movenet).
- RF-DETR Keypoint (Preview) is Apache-2.0, 71.8 COCO keypoint AP, 40.7 M params, 9.7 ms T4. Too heavy for low-end phones (inference) — [RF-DETR README](https://github.com/roboflow/rf-detr).
- YOLO11/YOLO26-pose: AGPL-3.0, excluded — [RF-DETR README table](https://github.com/roboflow/rf-detr).

### Inferences
- At 8–10 m from the camera, a standing player is about 150–250 px tall at 1080p, while the landmarker input is 256×256. Running pose on a person crop taken from native-resolution frames, not the downscaled frame, is essential for usable heel/toe points.
- Use pose at low rate (e.g., 10–15 Hz) and at full rate only in a window around the predicted release, to save budget.
- Feet → court: apply the court homography to the midpoint of the heels and toes at the last ground-contact frame before takeoff, not at release, because jump shots leave the floor.
- The Apple Vision body pose (VNDetectHumanBodyPoseRequest) and ML Kit pose options were not re-verified this session. ML Kit pose is BlazePose-based (33 landmarks) per prior knowledge, which is unverified here.

### Gaps
- No published accuracy of heel/toe keypoints for people about 8–10 m away / about 200 px tall was found.
- MediaPipe Pose model file sizes and device latencies are not on the current docs page.
- The license of the MediaPipe pose model weights (the model card on HF) was not opened.

## 6. Release-moment and takeoff detection

### Takeaway
No ready-made permissive model was found. Derive it heuristically: release is the first frame where the ball track separates from the wrist keypoints (distance growing and the ball moving upward along a parabola). Takeoff is the last frame where the ankles and heels are at their ground baseline.

### Cited Findings
- chonyy uses OpenPose elbow and knee angles "to determine release angles and times" (non-commercial, concept only) — [GitHub](https://github.com/chonyy/AI-basketball-analysis).
- The AR free-throw system estimates release point and launch angle from early-flight tracking — [arXiv 2104.04118](https://arxiv.org/pdf/2104.04118).

### Inferences
- Backward-fit the ball parabola to find its intersection with the wrist and hand region. This gives sub-frame release timing, which is robust to missing ball detections in the hands.

### Gaps
- No benchmarked release-detection accuracy was found.

## 7. Player locking / re-ID; raised-arm gesture

### Takeaway
Lock the player with a tracker ID (ByteTrack or OC-SORT, MIT) plus simple appearance features. **torchreid / deep-person-reid is MIT** if a learned embedding is needed. Detect the raised-arm gesture directly from pose keypoints (wrist above nose or head, held for N frames).

### Cited Findings
- KaiyangZhou/deep-person-reid (torchreid): MIT — [GitHub](https://github.com/KaiyangZhou/deep-person-reid).
- BoT-SORT (MIT) includes camera-motion compensation and ReID integration — [GitHub](https://github.com/NirAharon/BoT-SORT).

### Inferences
- With one player near a known shooting area and a static camera, IoU and motion tracking plus a color histogram of the locked torso crop is likely enough. A ReID network would only be needed for crossings and occlusions with other players.
- MediaPipe with `num_poses=1` will pick an arbitrary person. Run the person detector, choose the locked track, then run pose on that crop.

### Gaps
- No mobile latency figures for OSNet-style ReID models were collected.

## 8. Public datasets and licenses

### Takeaway
Most public basketball and sports datasets are **non-commercial or unlicensed**. Budget for **self-collected and self-labeled data**. That data is also needed because of the unique camera angle (behind the 3-point line).

### Cited Findings
- SportsMOT (includes basketball): **CC BY-NC 4.0**, non-commercial — [GitHub](https://github.com/MCG-NJU/SportsMOT).
- DeepSportradar-v1 (basketball ball 3D localization, calibration, instance segmentation, ReID; captured with the Keemotion/Synergy system; distributed via Kaggle "deepsportradar/basketball-instants-dataset"): the challenge repo has **no GitHub-detected license**, and the README license terms were not retrieved — [arXiv 2208.08190](https://arxiv.org/abs/2208.08190), [challenge repo](https://github.com/DeepSportradar/ball-3d-localization-challenge). Treat it as research-only until verified.
- The TrackNet datasets (tennis/badminton) are not basketball — [arXiv 1907.03698](https://arxiv.org/abs/1907.03698).

### Inferences
- Roboflow Universe basketball and hoop datasets each carry their own license (often CC BY 4.0, which permits commercial use with attribution). Check each dataset individually and check image provenance, since much of it is scraped broadcast footage.

### Gaps
- Licenses for Roboflow Universe basketball datasets, SpaceJam, APIDIS and DeepSportradar were not verified this session.

## 9. Compression and export

### Takeaway
Export path: PyTorch → **coremltools (BSD-3-Clause)** for iOS (ANE, FP16/INT8 weights), and PyTorch → **LiteRT Torch (ex-ai-edge-torch, Apache-2.0, converter in Beta)** or ONNX → **onnx2tf (MIT)** for Android. Runtimes **ncnn (BSD-3-Clause)** and **MNN (Apache-2.0)** are permissive alternatives.

### Cited Findings
- apple/coremltools: BSD-3-Clause, active — [GitHub](https://github.com/apple/coremltools).
- google-ai-edge/ai-edge-torch is renamed **litert-torch** (Apache-2.0). It converts PyTorch to .tflite via `torch.export()`. "The PyTorch converter is a Beta release". It has broad CPU coverage with "initial GPU and NPU support". Python >= 3.10 (3.11 recommended) — [GitHub](https://github.com/google-ai-edge/litert-torch).
- PINTO0309/onnx2tf: MIT — [GitHub](https://github.com/PINTO0309/onnx2tf).
- Tencent/ncnn: BSD-3-Clause, with third-party components under their own licenses — [LICENSE](https://github.com/Tencent/ncnn/blob/master/LICENSE.txt). alibaba/MNN: Apache-2.0 — [GitHub](https://github.com/alibaba/MNN).
- NanoDet-Plus-m INT8 is 1.2 MB vs. 2.3 MB FP16 — [NanoDet README](https://github.com/RangiLyu/nanodet).

### Inferences
- Pitfalls: DETR-family deformable attention / grid_sample and top-k / NMS-free decoders often fall back to CPU or fail INT8 calibration. Keep post-processing (NMS, decode) outside the model. INT8 PTQ can hurt tiny-object recall, so prefer QAT or FP16 for the ball head and validate recall on the rim ROI specifically. Distill from an Apache-licensed large teacher (e.g., RF-DETR-L or D-FINE-L) into a NanoDet- or PicoDet-sized student.

### Gaps
- No measured Core ML or LiteRT INT8 accuracy drop for small-ball detection was found.
