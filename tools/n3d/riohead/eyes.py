"""RIO-HEAD: eye opening from the target's lid lines, new eyeballs, lash lines and brows. Used by head.py."""
import numpy as np
from scipy.spatial import cKDTree
from geo import *
import marks as K
SC = 384 / 1398.

def chains(H, sd):
    """the ring of the eye opening as two lines from the outer to the inner corner: upper lid, lower lid (point numbers)"""
    l = list(H.ix[sd + 'loop']); a = l.index(H.ix[sd + 'o']); l = l[a:] + l[:a]; b = l.index(H.ix[sd + 'i']); c1 = l[:b + 1]; c2 = [l[0]] + l[:b - 1:-1]; P = H.m['Face']['P']
    return (c1, c2) if P[c1, 1].mean() > P[c2, 1].mean() else (c2, c1)

def along(L, t):
    L = np.asarray(L, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; s /= s[-1]; return np.stack([np.interp(t, s, L[:, k]) for k in range(L.shape[1])], 1)

def arc(X): s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]; return s / s[-1]

def open_eye(H, c, grow=1.0, its=3, wide=1.05):
    """step 4: the opening of his right eye (the near one in the picture) is moved onto the target's lid lines, in the picture plane; the left eye gets the mirror of it"""
    E = K.EYE_R; up = np.array(E['up'], float) * SC; lo = np.array(E['lo'], float) * SC; mid = (along(up, np.linspace(0, 1, 21)) + along(lo, np.linspace(0, 1, 21))) / 2; cen = mid.mean(0)
    for it in range(its):
        P = H.m['Face']['P']; cu, cl = chains(H, 'R'); X = []; D = []
        for ch, L in ((cu, up), (cl, lo)):
            U = project(P[ch], c); t = arc(U); tg = along(L, t); tg = tg + (tg - along(mid, t)) * (grow - 1); tg = cen + (tg - cen) * wide; X += list(P[ch]); D += list(lift(tg - U, P[ch], c))
        X = np.array(X); D = np.array(D); r = np.linalg.norm(D, axis=1) * 1000; H.warp(field(X, D, sigma=.007, floor=.05))
    return float(r.mean()), float(r.max())

def seat_ball(H, k=.705):
    """the eyeball under the new opening: its centre straight behind the middle of the opening, its size from the width of the opening (as before: half width = .705 of the radius), the lid edge laid on the ball"""
    P = H.m['Face']['P']; hw = np.mean([np.abs(P[H.ix[sd + 'o'], 0] - P[H.ix[sd + 'i'], 0]) / 2 for sd in 'LR']); r = hw / k; H.ball = r; cs = {}
    for sd in 'LR':
        l = H.ix[sd + 'loop']; m = P[l].mean(0); rho = np.linalg.norm((P[l] - m)[:, :2], axis=1).mean(); cs[sd] = np.array([m[0], m[1], m[2] - np.sqrt(max(r * r - rho * rho, 1e-9))])
    c = (cs['L'] + cs['R'] * MIR) / 2; H.pts['eyeL'] = c; H.pts['eyeR'] = c * MIR; X = []; D = []
    for sd in 'LR':
        l = H.ix[sd + 'loop']; c = H.pts['eye' + sd]; q = P[l] - c; d = np.linalg.norm(q, axis=1, keepdims=True); X += list(P[l]); D += list(q / d * (r - d))
    H.warp(field(np.array(X), np.array(D), sigma=.005, floor=.02, sym=False)); return r

def ride(H, Q, k=10):
    """shapes for points that lie on the skin: they take the moves of the skin under them"""
    F = H.m['Face']; d, i = cKDTree(F['P']).query(Q, k=k); w = 1 / (d + 2e-3) ** 2; w /= w.sum(1, keepdims=True); return np.einsum('tqkc,qk->tqc', F['T'][:, i, :], w)

def unproject(H, u, c, P=None, N=None):
    """the places on the skin that lie under picture points u"""
    F = H.m['Face']; P = F['P'] if P is None else P; N = normals(P, H.I, H.iv) if N is None else N; fw = basis(c['yaw'], c['pitch'], c['roll'])[0]; vis = np.where((N @ fw > .12) & (H.hw > .5) & (P[:, 2] > .0))[0]; U = project(P[vis], c); d, i = cKDTree(U).query(u, k=5); w = 1 / (d + .3) ** 2; w /= w.sum(1, keepdims=True)
    return (P[vis][i] * w[..., None]).sum(1), nm((N[vis][i] * w[..., None]).sum(1))

