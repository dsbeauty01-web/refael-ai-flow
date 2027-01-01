# Monocular dance mocap to a custom three.js character: free, no GPU, commercial use

Research date: 2026-12-31. Web research only. Nothing was rented, bought or signed up for.
"Not verified" means I could not read a primary source for that point today.
Lines marked [judgment] are my own engineering reading, not a quoted source.

## Short answer

1. Almost every top research method (GVHMR, WHAM, TRAM, 4D-Humans, TokenHMR, CameraHMR, PromptHMR, SMPLer-X / SMPLest-X, Multi-HMR, NLF) is blocked for a commercial product. The reason is SMPL / SMPL-X (non-commercial model licence) and often a non-commercial code or weights licence too.
2. Two newer families are commercially usable: NVIDIA GEM-X on the SOMA body model, and Meta SAM 3D Body on the MHR body model. Both want a GPU.
3. On the machine itself (2 CPU cores, 7 GB RAM, no GPU) the only clearly commercial and realistic option is MediaPipe Pose Landmarker (Apache 2.0) plus MediaPipe Hands, run offline, with own clean-up and IK.
4. Best quality at zero cost and clean licence: run GEM-X on a free Google Colab GPU, then retarget in Blender. Whether GEM-X fits a free Colab T4 is not verified.

## Comparison table

