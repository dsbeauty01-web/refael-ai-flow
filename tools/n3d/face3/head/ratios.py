"""[round 3] three face ratios from the landmark model on pictures: python3 ratios.py name=PICTURE ...  (front page renders and the target picture crop; the target is a 3/4 view, so its numbers are rough)"""
import sys, numpy as np
sys.path.insert(0, '/dev/shm/f3/head'); import lm
from PIL import Image
for a in sys.argv[1:]:
    n, f = a.split('='); im = np.asarray(Image.open(f).convert('RGB'), np.float32) / 255; L = lm.detect(im)
    if L is None: print(n, 'no face found'); continue
    ax = L[152] - L[10]; H = np.linalg.norm(ax); ax /= H; side = np.array([-ax[1], ax[0]]); eye = L[[33, 133, 362, 263]].mean(0); ew = (abs((L[33] - L[133]) @ side) + abs((L[362] - L[263]) @ side)) / 2; fw = abs((L[234] - L[454]) @ side); lip = (L[13] + L[14]) / 2
    ec_ = (L[152] - eye) @ ax; print('%-8s eye width / face width %.3f   eye line height (eye to chin / brow top to chin) %.3f   chin length (lip line to chin / eye to chin) %.3f   eye to chin / face width %.3f' % (n, ew / fw, ec_ / H, ((L[152] - lip) @ ax) / ec_, ec_ / fw))
