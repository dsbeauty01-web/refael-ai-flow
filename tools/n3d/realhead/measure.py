"""Numbers: (1) how far the new skin lies from the skin of the generated head (mm), only where the generated head shows clean skin and outside the lids and lips. (2) python3 measure.py PAGE.png TARGET.png : her proportions against the picture, the mean of 24 readings (the picture turned, moved and resized a little each time), because one reading of the face marks swings by 5 percent."""
from rc import *
import trimesh, facelm
if len(sys.argv) < 2:
    raw = np.load(RH+'raw.npz'); m = np.load(RH+'mesh.npz'); z = np.load(RH+'surf.npz'); P = m['P'][m['part'] == 0]; g = m2g(d2m(P-C)); k = samp(ndi.binary_erosion(z['known'], iterations=4).astype(float), g) > .9; lip = np.min(np.linalg.norm(P[:, None]-m['P'][m['lipup']][None], axis=2), 1); k &= lip > .006; k &= P[:, 1] > 1.075
    T = trimesh.Trimesh(raw['Xw'], raw['Fw'], process=False); d = np.concatenate([trimesh.proximity.closest_point(T, P[k][i:i+1500])[1] for i in range(0, k.sum(), 1500)])*1e3; print('points on clean skin', k.sum(), ' mm from the generated surface: mean %.3f  95 of 100 under %.3f  worst %.3f' % (d.mean(), np.percentile(d, 95), d.max())); sys.exit()
rng = np.random.default_rng(1)
def mean(f):
    a = facelm.load(f); h, w = a.shape[:2]; out = []
    for i in range(24):
        M = cv2.getRotationMatrix2D((w/2, h/2), rng.uniform(-4, 4), rng.uniform(.85, 1.2)); M[:, 2] += rng.uniform(-20, 20, 2); L = facelm.detect(cv2.warpAffine(a, M, (w, h), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE))
        if L is not None: out.append(facelm.props(L))
    return {k: np.mean([o[k] for o in out]) for k in out[0]}
B = mean(sys.argv[-1])
for f in sys.argv[1:-1]: A = mean(f); print(os.path.basename(f), ' '.join('%s %+.1f' % (k, (A[k]/B[k]-1)*100) for k in A))
