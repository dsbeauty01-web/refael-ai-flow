"""RIOWRAP small tools: generated mesh, flat looks at it, marks from the picture lifted onto it."""
import numpy as np, json
from PIL import Image, ImageDraw
from scipy import ndimage
def vnormals(V, F):
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, F[:, k], fn)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
def splat(V, N, s, tx, ty, size, col=None, light=(-.4, .5, .75), R=None):
    """flat look along -z (after turning by R): every point a dot, nearest wins; returns picture (h,w,3 uint8) and depth"""
    W, H = size; P = V @ R.T if R is not None else V; Nn = N @ R.T if R is not None else N; x = np.round(tx + s * P[:, 0]).astype(int); y = np.round(ty - s * P[:, 1]).astype(int); ok = (x >= 0) & (x < W) & (y >= 0) & (y < H) & (Nn[:, 2] > -.1); idx = y[ok] * W + x[ok]; z = P[ok, 2]
    o = np.argsort(z); zb = np.full(W * H, -9.); zb[idx[o]] = z[o]; win = np.full(W * H, -1); win[idx[o]] = np.where(ok)[0][o]
    L = np.array(light) / np.linalg.norm(light); sh = np.clip(Nn @ L, 0, 1) * .75 + .25; c = (np.ones((len(V), 3)) * .72 if col is None else col) * sh[:, None]
    img = np.zeros((W * H, 3)); m = win >= 0; img[m] = c[win[m]]; img = img.reshape(H, W, 3); m = m.reshape(H, W); zb = zb.reshape(H, W)
    for _ in range(2):   # fill pin holes
        d = ndimage.maximum_filter(zb, 3); hole = ~m & (d > -8); 
        for k in range(3): img[..., k][hole] = ndimage.maximum_filter(img[..., k], 3)[hole]
        zb[hole] = d[hole]; m |= hole
    img[~m] = .5; return (np.clip(img, 0, 1) * 255).astype(np.uint8), zb
def dense(V, F, N, k=5, col=None):
    """points spread over every triangle (for the flat look)"""
    b = np.array([(i / k, j / k, 1 - i / k - j / k) for i in range(k + 1) for j in range(k + 1 - i)]); P = np.einsum('bk,fkc->fbc', b, V[F]).reshape(-1, 3); Nn = np.einsum('bk,fkc->fbc', b, N[F]).reshape(-1, 3)
    return (P, Nn) if col is None else (P, Nn, np.einsum('bk,fkc->fbc', b, col[F]).reshape(-1, col.shape[1]))
class Gen:
    def __init__(s, d, which='work'):
        M = np.load(f'{d}/{which}.npz'); s.V = M['V'].astype(float); s.F = M['F'].astype(int)
        vol = np.einsum('ij,ij->i', s.V[s.F[:, 0]], np.cross(s.V[s.F[:, 1]], s.V[s.F[:, 2]])).sum()
        if vol < 0: s.F = s.F[:, ::-1].copy()
        s.N = vnormals(s.V, s.F); s.reg = json.load(open(d + '/reg2d.json')); s.d = d
    def px(s, X): r = s.reg; return np.c_[r['tx'] + r['s'] * X[:, 0], r['ty'] - r['s'] * X[:, 1]]          # gen space -> picture pixel (699x740 frame)
    def lift(s, U):
        """picture pixels (699 frame) -> the front-most place of the mesh under each"""
        r = s.reg; xy = np.c_[(U[:, 0] - r['tx']) / r['s'], (r['ty'] - U[:, 1]) / r['s']]; A, B, C = (s.V[s.F[:, k]] for k in range(3)); out = np.full((len(xy), 3), np.nan)
        den = (B[:, 1] - C[:, 1]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (A[:, 1] - C[:, 1]) + 1e-18
        for i, (x, y) in enumerate(xy):
            w0 = ((B[:, 1] - C[:, 1]) * (x - C[:, 0]) + (C[:, 0] - B[:, 0]) * (y - C[:, 1])) / den; w1 = ((C[:, 1] - A[:, 1]) * (x - C[:, 0]) + (A[:, 0] - C[:, 0]) * (y - C[:, 1])) / den; w2 = 1 - w0 - w1; inn = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            if inn.any(): z = w0[inn] * A[inn, 2] + w1[inn] * B[inn, 2] + w2[inn] * C[inn, 2]; out[i] = [x, y, z.max()]
        return out
