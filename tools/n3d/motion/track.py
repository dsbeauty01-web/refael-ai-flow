"""MOTION, step 1: one film -> points. Free, processor only.
python3 track.py all  film.mp4 OUTBASE      -> OUTBASE.npz (MediaPipe Pose heavy), .w.npz (RTMW3D-x, 133 points), .hand.npz (MediaPipe Hands), .face.npz (head turn, face shapes)
python3 track.py qa   film.mp4 out.npz      -> RTMW3D-x only, box found by the same model (used by qa.py on the film AND on the character)
Models in $MODELS (default /dev/shm/m/models): heavy.task, hand.task, face.task (Google, Apache 2.0), rtmw3d.onnx (RTMW3D-x, code Apache 2.0; the weights were trained on mixed research data sets: see SKILL)."""
import sys, os, time, numpy as np, cv2
MD = os.environ.get('MODELS', '/dev/shm/m/models') + '/'
RGB = os.environ.get('RGB', '1') == '1'   # the model wants red first. The lane n28 tool gave it blue first (skin turned blue): wrists were read up to 0.3 shoulder widths off. RGB=0 = that old way
W_, H_ = 288, 384; MEAN = np.array([123.675, 116.28, 103.53]); STD = np.array([58.395, 57.12, 57.375])
def frames(src):
    c = cv2.VideoCapture(src)
    while True:
        ok, f = c.read()
        if not ok: break
        yield f
def info(src):
    c = cv2.VideoCapture(src); return c.get(5), c.get(3), c.get(4), int(c.get(7))
def dec(a):  # soft peak: centre of mass round the highest bin
    k = a.argmax(-1); s = a.max(-1); r = np.arange(-6, 7); ii = np.clip(k[..., None] + r, 0, a.shape[-1] - 1); v = np.take_along_axis(a, ii, -1); v = np.maximum(v - s[..., None] * .25, 0); return (v * ii).sum(-1) / (v.sum(-1) + 1e-9), s
_S = None
def rtm():
    global _S
    if _S is None:
        import onnxruntime as ort
        so = ort.SessionOptions(); so.intra_op_num_threads = int(os.environ.get('THREADS', 2)); _S = ort.InferenceSession(MD + 'rtmw3d.onnx', so, providers=['CPUExecutionProvider'])
    return _S
def rtm_run(src, box, step=1):
    """box = (x0, y0, w, h) in film pixels with w/h = 3/4. returns [frames, 133, 5] = x, y (film pixels), z (model units), score xy, score z"""
    S = rtm(); inp = S.get_inputs()[0].name; x0, y0, w, h = box; M = np.float32([[W_ / w, 0, -x0 * W_ / w], [0, H_ / h, -y0 * H_ / h]]); R = []
    for i, f in enumerate(frames(src)):
        if i % step: continue
        if w > W_ * 2: f = cv2.GaussianBlur(f, (0, 0), w / W_ * .4)
        im = cv2.warpAffine(f, M, (W_, H_), flags=cv2.INTER_AREA if (w > W_ * 1.5 and w <= W_ * 2) else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        if RGB: im = im[..., ::-1]
        x = ((im.astype(np.float32) - MEAN) / STD).transpose(2, 0, 1)[None].astype(np.float32)   
        o = S.run(None, {inp: x}); X, sx = dec(o[0][0]); Y, sy = dec(o[1][0]); Z, sz = dec(o[2][0])
        R.append(np.stack([X / 2 / M[0, 0] + x0, Y / 2 / M[1, 1] + y0, (Z / 2 / (H_ / 2) - 1) * 2.1744869, np.minimum(sx, sy), sz], -1))
    return np.array(R)
def box_of(lo, hi):
    ctr = np.median((lo + hi) / 2, 0); h = (hi[:, 1].max() - lo[:, 1].min()) * 1.22; w = max(h * .75, (hi[:, 0].max() - lo[:, 0].min()) * 1.12); h = w / .75
    return ctr[0] - w / 2, (hi[:, 1].max() + lo[:, 1].min()) / 2 - h / 2, w, h
def qa(src, out):
    fps, fw, fh, n = info(src); h = fh; w = h * .75; t = time.time()
    K = rtm_run(src, ((fw - w) / 2, 0, w, h), step=6); P = K[:, :23, :2]; P = P[K[:, :23, 3].mean(1) > .3] if (K[:, :23, 3].mean(1) > .3).any() else P   # rough pass: where is the body
    b = box_of(P.min(1), P.max(1)); K = rtm_run(src, b); np.savez(out, k=K.astype(np.float32), fps=fps, W=fw, H=fh, box=np.array(b)); print(out, K.shape, 'score', K[:, :17, 3].mean().round(2), round(time.time() - t), 's', flush=True)
def mp_pose(src, out):
    import mediapipe as mp; from mediapipe.tasks import python as mpp; from mediapipe.tasks.python import vision
    lmk = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=mpp.BaseOptions(model_asset_path=MD + 'heavy.task'), running_mode=vision.RunningMode.VIDEO, num_poses=1, min_pose_detection_confidence=.4, min_tracking_confidence=.4))
    fps, W, H, _ = info(src); Wd, Im, Vs = [], [], []
    for i, f in enumerate(frames(src)):
        r = lmk.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(f, cv2.COLOR_BGR2RGB)), int(i * 1000 / fps))
        if r.pose_world_landmarks: Wd.append([[p.x, p.y, p.z] for p in r.pose_world_landmarks[0]]); Im.append([[p.x * W, p.y * H] for p in r.pose_landmarks[0]]); Vs.append([p.visibility for p in r.pose_landmarks[0]])
        else: Wd.append(None); Im.append(None); Vs.append(None)
    miss = sum(w is None for w in Wd)
    for A in (Wd, Im, Vs):
        last = next(a for a in A if a is not None)
        for k in range(len(A)):
            if A[k] is None: A[k] = last
            last = A[k]
    np.savez(out, world=np.array(Wd), img=np.array(Im), vis=np.array(Vs), fps=fps, W=W, H=H); lmk.close(); print('body: frames', len(Wd), 'missed', miss, flush=True); return np.array(Im)
