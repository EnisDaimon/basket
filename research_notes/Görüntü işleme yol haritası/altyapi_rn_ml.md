# On-device camera + ML inference infrastructure for React Native / Expo (Expo SDK 58, RN 0.88, New Arch). State as of 2026-11-23

Scope: camera frame access, inference runtimes, native vision APIs, hybrid architecture, thermal, low-end Android, build requirements. Research pass: about 15 tool calls. Many pages (Apple docs, Android docs) render with JS and could not be fetched. Those points are flagged.

## 1. react-native-vision-camera (VisionCamera): version, frame processor API, worklets, resizing, fps

### Takeaway
VisionCamera **v5** shipped on 2026-04-16 and the latest release is **5.2.4 (2026-10-29)**. It is a full rewrite on **Nitro Modules**. Frame processors now run on **Software Mansion's `react-native-worklets`**, not `react-native-worklets-core`, which fits this project's worklets 0.13 / Reanimated 4.7 stack. A new **GPU resizer** (Metal/Vulkan compute shaders, about 5x faster than the old CPU resize plugin) handles resize, YUV to RGB conversion and cropping. Taken together, v5 is the obvious camera layer.

### Cited Findings
- Latest releases: 5.2.4 (2026-10-29, "Latest"), 5.2.3 (2026-08-20), 5.2.0 (2026-07-27), 5.1.0 (2026-07-01), 5.0.11 (2026-05-27). — [GitHub releases](https://github.com/mrousavy/react-native-vision-camera/releases)
- 5.2.x bumps the Nitro dependency to 0.36.3 → 0.36.4 → 0.37 (5.2.3). The 5.1.0 docs rename "Frame Output" to "Frame Processors". 5.2.1 fixes an ANR in the Frame Output mutex. 5.0.11 adds `Frame.hasPixelBuffer` / `Frame.hasNativeBuffer`. — [GitHub releases](https://github.com/mrousavy/react-native-vision-camera/releases)
- GPU Resizer changes: 5.2.0 adds a `'stretch'` ScaleMode, and 5.2.1 fixes resizer orientation being applied before mirroring. — [GitHub releases](https://github.com/mrousavy/react-native-vision-camera/releases)
- The repo had 37 open issues and 97 PRs at fetch time. The releases page lists no RN-version-specific known issues. — [GitHub releases](https://github.com/mrousavy/react-native-vision-camera/releases)
- v5 release post (Marc Rousavy, 2026-04-16). Install with `npm i react-native-nitro-modules react-native-nitro-image` + `react-native-vision-camera@5`. Most of the hand-written JSI/C++ was replaced by Nitro. The Frame Processor implementation is now mostly Swift/Kotlin (about 3,000 fewer lines of code), which the author says fixed SIGSEGV/SIGABRT crashes. — [Margelo blog: What's new in VisionCamera V5](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt)
- Nitro HybridObject property access is claimed to be about 15x faster than Turbo Modules and about 60x faster than Expo Modules. This is a vendor claim. — [Margelo blog](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt)
- **The Formats API was removed** and replaced by a **Constraints API** (`constraints={[...]}`, ordered by priority). On iOS the resolver filters `AVCaptureDevice.Format`. On Android it uses `CameraInfo.isSessionConfigSupported`. `onSessionConfigSelected` reports the chosen configuration, and `resolveConstraints()` resolves without starting the camera. FPS is set via an `fps` constraint. `CameraDevice.supportedFPSRanges` lists the ranges. — [Margelo blog](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt)
- Outputs are separate HybridObjects: `usePhotoOutput`, `useVideoOutput`, `useFrameOutput`, `useDepthOutput`, `useObjectOutput`. `CameraObjectOutput` (iOS only) detects QR codes, faces and human bodies via `AVCaptureMetadataOutput`. — [Margelo blog](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt)
- Frame output example: `useFrameOutput({ pixelFormat: 'yuv', onFrame(frame){...} })`. Frames must be disposed with `frame.dispose()`. Helpers such as `convertFramePointToCameraPoint` convert between frame, camera and preview coordinates. — [Margelo blog](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt)
- The 5.0.11 type docs say: if you don't dispose the Frame after the processor finishes, later frames may be dropped. — [search summary of unpkg useFrameOutput.d.ts](https://app.unpkg.com/react-native-vision-camera@5.0.11/files/lib/hooks/useFrameOutput.d.ts)
- **Worklets:** the default worklets plugin uses `react-native-worklets` (Software Mansion), not `react-native-worklets-core`. Reanimated SharedValues can be updated inside a frame processor. — [Margelo blog](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt)
- Software Mansion says v5 uses react-native-worklets automatically when it is installed, through Nitro's worklets integration. The JS frame processor is called synchronously on the camera thread, with no thread hop or serialization. — [SWM blog: VisionCamera v5 x react-native-worklets](https://swmansion.com/blog/behind-the-scenes-of-react-native-multithreading-vision-camera-v5-x-react-native-worklets-a102c37b32ae)
- Packages: `react-native-vision-camera` (core), `-barcode-scanner` (ML Kit on both platforms), `-location`, `-resizer`, `-skia`, `-worklets`. — [Margelo blog](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt)
- **GPU Resizer** (`react-native-vision-camera-resizer`): Metal (iOS) and Vulkan (Android) compute shaders for resize, YUV→RGB, pixel packing, type conversion and **cropping**. Configured via `useResizer({width,height,channelOrder,dataType,scaleMode,pixelLayout})`. Claimed about 5x faster than the CPU/SIMD `vision-camera-resize-plugin`. — [Margelo blog](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt)
- Native frame processor plugins are now Nitro HybridObjects with typed parameters and returns. The v4 base class and registration APIs were removed. The public `NativeCameraOutput` protocol (Swift/Kotlin) lets third-party Nitro modules attach **custom native outputs** without forking. — [Margelo blog](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt); [SWM skill guide summary](https://www.skills.sh/margelo/react-native-skills/react-native-vision-camera)
- Other v5 features: depth output (LiDAR/ToF/disparity), multi-cam sessions, an imperative session API, manual focus/exposure/white-balance locks (`setExposureLocked`, `setWhiteBalanceLocked`, `focusTo` with `adaptiveness: 'locked'`), and RAW/ProRAW. — [Margelo blog](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt)
- Expo setup: permissions go in `app.json`, then `npx expo prebuild` + `npx expo run:ios|android`. Expo Go is not supported. The library uses AVFoundation (iOS) and CameraX (Android). — [VisionCamera docs](https://visioncamera.margelo.com/docs)
- A community v5 plugin (OCR plus v2) lists react-native-worklets ≥0.8.0, iOS 15.1+ and Android minSdk 26 as requirements. These are that plugin's requirements, not necessarily VisionCamera's. — [dev.to](https://dev.to/jamenamcinteer/react-native-vision-camera-ocr-plus-v2-released-with-vision-camera-v5-nitro-modules-compatibility-5c32)

### Inferences
- The **Constraints API** plus manual exposure/white-balance locks matter for a tripod use case. Locked exposure gives a stable background and blob detection. Choosing a format with high fps and modest resolution (for example 1080p at 60 fps) gives the best detection trade-off.
- The GPU resizer's crop makes a **two-stage ROI pipeline** possible: a full-frame downscale for global detection, plus a high-resolution crop around the rim for the make/miss decision. With the hoop 9–11 m away, the rim is small at 640 px, so the ROI crop is likely essential. Verify the crop region parameters in the resizer API docs.
- The custom `NativeCameraOutput` protocol is the cleanest hook for a native "BasketVision" engine. VisionCamera keeps owning the camera session and preview, and the project's own Swift/Kotlin/C++ code gets the native buffers directly with no JS per frame.

### Gaps
- No explicit statement found on the minimum React Native version or a tested matrix with RN 0.88 / Expo SDK 58. The core library's own iOS/Android minimum versions were not found either. Check the package README and peerDependencies.
- No detail found on the Expo config plugin options for v5 (beyond permissions in app.json).
- No source checked whether 120/240 fps formats are exposed on Android CameraX through the constraint resolver. CameraX historically has limited high-speed support, so this is an assumption to verify.
- Zero-copy GPU buffer access from JS (CVPixelBuffer / AHardwareBuffer) is not described beyond `hasPixelBuffer`/`hasNativeBuffer`.

## 2. react-native-fast-tflite (Margelo)

### Takeaway
The library is MIT-licensed and **Nitro-based**. It has an Expo config plugin with CoreML and Android GPU options, and it integrates with VisionCamera v5 through the resizer. It still talks about "TensorFlow Lite" and wraps the classic delegate model, not LiteRT's new `CompiledModel` API, so it may lag behind Google's newest GPU/NPU path.

### Cited Findings
- Delegates: "GPU-accelerated delegates (CoreML/Metal/OpenGL)". The docs cover CoreML (iOS) and GPU and NNAPI (Android). NNAPI is noted as deprecated on Android 15, and the GPU delegate is preferred. — [GitHub: react-native-fast-tflite](https://github.com/mrousavy/react-native-fast-tflite)
- Expo config plugin options: `enableCoreMLDelegate`, and `enableAndroidGpuLibraries` (which includes `libOpenCL.so`). — [GitHub](https://github.com/mrousavy/react-native-fast-tflite)
- "Powered by Nitro Modules". VisionCamera v5 no longer requires `NitroModules.box()`. The example uses `vision-camera-resizer` to produce 192x192 RGB model input. — [GitHub](https://github.com/mrousavy/react-native-fast-tflite)
- License: MIT. The README does not mention LiteRT and publishes no benchmark numbers. — [GitHub](https://github.com/mrousavy/react-native-fast-tflite)
- Google: LiteRT's `CompiledModel` API is the direct route to GPU/NPU. Production NPU integrations with MediaTek and Qualcomm were announced on 2026-01-28, with "1.4x faster GPU than TFLite". — [Google Developers Blog: LiteRT universal framework](https://developers.googleblog.com/en/litert-the-universal-framework-for-on-device-ai/)
- Google (Oct 2026): LiteRT GPU in Play services runs about 1.4x faster than the legacy GPU delegate (ML Drift). The **legacy GPU delegate and custom delegate APIs are deprecated** in favor of CompiledModel. **NNAPI will be removed starting in 2027.** — [Google Developers Blog: LiteRT in Play services](https://developers.googleblog.com/en/smaller-apps-and-faster-gpu-inference-with-litert-in-google-play-services/) (from search snippet, page not fetched)

### Inferences
- fast-tflite is fine for prototyping a TFLite YOLO in a worklet. On Android it relies on the GPU delegate path that Google is deprecating, so for long-term Android NPU/GPU performance a native module using LiteRT `CompiledModel` directly is more future-proof.

### Gaps
- Latest fast-tflite version number and date not found. The README showed no version.
- No fps or latency benchmarks were found for fast-tflite.

## 3. ExecuTorch / react-native-executorch (Software Mansion)

### Takeaway
react-native-executorch is the most "batteries-included" JS option. It is at **v0.10.x** (0.10.0 on 2026-09-08 was a rewrite, and 0.10.7 on 2026-10-21 is the latest found). It ships **YOLO26 detection (384/512/640)**, **YOLO26-Pose (17 COCO keypoints including ankles)** and RF-DETR, and has an official **VisionCamera v5 frame-processor integration**. Its peer requirement `react-native-worklets >=0.10 <0.14` covers this project's 0.13. The weak points: no published fps numbers, a young API with naming churn, and an Android backend limited to XNNPACK CPU / Vulkan (no QNN mentioned).

### Cited Findings
- Requirements: New Architecture; RN ≥0.83 or Expo SDK ≥55 with a dev build (no Expo Go); react-native-worklets ≥0.10 <0.14; iOS ≥17.0; Android ≥8.0 (minSdk 26). The worklets Babel plugin must be last. — [GitHub: react-native-executorch](https://github.com/software-mansion/react-native-executorch)
- Backends listed: XNNPACK (CPU), Core ML and MLX (Apple), Vulkan (Android GPU). QNN is not mentioned. — [GitHub](https://github.com/software-mansion/react-native-executorch)
- Timeline: v0.8.0 (Apr 2026) added object detection and instance segmentation with YOLO and RF-DETR. v0.10.0 (2026-09-08) was a ground-up rewrite that moves task pipelines from C++ to TypeScript, adds Core ML/MLX/Vulkan, and keeps the old API at `react-native-executorch/legacy`. v0.10.7 (2026-10-21) is the latest changelog entry found. — [SWM changelog](https://swmansion.com/changelog/react-native-executorch/); [v0.8.0 post](https://rec.swmansion.com/blog/react-native-executorch-v0.8.0-a-library-milestone)
- Camera integration: VisionCamera v5 + VisionCamera Resizer + react-native-worklets. The GPU resizer produces an `ImageBuffer`, the model runs **synchronously inside the frame-processor worklet**, and results go back via `scheduleOnRN`. Recommended settings: `pixelFormat:'yuv'`, `dropFramesWhileBusy:true`. The example is YOLO26 Nano at 384×384. — [RNE docs: Real-time camera processing](https://docs.swmansion.com/react-native-executorch/docs/extensions/camera-integration)
- Caveats in the docs: keep `enablePhysicalBufferRotation` off (extra allocations, GPU memory issues on Android). Dispose frames in `finally`. Continuous inference causes battery drain and thermal throttling, so throttle and use lightweight models. No fps or latency table is given. — [RNE docs](https://docs.swmansion.com/react-native-executorch/docs/extensions/camera-integration)
- Pose: `useKeypointDetector()` / `createKeypointDetector()`. Models: YOLO26 Pose (17 COCO keypoints, 11.4 MB), RF-DETR Keypoint (~139–141 MB), BlazeFace, Face Mesh. `detectKeypointsWorklet` runs synchronously inside a VisionCamera frame processor. XNNPACK covers all models. Core ML covers YOLO26 Pose and RF-DETR Keypoint. — [RNE docs: Pose & Keypoints](https://docs.swmansion.com/react-native-executorch/docs/extensions/pose-and-keypoints)
- Hook names are inconsistent across doc versions (`useObjectDetection` vs `useObjectDetector`). — [search summary](https://docs.swmansion.com/react-native-executorch/docs/hooks/computer-vision/useObjectDetection)
- YOLO26 models are on Hugging Face (software-mansion/react-native-executorch-yolo26). — [HF](https://huggingface.co/software-mansion/react-native-executorch-yolo26/blob/main/README.md)

### Inferences
- Running inference **synchronously on the camera thread inside a JS worklet** is simple but serializes capture and inference. With `dropFramesWhileBusy`, effective fps equals 1 / (resize + inference + JS postprocessing). On mid-range Android CPU (XNNPACK) a 640 YOLO-nano will not reach 30 fps (see §7).
- **License check:** the YOLO26 / Ultralytics weights are **AGPL-3.0** unless an Ultralytics enterprise license is bought. That is the Ultralytics default license and was not re-verified in this pass. RF-DETR (Roboflow) is Apache-2.0 per its repo, also not verified here. This is a commercial blocker to resolve before shipping YOLO-family weights.

### Gaps
- License of react-native-executorch itself not confirmed (the page links a LICENSE file without naming it; ExecuTorch upstream is BSD-style, unverified).
- No QNN/NPU support confirmed in RNE. No device fps numbers.

## 4. expo-camera and Expo Modules API

### Takeaway
expo-camera in SDK 58 (~58.0.14) has **no frame processor / per-frame API**. It offers barcode callbacks, photo/video and picture sizes only, so it is unsuitable. The Expo Modules API remains an option for a custom Swift/Kotlin module, but Margelo claims Nitro is much faster per call (vendor claim). A Nitro module or a VisionCamera custom output fits better with v5.

### Cited Findings
- The v58 expo-camera docs (recommended ~58.0.14) don't document frame processors, raw frames, fps or pixel formats. "Formats" there means picture sizes and video codec/quality. Only one preview can be active at a time. — [Expo docs v58 camera](https://docs.expo.dev/versions/v58.0.0/sdk/camera/)
- Nitro is positioned as an alternative to Turbo/Expo Modules, with about 60x faster property access than Expo Modules claimed. — [Margelo blog](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt)

### Inferences
- Expo Modules are still fine for non-hot-path things (thermal state, gyroscope summaries, a calibration/ARKit screen). Per-frame paths should stay fully native, so the JS call cost difference stops mattering.

### Gaps
- The Expo Modules API docs for native views and config plugins in SDK 58 were not fetched.

## 5. Native vision APIs: Apple Vision (pose, trajectories), Core ML/ANE, ML Kit, MediaPipe, LiteRT NPU

### Takeaway
On iOS, **`VNDetectTrajectoriesRequest`** is directly relevant. It fits parabolas to small moving objects from a **stationary** camera, which matches a tripod setup, and Apple's WWDC20 Action & Vision sample was built for this ("bean-bag toss"). It is available only on iOS, so Android needs its own detection + tracking + parabola fit in shared C++. On Android, LiteRT `CompiledModel` with Qualcomm/MediaTek NPU accelerators is Google's current path. NNAPI is being removed in 2027.

### Cited Findings
- WWDC20 Action & Vision sample (session 10099) uses `VNDetectTrajectoriesRequest` for bean-bag throws, plus body pose and a Create ML action classifier. It requires a fixed camera on a tripod and a steady background. Trajectory length sets the minimum number of points. — [Apple: Building a feature-rich app for sports analysis (sample mirror)](https://github.com/artemnovichkov/wwdc20-samplecode/blob/master/BuildingAFeatureRichAppForSportsAnalysis); [Apple: Detecting moving objects in a video](https://developer.apple.com/documentation/vision/detecting-moving-objects-in-a-video.md)
- Developer forums: trajectory detection failures usually come from an unstable scene (camera motion, heavy background motion). A higher mount improved results. — [Apple forums 658466](https://developer.apple.com/forums/thread/658466); [652481](https://developer.apple.com/forums/thread/652481)
- A Mizuno open-source project detects ball trajectories in real time with this request and assumes a static background. — [GitHub MIZUNO-CORPORATION/IdentifyingBallTrajectoriesinVideo](https://github.com/MIZUNO-CORPORATION/IdentifyingBallTrajectoriesinVideo)
- Ultralytics: YOLO26n detection runs end-to-end in **3.8 ms on iPhone 17 Pro** (Neural Engine, single image). — [Ultralytics CoreML docs](https://docs.ultralytics.com/integrations/coreml)
- Apple forums report a "massive CoreML latency spike on a live AVFoundation camera feed vs offline inference (CPU+ANE)". — [Apple forums 817111](https://developer.apple.com/forums/thread/817111) (title only, not read)
- LiteRT: Qualcomm AI Engine Direct accelerator (Nov 2025) supports 90 ops, and 64 of 72 tested models delegate fully to the NPU. MediaTek NeuroPilot accelerator (Dec 2025) works by setting `Accelerator.NPU`. Google Tensor SDK beta was released in May 2026. Stable releases follow a 6–8 week cadence. — [Google blog: Qualcomm NPU](https://developers.googleblog.com/en/unlocking-peak-performance-on-qualcomm-npu-with-litert/); [MediaTek NPU](https://developers.googleblog.com/mediatek-npu-and-litert-powering-the-next-generation-of-on-device-ai/); [LiteRT GitHub](https://github.com/google-ai-edge/LiteRT) (search snippets)
- MediaPipe Pose Landmarker live-stream mode drops frames when busy. Android dependency: `com.google.mediapipe:tasks-vision`. — [MediaPipe Pose Landmarker docs](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker)
- One Qualcomm AI Hub job shows a pose model at 11.7 ms on QCS6490 GPU (the IoT sibling of Snapdragon 778-class). — [AI Hub job](https://aihub.qualcomm.com/jobs/jgl7j2oe5) (snippet)
- MediaPipe GitHub issue (0.10.21, macOS): pose fps was the same on CPU and GPU. — [mediapipe#6041](https://github.com/google-ai-edge/mediapipe/issues/6041)
- VisionCamera v5's `CameraObjectOutput` exposes iOS `AVCaptureMetadataOutput` human-body detection, with no extra model needed. — [Margelo blog](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt)

### Inferences
- Trajectory request fit: the ball at 9–11 m is small, roughly 0.01–0.03 of frame width at a wide FOV (estimate), and the request is tuned for exactly such small parabolic objects. Players moving in the scene, the "heavy background motion" case, may cause false trajectories. Use it as a **complementary signal on iOS** fused with the ML ball detector, not as the only source.
- Pose (ankles for 2-pt vs 3-pt) only needs to run at release time, not every frame. Apple `VNDetectHumanBodyPoseRequest`, ML Kit Pose, MediaPipe Pose Landmarker or YOLO26-Pose at low rate (5–10 Hz) or on demand are all viable.
- Licenses: Apple Vision and Core ML are system frameworks. MediaPipe and LiteRT are Apache-2.0 per their repos (not re-verified this pass). ML Kit is under Google's ML Kit terms, not OSS.

### Gaps
- Apple developer pages for `VNDetectTrajectoriesRequest`, the newer Swift `DetectTrajectoriesRequest`, `VNDetectHumanBodyPoseRequest` and their parameters failed to render. Their parameters (`objectMinimumNormalizedRadius`, `frameAnalysisSpacing`, `trajectoryLength`, outputs `equationCoefficients` / `projectedPoints`) are from model knowledge only and need verification.
- No ARKit/ARCore scan research done in this pass.

## 6. Hybrid architecture recommendation (what lives where)

### Takeaway
The most efficient path combines **VisionCamera v5** (camera session, preview, constraints, GPU resizer) with a **project-owned Nitro module, "BasketVision"**. That module attaches as a custom `NativeCameraOutput` or a native frame processor plugin and contains: (a) platform inference (Core ML on iOS, LiteRT CompiledModel on Android); (b) a **shared C++ core** for tracking, parabola fitting, rim geometry, homography and the shot state machine; and (c) Apple Vision trajectory/pose as an iOS-only extra signal. JS/worklets only receive **events** (shot started, made/missed, position) and low-rate overlay data. react-native-executorch is the fastest way to prototype detection + pose in a worklet before committing to native.

### Cited Findings
- v5 native plugins are typed Nitro HybridObjects. `NativeCameraOutput` allows custom outputs without forking. — [Margelo blog](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt)
- Nitro supports C++ HybridObjects in addition to Swift/Kotlin. That is Nitro's core design and is reflected in the v5 frame-plugin design. — [Nitro](https://nitro.margelo.com) (linked from VisionCamera docs, not fetched)
- JS frame processors run synchronously on the camera thread, and SharedValues can be updated from them (useful for overlays via Reanimated). — [SWM blog](https://swmansion.com/blog/behind-the-scenes-of-react-native-multithreading-vision-camera-v5-x-react-native-worklets-a102c37b32ae); [Margelo blog](https://margelo.com/blog/whats-new-in-visioncamera-v5/llms.txt)

### Inferences
- The original "fully hand-written BasketVision with its own AVFoundation/CameraX" plan is no longer necessary. VisionCamera v5 already provides constraints, exposure/white-balance locks, coordinate conversion and GPU crop/resize. Writing a camera layer from scratch would add months of CameraX fragmentation work. Keep the custom C++ shot engine.
- Pipeline split suggestion:
  - Camera thread: resize/crop on the GPU.
  - Inference queue: async, with drop-while-busy.
  - C++ tracker: runs at camera fps and uses Kalman prediction between detections.
  - JS: events only.
  This decoupling lets detection run at 15–30 Hz while tracking interpolates at 60 Hz.
- Court-line detection at calibration time can stay in C++ (classical CV) or use a one-shot model. It does not have to be real time.

### Gaps
- No public reference project combining a VisionCamera v5 custom output with LiteRT CompiledModel was found.

## 7. Performance, thermal, and low-end Android fragmentation

### Takeaway
Measured mid-range Android numbers for a 640 px YOLO-nano are scarce. The few data points show **budget MediaTek/Mali devices at roughly 5–7 fps** on GPU via NNAPI, while flagship NPUs reach about 6–9 ms. Expect a **30 fps @ 640 goal to be unrealistic on low/mid Android**. Plan for 320–416 px input + ROI crops + INT8 + NPU where available, plus tracker interpolation. On iPhones the ANE makes 30+ fps realistic for nano models.

### Cited Findings
- Budget MediaTek device: YOLOv8n @640 took about 155 ms on GPU via NNAPI (≈6.5 fps). The NPU path was slower at 618 ms. — [nx_tflite_mob YOLO walkthrough (search snippet)](https://hexdocs.pm/nx_tflite_mob/yolo_walkthrough.html)
- An iOS-to-Android port with NCNN fp16 reached about 4.8 fps cold on a Mali GPU. GPU was only modestly faster than CPU, and the "Neural Engine gap is brutal". — [Product Hunt post](https://www.producthunt.com/p/general/i-ported-my-ios-ai-dashcam-to-android-and-the-neural-engine-gap-is-brutal-here-are-the-numbers) (anecdotal)
- "From 5 FPS to 30 FPS: what the TFLite defaults are hiding" describes a Snapdragon-device pipeline going from about 5 fps to 30 fps after tuning (member-only, not read). — [ProAndroidDev](https://proandroiddev.com/from-5-fps-to-30-fps-what-the-tflite-defaults-are-hiding-a8fbf0d20ff6)
- Qualcomm AI Hub: YOLO-NAS TFLite NPU latency is about 6–9 ms on Galaxy S23/S24 (flagship Snapdragon 8 Gen 2/3). — [AI Hub YOLO-NAS](https://huggingface.co/qualcomm/Yolo-NAS)
- An arXiv study (2511.13453) compares YOLO across GPU/NPU and quantization schemes on Snapdragon 8 Gen 2. — [arXiv 2511.13453](https://arxiv.org/html/2511.13453v1)
- YOLO26n CPU inference is 38.9 ms (hardware unspecified). A YOLO26 iPhone demo reports "30+ FPS on Neural Engine" with no device named. — [dev.to YOLO26 on iPhone](https://dev.to/john-rocky/real-time-object-detection-on-iphone-with-yolo26-2dgk)
- RNE docs warn that continuous inference causes thermal throttling and battery drain. Recommendation: activate the camera only when needed and throttle. — [RNE docs](https://docs.swmansion.com/react-native-executorch/docs/extensions/camera-integration)

### Inferences
- A tiered device policy is advisable:
  - Tier A (A14+ iPhones, Snapdragon 8-series or 7+ Gen with NPU): 640 or 512 input at 30 Hz.
  - Tier B: 384 input at 15–20 Hz plus tracker.
  - Tier C: block the feature or use a "record then analyze" mode.
- A dynamic inference rate is needed: idle at 5 Hz until motion or ball is detected near the shooter, then a 30 Hz burst during the shot window of about 1.5 s. This cuts the duty cycle sharply and is the main thermal lever.
- iPhone 11/12 (A13/A14 ANE) likely handle nano detectors at 30 fps, but no measured numbers were found.

### Gaps
- No measured fps for YOLO-nano 640 on Snapdragon 7-series or Helio G-series was found. A benchmark on real target devices is needed (LiteRT benchmark tool, AI Hub profiling).
- No measured iPhone 11/12 Core ML latency for YOLO11n/26n.
- Thermal APIs were not fetched/verified this pass. Known APIs to verify:
  - iOS `ProcessInfo.thermalState` + `thermalStateDidChangeNotification` ([Apple](https://developer.apple.com/documentation/foundation/processinfo/thermalstate))
  - Android `PowerManager.getCurrentThermalStatus()` / `addThermalStatusListener` (API 29+) and `getThermalHeadroom()` (API 30+) ([Android](https://developer.android.com/reference/android/os/PowerManager))
  - No RN/Expo wrapper library was researched. A small Expo module or Nitro module is trivial to write.
- Gyroscope monitoring: expo-sensors (DeviceMotion/Gyroscope) was not researched in this pass.

## 8. Dev build / EAS requirements

### Takeaway
Every option here (VisionCamera v5 + Nitro, fast-tflite, react-native-executorch, a custom Nitro/Expo module) contains native code. All of them need a **development build** (no Expo Go), configured through config plugins under CNG.

### Cited Findings
- VisionCamera: Expo flow is `npx expo prebuild` → `npx expo run:ios|android`, with permissions in app.json. — [VisionCamera docs](https://visioncamera.margelo.com/docs)
- react-native-executorch: dev builds only, no Expo Go. iOS ≥17, minSdk 26. — [GitHub](https://github.com/software-mansion/react-native-executorch)
- fast-tflite: Expo config plugin with `enableCoreMLDelegate` / `enableAndroidGpuLibraries`. — [GitHub](https://github.com/mrousavy/react-native-fast-tflite)

### Inferences
- Use `eas build --profile development`. Model files (.mlpackage/.tflite/.pte) can be bundled as assets or downloaded on first run. RF-DETR Keypoint at ~140 MB argues for download-on-demand.
- Adopting RNE raises the iOS deployment target to 17, which drops iPhone XS/XR-era devices still on iOS 16. iPhone 11/12 support iOS 17+, so it is acceptable.

### Gaps
- EAS build image versions (Xcode version) for SDK 58 and New Arch/Nitro codegen compatibility were not verified.
