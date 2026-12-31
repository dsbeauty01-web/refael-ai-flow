"""RIO-HEAD: his curls, built new. 1) the outline of the hair is measured: a simple body (two egg shapes, cut off below) is fitted so that its shadow through the target's camera lies on the target's hair (target_hair_mask.png);
2) coil curls (real spirals of tube, a hole in the middle) stand on that body, teal ones mixed in at the front and top; 3) a dark core under them, loose hairs round the outline. Three levels of detail. Used by head.py."""
import numpy as np, os, json
from PIL import Image
from scipy.optimize import minimize
from scipy import ndimage as ndi
from geo import *
HERE = os.path.dirname(os.path.abspath(__file__)); WH = (384, 406)
X0 = np.array([.012, 1.222, .000, .118, .078, .122,   .062, 1.185, .072, .062, .068, .060,   .40, 0.0, 1.168, .25])   # egg 1 centre, radii; egg 2 (the lobe over his left temple) centre, radii; cut below: slope down to his left, slope to the front, height, slope down to his right
SD = np.array([.02, .02, .03, .02, .02, .03,  .025, .025, .03, .02, .025, .025,  .25, .2, .015, .25])

def inside(p, x):
    g1 = 1 - (((p - x[0:3]) / x[3:6]) ** 2).sum(1); g2 = 1 - (((p - x[6:9]) / x[9:12]) ** 2).sum(1); cut = p[:, 1] - x[14] + x[12] * np.maximum(p[:, 0], 0) + x[15] * np.maximum(-p[:, 0], 0) + x[13] * p[:, 2]
    return np.minimum(np.maximum(g1, g2), cut * 12)          # > 0 inside

def splat(U, z, lab, r=2):
    """a small picture of what is in front: every point a dot; returns the label picture"""
    Z = np.full(WH[::-1], 9e9); L = np.zeros(WH[::-1], int); ui = np.round(U).astype(int)
    for dx in range(-r, r + 1):
        for dy in range(-r, r + 1):
            if dx * dx + dy * dy > r * r + 1: continue
            x = ui[:, 0] + dx; y = ui[:, 1] + dy; ok = (x >= 0) & (x < WH[0]) & (y >= 0) & (y < WH[1]); o = np.argsort(-z[ok]); xx, yy, zz, ll = x[ok][o], y[ok][o], z[ok][o], lab[ok][o]; m = zz < Z[yy, xx]; Z[yy[m], xx[m]] = zz[m]; L[yy[m], xx[m]] = ll[m]
    return L

def depth(X, c): fw = basis(c['yaw'], c['pitch'], c['roll'])[0]; return -((X - (np.array(c['at']) + fw * c['dist'])) @ fw)

def dense(P, I):
    a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; D = np.vstack([P, (a + b + c) / 3, (a + b) / 2, (b + c) / 2, (a + c) / 2, (4 * a + b + c) / 6, (a + 4 * b + c) / 6, (a + b + 4 * c) / 6]); return D[D[:, 1] > 1.0]

def fit_body(headP, c, its=1400, log=True):
    T = np.array(Image.open(HERE + '/target_hair_mask.png').resize(WH, Image.BILINEAR)) > 127; g = np.mgrid[-.17:.19:.006, 1.10:1.34:.006, -.16:.17:.006].reshape(3, -1).T; Uh = project(headP, c); zh = depth(headP, c); Ug = project(g, c); zg = depth(g, c)
    def iou(x):
        m = inside(g, x) > 0; L = splat(np.vstack([Uh, Ug[m]]), np.r_[zh, zg[m]], np.r_[np.ones(len(headP), int), np.full(m.sum(), 2)]); M = L == 2; return (M & T).sum() / max(1, (M | T).sum()), M
    f = lambda x: -iou(x)[0] + .012 * (((x - X0) / SD) ** 2).mean()
    r = minimize(f, X0, method='Nelder-Mead', options=dict(maxiter=its, xatol=2e-4, fatol=1e-5, initial_simplex=np.vstack([X0, X0 + np.diag(SD * .5)]))); i0 = iou(X0)[0]; i1, M = iou(r.x)
    if log: print('hair body: overlap with the target outline %.3f before the fit, %.3f after' % (i0, i1))
    return r.x, float(i1), M, T

