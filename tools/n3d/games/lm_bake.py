# Real body points for the games bench (wave, freeze, energy). MediaPipe Pose (the page's own model file) looks at real films
# the way a PHONE (480x640, child standing 2.3 m or 3 m away) or a LAPTOP (640x480, sitting close, top half only) would see the player.
#   python3 -I lm_bake.py <out folder> [film ...] [view ...]
# Films are not in this repo (they are the owner's own dance films). Out: <film>-<view>.json = {fps,w,h,pts,f:[[x*1e4,y*1e4,vis*100]*pts or 0]}
import sys, json, os, cv2, numpy as np, mediapipe as mp
OUT, ONLY = sys.argv[1], sys.argv[2:]
HERE = os.path.dirname(os.path.abspath(__file__))
MODEL = os.path.join(HERE, '../../../public/n3d/puppet/pose.task')
F1, F2 = '/home/claude/dance-project/freezegame/', '/home/claude/dp-game/'
# name: (file, first second, last second)
FILMS = {'sway': (F1 + 'idle_sway.mp4', 0, 9), 'walk': (F1 + 'idle-walkalong.mp4', 0, 9), 'hype': (F1 + 'dance-hype.mp4', 0, 12), 'active': (F1 + 'dance-active.mp4', 0, 9),
         'star': (F1 + 'freeze-star.mp4', 0, 9), 'bear': (F1 + 'freezebear.mp4', 0, 9), 'frog': (F1 + 'freezefrog.mp4', 0, 9), 'flamingo': (F1 + 'flamingo_freeze.mp4', 0, 9),
         'wave': (F2 + 'wave2.mp4', 0, 30), 'onearm': (F2 + 'pre-wave.mp4', 2, 12)}
KEEP = [0, 7, 8, 11, 12, 13, 14, 15, 16, 19, 20, 23, 24, 25, 26, 27, 28]
# view: picture size, shoulder width in pixels, where the middle of the shoulders sits (parts of the picture)
VIEWS = {'mid': (480, 640, 62, .5, .45),      # phone, child at about 2.3 m, whole body
         'far': (480, 640, 38, .5, .50),      # phone, small child at 3 m
         'desk': (640, 480, 200, .5, .70),    # laptop, sitting close: head and chest only, stretched arms leave the picture
         'desk2': (640, 480, 135, .5, .60)}   # laptop, leaning back: down to the waist, arms mostly in


def tracker():
    return mp.tasks.vision.PoseLandmarker.create_from_options(mp.tasks.vision.PoseLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=MODEL, delegate=mp.tasks.BaseOptions.Delegate.CPU),
        running_mode=mp.tasks.vision.RunningMode.VIDEO, num_poses=1))


def frames(name):
    f, a, b = FILMS[name]
    cap = cv2.VideoCapture(f); i = 0   # one picture at a time: a long film does not fit in memory
    while True:
        ok, fr = cap.read()
        if not ok or i / FPS(name) > b: break
        if i / FPS(name) >= a: yield fr
        i += 1


def FPS(name): return cv2.VideoCapture(FILMS[name][0]).get(cv2.CAP_PROP_FPS)


def measure(fr_list, fps):
    """shoulders of the dancer in the film's own pixels (median over the film)"""
    S = []
    with tracker() as lm:
        for i, fr in enumerate(fr_list):
            if i % 3: continue
            r = lm.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)), int(i * 1000 / fps))
            if r.pose_landmarks:
                k = r.pose_landmarks[0]; h, w = fr.shape[:2]
                S.append((np.hypot((k[11].x - k[12].x) * w, (k[11].y - k[12].y) * h), (k[11].x + k[12].x) / 2 * w, (k[11].y + k[12].y) / 2 * h))
    return np.median(np.array(S), axis=0)


def place(fr, s, cx, cy, W, H, tx, ty):
    """the film frame inside the camera picture; around it the film's own edge colours go on (no second body to find)"""
    M = np.float32([[s, 0, tx * W - cx * s], [0, s, ty * H - cy * s]])
    return cv2.warpAffine(fr, M, (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


os.makedirs(OUT, exist_ok=True)
for n in FILMS:
    if ONLY and not any(o == n or o.startswith(n + '-') for o in ONLY) and any(o in FILMS or o.split('-')[0] in FILMS for o in ONLY): continue
    fps = FPS(n); sw, cx, cy = measure(frames(n), fps); N = sum(1 for _ in frames(n))
    for v, (W, H, tsw, tx, ty) in VIEWS.items():
        if ONLY and any(o in VIEWS or '-' in o for o in ONLY) and v not in ONLY and f'{n}-{v}' not in ONLY: continue
        out = []
        with tracker() as lm:
            for i, fr in enumerate(frames(n)):
                pic = place(fr, tsw / sw, cx, cy, W, H, tx, ty)
                if i == N // 3: cv2.imwrite(os.path.join(OUT, f'{n}-{v}.jpg'), pic, [cv2.IMWRITE_JPEG_QUALITY, 80])
                r = lm.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(pic, cv2.COLOR_BGR2RGB)), int(i * 1000 / fps))
                if r.pose_landmarks:
                    k = r.pose_landmarks[0]; out.append([q for j in KEEP for q in (round(k[j].x * 1e4), round(k[j].y * 1e4), round(k[j].visibility * 100))])
                else: out.append(0)
        json.dump(dict(fps=fps, w=W, h=H, pts=KEEP, f=out), open(os.path.join(OUT, f'{n}-{v}.json'), 'w'), separators=(',', ':'))
        print(n, v, len(out), 'pictures, body found in', sum(1 for o in out if o), flush=True)
