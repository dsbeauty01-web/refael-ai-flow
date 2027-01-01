"""The strip that counts. python3 strip.py OUT.jpg TARGET.png CFG_NEW [CFG_TODAY] : pictures from the REAL page (film=1, px=3, hair=0) of today | new, and the approved picture cut so that the eyes and chin lie on the same place. Also prints the measured proportions against the picture."""
import sys, os, json, subprocess, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import facelm
from PIL import Image, ImageDraw, ImageFont
W = os.environ.get('W', '/dev/shm/w/'); T = W+'tmp/'; OUT, TG, NEW = sys.argv[1:4]; OLD = sys.argv[4] if len(sys.argv) > 4 else 'nova-star'; PORT = int(os.environ.get('PORT', 8978)); S = 900
V = dict(rest=({}, 0), q=({}, 35), blink=(dict(eyeBlinkLeft=1, eyeBlinkRight=1), 0), aa=(dict(viseme_aa=.85), 0), oo=(dict(viseme_O=.55, viseme_U=.45), 0), smile=(dict(smileOpen=.85, mouthSmileLeft=.15, mouthSmileRight=.15), 0)); J = []
for c in (OLD, NEW):
    for k, (f, y) in V.items(): J.append(dict(cfg=c, port=PORT, extra='&px=3&bot=1&voice=off&hair=0', size=[S, S], stills=[0], pre=1.5, init='window.REALHEAD&&(REALHEAD.free=1)', out=f'{T}st_{c}_{k}.png', face=f, cam=dict(fov=12, h=.33, y=.012, face=1, yaw=y, pitch=float(os.environ.get('PITCH', 0)), eyes=[y*.5, 0] if y else [0, 0])))
if not os.environ.get('NOSHOT'): json.dump(J, open(T+'st.json', 'w')); subprocess.run(['node', os.path.dirname(os.path.abspath(__file__))+'/shot.cjs', T+'st.json'], check=True)
L = lambda f: facelm.load(f); tg = L(TG); lt = facelm.detect(tg); K = [33, 133, 362, 263, 1, 152, 168]
def fit(im, ref):      # turn and size only
    l = facelm.detect(im); A, _ = cv2.estimateAffinePartial2D(l[K].astype(np.float32), ref[K].astype(np.float32)); return cv2.warpAffine(im, A, (S, S), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
new = L(f'{T}st_{NEW}_rest.png'); ln = facelm.detect(new); A, _ = cv2.estimateAffinePartial2D(lt[K].astype(np.float32), ln[K].astype(np.float32)); pic = cv2.warpAffine(tg, A, (S, S), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); rows = []; font = lambda s: ImageFont.load_default(s)
for k in V: o, n = L(f'{T}st_{OLD}_{k}.png'), L(f'{T}st_{NEW}_{k}.png'); rows.append(np.concatenate([fit(o, ln) if k == 'rest' else o, n, pic], 1))
def label(a, names): im = Image.fromarray(a); d = ImageDraw.Draw(im); [d.text((i*S+14, 8), t, font=font(34), fill=(255, 255, 255), stroke_width=3, stroke_fill=(40, 20, 70)) for i, t in enumerate(names)]; return np.asarray(im)
nm = ['today', 'new', 'approved picture']; rows[0] = label(rows[0], nm); Image.fromarray(rows[0]).resize((1800, 600), 1).save(OUT, quality=92); h = Image.fromarray(np.concatenate(rows, 0)); h.resize((1500, 500*len(rows)), 1).save(OUT.replace('.jpg', '_all.jpg'), quality=90)
c = np.zeros((2*S, 3*S, 3), np.uint8); ks = list(V); 
for i, k in enumerate(ks): c[i//3*S:(i//3+1)*S, i % 3*S:(i % 3+1)*S] = L(f'{T}st_{NEW}_{k}.png')
Image.fromarray(c).resize((1800, 1200), 1).save(OUT.replace('.jpg', '_new.jpg'), quality=90); z = np.s_[int(S*.36):int(S*.80), int(S*.18):int(S*.82)]; Image.fromarray(np.concatenate([new[z], pic[z]], 1)).save(OUT.replace('.jpg', '_close.jpg'), quality=92)
print('new against the picture, percent:', ' '.join('%s %+.1f' % kv for kv in facelm.compare(new, tg).items()))