def caps(H, n=14, m=28, half=np.radians(72)):
    """the two eyeballs: the front part of a ball each; uv.x says which side (1 = his left)"""
    Pn = []; Nn = []; UV = []; I = []
    for sd, sg in (('L', 1), ('R', -1)):
        c = H.pts['eye' + sd]; b = len(Pn); Pn.append(c + [0, 0, H.ball]); Nn.append([0, 0, 1.]); UV.append([(sg + 1) / 2, 0])
        for i in range(1, n + 1):
            th = half * i / n
            for j in range(m): ph = 2 * np.pi * j / m; v = np.array([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)]); Pn.append(c + v * H.ball); Nn.append(v); UV.append([(sg + 1) / 2, 0])
        for j in range(m): I.append([b, b + 1 + j, b + 1 + (j + 1) % m])
        for i in range(1, n):
            for j in range(m): a = b + 1 + (i - 1) * m + j; a2 = b + 1 + (i - 1) * m + (j + 1) % m; I += [[a, a + m, a2], [a2, a + m, a2 + m]]
    return dict(pos=np.array(Pn), nor=np.array(Nn), uv=np.array(UV), idx=np.array(I))

def band(rows):
    """a strip of points rows[i][j] (i along, j across) -> triangles"""
    n, m = len(rows), len(rows[0]); I = []
    for i in range(n - 1):
        for j in range(m - 1): a = i * m + j; I += [[a, a + m, a + 1], [a + 1, a + m, a + m + 1]]
    return np.array(I)

def polydist(Q, L):
    """for points Q: distance to the line L (a row of points) and how far along it (0..1) the nearest place lies"""
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; best = np.full(len(Q), 9.); par = np.zeros(len(Q))
    for k in range(len(L) - 1):
        a, b = L[k], L[k + 1]; ab = b - a; t = np.clip(((Q - a) @ ab) / (ab @ ab), 0, 1); d = np.linalg.norm(Q - (a + t[:, None] * ab), axis=1); m = d < best; best[m] = d[m]; par[m] = (s[k] + t[m] * (s[k + 1] - s[k])) / s[-1]
    return best, par

def lashes(H, thick=.0064, wing=.0015, off=.00035):
    """upper lash line with a wing at the outer corner (uv.x 2..3, the wing tip = 2) and a thin lower line on the outer half (uv.x 4..5).
    The band is a second skin: the triangles of the lid next to its edge, lifted a hair's breadth, so it moves with every lid shape. uv.y = distance from the lid edge in band widths (the paint cuts the band at 1)."""
    F = H.m['Face']; P = F['P']; N = normals(P, H.I, H.iv); o = dict(pos=[], nor=[], uv=[], idx=[], T=[]); n0 = 0
    for sd, sg in (('L', 1), ('R', -1)):
        c = H.pts['eye' + sd]; cu, cl = chains(H, sd); near = np.where(np.linalg.norm(P - c, axis=1) < H.ball * 1.75)[0]; Q = P[near]; XU = P[cu]; XL = P[cl]; dU, tU = polydist(Q, XU); dL, tL = polydist(Q, XL)
        Bk = F['T'][F['names'].index('eyeBlinkLeft' if sd == 'L' else 'eyeBlinkRight')]; dB, _ = polydist(Q + Bk[near], XU + Bk[cu]); dU = np.maximum(dU, dB * 1.45)
        for nme in ('eyeHappy', 'eyeSquint'):
            Hk = F['T'][F['names'].index(nme + ('Left' if sd == 'L' else 'Right'))]; dH, _ = polydist(Q + Hk[near], XU + Hk[cu]); dU = np.maximum(dU, dH * 1.45)   # the same for the happy and the narrowed eye   # the closed lid lies unfolded: the band is measured there too, or it would grow to a patch in a blink
        d0 = nm(XU[0] - XU[2]); up = nm(np.cross(nm(XU[0] - c), d0)); up *= np.sign(up[1]); W = np.array([XU[0] + (d0 * (1 - .30 * f) + up * .62 * f) * wing * f for f in np.linspace(1, 0, 7)]); dW, tW = polydist(Q, W)   # the wing: on from the outer corner, bending up
        for kind in (0, 1):
            if kind == 0:
                wU = thick * (.50 + .50 * ss(1.02, .40, tU)) * (.75 + .25 * ss(0, .12, tU)); wW = thick * .85 * (.12 + .88 * tW ** .9); vU = dU / wU; vW = dW / wW; above = ((Q - XU[0]) @ up) > -.0004; useW = (vW < vU) & (tU < .08) & above; v = np.where(useW, vW, vU); u = np.where(useW, 2 + .14 * tW, 2.14 + .86 * tU); ok = ((dU <= dL + 1e-5) & ((tU > .015) | above)) | useW   # beyond the outer corner the band may only go up (the wing), never down round the corner
            else:
                w = .0013 * ss(.70, .20, tL) * ss(-.02, .08, tL) + 1e-5; v = dL / w; u = 4 + np.clip(tL / .7, 0, 1); ok = (dL < dU) & (tL < .72)
            sel = ok & (v < 2.6); loc = -np.ones(len(P), int); loc[near[sel]] = np.arange(sel.sum()); tri = H.I[(loc[H.I] >= 0).all(1)]; used = np.unique(tri); re = -np.ones(len(P), int); re[used] = np.arange(len(used)); vv = np.zeros(len(P)); uu = np.zeros(len(P)); vv[near] = v; uu[near] = u
            o['pos'].append(P[used] + N[used] * off); o['nor'].append(N[used]); o['uv'].append(np.c_[uu[used], np.clip(vv[used], 0, 3)]); o['T'].append(F['T'][:, used, :]); o['idx'].append(re[tri] + n0); n0 += len(used)
    return dict(pos=np.vstack(o['pos']), nor=np.vstack(o['nor']), uv=np.vstack(o['uv']), idx=np.vstack(o['idx']), T=np.concatenate(o['T'], 1))

