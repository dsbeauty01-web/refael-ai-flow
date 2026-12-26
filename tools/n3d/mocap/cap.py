import sys, json, numpy as np, cv2, mediapipe as mp
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision
src, out = sys.argv[1], sys.argv[2]
o = vision.PoseLandmarkerOptions(base_options=mpp.BaseOptions(model_asset_path='/dev/shm/mc/heavy.task'), running_mode=vision.RunningMode.VIDEO, num_poses=1, min_pose_detection_confidence=.4, min_tracking_confidence=.4)
lmk = vision.PoseLandmarker.create_from_options(o)
c = cv2.VideoCapture(src); fps = c.get(cv2.CAP_PROP_FPS); W = c.get(3); H = c.get(4); Wd, Im, Vs = [], [], []; i = 0
while True:
    ok, f = c.read()
    if not ok: break
    r = lmk.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(f, cv2.COLOR_BGR2RGB)), int(i * 1000 / fps)); i += 1
    if r.pose_world_landmarks:
        Wd.append([[p.x, p.y, p.z] for p in r.pose_world_landmarks[0]]); Im.append([[p.x * W, p.y * H] for p in r.pose_landmarks[0]]); Vs.append([p.visibility for p in r.pose_landmarks[0]])
    else:
        Wd.append(None); Im.append(None); Vs.append(None)
miss = sum(w is None for w in Wd)
for A in (Wd, Im, Vs):
    last = next(a for a in A if a is not None)
    for k in range(len(A)):
        if A[k] is None: A[k] = last
        last = A[k]
np.savez(out, world=np.array(Wd), img=np.array(Im), vis=np.array(Vs), fps=fps, W=W, H=H)
lmk.close()
print("frames"', i, 'missed', miss, 'fps', fps, 'mean vis', np.array(Vs).mean(0).round(2)[[0,7,8,11,12,13,14,15,16,23,24,25,26,27,28,31,32]])
