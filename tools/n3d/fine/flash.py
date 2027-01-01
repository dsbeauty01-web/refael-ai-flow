"""Flashes of the picture: python3 flash.py DIR FPS. A flash = a pair of opposite changes of 10 percent of full light or more (the darker one under .8), counted on a grid of 24 x 40 fields. Prints the share of fields that flash more than 3 times in any second, and the whole picture's own count"""
import sys, glob, numpy as np, cv2
F = sorted(glob.glob(sys.argv[1] + '/*.jpg')); fps = float(sys.argv[2]); A = np.stack([cv2.resize(cv2.imread(f), (24, 40), interpolation=cv2.INTER_AREA).astype(np.float32) / 255 for f in F]); L = ((A / 1.0) ** 2.2 * np.array([.0722, .7152, .2126])).sum(3); L = np.concatenate([L.reshape(len(F), -1), L.mean((1, 2))[:, None]], 1)
ev = np.zeros_like(L)
for j in range(L.shape[1]):
    ref = L[0, j]; d = 0
    for i in range(1, len(L)):
        x = L[i, j]
        if d >= 0 and x < ref - .1 and min(x, ref) < .8: ev[i, j] = 1; d = -1; ref = x
        elif d <= 0 and x > ref + .1 and min(x, ref) < .8: ev[i, j] = 1; d = 1; ref = x
        elif d > 0: ref = max(ref, x)
        elif d < 0: ref = min(ref, x)
w = int(fps); c = np.array([ev[i:i + w].sum(0) / 2 for i in range(max(1, len(ev) - w))]); print('frames', len(F), 'worst share of fields over 3 a second: %.1f%%' % (100 * (c[:, :-1] > 3).mean(1).max()), 'whole picture worst second: %.1f' % c[:, -1].max())