# ------------------------------------------------------------------ the curls
def grad(p, x, e=1e-3):
    g = np.stack([inside(p + d, x) - inside(p - d, x) for d in np.eye(3) * e], 1); return -nm(g)      # outward

def body_surface(x, n=9000, seed=1):
    """points on the outside of the hair body with their outward direction: rays from all round toward its middle, the first place inside"""
    i = np.arange(n) + .5; ph = np.arccos(1 - 2 * i / n); th = np.pi * (1 + 5 ** .5) * i; D = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1); C0 = (x[0:3] * 2 + x[6:9]) / 3; lo = np.full(n, .0); hi = np.full(n, .32)
    t = np.linspace(.32, 0, 161); first = np.full(n, -1.)
    for k, tt in enumerate(t):
        m = (first < 0) & (inside(C0 + D * tt, x) > 0); first[m] = tt
    ok = first > 0; p = C0 + D[ok] * first[ok][:, None]; N = grad(p, x); return p, N, D[ok]

def far_pick(P, k, seed=0, w=None):
    """k points of P that keep far from each other"""
    rng = np.random.default_rng(seed); i = [int(rng.integers(len(P)))]; d = np.linalg.norm(P - P[i[0]], axis=1)
    for _ in range(k - 1):
        j = int(np.argmax(d if w is None else d * w)); i.append(j); d = np.minimum(d, np.linalg.norm(P - P[j], axis=1))
    return np.array(i)

def coil(p, a, rng, lid, spt, sides, layer, teal, fat=1.0, tip_out=.42):
    """one curl: a spiral of tube round the line a through p, none like the other (size, turns, how far it is pulled out, a bent middle line, not quite round). Returns points, normals, uv, colour, tangent, triangles."""
    e1 = nm(np.cross(a, [.3, .9, .2] if abs(a[1]) < .9 else [1, 0, 0])); e2 = np.cross(a, e1); kind = rng.random()
    if kind < .25: Rc = rng.uniform(.0085, .0105); turns = rng.uniform(1.8, 2.5); pitch = rng.uniform(.0105, .0135)         # a smaller pulled-out spiral
    elif kind < .80: Rc = rng.uniform(.0110, .0140); turns = rng.uniform(1.5, 2.2); pitch = rng.uniform(.0125, .0165)       # a large loose spiral
    else: Rc = rng.uniform(.0135, .0165); turns = rng.uniform(1.1, 1.5); pitch = rng.uniform(.014, .019)                     # a big open curl
    rt = np.clip(Rc * rng.uniform(.40, .47), .0042, .0064) * fat; hand = rng.choice([-1, 1]); ph0 = rng.uniform(0, 6.28); ov = rng.uniform(.74, 1.0); bend = nm(rng.normal(0, 1, 3)) * rng.uniform(0, 1.0); wob = rng.uniform(.0, .13); wf = rng.uniform(1.3, 2.6); wp = rng.uniform(0, 6.28)
    n = max(6, int(np.ceil(turns * spt))); s = np.linspace(0, 1, n + 1); th = hand * 2 * np.pi * turns * s + ph0; h = (s - (1 - tip_out)) * turns * pitch; R = Rc * (1 - .34 * ss(.70, 1, s)) * (.78 + .22 * ss(0, .25, s)) * (1 + wob * np.sin(wf * th + wp)); r = rt * (1 - .55 * ss(.78, 1, s)) * (.70 + .30 * ss(0, .2, s))
    rad0 = np.cos(th)[:, None] * e1 + ov * np.sin(th)[:, None] * e2; C = p + a * h[:, None] + bend * (h * h)[:, None] * 22 + rad0 * R[:, None]; T = nm(np.gradient(C, axis=0)); rad = nm(rad0 - T * (rad0 * T).sum(1, keepdims=True)); N2 = nm(np.cross(T, rad)); al = np.linspace(0, 2 * np.pi, sides + 1)
    ring = np.cos(al)[None, :, None] * rad[:, None, :] + np.sin(al)[None, :, None] * N2[:, None, :]; P = C[:, None, :] + ring * r[:, None, None]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
    uv = np.stack([np.broadcast_to(lid + np.linspace(0, 1, sides + 1)[None, :] * .999, (n + 1, sides + 1)), np.broadcast_to((L * 62)[:, None], (n + 1, sides + 1))], 2)
    shade = (.26 + .74 * ss(-.006, .006, h))[:, None] * (.70 + .30 * np.cos(al))[None, :] * (1.0 if layer == 0 else .46); col = np.stack([shade, np.broadcast_to((teal * ss(.06, .42, s))[:, None], shade.shape), np.full(shade.shape, rng.uniform(.02, .98)), np.broadcast_to(((.20 + .80 * s) * (1.0 if layer == 0 else .5))[:, None], shade.shape)], 2)
    tan = np.broadcast_to(T[:, None, :], P.shape); m = sides + 1; I = []
    for i in range(n):
        for j in range(sides): q = i * m + j; I += [[q, q + 1, q + m], [q + 1, q + m + 1, q + m]]
    P = P.reshape(-1, 3); k = len(P); P = np.vstack([P, C[-1] + T[-1] * r[-1] * .6]); nor = np.vstack([ring.reshape(-1, 3), T[-1]]); uv = np.vstack([uv.reshape(-1, 2), [lid + .5, L[-1] * 62]]); col = np.vstack([col.reshape(-1, 4), col[-1, 0]]); tan = np.vstack([tan.reshape(-1, 3), T[-1]])
    I += [[n * m + j + 1, n * m + j, k] for j in range(sides)]
    return P, nor, uv, col, tan, np.array(I)

