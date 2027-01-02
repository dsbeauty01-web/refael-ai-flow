"""python3 strands.py OUT.webp : the picture of hair for the strand cards, drawn hair by hair (our own, nothing generated). Four strips side by side: full lock, middle lock, thin wisp, single flying hairs. R = light of the hair, G = how solid, B = place in the lock (root 0, tip 1)."""
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
rng = np.random.default_rng(7); S = 3; W, H = 192, 768; tiles = []
def strip(n, spread, thick, soft_side, tip, wob, lo):
    w, h = W*S, H*S; L = Image.new('F', (w, h), 0); A = Image.new('L', (w, h), 0); dl, da = ImageDraw.Draw(L), ImageDraw.Draw(A)
    order = np.argsort(rng.random(n)); xs = (np.linspace(-1, 1, n) + rng.normal(0, .5/n**.5*.5, n))[order]; yy = np.linspace(0, 1, 60)
    for i, x0 in enumerate(xs):
        x0 = np.clip(x0, -1, 1); edge = abs(x0); end = tip + (1-tip)*rng.random()**1.3*(1-.35*edge); start = 0 if rng.random() < .75 else rng.random()*.25
        conv = 1 - .55*np.clip((yy-.45)/.55, 0, 1)**1.6*rng.uniform(.4, 1.1)            # hairs come together to the tip
        root = .80 + .20*np.clip(yy/.15, 0, 1)
        x = x0*spread*conv*root + wob*np.sin(yy*rng.uniform(3, 8)+rng.random()*6.3)*(.25+yy)*rng.uniform(.3, 1) + rng.normal(0, .06)*np.clip((yy-.5)*2, 0, 1)**2
        px = (x*.5+.5)*w; py = yy*h; v = rng.uniform(lo, 1)**1.2; t = thick*rng.uniform(.6, 1.35)*S
        for k in range(len(yy)-1):
            m = (yy[k]+yy[k+1])/2
            if m < start or m > end: continue
            tw = t*np.clip((end-m)/(end*.45), .12, 1)*np.clip((m-start)/.06+.25, .25, 1)
            dl.line([(px[k], py[k]), (px[k+1], py[k+1])], fill=float(255*v), width=max(1, int(round(tw)))); da.line([(px[k], py[k]), (px[k+1], py[k+1])], fill=255, width=max(1, int(round(tw))))
    a = np.asarray(A.resize((W, H), Image.BOX), float)/255; l = np.asarray(L.resize((W, H), Image.BOX), float)/255/np.maximum(a, .02)
    ed = np.abs(np.linspace(-1, 1, W))[None]; a = a*np.clip((1-ed)/soft_side, 0, 1)
    # colour goes on under the see-through places, so no dark seams appear when the picture gets small
    La = Image.fromarray((np.clip(l*a, 0, 1)*255).astype('u1')); Aa = Image.fromarray((a*255).astype('u1')); num = np.zeros_like(a); den = np.zeros_like(a)
    for r in (0, 2, 6, 18): num += .2**np.log1p(r)*np.asarray(La.filter(ImageFilter.GaussianBlur(r)), float)/255; den += .2**np.log1p(r)*np.asarray(Aa.filter(ImageFilter.GaussianBlur(r)), float)/255
    l = np.where(a > .6, l, num/np.maximum(den, 1e-4)); return np.clip(l, 0, 1), a
for a in [(135, .84, 1.75, .10, .55, .035, .22), (62, .80, 1.7, .10, .50, .06, .25), (30, .62, 1.55, .08, .55, .10, .35), (9, .80, 1.25, .05, .45, .20, .5)]: tiles.append(strip(*a))
L = np.hstack([t[0] for t in tiles]); A = np.hstack([t[1] for t in tiles]); V = np.repeat(np.linspace(0, 1, H)[:, None], L.shape[1], 1)
Image.fromarray((np.dstack([L, A, V])*255).astype('u1')).save(sys.argv[1], quality=80, method=6)
im = Image.fromarray((np.dstack([L*A]*3)*255).astype('u1')); im.save('/dev/shm/w/tmp/strands.png')
