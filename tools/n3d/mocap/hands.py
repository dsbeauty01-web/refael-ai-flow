# fingers and palms: MediaPipe Hands on a big crop round each wrist. python3 hands.py clip.mp4 body.npz out.npz
import sys, numpy as np, cv2, mediapipe as mp
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision
d = np.load(sys.argv[2]); I = d['img']; c = cv2.VideoCapture(sys.argv[1])
lm = vision.HandLandmarker.create_from_options(vision.HandLandmarkerOptions(base_options=mpp.BaseOptions(model_asset_path='/dev/shm/mc/hand.task'), num_hands=1, min_hand_detection_confidence=.25, min_hand_presence_confidence=.25))
N = len(I); H = np.full((N, 2, 21, 3), np.nan); T = np.percentile(np.linalg.norm(I[:, 11] - I[:, 23], axis=1), 80)
for i in range(N):
    ok, f = c.read()
    if not ok: break
    for s, (el, wr, mid) in enumerate(((13, 15, 19), (14, 16, 20))):
        ctr = I[i, wr] + (I[i, wr] - I[i, el]) * .25; r = T * .42; x0, y0 = (ctr - r).astype(int); n = int(2 * r)
        M = np.float32([[1, 0, -x0], [0, 1, -y0]]); crop = cv2.resize(cv2.warpAffine(f, M, (n, n), borderMode=cv2.BORDER_REPLICATE), (384, 384), interpolation=cv2.INTER_CUBIC)
        r_ = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(crop, cv2.COLOR_BGR2RGB)))
        if r_.hand_world_landmarks: H[i, s] = [[p.x, -p.y, -p.z] for p in r_.hand_world_landmarks[0]]
lm.close(); np.savez(sys.argv[3], hand=H); print('seen L', (~np.isnan(H[:, 0, 0, 0])).mean().round(2), 'R', (~np.isnan(H[:, 1, 0, 0])).mean().round(2))
