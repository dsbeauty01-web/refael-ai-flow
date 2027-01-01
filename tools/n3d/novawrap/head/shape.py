"""Shared maths of the wrap (no files): local turn and size change of the skin between two states, mirror on the welded skin."""
import numpy as np
from scipy.spatial import cKDTree


def local(M, Pa, Pb, k=28, sig=.004):
    """for every welded skin point: s (size change) and R (turn) that carry its surroundings (about 4 mm round it) in state Pa to state Pb"""
    t = cKDTree(Pa); d, j = t.query(Pa, k=k); w = np.exp(-(d / sig) ** 2); ea = Pa[j] - Pa[:, None]; eb = Pb[j] - Pb[:, None]
    C = np.einsum('ik,ika,ikb->iab', w, eb, ea); Na = M.wnormals(Pa); Nb = M.wnormals(Pb); la = np.sqrt((w * (ea ** 2).sum(2)).sum(1)); lb = np.sqrt((w * (eb ** 2).sum(2)).sum(1)); s = lb / np.maximum(la, 1e-12)
    C += (.05 * la * lb)[:, None, None] * Nb[:, :, None] * Na[:, None, :]   # a little of the surface direction, for flat places
    U, S, Vt = np.linalg.svd(C); dd = np.sign(np.linalg.det(U @ Vt)); U[:, :, 2] *= dd[:, None]; return s, U @ Vt


def carry(s, R, D): return s[:, None] * np.einsum('iab,ib->ia', R, D)


def mirror_w(M):
    """welded point -> its mirror twin (rest pose, x -> -x)"""
    t = cKDTree(M.Pw); d, j = t.query(M.Pw * [-1, 1, 1]); return j, d


def sym(X, j): return .5 * (X + X[j] * [-1, 1, 1])
def symd(D, j): return .5 * (D + D[j] * [-1, 1, 1])


def mirror_i(M, k=4):
    """for fields: the value at the mirrored place, blended from the nearest welded points (exact twin where there is one)"""
    jd = np.zeros((M.nw, 3)); np.add.at(jd, M.wi, M.old['jawOpen'][M.fs]); jd /= np.bincount(M.wi)[:, None]   # closed lips touch: a point of the lower lip must not borrow from the upper lip, so "near" also means "moves alike with the jaw"
    Q = np.c_[M.Pw, jd * .6]; t = cKDTree(Q); d, j = t.query(Q * [-1, 1, 1, -1, 1, 1], k=k); w = 1 / (d + 1e-5) ** 2; w[d[:, 0] < 2e-5, 1:] = 0; return j, w / w.sum(1)[:, None]


def symi(D, MI): j, w = MI; return .5 * (D + (D[j] * w[:, :, None]).sum(1) * [-1, 1, 1])


def arc(p):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; return d / d[-1]


def order_loop(M, l):
    """an open edge of the skin as a ring of welded points in order"""
    e = np.concatenate([M.Iw[:, [0, 1]], M.Iw[:, [1, 2]], M.Iw[:, [2, 0]]]); u, c = np.unique(np.sort(e, 1), axis=0, return_counts=True); be = u[c == 1]; nb = {int(a): [] for a in l}
    for a, b in be:
        if int(a) in nb and int(b) in nb: nb[int(a)].append(int(b)); nb[int(b)].append(int(a))
    o = [int(l[0])]; prev = None
    while True:
        nx = [b for b in nb[o[-1]] if b != prev]; prev = o[-1]
        if not nx or nx[0] == o[0]: break
        o.append(nx[0])
    return np.array(o)


def split(q):
    """ring of points -> (upper arc, lower arc) as index lists, both from the inner corner (small |x|) to the outer corner"""
    a, b = np.abs(q[:, 0]).argmin(), np.abs(q[:, 0]).argmax(); n = len(q); r1 = np.arange(a, a + (b - a) % n + 1) % n; r2 = np.arange(a, a - (a - b) % n - 1, -1) % n
    return (r1, r2) if q[r1, 1].mean() > q[r2, 1].mean() else (r2, r1)
