# Bench helper: real body points for the test bench. MediaPipe Pose (the page's own model file, lite) looks at real dance films
# the way a phone would see a child: the film is put into a 480x640 phone picture, big or small, to the side, dark, feet cut off.
#   python3 bench_lm.py <folder with the films> <out folder> [name ...]
# Out: <out>/<film>-<view>.json = {fps, pts:[kept point numbers], f:[[x*1e4, y*1e4, visibility*100] * points, or 0 when nobody was found]}
import sys, json, os, cv2, numpy as np, mediapipe as mp

SRC, OUT = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3:]
HERE = os.path.dirname(os.path.abspath(__file__))
MODEL = os.path.join(HERE, '../../../public/n3d/puppet/pose.task')
FILMS = {'hype': 'dance-hype.mp4', 'active': 'dance-active.mp4', 'sway': 'idle_sway.mp4', 'walk': 'idle-walkalong.mp4'}
KEEP = [0, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32]
W, H = 480, 640
# view: body height as a part of the picture (the film's girl fills .74 of her own frame), where her middle sits, light, feet in or out
VIEWS = {
    'near': dict(body=.78, cx=.5, foot=.93),     # 1.4 m child at 1.5 m
    'mid': dict(body=.46, cx=.5, foot=.82),      # 1.2 m child at 2.3 m
    'far': dict(body=.28, cx=.5, foot=.72),      # small child (0.6 of mid) at 3 m
    'off': dict(body=.46, cx=.24, foot=.82),     # standing to the side
    'dark': dict(body=.46, cx=.5, foot=.82, dark=1),   # evening room: dim, grainy, a little blur
    'fardark': dict(body=.28, cx=.5, foot=.72, dark=1),
    'feet': dict(body=.62, cx=.5, foot=1.13),    # phone too low or child too close: the ankles are under the picture
}
rng = np.random.default_rng(7)


def place(fr, v, box):
    """the film frame inside a phone picture; box = (head top, foot bottom) of the girl in the film, as parts of its height"""
    fh, fw = fr.shape[:2]
    s = v['body'] * H / ((box[1] - box[0]) * fh)
    x0 = int(v['cx'] * W - fw * s / 2)
    y0 = int(v['foot'] * H - box[1] * fh * s)
    # around the film: its own wall and floor carried on (left edge colours, row by row), so there is no second body to find
    rows = np.clip(((np.arange(H) - y0) / s).astype(int), 0, fh - 1)
    edge = cv2.GaussianBlur(fr[:, :max(4, fw // 14)].mean(axis=1, keepdims=True).astype(np.uint8), (1, 31), 0)
    bg = np.repeat(edge[rows], W, axis=1)
    small = cv2.resize(fr, (max(2, int(fw * s)), max(2, int(fh * s))), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_LINEAR)
    xs, ys = max(0, -x0), max(0, -y0)
    xe, ye = min(small.shape[1], W - x0), min(small.shape[0], H - y0)
    if xe > xs and ye > ys:
        bg[y0 + ys:y0 + ye, x0 + xs:x0 + xe] = small[ys:ye, xs:xe]
    if v.get('dark'):
        f = cv2.GaussianBlur(bg, (0, 0), 1.1).astype(np.float32) * .20
        f += rng.normal(0, 7, f.shape).astype(np.float32)
        bg = np.clip(f, 0, 255).astype(np.uint8)
    return bg


def run(name, view, keep_jpg=None):
    cap = cv2.VideoCapture(os.path.join(SRC, FILMS[name]))
    fps = cap.get(cv2.CAP_PROP_FPS)
    opt = mp.tasks.vision.PoseLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=MODEL, delegate=mp.tasks.BaseOptions.Delegate.CPU),
        running_mode=mp.tasks.vision.RunningMode.VIDEO, num_poses=1)
    out, i = [], 0
    with mp.tasks.vision.PoseLandmarker.create_from_options(opt) as lm:
        while True:
            ok, fr = cap.read()
            if not ok:
                break
            pic = place(fr, VIEWS[view], (.135, .915))
            if keep_jpg and i == 24:
                cv2.imwrite(keep_jpg, pic, [cv2.IMWRITE_JPEG_QUALITY, 88])
            r = lm.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(pic, cv2.COLOR_BGR2RGB)), int(i * 1000 / fps))
            if r.pose_landmarks:
                k = r.pose_landmarks[0]
                out.append([q for j in KEEP for q in (round(k[j].x * 1e4), round(k[j].y * 1e4), round(k[j].visibility * 100))])
            else:
                out.append(0)
            i += 1
    json.dump(dict(fps=fps, w=W, h=H, pts=KEEP, f=out), open(os.path.join(OUT, f'{name}-{view}.json'), 'w'), separators=(',', ':'))
    seen = sum(1 for o in out if o)
    print(name, view, len(out), 'frames, seen', seen)


os.makedirs(OUT, exist_ok=True)
for n in FILMS:
    for v in VIEWS:
        if ONLY and n not in ONLY and v not in ONLY and f'{n}-{v}' not in ONLY:
            continue
        run(n, v, os.path.join(OUT, f'{n}-{v}.jpg') if n in ('hype', 'walk') else None)
