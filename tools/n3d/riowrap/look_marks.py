import sys, numpy as np
sys.path.insert(0, '/dev/shm/wrap/w'); sys.path.insert(0, '/home/claude/refael-ai-flow/tools/n3d/riohead')
from lib import *; import marks as K
d = sys.argv[1]; G = Gen(d, 'work'); r = G.reg; img, zb = splat(*dense(G.V, G.F, G.N), r['s'], r['tx'], r['ty'], (699, 740)); im = Image.fromarray(img); dr = ImageDraw.Draw(im)
def line(L, c, close=False):
    L = [tuple(np.array(p, float) / 2) for p in L]; dr.line(L + ([L[0]] if close else []), fill=c, width=1)
for E in (K.EYE_R, K.EYE_L): line(E['up'], (255, 0, 0)); line(E['lo'], (255, 0, 0)); x, y, a, b = E['iris']; dr.ellipse([(x - a) / 2, (y - b) / 2, (x + a) / 2, (y + b) / 2], outline=(255, 160, 0))
for B in (K.BROW_R, K.BROW_L): line(B['top'], (0, 200, 0)); line(B['bot'], (0, 200, 0))
M = K.MOUTH; line(M['upTop'], (0, 120, 255)); line(M['loBot'], (0, 120, 255)); line(M['upIn'], (0, 200, 255)); line(M['loIn'], (0, 200, 255)); line(K.JAW, (255, 0, 255)); line(K.EAR_R, (255, 255, 0)); line(K.EAR_L, (255, 255, 0))
for k, v in K.NOSE.items():
    for p in v: dr.ellipse([p[0] / 2 - 2, p[1] / 2 - 2, p[0] / 2 + 2, p[1] / 2 + 2], outline=(255, 255, 255))
t = Image.open('/dev/shm/wrap/s1/in_raw.png').convert('RGB'); o = Image.new('RGB', (1398, 740)); o.paste(im, (0, 0)); o.paste(t, (699, 0)); o.save(d + '/look_marks.png')
