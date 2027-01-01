"""Shared by the steps: folders, the generated head, the star-shaped map of her face (every direction from a point C high inside the head meets the skin once), the camera of the approved picture."""
import sys, os
sys.path.append(os.environ.get('BL', '/dev/shm/w/bl')); H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); sys.path.insert(0, H+'/../face3/run1/head')
import numpy as np, json, cv2
from PIL import Image
from scipy import ndimage as ndi
from rast import rast, tex, shade, vnormals, rotX, rotY
W = os.environ.get('W', '/dev/shm/w/'); RH = W+'rh/'; NG = 1400
C = np.array([0, 1.185, -.008]); TILT = np.radians(16); AMAX = np.radians(128)   # the middle of the map looks a little down
EC = np.array([[.0357, 1.178, .0502], [-.0357, 1.178, .0502]]); RAD = .0238
RX = rotX(TILT)    # her space -> map space: map's forward is her forward turned down
def d2m(d):        # directions (n,3) -> map (n,2) in [-1,1]
    q = d@RX.T; q = q/np.linalg.norm(q, axis=1)[:, None]; a = np.arccos(np.clip(q[:, 2], -1, 1)); s = np.maximum(np.hypot(q[:, 0], q[:, 1]), 1e-12); return np.stack([q[:, 0]/s, q[:, 1]/s], 1)*(a/AMAX)[:, None]
def m2d(m):
    l = np.hypot(m[:, 0], m[:, 1]); a = l*AMAX; k = np.where(l > 1e-9, np.sin(a)/np.maximum(l, 1e-9), AMAX); return np.stack([m[:, 0]*k, m[:, 1]*k, np.cos(a)], 1)@RX
g2m = lambda p: np.stack([p[:, 0]/NG*2-1, 1-p[:, 1]/NG*2], 1)     # map pixel (centre = +.5) -> map
m2g = lambda m: np.stack([(m[:, 0]+1)/2*NG, (1-m[:, 1])/2*NG], 1)
def samp(img, g, order=1): return ndi.map_coordinates(img, [g[:, 1]-.5, g[:, 0]-.5], order=order, mode='nearest') if img.ndim == 2 else np.stack([samp(img[..., k], g, order) for k in range(img.shape[2])], 1)
_al = json.load(open(H+'/../face3/run1/align.json')); AS, AR, AT = _al['s'], np.array(_al['R']), np.array(_al['t'])
def cam(X):        # her metres -> pixel (900) of the plain look of the generated head (12 degrees, the size of the picture)
    p = (X-AT)@AR/AS; x, y, z = -p[:, 2], p[:, 1]-.13, p[:, 0]; k = 450/np.tan(np.radians(6))/(.21/np.tan(np.radians(6))-z); return np.stack([450+x*k, 450-y*k], 1)
CAMP = (np.array([.21/np.tan(np.radians(6)), .13, 0])*AS)@AR.T+AT
sm = lambda x: (lambda t: t*t*(3-2*t))(np.clip(x, 0, 1))
save = lambda a, f, q=88: Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8)).save(f, quality=q)
def ray(px):       # view pixel -> direction in her space (from CAMP)
    t = np.tan(np.radians(6)); x = (px[:, 0]-450)/450*t; y = -(px[:, 1]-450)/450*t; d = np.stack([-np.ones(len(px)), y, -x], 1)@AR.T; return d/np.linalg.norm(d, axis=1)[:, None]
def sphere(px, e, R):
    d = ray(px); o = CAMP-e; b = d@o; q = b*b-(o@o-R*R); return CAMP+d*(-b-np.sqrt(np.maximum(q, 0)))[:, None]
class Pic:         # picture pixels <-> view pixels
    def __init__(s):
        from scipy.interpolate import RBFInterpolator
        m = np.load(RH+'marks.npz'); s.m = m; s.A = m['A']; LV, LP = m['LV'][:468], m['LP'][:468]; skip = np.zeros(468, bool); skip[[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246,263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466]] = True
        a = LP@s.A[:, :2].T+s.A[:, 2]; k = ~skip; s.k = k; s.f = RBFInterpolator(a[k]/100, (LV-a)[k], smoothing=.4, kernel='linear'); s.g = RBFInterpolator(LV[k]/100, (a-LV)[k], smoothing=.4, kernel='linear')
    def lin(s, p): return p@s.A[:, :2].T+s.A[:, 2]
    def p2v(s, p, w=1.): a = s.lin(p); return a+s.f(a/100)*w
    def v2p(s, v, w=1.): a = v+s.g(v/100)*w; return (a-s.A[:, 2])@np.linalg.inv(s.A[:, :2]).T
