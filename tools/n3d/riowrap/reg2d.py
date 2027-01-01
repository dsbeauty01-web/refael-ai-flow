"""RIOWRAP: where the generated mesh lies in the target picture. Looks along -z at the mesh (flat, no perspective) and fits size and place so its outline covers the cut-out of the picture.
python reg2d.py DIR -> DIR/reg2d.json {s, tx, ty} : picture pixel (699x740 frame) = (tx + s*x, ty - s*y); overlay picture DIR/reg2d.png"""
import sys, json, numpy as np
from PIL import Image, ImageDraw
d = sys.argv[1]; M = np.load(d + '/work.npz'); V, F = M['V'].astype(float), M['F']
a = np.array(Image.open('/dev/shm/wrap/s1/in_cut.png'))[..., 3].astype(float) / 255; H, W = a.shape; yy = np.arange(H)[:, None]; tgt = a * np.clip((600 - yy) / 30.0, 0, 1) > .5
R = 800; U = np.c_[(V[:, 0] + 1.05) / 2.1 * R, (1.05 - V[:, 1]) / 2.1 * R]; im = Image.new('L', (R, R), 0); dr = ImageDraw.Draw(im)
for t in F: dr.polygon([tuple(U[k]) for k in t], fill=255)
def sil(p):
    s, tx, ty = p; k = 2.1 / R / s   # picture px -> mask px: mx = ((px-tx)/s + 1.05)/2.1*R
    return np.array(im.transform((W, H), Image.AFFINE, (k * R / 2.1, 0, (-tx / s + 1.05) / 2.1 * R, 0, k * R / 2.1, (ty / s * -1 + 1.05) / 2.1 * R) if False else (1 / s / 2.1 * R, 0, (1.05 - tx / s) / 2.1 * R, 0, 1 / s / 2.1 * R, (1.05 - ty / s) / 2.1 * R), Image.BILINEAR)) > 127
ys, xs = np.where(tgt); s0 = (xs.max() - xs.min()) / (V[:, 0].max() - V[:, 0].min()); p0 = [s0, xs.min() - s0 * V[:, 0].min(), ys.min() + s0 * V[:, 1].max()]
def cost(p):
    m = sil(p); rows = slice(0, 560); return -(m[rows] & tgt[rows]).sum() / ((m[rows] | tgt[rows]).sum() + 1)
best = (cost(p0), p0)
for it in range(4):
    b0 = best[1]
    for ds in np.linspace(-.08, .08, 9) / (it * 2 + 1):
        for dx in np.linspace(-16, 16, 9) / (it * 2 + 1):
            for dy in np.linspace(-16, 16, 9) / (it * 2 + 1):
                p = [b0[0] * (1 + ds), b0[1] + dx, b0[2] + dy]; c = cost(p)
                if c < best[0]: best = (c, p)
    print(it, best, flush=True)
p = best[1]; json.dump(dict(s=p[0], tx=p[1], ty=p[2], iou=-best[0]), open(d + '/reg2d.json', 'w'))
m = sil(p); o = np.array(Image.open('/dev/shm/wrap/s1/in_raw.png').convert('RGB')).astype(float); e = m ^ np.roll(m, 1, 0) | m ^ np.roll(m, 1, 1); o[e] = [255, 0, 255]; Image.fromarray(o.astype(np.uint8)).save(d + '/reg2d.png')