def brows(H, c, raise_left=.0030, calm=.0088, grow=1.18, n=22, m=7, off=.0012):
    """both brows as bands on the skin. His right brow = the target's near brow, read through the target's camera. His left brow = its mirror with the inner end raised (the target's raised brow; the picture shows that one too flat an angle to read it).
    uv.x 0..1 from the inner end to the tail, uv.y across."""
    P = H.m['Face']['P']; N = normals(P, H.I, H.iv); o = dict(pos=[], nor=[], uv=[], idx=[]); n0 = 0; B = K.BROW_R; tr = cKDTree(P)
    top = along(np.array(B['top'], float) * SC, np.linspace(0, 1, n))[::-1]; bot = along(np.array(B['bot'], float) * SC, np.linspace(0, 1, n))[::-1]; mid = (top + bot) / 2; top = mid + (top - mid) * grow; bot = mid + (bot - mid) * grow   # inner end first; a little larger: the paint draws the hair edge inside
    g = np.array([[bot[i] + (top[i] - bot[i]) * j / (m - 1) for j in range(m)] for i in range(n)]); XR, _ = unproject(H, g.reshape(-1, 2), c, P, N); XR = XR.reshape(n, m, 3)
    s_ = np.linspace(0, 1, n)[:, None, None]; XR = XR - np.array([0, 1, 0]) * calm * (1 - s_) ** 1.3 + np.array([0, 1, 0]) * .0022   # the target's brows are lifted in the middle by his look (a feeling, not his form): the rest face gets them calmer
    XL = XR * MIR + np.array([-.0012, 1, 0]) * raise_left * (1 - s_) ** 1.4 - np.array([0, 1, 0]) * raise_left * .25 * ss(.5, 1, s_)
    for sd, X in (('R', XR), ('L', XL)):
        X = X.reshape(-1, 3); d, i = tr.query(X, k=6); w = 1 / (d + 1e-3) ** 2; w /= w.sum(1, keepdims=True); Nn = nm((N[i] * w[..., None]).sum(1)); Xs = (P[i] * w[..., None]).sum(1); X = X - Nn * ((X - Xs) * Nn).sum(1, keepdims=True) + Nn * off   # back onto the skin
        for i in range(n):
            for j in range(m): o['uv'].append([i / (n - 1) * .999, j / (m - 1)])
        o['pos'] += list(X); o['nor'] += list(Nn); I = band([[0] * m] * n); o['idx'].append((I if sd == 'L' else I[:, ::-1]) + n0); n0 += n * m
    return dict(pos=np.array(o['pos']), nor=np.array(o['nor']), uv=np.array(o['uv']), idx=np.vstack(o['idx']))


def clean_blink(H):
    """the closed lid is one calm line: in the blink shapes the edge of the upper lid is smoothed along its length, the lower edge is laid on it, and the skin beside follows"""
    F = H.m['Face']; P = F['P']
    for sd in 'LR':
        k = F['names'].index('eyeBlinkLeft' if sd == 'L' else 'eyeBlinkRight'); cu, cl = chains(H, sd); T = F['T'][k]; Xu = P[cu] + T[cu]; Xs = Xu.copy()
        for _ in range(8): Xs[1:-1] = (Xs[:-2] + 2 * Xs[1:-1] + Xs[2:]) / 4
        tl = arc(P[cl] + T[cl]); Xl = along(Xs, tl); X = np.vstack([Xu, (P[cl] + T[cl])[1:-1]]); D = np.vstack([Xs - Xu, (Xl - (P[cl] + T[cl]))[1:-1]]); near = np.where(np.linalg.norm(P - H.pts['eye' + sd], axis=1) < H.ball * 1.6)[0]
        Q = P[near] + T[near]; w = np.exp(-((Q[:, None, :] - X[None]) ** 2).sum(2) / (2 * .0035 ** 2)); T[near] += (w @ D) / (w.sum(1) + .05)[:, None]
