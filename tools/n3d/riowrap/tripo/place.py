"""RIOWRAP, bought head: put the head into Rio's metres and UN-TILT it. python3 place.py  -> $W/tripoR/ (fullR.npz with colours, worksR.npz, align.json, marks.json)
Marks read by eye on the flat front view (v_front.png of the first look): eye corners, nose wings, nose tip and base, ear tops and lobes, mouth corners. They are lifted onto the mesh by the depth of that view,
then one turn + size + shift takes them onto the same marks of Rio's own head (his face posed with the look of the picture). The turn found this way IS the un-tilting: the generated head sits tilted and turned as in the picture, Rio's head stands straight.
After that the skin itself pulls the placing tighter (nearest places, a few rounds, still only turn + size + shift)."""
import sys, os, json, numpy as np
H_ = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(H_); sys.path[:0] = [H_, UP, os.path.join(UP, '../riohead')]
from tlib import *; import head as RH
from scipy.spatial import cKDTree
import fast_simplification as fs
W = os.environ.get('W', '/dev/shm/wrap/'); O = W + 'tripoR/'; os.makedirs(O, exist_ok=True)
MARKS = dict(Ro=(451.5, 517.5), Ri=(577.5, 585), Li=(670, 627.5), Lo=(767.5, 670), nR=(557, 657), nL=(672, 700), tip=(635, 670), nb=(625, 712), earTR=(275, 455), earBR=(307, 657), earTL=(790, 680), earBL=(700, 837), mR=(454, 675), mL=(652, 782))
LOOK = {"smirk": 1, "mouthSmileRight": .45, "cheekSquintRight": .2, "browInnerUp": .5}
def simil(A, B):
    """turn, size, shift that take points A onto B"""
    ca, cb = A.mean(0), B.mean(0); U, S, Vt = np.linalg.svd((B - cb).T @ (A - ca)); D = np.diag([1, 1, np.sign(np.linalg.det(U @ Vt))]); R = U @ D @ Vt; s = (S * np.diag(D)).sum() / ((A - ca) ** 2).sum(); return s, R, cb - s * R @ ca
if __name__ == '__main__':
    V, F, C, uv, tex = load(); N = vnormals(V, F); pv = json.load(open(W + 'tripo/v_front.json')); zb = np.load(W + 'tripo/z_front.npy'); R0 = np.array(pv['R']); g = {}
    for k, (x, y) in MARKS.items():
        w = zb[int(y) - 3:int(y) + 4, int(x) - 3:int(x) + 4]; w = w[w > -8]; g[k] = R0.T @ np.array([(x - pv['tx']) / pv['s'], (pv['ty'] - y) / pv['s'], np.percentile(w, 70)])
    H = RH.Head(W + 'm'); Pe = H.expr(LOOK); ix = H.ix; rigid = [k for k in MARKS if k not in ('mR', 'mL')]
    A = np.array([g[k] for k in rigid]); B = np.array([Pe[ix[k]] for k in rigid]); s, R, t = simil(A, B); res = np.linalg.norm(s * A @ R.T + t - B, axis=1) * 1000; print('marks after turn + size + shift: off by %.1f mm on average;' % res.mean(), {k: round(float(r), 1) for k, r in zip(rigid, res)})
    # the skin pulls it tighter: Rio's face points (no scalp, no neck, no eyes, no mouth) against the nearest skin of the bought head
    skinc = (C[:, 0] > C[:, 2] + .12) & (C[:, 0] > .35)       # skin is warm and light; hair, brows and cloth are not
    eye = np.minimum(np.linalg.norm(Pe - H.pts['eyeL'], axis=1), np.linalg.norm(Pe - H.pts['eyeR'], axis=1)) < H.ball * 1.5; face = (H.hw > .55) & (Pe[:, 1] > 1.0) & (Pe[:, 1] < 1.15) & (Pe[:, 2] > .0) & ~eye; fi = np.where(face)[0][::3]
    for it in range(12):
        X = s * V @ R.T + t; tr = cKDTree(X[skinc]); d, j = tr.query(Pe[fi]); ok = d < (.02 if it < 4 else .01); s2, R2, t2 = simil(X[skinc][j[ok]], Pe[fi][ok]); s, R, t = s2 * s, R2 @ R, s2 * R2 @ t + t2
    X = s * V @ R.T + t; d, j = cKDTree(X[skinc]).query(Pe[fi]); print('skin after the placing: %d of %d face points have skin within 10 mm, off by %.2f mm on average; size factor %.4f' % ((d < .01).sum(), len(fi), d[d < .01].mean() * 1000, s))
    fw = R @ R0.T @ np.array([0, 0, 1.]); yaw = np.degrees(np.arctan2(fw[0], fw[2])); pitch = np.degrees(np.arcsin(fw[1])); print('the picture looks at his head from yaw %.1f, pitch %.1f degrees (rio-head had chosen -24)' % (yaw, pitch))
    if np.linalg.det(R) < 0: print('MIRRORED: stop'); sys.exit(1)
    Nr = N @ R.T; np.savez(O + 'fullR.npz', V=X.astype(np.float32), F=F.astype(np.int32), C=C.astype(np.float32), N=Nr.astype(np.float32))
    v2, f2 = fs.simplify(X.astype(np.float32), F.astype(np.int32), target_count=150000); _, jj = cKDTree(X).query(v2); np.savez(O + 'worksR.npz', V=v2, F=f2, C=C[jj].astype(np.float32))
    marks = {k: (s * R @ v + t).tolist() for k, v in g.items()}; json.dump(marks, open(O + 'marks.json', 'w')); json.dump(dict(s=float(s), R=R.tolist(), t=t.tolist(), view_yaw=float(yaw), view_pitch=float(pitch), view_axis=fw.tolist()), open(O + 'align.json', 'w')); print('wrote', O)
