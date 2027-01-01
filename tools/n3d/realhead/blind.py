"""Pictures for a helper who knows nothing: python3 blind.py OUTDIR CFG_NEW CFG_TODAY TARGET SEED : A and B in an order drawn by SEED (written to OUTDIR/../key_SEED.txt, outside the folder the helper sees)."""
import sys, os, random, numpy as np
from PIL import Image, ImageDraw, ImageFont
D, N, O, TG, seed = sys.argv[1:6]; os.makedirs(D, exist_ok=True); T = os.environ.get('W', '/dev/shm/w/')+'tmp/'; random.seed(seed); flip = random.random() < .5; A, B = (N, O) if flip else (O, N); open(D.rstrip('/')+'_key.txt', 'w').write('A=%s B=%s' % (A, B)); S = 760; L = lambda c, k: Image.open(f'{T}st_{c}_{k}.png').convert('RGB').resize((S, S), 1); tg = Image.open(TG).convert('RGB').crop((215, 95, 815, 695)).resize((S, S), 3); f = ImageFont.load_default(34)
def row(k, out):
    im = Image.new('RGB', (3*S, S)); [im.paste(p, (i*S, 0)) for i, p in enumerate((L(A, k), L(B, k), tg))]; d = ImageDraw.Draw(im); [d.text((i*S+12, 8), t, font=f, fill='white', stroke_width=3, stroke_fill='black') for i, t in enumerate(('A', 'B', 'the picture'))]; im.save(D+'/'+out, quality=92)
row('rest', '1_face_at_rest.jpg'); row('q', '2_three_quarter.jpg'); row('blink', '3_eyes_closed.jpg'); row('aa', '4_saying_aa.jpg'); row('oo', '5_saying_oo.jpg'); row('smile', '6_big_smile.jpg')
