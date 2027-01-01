"""FINE: from the Blender renders (city.py) to the small pictures of the game. python3 paint.py LOOK INDIR OUTDIR [painted 0|1] [preview.jpg]
For every layer: NAME-b.webp = the unlit city in haze, colour times cover; NAME-l.webp = only its light with a soft glow round it (so bloom costs nothing in the game); NAME-m.webp = R cover, G sign, B near glow.
Display values (the game shows them raw)."""
import sys, numpy as np, cv2, OpenEXR
LOOK, IN, OUT = sys.argv[1:4]; PAINT = len(sys.argv) > 4 and sys.argv[4] == '1'; PREV = sys.argv[5] if len(sys.argv) > 5 else None
P = {'night': dict(lo=(.38, .13, .54), mid=(.17, .11, .44), hi=(.05, .05, .20), haze={'far': .72, 'mid': .38, 'near': .06}, low={'far': .45, 'mid': .45, 'near': .14}, k=.95),
     'dusk': dict(lo=(.94, .50, .38), mid=(.76, .36, .48), hi=(.36, .30, .62), haze={'far': .70, 'mid': .38, 'near': .06}, low={'far': .5, 'mid': .45, 'near': .16}, k=.72),
     'hall': dict(lo=(.08, .26, .40), mid=(.09, .15, .38), hi=(.03, .04, .16), haze={'far': .66, 'mid': .34, 'near': .05}, low={'far': .5, 'mid': .4, 'near': .1}, k=.9),
     'cloud': dict(lo=(.98, .72, .80), mid=(.66, .58, .92), hi=(.30, .32, .74), haze={'far': .6, 'mid': .34, 'near': .06}, low={'far': .6, 'mid': .5, 'near': .2}, k=1.0)}[LOOK]
disp = lambda x: np.clip(np.where(x < .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-6) ** (1 / 2.4) - .055), 0, 1)
tm = lambda x: disp(1 - np.exp(-x * 1.15))
def load(l):
    f = OpenEXR.File(f'{IN}/{LOOK}-{l}.exr'); d = {}
    for p in f.parts:
        for n, c in p.channels.items(): d[n.split('.')[1]] = np.asarray(c.pixels, np.float32)
    return d
def kuwahara(im, r=4):
    """a painter's brush: every point takes the calmest of four neighbour fields"""
    k = (r + 1, r + 1); best = None; var = None
    for ax, ay in ((0, 0), (r, 0), (0, r), (r, r)):
        m = cv2.blur(im, k, anchor=(ax, ay)); s = cv2.blur(im * im, k, anchor=(ax, ay)) - m * m; v = s.sum(2, keepdims=True)
        if best is None: best, var = m, v
        else: best = np.where(v < var, m, best); var = np.minimum(v, var)
    return best
def half(im): return cv2.resize(im, (1024, 576), interpolation=cv2.INTER_AREA) if im.shape[1] > 1024 else im   # colour and cover are soft: half size is enough, only the light is kept sharp
def save(n, im, q): cv2.imwrite(f'{OUT}/{n}.webp', (np.clip(im, 0, 1)[..., ::-1] * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
comp = None
for l in ('far', 'mid', 'near'):
    d = load(l); c = d['Combined']; a = np.clip(c[..., 3:4], 0, 1); e = d['Emission'][..., :3] * P['k']; H, W = a.shape[:2]; b = np.maximum(c[..., :3] - d['Emission'][..., :3], 0)
    col = b / np.maximum(a, .02); y = np.linspace(1, 0, H)[:, None, None]; ty = -.18 + .5625 * y
    bd = tm(col * {'night': .30, 'hall': .34, 'dusk': .62, 'cloud': .95}[LOOK]); bd = np.clip(bd + (bd - bd.mean(2, keepdims=True)) * .22, 0, 1)
    if PAINT: bd = kuwahara(kuwahara(bd, max(2, W // 420)), max(2, W // 600))
    z = d.get('Z'); hz = np.array(P['lo']) * np.clip(1 - (ty + .02) / .13, 0, 1) + np.array(P['mid']) * np.clip((ty + .02) / .13, 0, 1)
    k = P['haze'][l] + (1 - P['haze'][l]) * P['low'][l] * np.clip(1 - (ty + (.06 if l != 'near' else .13)) / .14, 0, 1) ** 1.5
    if z is not None and l != 'far': z = z if z.ndim == 2 else z[..., 0]; z = np.where(z > 1e6, 0, z); q = np.clip((z - (15 if l == 'mid' else 8)) / (9 if l == 'mid' else 5), 0, 1)[..., None]; k = k + (1 - k) * q * .22
    bd = bd * (1 - k) + hz * k
    s = W / 2048; g = np.zeros_like(e)
    for sg, w in ((3, .55), (9, .36), (28, .24), (80, .16)): g += cv2.GaussianBlur(e, (0, 0), sg * s) * w
    vis = 1 - .62 * k * (l != 'near'); li = tm(col * 0 + e * .75 * vis + g * vis * .9)
    sgn = (np.abs(d['Index'] if 'Index' in d else d['Object Index']) > .5).astype(np.float32); sgn = sgn.reshape(H, W, -1)[..., 0]; sb = np.clip(cv2.GaussianBlur(sgn, (0, 0), 14 * s) * 2.2 + sgn, 0, 1)
    save(f'{LOOK}-{l}-b', half((bd * a).astype(np.float32)), 84); save(f'{LOOK}-{l}-l', li, 80); save(f'{LOOK}-{l}-m', half(np.dstack([a[..., 0], sb, sb * 0]).astype(np.float32)), 86)
    if comp is None: t = np.clip((ty + .1) / .4, 0, 1); comp = np.array(P['lo']) * (1 - t) + np.array(P['hi']) * t; comp = np.broadcast_to(comp, bd.shape).copy()
    comp = comp * (1 - a) + bd * a; comp = 1 - (1 - comp) * (1 - li)
if PREV: cv2.imwrite(PREV, (np.clip(comp, 0, 1)[..., ::-1] * 255).astype(np.uint8))
