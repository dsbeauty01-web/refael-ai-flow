"""GROOVE2: is anything sudden, do the feet slide, do the knees go over the toes?  python3 check.py bones.json [nova.bin]"""
import json, sys, numpy as np
B = json.load(open(sys.argv[1])); P = np.array(B['p']); n = B['names']; q = lambda k: P[:, n.index(k)]; t = np.arange(len(P)) / 30
A = np.fromfile(sys.argv[2], '<i2').reshape(-1, 79) / 16000. if len(sys.argv) > 2 else None
for k in ('Hips', 'Neck', 'Head', 'LeftForeArm', 'LeftHand', 'RightForeArm', 'RightHand'):
    v = np.linalg.norm(np.diff(q(k), axis=0), axis=1) * 100; a = np.linalg.norm(np.diff(q(k), 2, axis=0), axis=1) * 100; i = np.argsort(-a)[:3]; print(f'{k:13s} fastest {v.max():.1f} cm a picture at {t[v.argmax()]:.2f} s; hardest change', ' '.join(f'{a[j]:.1f}@{t[j]:.2f}' for j in i))
if A is not None:
    for j, k in ((4, 'Neck'), (5, 'Head'), (6, 'L arm'), (7, 'L fore'), (8, 'L hand'), (9, 'R arm'), (10, 'R fore'), (11, 'R hand')):
        w = A[:, j * 4:j * 4 + 4]; w = w / np.linalg.norm(w, axis=1)[:, None]; d = 2 * np.degrees(np.arccos(np.clip(np.abs((w[1:] * w[:-1]).sum(1)), 0, 1))); i = np.argsort(-d)[:3]; print(f'{k:7s} turns at most', ' '.join(f'{d[x]:.0f}@{t[x]:.2f}' for x in i), 'degrees a picture')
    print('fingers at most', np.abs(np.diff(A[:, 69:79], axis=0)).max().round(2), 'a picture')
for s, sg in (('Left', 1), ('Right', -1)):
    T = q(s + 'ToeBase'); st = np.ones(len(T), bool); st[int(13.35 * 30):int(13.9 * 30)] = 0; d = np.linalg.norm(np.diff(T[:, [0, 2]], axis=0), axis=1); print(s, 'toes move while standing: %.2f cm in all' % (d[st[1:]].sum() * 100), end=' | ')
    k, f = q(s + 'Leg'), q(s + 'Foot'); dr = T - f; kn = k - f; dt = np.degrees(np.arctan2(kn[:, 0], np.maximum(kn[:, 2], .02)) - np.arctan2(dr[:, 0], dr[:, 2])); low = kn[:, 2] > .05; print('knee beside the toes', np.median(np.abs(dt[low])).round(0), 'degrees, at most', np.abs(dt[low]).max().round(0))