| Method | Code licence | Weights / body model licence | Commercial use OK? | GPU needed? | Main errors | Link |
|---|---|---|---|---|---|---|
| GEM-X (NVIDIA, Body Motion from monocular video, 2026) | "Apache License, Version 2.0". A few hand files under "OpenMDW-1.1" | Weights: "NVIDIA Open Model License Agreement". Body model SOMA: Apache 2.0, "ready for commercial use". Hand weights (EgoHand-v1) have their own terms, not verified | Yes. Model card says "ready for commercial or non-commercial use". NVIDIA licence: "Models are commercially usable", "NVIDIA claims no ownership rights in outputs". Person detector weights (yolox_humanart) licence not verified | Yes in practice. All examples use `--device cuda`. CPU path for the main model not documented. Speed and VRAM not stated | W-MPJPE100 267 mm on EMDB-2 (world drift is real). Needs 77-point 2D keypoints. Moving camera needs extra ViPE setup. No face. Output is `.pt`, no BVH/FBX export in README | https://github.com/NVlabs/gem-x , https://huggingface.co/nvidia/GEM-X |
| GENMO / GEM (NVIDIA, ICCV 2025) | "NVIDIA OneWay Noncommercial License" | GEM-SMPL checkpoint, uses SMPL / SMPL-X | No | Yes | Same family as GEM-X. Use GEM-X instead | https://github.com/NVlabs/GENMO |
| SAM 3D Body (Meta, released 2025-11-19) | "SAM License" (code and checkpoints) | Body model MHR: "Apache Software License 2.0" | Yes by my reading: licence is royalty-free, does not limit to non-commercial, bans military / ITAR uses. The word "commercial" is not in it. A third-party article calls it commercially permissive | Yes. Paper on Fast SAM 3D Body says original latency is "several seconds per image" | Single image only, so no temporal model: jitter between frames, no world trajectory, no foot contact. Good hands and body shape | https://github.com/facebookresearch/sam-3d-body , https://github.com/facebookresearch/MHR |
| SAM-Body4D (video wrapper on SAM 3D Body, Dec 2025) | MIT | Depends on SAM 3, SAM 3D Body (SAM License), Diffusion-VAS, MoGe-2, Depth-Anything V2. Their licences not verified | Not verified (depends on each part) | Yes, heavy | Adds temporal consistency and occlusion handling. Speed not stated | https://github.com/gaomingqi/sam-body4d |
| MediaPipe Pose Landmarker (BlazePose GHUM, 33 world landmarks) | Apache 2.0 | Model: Apache-2.0 per model card. GHUM is used only in training, not shipped | Yes | No. Runs on CPU. Model card: Heavy about 4 FPS on a Pixel 3 CPU | Positions only, no joint rotations. Origin is mid-hip, so no global trajectory. Z is "up to scale", not metric. Not for people more than 4 m away or with head out of frame. Jitter and depth flips on fast moves, foot sliding after naive IK [judgment] | https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker , https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Heavy |
| MediaPipe Hands / Holistic | Apache 2.0 | Hand model card not read today. Not verified | Yes for code. Weights not verified today | No | 21 points per hand. Loses hands with motion blur [judgment] | https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker |
| RTMPose / RTMW / RTMW3D (mmpose, rtmlib) | Apache-2.0 (rtmlib and mmpose) | Weights trained on 17 datasets (COCO-WholeBody, UBody, Halpe, H3WB, InterHand, DNA-rendering and more). rtmlib README warns that weights trained on non-commercial datasets "need separate review" (issue #65) | Code yes. Weights unclear, treat as risky | No. ONNX Runtime on CPU. RTMW-l about 35 to 48 ms per frame on CPU (hardware not stated) | RTMW3D z is root-relative, not metric. Authors say z from one image is ill-posed. 133 keypoints incl. hands and face. No rotations, no trajectory | https://github.com/Tau-J/rtmlib , https://arxiv.org/abs/2407.08634 |
| MotionBERT (2D to 3D lifting) | Apache-2.0 | Weights fine-tuned on Human3.6M. No weights licence stated. Human3.6M data licence not verified | Unclear | CPU possible in principle. Speed not stated | 17 joints, root-relative, no hands, no trajectory | https://github.com/Walter0807/MotionBERT |
| GVHMR (ZJU, 2024) | Custom ZJU licence: "for educational, research and non-profit purposes only". "Any modification ... prohibited for commercial use" | SMPL / SMPL-X (non-commercial) | No. Commercial use needs email to xwzhou@zju.edu.cn plus an SMPL licence | Yes. On RTX 4090: 46 s preprocessing + 0.28 s network for a 45 s video | Best free quality for world-grounded body. No hands. Jitter 17.2 and foot sliding 4.0 on EMDB-2 (from HTD-Refine paper). Too weak on high-frequency changes | https://github.com/zju3dv/GVHMR , https://github.com/zju3dv/GVHMR/blob/main/LICENSE |
| WHAM (2024) | MIT | SMPL (non-commercial). Uses DPVO / DROID-SLAM | No, because of SMPL | Yes. Core net 2.0 s per 1430 frames (GVHMR paper) plus similar preprocessing | Over-smoothing or jitter, no hands, world drift | https://github.com/yohanshin/WHAM |
| TRAM (2024) | MIT | SMPL (non-commercial). Needs a modified DROID-SLAM | No, because of SMPL | Yes. Speed not verified | Jitter 25.1 and foot sliding 12.0 on EMDB-2 (HTD-Refine paper). No hands | https://github.com/yufu-wang/tram |
| 4D-Humans / HMR2.0 (2023) | MIT | SMPL neutral model (non-commercial) | No, because of SMPL | Yes | Per-frame, camera space only, jitter, no world trajectory | https://github.com/shubham-goel/4D-Humans |
| TokenHMR (MPI, 2024) | Licence page could not be read. Site says "available for research" | SMPL | Treat as No. Not verified | Yes | Per-frame | https://tokenhmr.is.tue.mpg.de/ |
| CameraHMR (MPI, 2024) | "Data & Software Copyright License for non-commercial scientific research purposes" | SMPL | No. Contact ps-license@tue.mpg.de | Yes | Per-frame | https://camerahmr.is.tue.mpg.de/license.html |
| PromptHMR (2025, has video mode) | "PromptHMR License (Non-Commercial Scientific Research Use Only)" | SMPL-X | No. Contact sales@meshcapade.com | Yes | Multi-person, world coordinates | https://github.com/yufu-wang/PromptHMR |
| SMPLer-X / SMPLest-X | "S-Lab License 1.0" (non-commercial) | SMPL-X. Huge weight file 8.2 GB | No | Yes | Per-frame, hallucinated hands when out of frame (DanceHMR paper) | https://github.com/SMPLCap/SMPLest-X |
| Multi-HMR (Naver) | "CC BY-NC-SA 4.0" | SMPL-X. An Anny (Apache 2.0) variant exists in the repo, checkpoint licence not verified | No | Yes | Per-frame, multi-person | https://github.com/naver/multi-hmr (licence text read via the HF Space copy) |
| NLF (Neural Localizer Fields) | MIT | Models "available for noncommercial research use" | No | Yes (speed not stated) | Per-frame | https://github.com/isarandi/nlf |
| Sapiens (Meta, 2024) / Sapiens2 (April 2026) | Sapiens: CC BY-NC 4.0. Sapiens2: "Sapiens2 License", terms not read | Same | Sapiens: No. Sapiens2: not verified | Yes, very heavy (0.1B to 5B params) | 308 keypoints, 2D. Not a mocap solution alone | https://huggingface.co/facebook/sapiens-pose-0.6b , https://github.com/facebookresearch/sapiens2 |
| HaMeR (hands) | MIT | MANO: "Software Copyright License for non-commercial scientific research purposes" | No, because of MANO | Yes | Per-frame hands, jitter, wrist does not match body (DanceHMR paper) | https://github.com/geopavlakos/hamer , https://mano.is.tue.mpg.de/license.html |
| WiLoR (hands) | "CC-BY-NC-ND" for models | MANO (non-commercial). Detector uses Ultralytics | No | Yes | Same as HaMeR | https://github.com/rolpotamias/WiLoR |
| Kimodo (NVIDIA, 2026) | Apache-2.0 | Checkpoint licences on HF, not read | n/a | n/a | It is text-to-motion, not video-to-motion. Useful only because it writes SOMA BVH | https://research.nvidia.com/labs/sil/projects/kimodo/docs/project_info.html |

### The SMPL rule, stated plainly

- SMPL model licence ("SMPL-Model License"): use is "for the sole purpose of performing non-commercial scientific research". "Any other use, in particular any use for commercial purposes, is prohibited." This includes "incorporation in a commercial product" and "use in a commercial service". Source: https://smpl.is.tue.mpg.de/modellicense.html
- SMPL-X licence adds a ban on "production of other artifacts for commercial purposes". Motion made through SMPL-X for a product you sell falls under this. Source: https://smpl-x.is.tue.mpg.de/modellicense.html
- Commercial licence: the licence pages still say email smpl@max-planck-innovation.de or go through Meshcapade. Epic Games acquired Meshcapade (announced 2026-02-18). The Max Planck page says Max Planck Innovation "will now directly take over the licensing of the SMPL technology". Source: https://www.mpg.de/26082348/max-planck-spin-off-draws-epic-games-to-tubingen
- The Meshcapade price page I could read listed "Micro" commercial at 1,500 EUR per year and SME at 25,000 EUR per year. The page copy was undated. Not verified as still valid after the acquisition. Source: https://meshcapade.com/assets/body-models
- There is a separate "SMPL-Body" licence under CC BY 4.0 (https://smpl.is.tue.mpg.de/license.html). It does not cover the SMPL model files that these mocap methods load. Do not confuse the two.

## Best choice with no GPU and commercial use

**On the machine itself (2 cores, 7 GB, no GPU): MediaPipe Pose Landmarker Heavy + MediaPipe Hands, offline.**
- Licence is clean: Apache 2.0 code and Apache-2.0 model card.
- Speed: model card gives about 4 FPS for Heavy on a Pixel 3 CPU. So a 60 s clip at 30 fps is about 8 minutes of compute, more on 2 slow cores [judgment]. Offline, that is fine.
- What you must build yourself: (1) joint rotations from 33 points (IK in Blender Python), (2) root trajectory, because world landmarks are hip-centred, (3) foot contact locking, (4) filtering.
- Expect: depth flips of arms and legs on turns, jitter on fast hits, weak spine and shoulders (few torso points), no fingers quality under blur [judgment].
- RTMW3D through rtmlib is a second CPU option with 133 keypoints. Code is Apache-2.0 but the weights licence is unclear. Do not ship on it before checking.

**Better quality, still free and commercially clean: GEM-X on a free hosted GPU (Google Colab), then Blender.**
- GEM-X is the only video-level, world-grounded, contact-aware method I found with a commercial path: Apache 2.0 code, NVIDIA Open Model License weights, SOMA body model Apache 2.0.
- It has a built-in `--postprocess` "Contact/IK correction" and a static camera mode (`--camera-mode static`), which fits a fixed dance camera.
- Open points, all not verified: (a) whether it fits the free Colab GPU, (b) whether it runs on CPU at all, (c) licence of the YOLOX person detector weights and the 2D keypoint weights, (d) BVH export. GEM-X writes `.pt`. Kimodo has a SOMA 77-joint BVH writer (`--bvh`) that may be reusable, not verified.
- Colab free tier: up to 12 hours per session, GPU type and availability not guaranteed. The Colab FAQ does not mention commercial use either way.

**Fallback with clean licence: SAM 3D Body per frame (MHR, Apache 2.0).** Good pose and hands per frame, but "several seconds per image" on a GPU, and no temporal model. On this CPU it is not practical [judgment].

**Not an option without paying or asking: GVHMR, WHAM, TRAM and all SMPL methods.** Fine for private tests only. Their output must not ship in the product.

## Free hosted options

| Option | Free limit | Export | Licence of output |
|---|---|---|---|
| Hugging Face ZeroGPU Spaces | Free account: 5 GPU minutes per day. No login: 2 minutes. PRO: 40 minutes. Default 60 s per call | Depends on the Space | A hosted GVHMR Space exists (LittleFrog/GVHMR, "Running on Zero", last commit about 2 years ago). Its output is still GVHMR + SMPL, so non-commercial |
| Google Colab free | Up to 12 h per session, limits dynamic and unpublished | Anything you code | Depends on the model you run. Good host for GEM-X |
| Rokoko Vision 3.0 (Starter, "free forever") | 30 s of video processing per month. Single camera | FBX only. BVH needs a paid plan | Commercial use on Starter not stated on the pricing page. Not verified. Read the Terms of Use first |
| DeepMotion Animate 3D (Freemium) | 60 s per month | FBX, BVH, GLB, MP4 | "personal, non-commercial use". Not usable for the product |
| Plask Motion (Free) | 15 s of capture per day | FBX, GLB, BVH | Commercial use not stated. Not verified |
| QuickMagic (Free) | Max 30 s per video, 50 MB, 2 queued | FBX only | Commercial use not stated. Not verified |
| Move AI (Move One) | Free plan has 0 credits, view only | FBX, BVH, USD, BLEND | Commercial only from Standard, 50 USD per month |
| Autodesk Flow Studio (Free) | 300 credits per month, AI MoCap costs 10 per second, so about 30 s | FBX export on Free not verified | Commercial use not stated. Not verified |
| Meshcapade MoCapade | Status after the Epic acquisition not verified | n/a | n/a |
| Epic MetaHuman Animator Markerless Motion Capture (June 2026, built on Meshcapade tech) | Free plugin on Fab, "including commercial use", experimental | Unreal animation sequence | Needs Unreal Engine 5.8, Windows, DirectX 12 GPU with 8 GB VRAM, 16 cores and 32 GB RAM recommended. Not possible on this machine |

Summary: no free product tier both allows commercial use in writing and gives more than about 30 s per month. Plask (15 s per day) is the most generous if its terms allow commercial use. That must be read in its Terms before use.

## Retargeting

Pipeline I recommend [judgment]: solver output (joint positions or SOMA / MHR rotations) to a BVH or a Blender armature, retarget to the cartoon rig in Blender, bake, export GLB, play with three.js AnimationMixer. Do the retarget offline in Blender, not at runtime. three.js `SkeletonUtils.retargetClip` exists, but the three.js forum has several threads about wrong results with it.

- **Blender "Retarget" add-on (KBS-DEV)**: "GNU General Public License v3.0 or later". On extensions.blender.org. Blender 5.0 and newer. Version 5.1.1 from 2026-07-13. Presets for Mixamo, Unreal, VRoid, Rigify. https://extensions.blender.org/add-ons/retarget/
- **Rokoko Studio Live Blender add-on**: free, has a retargeting panel with multiple target bones, 2026 update supports Blender 5. The GitHub repo shows "LGPL-3.0 license" but a badge says MIT. Inconsistent, so check the LICENSE file. Whether retargeting needs a Rokoko login was not verified. https://github.com/Rokoko/rokoko-studio-live-blender
- An add-on licence (GPL, LGPL) covers the tool. It does not normally cover the animation you bake with it [judgment, not legal advice].
- **Auto-Rig Pro**: paid, so out. **Expy Kit, Keemap, BVH Retargeter, Mixamo**: not verified in this research.
- **smplx / SMPL Blender add-on**: carries the non-commercial SMPL-X model. Avoid for the product. https://is.mpg.de/code/smpl-x-for-blender-and-unity (licence text not read)
- **MHR**: ships an FBX rig (`lod?.fbx`) and a tool "Conversion between MHR and SMPL/SMPL-X". Useful as an Apache 2.0 intermediate skeleton. https://github.com/facebookresearch/MHR
- **GMR (General Motion Retargeting)**: MIT, real time on CPU, accepts GVHMR output, SMPL-X and BVH. Targets are humanoid robots only (19 listed). Not for a cartoon character. https://github.com/YanjieZe/GMR
- **NVIDIA SOMA Retargeter**: reads BVH on the SOMA skeleton, targets robots, has foot-plant correction. Licence not verified. https://developer.nvidia.com/blog/adapt-human-motion-for-robots-with-nvidia-soma-retargeter
- **Cartoon proportions** [judgment]: copy rotations for spine, head and arms. Solve legs by IK to foot targets scaled by leg length ratio. Scale root translation by the hip height ratio. Otherwise feet slide or float.

Foot contact clean-up:
- GVHMR and GEM-X both rely on post-processing. GVHMR paper: removing post-processing "significantly worsens global metrics". GEM-X: `--postprocess` Contact/IK.
- Classic method: Kovar et al., "Footskate Cleanup for Motion Capture Editing". Detect contact (low foot height and low foot speed), pin the foot, solve leg IK, blend in and out. https://research.cs.wisc.edu/graphics/Gallery/kovar.vol/Cleanup
- UnderPressure (InterDigital): a network predicts ground forces to label contacts, then 100 steps of IK optimisation. Reports foot speed in contact roughly halved. Repo licence is listed as "other", "All rights reserved". Read LICENSE.txt before any use. https://arxiv.org/abs/2208.04598
- HTD-Refine (ZJU, 2026): refines TRAM / GVHMR output. Jitter on EMDB-2 from 17.2 to 7.2 for GVHMR. Code promised, not verified as released. https://arxiv.org/abs/2605.26879

Filtering and dance hits:
- The HTD-Refine paper states the core problem: results are "either jittery or overly smoothed", and filtering "often suppresses legitimate motion".
- Gaussian smoothing rounds off every hit, because it treats a sharp stop as noise [judgment].
- One Euro filter: low cutoff when the joint is slow (kills jitter in holds), high cutoff when it is fast (keeps hits). It is causal, so it adds lag. For offline use, run it forward and backward and average, or compensate the lag [judgment]. I could not open the author page today (https://gery.casiez.net/1euro/ was blocked).
- Edge-preserving offline options: bilateral filter over time, total-variation denoising, or Savitzky-Golay with a short window. These keep velocity discontinuities better than a Gaussian [judgment, not benchmarked here].
- Practical order [judgment]: filter joint positions or rotations with an edge-preserving filter, then detect foot contacts, then lock feet by IK, then a last very light smoothing on the root only.

## What a rented GPU adds and its price

- It adds: GEM-X at full quality (commercially usable), or GVHMR / WHAM / TRAM for private tests only, and SAM 3D Body for hands.
- Speed measured by the GVHMR authors on an RTX 4090: a 1430 frame video (about 45 s) needs 46.0 s of preprocessing (YOLOv8 4.9 s, ViTPose 20.0 s, ViT features 10.1 s, DPVO 11.0 s) plus 0.28 s for GVHMR. So about 1 minute of video per minute of GPU time, about 55 to 60 minutes of video per hour. With a static camera DPVO can be skipped, which is faster.
- WHAM: core network 2.0 s for the same video, with similar preprocessing. About the same throughput. TRAM: not verified, expected slower because of DROID-SLAM [judgment]. GEM-X: speed not stated anywhere I could read.
- Prices found:
  - RunPod RTX 4090: 0.89 USD per hour on the official pricing page (read 2026-12-31). Third-party articles from May to September 2026 list 0.69 (Secure) and 0.34 (Community). The gap is not explained.
  - Vast.ai RTX 4090: 0.27 to 0.50 USD per hour typical (third-party, May to September 2026). Vast's own page showed only live widgets.
  - Lambda: does not offer the RTX 4090. Cheapest listed in one article is an A100 80 GB at 2.49 USD per hour (May 2026).
- One line cost estimate: about 0.3 to 0.9 USD per GPU hour gives about 55 minutes of dance video through GVHMR, so roughly 0.01 to 0.02 USD per minute of video, and well under 1 USD for a first session including setup time. Nothing was rented.

## What I could not verify

- GEM-X on CPU or on a free Colab GPU. GEM-X speed and VRAM. Licence of its YOLOX and 2D keypoint weights. A ready SOMA to BVH exporter.
- TokenHMR licence text (page showed only "Test License"). Sapiens2 licence terms. MotionBERT weights licence. MediaPipe Hands model card.
- Commercial terms of the free tiers of Rokoko Vision, Plask, QuickMagic and Flow Studio. Status of MoCapade.
- Licences of Expy Kit, Keemap, BVH Retargeter, SOMA Retargeter. Mixamo terms.
- TRAM speed. Current SMPL commercial price after the Epic deal.
- Pages blocked today: https://gery.casiez.net/1euro/ (permission not answered), https://www.cgchannel.com/2026/06/get-the-free-metahuman-animator-markerless-mocap-plugin/ (robots), GitHub LICENSE blob pages (rate limit of the fetch service, read through raw files instead).

## Sources

- https://github.com/NVlabs/gem-x
- https://raw.githubusercontent.com/NVlabs/gem-x/main/README.md
- https://raw.githubusercontent.com/NVlabs/gem-x/main/docs/INSTALL.md
- https://huggingface.co/nvidia/GEM-X/blob/main/README.md
- https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license
- https://nvlabs.github.io/SOMA-X/stable/model_card.html
- https://github.com/NVlabs/GENMO
- https://research.nvidia.com/labs/dair/gem
- https://research.nvidia.com/labs/sil/projects/kimodo/docs/project_info.html
- https://research.nvidia.com/labs/sil/projects/kimodo/docs/user_guide/output_formats.html
- https://developer.nvidia.com/blog/adapt-human-motion-for-robots-with-nvidia-soma-retargeter
- https://github.com/facebookresearch/sam-3d-body
- https://github.com/facebookresearch/sam-3d-body/blob/main/LICENSE
- https://github.com/facebookresearch/MHR
- https://facebookresearch.github.io/MHR
- https://arxiv.org/abs/2603.15603
- https://github.com/gaomingqi/sam-body4d
- https://dev.to/arkadiuss/a-3d-body-scan-for-nine-cents-without-smpl-4me1
- https://smpl.is.tue.mpg.de/modellicense.html
- https://smpl.is.tue.mpg.de/license.html
- https://smpl-x.is.tue.mpg.de/modellicense.html
- https://mano.is.tue.mpg.de/license.html
- https://meshcapade.com/assets/body-models
- https://www.mpg.de/26082348/max-planck-spin-off-draws-epic-games-to-tubingen
- https://github.com/zju3dv/GVHMR
- https://github.com/zju3dv/GVHMR/blob/main/LICENSE
- https://arxiv.org/html/2409.06662v1
- https://github.com/yohanshin/WHAM
- https://github.com/yufu-wang/tram
- https://github.com/shubham-goel/4D-Humans
- https://tokenhmr.is.tue.mpg.de/
- https://camerahmr.is.tue.mpg.de/license.html
- https://github.com/yufu-wang/PromptHMR
- https://raw.githubusercontent.com/yufu-wang/PromptHMR/main/LICENSE
- https://github.com/SMPLCap/SMPLest-X
- https://raw.githubusercontent.com/SMPLCap/SMPLest-X/main/LICENSE.txt
- https://huggingface.co/spaces/naver/multi-hmr/blob/bac33d63480e549ddd799f63a7be4f28e0df07b6/Multi-HMR_License.txt
- https://europe.naverlabs.com/blog/anny-a-free-to-use-3d-human-parametric-model-for-all-ages/
- https://github.com/isarandi/nlf
- https://github.com/Walter0807/MotionBERT
- https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker
- https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Heavy
- https://github.com/Tau-J/rtmlib
- https://arxiv.org/html/2407.08634v1
- https://huggingface.co/facebook/sapiens-pose-0.6b/blob/main/README.md
- https://raw.githubusercontent.com/facebookresearch/sapiens2/main/README.md
- https://github.com/geopavlakos/hamer
- https://github.com/rolpotamias/WiLoR
- https://arxiv.org/html/2605.18102 (DanceHMR)
- https://arxiv.org/html/2605.26879 (HTD-Refine)
- https://arxiv.org/abs/2603.24733 (OpenCap Monocular)
- https://huggingface.co/docs/hub/spaces-zerogpu
- https://www.huggingface.co/spaces/LittleFrog/GVHMR/tree/main
- https://research.google.com/colaboratory/faq.html
- https://rokoko.com/pricing/
- https://rokoko.com/products/video
- https://deepmotion.com/faq
- https://plask.ai/pricing
- https://www.itechguides.com/products/quickmagic/pricing/
- https://docs.move.ai/knowledge/move-ai-pricing-plans-credits
- https://www.autodesk.com/products/flow-studio/compare
- https://app.cinevva.com/guides/ai-animation-generators-3d
- https://digitalproduction.com/2026/06/23/metahuman-gets-markerless-mocap/
- https://extensions.blender.org/add-ons/retarget/
- https://github.com/Rokoko/rokoko-studio-live-blender
- https://foro3d.com/en/2026/diciembre/que-ha-sido-de-rokoko-studio-live-en-el-2026.html
- https://github.com/YanjieZe/GMR/wiki
- https://is.mpg.de/code/smpl-x-for-blender-and-unity
- https://arxiv.org/pdf/2208.04598 (UnderPressure)
- https://awesome.ecosyste.ms/projects/github.com%2Finterdigitalinc%2Funderpressure
- https://research.cs.wisc.edu/graphics/Gallery/kovar.vol/Cleanup
- https://threejs.org/docs/pages/module-SkeletonUtils.html
- https://discourse.threejs.org/t/fixing-skeletonutils-retarget-and-retargetclip-functions/65149
- https://www.runpod.io/pricing
- https://tech-insider.org/runpod-vs-lambda-vs-vast-ai-2026/
- https://dev.to/jovan_chan_9500711396d4e6/cloud-gpu-pricing-compared-runpod-vs-vastai-vs-lambda-labs-2026-35bn
- https://vast.ai/blog/how-much-does-it-cost-to-rent-a-gpu-in-the-cloud
