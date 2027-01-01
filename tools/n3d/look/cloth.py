"""LOOK (n62): her trousers as in her approved picture: dark blue charcoal (not grey, not bright navy) with ONE clear lilac stripe that can be seen from the front.
python3 cloth.py OUTDIR   -> OUTDIR/tex_B_color2.png from tools/n3d/novawrap/body/data/tex_B_color2.webp (the clothes stage of lane n56)"""
import sys, os, numpy as np; from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); a = np.asarray(Image.open(H + '/../novawrap/body/data/tex_B_color2.webp').convert('RGB')).astype(np.float32); S = a.shape[0]; out = a.copy(); W = int(.684 * S)
leg = a[:, :W]; lum = leg.mean(2, keepdims=True); cloth = (lum[..., 0] < 95) & (leg[..., 2] - leg[..., 1] < 45)
tint = leg * np.array([.84, .93, 1.13]); out[:, :W][cloth] = tint[cloth]
# the stripe: a clean band, wider to the front (the pocket side), with a thin dark edge; the spots of the old one go
yy = np.arange(S); rng = np.random.default_rng(3); grain = np.asarray(Image.fromarray((rng.random((S, S)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32) / 127.5 - 1
for c in (.1000, .4420):
    x0, x1 = int((c - .0190) * S), int((c + .0115) * S); y0, y1 = int(.016 * S), int(.984 * S); e = max(2, S // 700)
    out[y0:y1, x0 - e * 2:x1 + e * 2] = np.array([34, 33, 50])
    g = grain[y0:y1, x0:x1, None]; u = np.linspace(-1, 1, x1 - x0)[None, :, None]; out[y0:y1, x0:x1] = np.array([172, 128, 226]) * (1 - .10 * u ** 4) * (1 + .10 * g)
os.makedirs(sys.argv[1], exist_ok=True); Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(sys.argv[1] + '/tex_B_color2.png')
