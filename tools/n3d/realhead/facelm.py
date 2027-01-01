"""Face marks (mediapipe, 478 points) and the measured proportions of a face picture. python3 facelm.py A.png B.png : every proportion of A against B in percent."""
import sys, os
sys.path.insert(0, os.environ.get('MP', '/dev/shm/w/mp'))
import numpy as np, mediapipe as mp
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
from PIL import Image
_d = None
def detect(img):
    global _d
    if _d is None: _d = V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(base_options=P.BaseOptions(model_asset_path=os.environ.get('MP', '/dev/shm/w/mp') + '/face_landmarker.task'), num_faces=1, min_face_detection_confidence=.2, min_face_presence_confidence=.2))
    a = np.ascontiguousarray(img); r = _d.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=a)); h, w = a.shape[:2]
    return np.array([[l.x * w, l.y * h] for l in r.face_landmarks[0]]) if r.face_landmarks else None
load = lambda f: np.asarray(Image.open(f).convert('RGB'))
def props(L):
    d = lambda a, b: np.linalg.norm(L[a] - L[b]); fw = d(234, 454); mid = lambda *k: L[list(k)].mean(0); D = lambda p, q: np.linalg.norm(p - q)
    eyeh = (d(159, 145) + d(386, 374)) / 2; eyew = (d(33, 133) + d(263, 362)) / 2
    return dict(eye_width=eyew / fw, eye_height=eyeh / fw, eye_distance=d(133, 362) / fw, iris=(d(469, 471) + d(474, 476)) / 2 / fw, iris_from_nose_side=(abs(L[468][0]-L[133][0])/d(33, 133)+abs(L[473][0]-L[362][0])/d(263, 362))/2, iris_height=((L[133][1]-L[468][1])/d(33, 133)+(L[362][1]-L[473][1])/d(263, 362))/2, nose_to_mouth=D(L[2], mid(0, 17)) / fw, nose_width=d(129, 358) / fw, mouth_width=d(61, 291) / fw, chin=D(mid(0, 17), L[152]) / fw, eye_to_chin=D(mid(33, 133, 263, 362), L[152]) / fw, jaw_width=d(172, 397) / fw, upper_lip=d(0, 13) / fw, lower_lip=d(14, 17) / fw, smile_lift=((L[13] - L[61])[1] + (L[13] - L[291])[1]) / 2 / fw, brow_height=(D(mid(105, 66), mid(159, 145)) + D(mid(334, 296), mid(386, 374))) / 2 / fw, face_w_to_h=fw / d(10, 152))
def compare(a, b):
    A, B = props(detect(a)), props(detect(b)); return {k: (A[k] / B[k] - 1) * 100 for k in A}
if __name__ == '__main__':
    b = load(sys.argv[-1])
    for f in sys.argv[1:-1]: print(os.path.basename(f), ' '.join('%s %+.1f' % kv for kv in compare(load(f), b).items()))
    if os.environ.get('RAW'): print({k: round(float(v), 3) for k, v in props(detect(b)).items()})
    if os.environ.get('RAW'): [print({k: round(float(v), 3) for k, v in props(detect(load(f))).items()}) for f in sys.argv[1:-1]]
