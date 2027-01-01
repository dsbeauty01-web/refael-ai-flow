"""FINE: the two small pictures that are not rendered: noise.webp (256, tiles: R soft clouds, G worn and wet places, B fine scratches) and planet-LOOK.webp (512 x 256, wraps round). python3 tex.py OUTDIR"""
import numpy as np, cv2, sys
O = sys.argv[1]; rng = np.random.default_rng(4)
def fbm(w, h, fx, fy, o=5, p=.5):
    a = np.zeros((h, w), np.float32); k = 1; t = 0
    for i in range(o):
        gx, gy = fx * 2 ** i, fy * 2 ** i
        if gx > w or gy > h: break
        g = rng.random((gy, gx)).astype(np.float32); g = np.pad(g, 2, mode='wrap'); s = cv2.resize(g, ((gx + 4) * (w // gx), (gy + 4) * (h // gy)), interpolation=cv2.INTER_CUBIC); x, y = 2 * (w // gx), 2 * (h // gy); a += s[y:y + h, x:x + w] * k; t += k; k *= p
    a /= t; return (a - a.min()) / (a.max() - a.min())
S = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
n = fbm(256, 256, 4, 4, 6); wet = S(fbm(256, 256, 3, 3, 4), .42, .66); sc = np.zeros((256, 256), np.float32)
for _ in range(90):
    x, y = rng.integers(0, 256, 2); a = rng.normal(.5, .5); l = rng.integers(8, 46); p = (int(x + np.cos(a) * l), int(y + np.sin(a) * l))
    for dx in (-256, 0, 256):
        for dy in (-256, 0, 256): cv2.line(sc, (int(x + dx), int(y + dy)), (p[0] + dx, p[1] + dy), float(rng.uniform(.2, .9)), 1, cv2.LINE_AA)
sc = np.clip(cv2.GaussianBlur(sc, (0, 0), .7, borderType=cv2.BORDER_REFLECT) + rng.random((256, 256)) * .12, 0, 1)
W = lambda n_, im, q: cv2.imwrite(f'{O}/{n_}.webp', (np.clip(im, 0, 1)[..., ::-1] * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
W('noise', np.dstack([n, wet, sc]), 90)
for L, C in dict(night=[(.10, .07, .32), (.25, .16, .62), (.16, .42, .78), (.78, .36, .80), (.96, .74, .90)], dusk=[(.98, .46, .30), (1, .62, .34), (1, .74, .42), (1, .86, .58), (1, .95, .80)], cloud=[(.80, .62, .86), (.94, .76, .88), (1, .86, .84), (1, .93, .86), (1, .98, .94)], hall=[(.05, .14, .34), (.08, .30, .48), (.14, .52, .60), (.44, .36, .86), (.70, .95, .90)]).items():
    h, w = 256, 512; wx, wy = fbm(w, h, 4, 4, 5), fbm(w, h, 8, 4, 5); y, x = np.mgrid[0:h, 0:w].astype(np.float32); f = fbm(w, h, 2, 8, 6, .55)
    f2 = cv2.remap(np.pad(f, ((0, 0), (64, 64)), mode='wrap'), np.clip(x + 64 + (wx - .5) * 90, 0, w + 127).astype(np.float32), np.clip(y + (wy - .5) * 34, 0, h - 1).astype(np.float32), cv2.INTER_LINEAR); f2 = (f2 - f2.min()) / (f2.max() - f2.min()); f2 = S(f2, .12, .9)
    for _ in range(7):   # storms
        cx, cy, r = rng.integers(60, 450), rng.integers(50, 206), rng.uniform(6, 17); d = np.hypot((x - cx) / 1.7, y - cy) / r; f2 = np.where(d < 1.6, f2 + np.exp(-d * d * 2.2) * .5 * np.cos(d * 5), f2)
    C = np.array(C, np.float32); q = np.clip(f2, 0, 1) * (len(C) - 1); i = np.minimum(q.astype(int), len(C) - 2); t = (q - i)[..., None]; W('planet-' + L, C[i] * (1 - t) + C[i + 1] * t, 84)