def hands(src, I, out):
    import mediapipe as mp; from mediapipe.tasks import python as mpp; from mediapipe.tasks.python import vision
    lm = vision.HandLandmarker.create_from_options(vision.HandLandmarkerOptions(base_options=mpp.BaseOptions(model_asset_path=MD + 'hand.task'), num_hands=1, min_hand_detection_confidence=.25, min_hand_presence_confidence=.25))
    N = len(I); Hd = np.full((N, 2, 21, 3), np.nan); T = np.percentile(np.linalg.norm(I[:, 11] - I[:, 23], axis=1), 80)
    for i, f in enumerate(frames(src)):
        if i >= N: break
        for s, (el, wr) in enumerate(((13, 15), (14, 16))):
            ctr = I[i, wr] + (I[i, wr] - I[i, el]) * .25; r = T * .42; x0, y0 = (ctr - r).astype(int); n = int(2 * r)
            crop = cv2.resize(cv2.warpAffine(f, np.float32([[1, 0, -x0], [0, 1, -y0]]), (n, n), borderMode=cv2.BORDER_REPLICATE), (384, 384), interpolation=cv2.INTER_CUBIC)
            r_ = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(crop, cv2.COLOR_BGR2RGB)))
            if r_.hand_world_landmarks: Hd[i, s] = [[p.x, -p.y, -p.z] for p in r_.hand_world_landmarks[0]]
    lm.close(); np.savez(out, hand=Hd); print('hands seen L', (~np.isnan(Hd[:, 0, 0, 0])).mean().round(2), 'R', (~np.isnan(Hd[:, 1, 0, 0])).mean().round(2), flush=True)
def face(src, k, out):
    import mediapipe as mp; from mediapipe.tasks import python as P; from mediapipe.tasks.python import vision as V
    L = V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(base_options=P.BaseOptions(model_asset_path=MD + 'face.task'), output_face_blendshapes=True, output_facial_transformation_matrixes=True, num_faces=1, min_face_detection_confidence=.3, min_face_presence_confidence=.3))
    M = []; B = []; names = None; T = np.median(np.linalg.norm(k[:, 11] - k[:, 23], axis=1))
    for i, g in enumerate(frames(src)):
        if i >= len(k): break
        ctr = k[i, :11].mean(0); r = T * .62; A = np.float32([[1, 0, -(ctr[0] - r)], [0, 1, -(ctr[1] - r)]]); n = int(2 * r); im = cv2.resize(cv2.warpAffine(g, A, (n, n), borderMode=cv2.BORDER_REPLICATE), (512, 512))
        q = L.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(im, cv2.COLOR_BGR2RGB)))
        if q.face_landmarks: M.append(np.array(q.facial_transformation_matrixes[0])[:3, :3]); B.append([b.score for b in q.face_blendshapes[0]]); names = [b.category_name for b in q.face_blendshapes[0]]
        else: M.append(np.full((3, 3), np.nan)); B.append([np.nan] * 52)
    np.savez(out, M=np.array(M), B=np.array(B), names=names); print('face seen', (~np.isnan(np.array(M)[:, 0, 0])).mean().round(2), flush=True)
def w_only(src, base):
    I = np.load(base + '.npz')['img']; K = rtm_run(src, box_of(I.min(1), I.max(1))); np.savez(base + '.w.npz', k=K, fps=info(src)[0]); print(base, 'whole body', K.shape, 'score', K[:, :17, 3].mean().round(2), flush=True)
def all_(src, base):
    t = time.time(); I = mp_pose(src, base + '.npz'); fps = info(src)[0]
    K = rtm_run(src, box_of(I.min(1), I.max(1))); np.savez(base + '.w.npz', k=K, fps=fps); print('whole body', K.shape, 'score', K[:, :17, 3].mean().round(2), flush=True)
    hands(src, I, base + '.hand.npz'); face(src, I, base + '.face.npz'); print(base, 'tracked in', round(time.time() - t), 's', flush=True)
if __name__ == '__main__':
    {'all': all_, 'qa': qa, 'w': w_only}[sys.argv[1]](sys.argv[2], sys.argv[3])
