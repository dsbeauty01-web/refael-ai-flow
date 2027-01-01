"""How light and how warm her skin is on the page against the picture, place by place. python3 tone.py PAGE.png TARGET.png [OUT.npy] : both laid on each other by the face marks; prints picture / page per region (sRGB) and can write a broad correction on the skin map (used by f_paint.py)."""
from rc import *
import facelm
a, b = facelm.load(sys.argv[1]), facelm.load(sys.argv[2]); A, B = facelm.detect(a)[:468], facelm.detect(b)[:468]
from scipy.interpolate import RBFInterpolator
f = RBFInterpolator(A/1000, B/1000, smoothing=1e-5, kernel='linear'); H, W_ = a.shape[:2]; gy, gx = np.mgrid[0:H+1:10, 0:W_+1:10]; g = (f(np.stack([gx.ravel(), gy.ravel()], 1)/1000)*1000).reshape(*gx.shape, 2); yy, xx = np.mgrid[0:H, 0:W_]; m = [ndi.map_coordinates(g[..., k], [yy/10, xx/10], order=1).astype(np.float32) for k in (0, 1)]; p = cv2.remap(b, m[0], m[1], cv2.INTER_LINEAR)
R = dict(forehead=[151, 108, 337, 9], left_cheek=[330, 425, 411, 280], right_cheek=[101, 205, 187, 50], nose=[4, 5, 1, 195], chin=[199, 175, 428, 208], jaw_l=[364, 394, 430, 434], jaw_r=[135, 169, 210, 214], under_eye_l=[347, 348, 349], under_eye_r=[118, 119, 120], lips=[17, 314, 84, 16], lid_l=[443, 442, 444], lid_r=[223, 222, 224])
for k, v in R.items():
    c = A[v].mean(0); s = 12; w = np.s_[int(c[1])-s:int(c[1])+s, int(c[0])-s:int(c[0])+s]; x, y = np.median(a[w].reshape(-1, 3), 0), np.median(p[w].reshape(-1, 3), 0); print('%-12s page %s picture %s ratio %s' % (k, x.astype(int), y.astype(int), (y/x).round(2)))