def build(headP, headN, c, x=None, tall=1.10, seed=7, n_out=128, n_in=40, log=True):
    if x is None: x, iou, _, _ = fit_body(headP, c, log=log)
    else: iou = None
    from scipy.spatial import cKDTree
    x = np.array(x, float); x[4] *= tall; x[1] += x[4] * (1 - 1 / tall) * .6     # by eye: the crown a little taller than the smooth body that was fitted (the curls' own bumps are not in that fit)
    S, N, _ = body_surface(x); tr = cKDTree(headP); d, i = tr.query(S); outside = ((S - headP[i]) * headN[i]).sum(1) > .004; up = N[:, 1] > -.45; S, N = S[outside & up], N[outside & up]
    rng = np.random.default_rng(seed); pick = far_pick(S, n_out, seed); front = ss(-.02, .09, S[:, 2]); left = ss(-.03, .06, S[:, 0]); top = ss(1.24, 1.28, S[:, 1])
    pteal = np.clip(.07 + .26 * front * left + .22 * top * front + .12 * left + .10 * front + .06 * top, 0, .55)                    # teal at the front and top, most over his left temple; about one curl in four in all
    inner = S - N * .020; d2, i2 = tr.query(inner); okin = ((inner - headP[i2]) * headN[i2]).sum(1) > .003; pin = np.where(okin)[0][far_pick(inner[okin], n_in, seed + 1)]
    L = {0: dict(spt=13, sides=7, fat=1.0), 1: dict(spt=8, sides=5, fat=1.04), 2: dict(spt=6, sides=4, fat=1.12)}; out = {}; teal_n = 0; coils = []
    for k, j in enumerate(pick):
        tl = rng.random() < pteal[j]; teal_n += tl; tilt = rng.normal(0, 1, 3); tilt -= N[j] * (tilt @ N[j]); a = nm(N[j] + nm(tilt) * rng.uniform(.05, .75) + np.array([0, -.18, 0]) * (1 - top[j])); coils.append((S[j] - N[j] * .014, a, 0, float(tl), int(rng.integers(1 << 30))))
    for k, j in enumerate(pin):
        tl = rng.random() < pteal[j] * .6; tilt = rng.normal(0, 1, 3); a = nm(N[j] + nm(tilt) * .9); coils.append((inner[j], a, 1, float(tl), int(rng.integers(1 << 30))))
    for lev, o in L.items():
        A = [[], [], [], [], [], []]; n0 = 0
        for lid, (p, a, layer, tl, sd) in enumerate(coils):
            if lev == 2 and layer == 1: continue
            q = coil(p, a, np.random.default_rng(sd), lid, o['spt'] if layer == 0 else max(4, o['spt'] - 2), o['sides'] if layer == 0 else max(3, o['sides'] - 1), layer, tl, o['fat'])
            for u, v in zip(A[:5], q[:5]): u.append(v)
            A[5].append(q[5] + n0); n0 += len(q[0])
        # the dark core under the curls: the body drawn in by 17 mm
        Sc, Nc, Dc = body_surface(x, 260 if lev < 2 else 120); from scipy.spatial import ConvexHull; hull = ConvexHull(Dc); tri = hull.simplices; cen = Dc[tri].mean(1); flip = (np.cross(Dc[tri[:, 1]] - Dc[tri[:, 0]], Dc[tri[:, 2]] - Dc[tri[:, 0]]) * cen).sum(1) < 0; tri[flip] = tri[flip][:, ::-1]
        Pc = Sc - Nc * .019; keep = (Nc[:, 1] > -.6); tri = tri[keep[tri].all(1)]; A[0].append(Pc); A[1].append(Nc); A[2].append(np.c_[np.full(len(Pc), len(coils) + 1.5), Pc[:, 1] * 40]); A[3].append(np.c_[np.full(len(Pc), .30), np.zeros(len(Pc)), np.full(len(Pc), .5), np.zeros(len(Pc))]); A[4].append(nm(np.cross(Nc, [0, 1, 0]) + 1e-6)); A[5].append(tri + n0)
        o_ = dict(pos=np.vstack(A[0]), nor=np.vstack(A[1]), uv=np.vstack(A[2]), col=np.clip(np.vstack(A[3]), 0, 1), tan=np.vstack(A[4])); ix = np.vstack(A[5]); used = np.unique(ix); re = -np.ones(len(o_['pos']), int); re[used] = np.arange(len(used)); out[lev] = {k: v[used] for k, v in o_.items()}; out[lev]['idx'] = re[ix]   # no loose points: the engine sorts the hair into locks at load and a point alone breaks it
    # loose hairs round the outline: thin arcs that leave the body
    nw = 420; pw = far_pick(S, nw, seed + 5); W = [[], [], [], [], [], []]; n0 = 0
    for j in pw:
        t0 = rng.normal(0, 1, 3); t0 = nm(t0 - N[j] * (t0 @ N[j])); L_ = rng.uniform(.010, .022); s = np.linspace(0, 1, 6); d0 = nm(N[j] * .8 + t0 * rng.uniform(.3, 1.2)); ax = nm(rng.normal(0, 1, 3)); ang = rng.uniform(.5, 1.1) * rng.choice([-1, 1])
        pts = [S[j] + N[j] * .006]; dr = d0
        for k in range(5): dr = nm(dr * np.cos(ang) + np.cross(ax, dr) * np.sin(ang) + ax * (ax @ dr) * (1 - np.cos(ang))); pts.append(pts[-1] + dr * L_ / 5)       # a small curl, not a spike
        pts = np.array(pts); T = nm(np.gradient(pts, axis=0)); tl = float(rng.random() < pteal[j])
        for k in range(6):
            for sgn in (-1, 1): W[0].append(pts[k]); W[1].append(N[j]); W[2].append([sgn, s[k]]); W[3].append([1, tl, rng.random(), .9]); W[4].append(T[k])
        for k in range(5): q = n0 + k * 2; W[5] += [[q, q + 1, q + 2], [q + 2, q + 1, q + 3]]
        n0 += 12
    out['wisps'] = dict(pos=np.array(W[0]), nor=np.array(W[1]), uv=np.array(W[2]), col=np.array(W[3]), tan=np.array(W[4]), idx=np.array(W[5]))
    info = dict(body=[float(v) for v in x], body_overlap=iou, coils=len(coils), teal=int(teal_n), teal_share=float(teal_n / n_out), tris={k: int(len(v['idx'])) for k, v in out.items()})
    if log: print('curls: %d (%d teal of the %d outer ones = %.0f %%), triangles near/mid/far/loose %s' % (len(coils), teal_n, n_out, 100 * teal_n / n_out, [info['tris'][k] for k in (0, 1, 2, 'wisps')]))
    return out, info
