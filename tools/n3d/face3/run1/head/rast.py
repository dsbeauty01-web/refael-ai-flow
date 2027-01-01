"""A small picture maker in plain numpy (no graphics card, no browser): triangles -> which triangle is seen in every pixel.
rast(P2, z, F, w, h): P2 = points in pixels (x right, y down), z = depth (bigger = nearer the eye), F = triangles.
Gives fid (h, w; -1 = nothing) and bary (h, w, 3). Used for: pictures for the landmark model, lifting 2D marks to 3D, and baking colours in UV space."""
import numpy as np


def rast(P2, z, F, w, h, chunk=400000):
    a, b, c = P2[F[:, 0]], P2[F[:, 1]], P2[F[:, 2]]
    lo = np.floor(np.minimum(np.minimum(a, b), c)).astype(np.int64); hi = np.ceil(np.maximum(np.maximum(a, b), c)).astype(np.int64)
    lo = np.maximum(lo, 0); hi[:, 0] = np.minimum(hi[:, 0], w - 1); hi[:, 1] = np.minimum(hi[:, 1], h - 1)
    ext = hi - lo + 1; ok = (ext > 0).all(1); den = (b[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 1] - c[:, 1]); ok &= np.abs(den) > 1e-12
    zb = np.full(h * w, -np.inf); fid = np.full(h * w, -1, np.int64); bar = np.zeros((h * w, 3), np.float32)
    idx = np.where(ok)[0]; size = ext[idx].max(1); bounds = [0, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 1 << 30]
    for k in range(len(bounds) - 1):
        T = idx[(size > bounds[k]) & (size <= bounds[k + 1])]
        if not len(T): continue
        n = int(ext[T].max()); step = max(1, chunk // (n * n))
        for s in range(0, len(T), step):
            t = T[s:s + step]; gx, gy = np.meshgrid(np.arange(n), np.arange(n)); px = lo[t, 0][:, None] + gx.ravel()[None]; py = lo[t, 1][:, None] + gy.ravel()[None]
            inb = (px <= hi[t, 0][:, None]) & (py <= hi[t, 1][:, None]); x = px + .0; y = py + .0
            A, B, C, D = a[t], b[t], c[t], den[t]
            l0 = ((B[:, 1] - C[:, 1])[:, None] * (x - C[:, 0][:, None]) + (C[:, 0] - B[:, 0])[:, None] * (y - C[:, 1][:, None])) / D[:, None]
            l1 = ((C[:, 1] - A[:, 1])[:, None] * (x - C[:, 0][:, None]) + (A[:, 0] - C[:, 0])[:, None] * (y - C[:, 1][:, None])) / D[:, None]; l2 = 1 - l0 - l1
            e = -1e-6; m = inb & (l0 >= e) & (l1 >= e) & (l2 >= e)
            if not m.any(): continue
            ti, pi = np.where(m); zz = l0[m] * z[F[t[ti], 0]] + l1[m] * z[F[t[ti], 1]] + l2[m] * z[F[t[ti], 2]]; pix = py[m] * w + px[m]
            o = np.argsort(zz, kind='stable'); pix = pix[o]; zz = zz[o]; win = zz > zb[pix]; pix = pix[win]; o = o[win]; zz = zz[win]   # far to near: the last write wins
            zb[pix] = zz; fid[pix] = t[ti[o]]; bar[pix] = np.stack([l0[m][o], l1[m][o], l2[m][o]], 1)
    return fid.reshape(h, w), bar.reshape(h, w, 3), zb.reshape(h, w)


def tex(img, uv):
    """colours of a picture (h, w, c; float) at uv (n, 2; v up as in glTF: v = 0 is the TOP row), bilinear"""
    h, w = img.shape[:2]; x = np.clip(uv[:, 0] * w - .5, 0, w - 1.001); y = np.clip(uv[:, 1] * h - .5, 0, h - 1.001); x0 = x.astype(int); y0 = y.astype(int); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (img[y0, x0] * (1 - fx) + img[y0, x0 + 1] * fx) * (1 - fy) + (img[y0 + 1, x0] * (1 - fx) + img[y0 + 1, x0 + 1] * fx) * fy


def view(P, F, R, w, h, scale=None, centre=None, pad=1.08):
    """orthographic look: R (3x3) turns the room so that the eye looks along -z. Returns P2 (pixels), depth, and (scale, centre) to reuse"""
    Q = P @ R.T
    if centre is None: centre = (Q.min(0) + Q.max(0)) / 2
    if scale is None: scale = min(w, h) / ((Q.max(0) - Q.min(0))[:2].max() * pad)
    P2 = np.stack([(Q[:, 0] - centre[0]) * scale + w / 2, -(Q[:, 1] - centre[1]) * scale + h / 2], 1); return P2, Q[:, 2], (scale, centre)


def shade(fid, bar, F, col=None, uv=None, img=None, N=None, bg=(.55, .55, .55)):
    """a picture from rast(): per point colours, or a picture through uv; soft light from the normals when N is given"""
    h, w = fid.shape; out = np.tile(np.asarray(bg, np.float32), (h, w, 1)); m = fid >= 0; f = F[fid[m]]; b = bar[m]
    if img is not None: c = tex(img, (uv[f] * b[:, :, None]).sum(1))[:, :3]
    elif col is not None: c = (col[f] * b[:, :, None]).sum(1)
    else: c = np.full((m.sum(), 3), .7)
    if N is not None: n = (N[f] * b[:, :, None]).sum(1); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]; c = c * (.45 + .55 * np.clip(n @ np.array([-.3, .4, .87]), 0, 1))[:, None]
    out[m] = c; return out


def rotY(a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rotX(a): c, s = np.cos(a), np.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def rotZ(a): c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def vnormals(P, F):
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, F[:, k], fn)
    return N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]
