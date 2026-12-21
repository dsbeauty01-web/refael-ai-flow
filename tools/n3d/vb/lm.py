"""Face landmarks for every frame of a video -> .npz (478x2 pixel points per frame, NaN when no face)."""
import sys, cv2, numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions

src, out = sys.argv[1], sys.argv[2]
opt = vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path="/root/.nova/models/face_landmarker.task"),
                                   running_mode=vision.RunningMode.VIDEO, num_faces=1, output_face_blendshapes=True)
lm = vision.FaceLandmarker.create_from_options(opt)
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS) or 25
pts, bs, i = [], [], 0
while True:
    ok, f = cap.read()
    if not ok: break
    h, w = f.shape[:2]
    r = lm.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(f, cv2.COLOR_BGR2RGB)), int(i * 1000 / fps))
    if r.face_landmarks:
        pts.append([[p.x * w, p.y * h] for p in r.face_landmarks[0]])
        bs.append({b.category_name: b.score for b in r.face_blendshapes[0]})
    else:
        pts.append(np.full((478, 2), np.nan).tolist()); bs.append({})
    i += 1
names = sorted({k for d in bs for k in d})
B = np.array([[d.get(k, np.nan) for k in names] for d in bs], dtype=np.float32)
np.savez(out, pts=np.array(pts, dtype=np.float32), bs=B, names=np.array(names), fps=fps)
print(out, len(pts), "frames", sum(1 for d in bs if d), "with face")
