"""Step 4 (fast, no Tripo data needed): from the cached rest skin and smile (wrap.npz) to every array of the model:
all 44 shapes carried to the new rest face (turned and scaled with the skin), lids that close on the eyeball, lashes on the lids, teeth and tongue with the mouth, neck, normals.
Used by apply.py; build(M, d) writes what io.mjs write reads."""
import numpy as np, os, json
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import dijkstra
import sculpt
import scipy.sparse as sp, scipy.sparse.linalg as spla
from shape import local, carry, order_loop, split, arc
HERE = os.path.dirname(os.path.abspath(__file__)); EC = np.array([[.0357, 1.178, .0502], [-.0357, 1.178, .0502]]); RAD = .0238
sm = sculpt.sm


def umeyama(X, Y, w):
    w = w / w.sum(); mx = (w[:, None] * X).sum(0); my = (w[:, None] * Y).sum(0); Xc = X - mx; Yc = Y - my; U, S, Vt = np.linalg.svd((Yc * w[:, None]).T @ Xc); d = np.sign(np.linalg.det(U @ Vt)); R = U @ np.diag([1, 1, d]) @ Vt; s = (S * [1, 1, d]).sum() / (w * (Xc ** 2).sum(1)).sum(); return s, R, my - s * R @ mx


def ball_out(X, k=1.012, skip=None):
    """no skin point inside her eyeballs (front half)"""
    X = X.copy()
    for e in EC:
        v = X - e; l = np.linalg.norm(v, axis=1); ins = (l < RAD * k) & (v[:, 2] > -.004)
        if skip is not None: ins &= ~skip
        X[ins] = e + v[ins] / l[ins, None] * RAD * k
    return X


def lashes(M, X1, Dw, loops, d, MO):
    """new fine lashes: thin curved tapered blades on the lid edge, longer towards the outer corner, soft short ones below, and a thin lid line. Every blade is built again on the moved lid in every face shape, so it turns with the lid."""
    rng = np.random.default_rng(7); ev = lambda k, v: float(os.environ.get(k, v)); blades = []
    for side in (0, 1):
        for up, nL in ((1, int(ev('LASHU', 72))), (0, int(ev('LASHL', 26)))):
            for i in range(nL):
                u = (i + .5 + rng.uniform(-.35, .35)) / nL; u = .10 + .90 * u if up else .22 + .76 * u
                L = (.0028 + .0058 * np.clip((u - .15) / .75, 0, 1) ** 1.2) * ev('LASHK', 1.) if up else (.0016 + .0016 * u) * ev('LASHK2', 1.)
                blades.append((side, up, u, L * (rng.uniform(.88, 1.15) if i % 3 == 1 else rng.uniform(.62, .9)), (1 - i % 3) * .42 * up + rng.uniform(-.06, .06), ((.00060 + .00110 * u ** 1.4) if up else .00030) * rng.uniform(.8, 1.2) * ev('LASHW', .66)))
    O = [order_loop(M, l) for l in loops]; SP = [split(X1[o]) for o in O]; K = 4
    def make(X, closed):
        P = []
        for side in (0, 1):
            e = EC[side]; o = O[side]; ru, rl = SP[side]; cu = {}
            for up in (1, 0):
                idx = o[ru] if up else o[rl]; a0 = arc(X1[idx]); uu = np.linspace(0, 1, 120); c = np.stack([np.interp(uu, a0, X[idx, k]) for k in range(3)], 1)
                for _ in range(6): c[1:-1] = .5 * c[1:-1] + .25 * (c[2:] + c[:-2])
                tg = np.gradient(c, axis=0); tg /= np.linalg.norm(tg, axis=1)[:, None]; r = c - e; r /= np.linalg.norm(r, axis=1)[:, None]; n = np.cross(r, tg); n /= np.linalg.norm(n, axis=1)[:, None]; n *= np.sign(n[:, 1].mean()) * (1 if up else -1); cu[up] = (c, tg, r, n)
            cl = closed[side]
            for s_, up, u, L, sp_, w in blades:
                if s_ != side: continue
                if not up: L = L * (1 - .9 * cl)
                c, tg, r, n = cu[up]; f = u * 119; i = min(int(f), 118); q = lambda z: z[i] * (1 - f + i) + z[i + 1] * (f - i); c, tg, r, n = q(c), q(tg), q(r), q(n); fan = (u - .34) * 1.75 + sp_
                out = r * .95 + tg * fan * .9 + n * (.10 if up else .05); lift = (n * (.95 if up else .75)) * (1 - 1.36 * cl * up); root = c + r * .0004 + n * (.0002 if up else -.0001)
                for k in range(K):
                    t = k / (K - 1); p = root + L * (out * (t - .30 * t * t) * .72 + lift * (.12 * t + .88 * t * t) + tg * fan * .25 * t * t); wd = w * (1 - .96 * t ** 1.4) * (1 if up else 1 - cl); P += [p - tg * wd * .5, p + tg * wd * .5] if k < K - 1 else [p]
            # the lid line (the lower one goes away under the upper one when the eye is shut): a thin strip on the edge
            for up in (1, 0):
                c, tg, r, n = cu[up]; uu = np.linspace(0, 1, 120)
                for i in range(0, 120, 5):
                    i = min(i, 119); u = uu[i]; w = ((.00045 + .00125 * np.clip(u * 1.1, 0, 1) ** 1.5) if up else .00028 * np.clip(u * 2, 0, 1)) * ev('LINEW', 1.35) * min(1, 6 * (1 - u) + .25) * min(1, 8 * u + .1) * (1 if up else 1 - cl); b = c[i] + r[i] * .00045; P += [b - n[i] * .00015 * (1 if up else 1 - cl), b + n[i] * w + r[i] * w * .25]
        return np.array(P)
    F = []; col = []; v = 0
    for side in (0, 1):
        for s_, up, u, L, sp_, w in blades:
            if s_ != side: continue
            for k in range(K - 1):
                a = v + 2 * k; F += [[a, a + 1, a + 2]] + ([[a + 1, a + 3, a + 2]] if k < K - 2 else [])
            col += [[t_ / (K - 1), up * .1] for t_ in range(K - 1) for _ in (0, 1)] + [[1, up * .1]]; v += 2 * (K - 1) + 1
        for up in (1, 0):
            m = len(range(0, 120, 5))
            for i in range(m - 1): a = v + 2 * i; F += [[a, a + 1, a + 2], [a + 1, a + 3, a + 2]]
            col += [[0, up * .1]] * (2 * m); v += 2 * m
    cd = lambda n: [1. if n in ('eyeBlink' + s_, 'eyeHappy' + s_) else 0. for s_ in ('Left', 'Right')]; B0 = make(X1, [0, 0]); assert len(B0) == v
    TL = np.stack([(make(X1 + Dw[n], cd(n)) - B0) for n in M.names]); mP, mN, mF, mC, mT = MO; F = np.r_[np.array(F), mF + v]
    np.savez(d + '/lashes.npz', P=np.r_[B0, mP].astype(np.float32), N=np.r_[np.tile([0, 0, 1.], (v, 1)), mN].astype(np.float32), F=F.astype(np.uint32), C=np.r_[np.array(col), mC].astype(np.float32), T=np.concatenate([TL, mT], 1).astype(np.float32), names=np.array(M.names)); return v + len(mP), len(F)


def mouth(M, X1, Dw, AMT, zf, JA):
    """a clean new inside of the mouth: two even rows of teeth with soft single forms, gums, tongue, a dark cave. Each part moves as ONE piece in every face shape (a best fit to how the old lower teeth and the old tongue moved)."""
    ev = lambda k, v: float(os.environ.get(k, v)); Xp = M.X0[M.sl['FaceParts']]; f = M.raw['FaceParts']['I'].astype(int); key = np.round(Xp / 2e-5).astype(int); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); fw = inv[f]; n = inv.max() + 1
    from scipy.sparse.csgraph import connected_components as cc
    _, l = cc(sp.coo_matrix((np.ones(len(f) * 2), (np.r_[fw[:, 0], fw[:, 1]], np.r_[fw[:, 1], fw[:, 2]])), shape=(n, n)), directed=False); l = l[inv]; part = {}; jo = np.linalg.norm(M.old['jawOpen'][M.sl['FaceParts']], axis=1)
    for c in np.unique(l):
        m = l == c; q = Xp[m]
        if q[:, 1].mean() > 1.15: continue
        w = np.ptp(q[:, 0]); part['tongue' if w < .04 else 'up' if jo[m].max() < 4e-4 else 'bag' if q[:, 1].max() > 1.146 else 'low'] = m
    # the lip line of the new rest face
    cn = np.where((np.abs(M.Pw[:, 0]) < .004) & (M.Pw[:, 2] > .07) & (np.abs(M.Pw[:, 1] - 1.1325) < .0035))[0]; ly = X1[cn][:, 1].mean(); lz = X1[cn][:, 2].max(); P, N, F, C = [], [], [], []; own = []
    def grid(f_, nu, nv, code, tag, closed=False):
        b = len(P); G = np.array([[f_(u, v) for v in np.linspace(0, 1, nv)] for u in np.linspace(-1, 1, nu)]); gu = np.gradient(G, axis=0); gv = np.gradient(G, axis=1); nn = np.cross(gu, gv); nn /= np.maximum(np.linalg.norm(nn, axis=2), 1e-12)[..., None]
        for i, u in enumerate(np.linspace(-1, 1, nu)):
            for j, v in enumerate(np.linspace(0, 1, nv)): P.append(G[i, j]); N.append(nn[i, j]); C.append(code(u, v)); own.append(tag)
        for i in range(nu - 1):
            for j in range(nv - 1): a = b + i * nv + j; F.extend([[a, a + nv, a + 1], [a + 1, a + nv, a + nv + 1]])
    cuts = np.cumsum([0, .0046, .0040, .0041, .0039, .0038, .0038]); hw, dp = ev('TW', .0215), ev('TD', .026)   # half the teeth: two middle ones widest
    def arch(a, k=1.): return np.array([hw * k * np.sin(a), 0, -dp * k * (1 - np.cos(a))])
    def tooth(u):   # 0 at a gap, 1 in the middle of a tooth
        x = abs(u) * cuts[-1]; i = min(np.searchsorted(cuts, x, 'right') - 1, len(cuts) - 2); t = (x - cuts[i]) / (cuts[i + 1] - cuts[i]); return np.sin(np.pi * np.clip(t, 0, 1)) ** .45, i
    A_ = np.radians(78); z0 = lz - ev('TZ', .0052)
    def up(u, v):
        t, i = tooth(u); a = u * A_; e = np.array([np.sin(a), 0, np.cos(a) * 1.1]); e /= np.linalg.norm(e); q = arch(a); top = ly + .0075; bot = ly - .0022 + .0034 * u * u + (1 - t) * .00028 + (.0002 if i == 1 else 0); vv = np.array([0, .30, .72, .93, 1., 1.])[int(round(v * 5))]; y = top + (bot - top) * vv; bulge = .0010 * np.sin(np.pi * min(vv, .9)) * t - (1 - t) * .0005 * min(1, vv * 4) - (.0016 if v > .99 else 0); return np.array([0, y, z0]) + q + e * (.0006 + bulge)
    def low(u, v):
        t, i = tooth(u); a = u * A_; e = np.array([np.sin(a), 0, np.cos(a) * 1.1]); e /= np.linalg.norm(e); q = arch(a, .80); top = ly - .0042 + .0022 * u * u - (1 - t) * .0008; bot = ly - .0098; vv = np.array([0, .30, .72, .93, 1., 1.])[int(round(v * 5))]; y = bot + (top - bot) * vv; bulge = .0008 * np.sin(np.pi * min(vv, .9)) * t - (1 - t) * .0008 * min(1, vv * 4) - (.0014 if v > .99 else 0); return np.array([0, y, z0 - .0068]) + q + e * (.0004 + bulge)
    grid(up, 73, 6, lambda u, v: [abs(u), .5 if v > .1 else .7], 0); k0 = len(F); grid(low, 61, 6, lambda u, v: [abs(u), .5 if v > .1 else .7], 1)
    def tong(u, v): w = .0125 * np.sin(np.pi * min(.5, .12 + .62 * (1 - v) ** .0 * (1 - v ** 3.2) * .62 + .0)) ; x = u * .0128 * np.sqrt(max(0, 1 - v ** 3.4)) ; return np.array([x, ly - .0078 + .0032 * (1 - u * u) * (1 - .6 * v) - .0011 * np.exp(-(u / .16) ** 2) - .0022 * v * v, z0 - .036 + .0265 * v])
    grid(tong, 15, 11, lambda u, v: [1 - v, .9], 2)
    def cave(u, v):   # a dark bowl behind everything; its lower half goes with the jaw
        b = v * np.pi - np.pi / 2; a = u * np.radians(96); r = np.cos(b) ** .35; return np.array([.0285 * np.sin(a) * r * (1 - .28 * max(0, -np.sin(b))), ly - .001 + .0112 * np.sin(b), z0 - .0035 - .034 * np.cos(a * .94) ** 2 * r if False else z0 - .004 - .036 * (np.cos(a) * .5 + .5) * r])
    grid(cave, 17, 9, lambda u, v: [v, .3], 3)
    P = np.array(P); N = np.array(N); own = np.array(own); C = np.array(C); F = np.array(F)
    for tg in (0, 1, 2):   # normals look out
        m = own == tg; c = P[m].mean(0) - [0, .01 if tg == 2 else 0, .03 if tg < 2 else 0]; 
        if ((P[m] - c) * N[m]).sum() < 0: N[m] *= -1
    def aff(mask, D):   # best rigid-like move of a part
        q = Xp[mask]; t = q + D[mask]; c0, c1 = q.mean(0), t.mean(0); U, S, Vt = np.linalg.svd((t - c1).T @ (q - c0)); R = U @ np.diag([1, 1, np.sign(np.linalg.det(U @ Vt))]) @ Vt; return R, c0, c1
    T = []
    for nme in M.names:
        D = M.old[nme][M.sl['FaceParts']] * AMT.get(nme, 1.) + M.old['jawOpen'][M.sl['FaceParts']] * JA.get(nme, 0.); o = np.zeros_like(P); drop = {'smileOpen': ev('UPDROP', .0024), 'laugh': .0024}.get(nme, 0.); o[own == 0, 1] -= drop; o[own == 0, 0] += P[own == 0, 0] * dict(smileOpen=.12, laugh=.12, mouthSmileLeft=.12, mouthSmileRight=.12).get(nme, 0.); nar = dict(viseme_O=.30, viseme_U=.42, mouthPucker=.45, wow=.25, viseme_RR=.15, viseme_CH=.15).get(nme, 0.); up_ = own == 0; o[up_, 0] -= nar * P[up_, 0]; o[up_, 2] -= nar * .008
        for tg, nm2 in ((1, 'low'), (2, 'tongue')):
            R, c0, c1 = aff(part[nm2], D); m = own == tg; sh = (X1[cn].mean(0) - M.Pw[cn].mean(0)); o[m] = (P[m] - sh - c0) @ R.T + c1 + sh - P[m]; o[m, 0] -= nar * P[m, 0]; o[m] *= (.72 if tg == 2 else 1.)
        R, c0, c1 = aff(part['low'], D); m = own == 3; o[m] = ((P[m] - sh - c0) @ R.T + c1 + sh - P[m]) * np.clip(1 - C[m, :1] * 1.15, 0, 1) * .56; o[m, 0] += P[m, 0] * dict(smileOpen=.24, laugh=.24, mouthSmileLeft=.17, mouthSmileRight=.17, jawOpen=.06).get(nme, 0.); T.append(o)
    return P, N, F, C, np.array(T)


def build(M, d, C=None, log=print):
    C = C or np.load(HERE + '/wrap.npz'); nw = M.nw; fs = M.fs; Pw = M.Pw
    dr, jr_ = cKDTree(C['ref']).query(Pw)   # the cache is matched by place, so a model that was packed again (other rounding, other welding) still fits
    if dr.max() > 5e-4: raise SystemExit('REFUSED: the Face of this model is not the face the cached fit was made for (%d of %d skin points are more than 0.5 mm away from it; worst %.1f mm). Give the model BEFORE this stage, or run the fit again: REFIT=1 python3 apply.py IN OUT (needs the raw Tripo head in /dev/shm/nw/raw).' % ((dr > 5e-4).sum(), nw, dr.max() * 1e3))
    C = {'dX': C['dX'][jr_], 'dS': C['dS'][jr_], 'teeth': C['teeth'], 'smile': C['smile'], 'tb': C['tb'], 'ins': C['ins'][jr_], 'tsm': C['tsm']}
    weld = lambda D: (lambda o: (np.add.at(o, M.wi, D), o / np.bincount(M.wi)[:, None])[1])(np.zeros((nw, 3)))
    X1 = Pw + C['dX'].astype(float); Ds = C['dS'].astype(float); fp = M.sl['FaceParts']; X0 = M.X0
    loops = [min(M.loops(), key=lambda l: np.linalg.norm(Pw[l].mean(0) - e)) for e in EC]; lid = np.zeros(nw, bool); lid[np.concatenate(loops)] = True
    X1 = ball_out(X1, 1.012, lid); ALPHA = float(os.environ.get('ALPHA', .45)); Smi = weld((M.old['mouthSmileLeft'] + M.old['mouthSmileRight'])[fs]) * ALPHA
    s, R = local(M, Pw + Smi, X1); zf = C['ins'].astype(int); wi_n = (zf > 0) * 1.; s = np.clip(s, .7, 1.35) * (1 - wi_n) + wi_n; R = R * (1 - wi_n)[:, None, None] + np.eye(3) * wi_n[:, None, None]   # [face3] her new rest face already smiles softly: it stands for the old face with ALPHA of the old smile on it
    # ---- shapes of the skin. Round each eye ONE turn and size for the whole lid region (the lids keep their clean old travel round the ball), elsewhere point by point
    we = np.zeros(nw); Re = np.tile(np.eye(3), (nw, 1, 1)); se = np.ones(nw)
    for e in EC:
        dd = np.linalg.norm(Pw - e, axis=1); w = sm((.034 - dd) / .012); reg = dd < .03; s_, R_, _t = umeyama(Pw[reg], X1[reg], np.ones(reg.sum())); Re[w > we] = R_; se[w > we] = s_; we = np.maximum(we, w); log('lid region of the eye at x %+.3f: size %.3f' % (e[0], s_))
    wm = sm((.040 - np.linalg.norm((Pw - [0, 1.131, .072]) * [1, 1.25, 1], axis=1)) / .012) * (1 - we); reg = (wm > .6) & (wi_n == 0); s_, R_, _t = umeyama((Pw + Smi)[reg], X1[reg], np.ones(reg.sum())); log('mouth region as one piece: size %.3f' % s_)   # round the mouth one turn for all: point by point it is noise at the lip corners
    Re[wm > .001] = R_; se[wm > .001] = 1.; we = np.maximum(we, wm)
    def carry2(D): return carry(s, R, D) * (1 - we)[:, None] + carry(se, Re, D) * we[:, None]
    OFF = dict(smileOpen=1.2, laugh=1.15, wow=1.15, grit=1., mouthPucker=.9, viseme_O=.85, viseme_U=.95, viseme_PP=.25, viseme_FF=.35, viseme_aa=.35, viseme_RR=.4, viseme_CH=.5, viseme_SS=.2, viseme_E=.2, viseme_I=.1, jawOpen=.15)   # how much of the smile of the rest face goes away in each mouth
    JA = {}; Dold = {n: weld(M.old[n][fs]) for n in M.names}; AMT = dict(mouthSmileLeft=1 - ALPHA * .9, mouthSmileRight=1 - ALPHA * .9, smileOpen=float(os.environ.get('SMO', .85)), laugh=.9, eyeSquintLeft=.38, eyeSquintRight=.38, cheekSquintLeft=.45, cheekSquintRight=.45)
    Dw = {n: carry2(AMT.get(n, 1.) * Dold[n] - OFF.get(n, 0.) * Smi) for n in M.names}
    # [round 4] open mouths rounder, not wider: the corners go out only half as far, the jaw opens a little more, and the chin stays round when it goes down
    lowf = sm((1.120 - X1[:, 1]) / .02) * sm((X1[:, 2] + .0) / .03); mreg = sm((.045 - np.linalg.norm((X1 - [0, 1.128, .075]) * [1, 1.2, .8], axis=1)) / .02)
    for n, kx, kj in (('smileOpen', .45, .16), ('laugh', .45, .10)): Dw[n][:, 0] *= 1 - (1 - kx) * mreg * (np.sign(Dw[n][:, 0]) == np.sign(X1[:, 0])); Dw[n] += kj * Dw['jawOpen']; JA.update({n: kj}); Dw[n][:, 1] += .0024 * np.exp(-(X1[:, 0] / .012) ** 2) * sm((X1[:, 1] - 1.1215) / .003) * sm((1.139 - X1[:, 1]) / .010) * sm((.25 - M.jw) / .15) * (X1[:, 2] > .07); Dw[n] += .55 * (Dw['cheekSquintLeft'] + Dw['cheekSquintRight']) + (1.5 if n == 'smileOpen' else 0) * (Dw['eyeSquintLeft'] + Dw['eyeSquintRight']); Dw[n][:, 1] -= .0017 * np.exp(-((np.abs(X1[:, 0]) - .0135) / .0065) ** 2) * sm((M.jw - .45) / .25) * sm((X1[:, 1] - 1.100) / .010) * (X1[:, 2] > .06)
    for n in ('jawOpen', 'smileOpen', 'laugh', 'wow', 'viseme_aa', 'viseme_O'): Dw[n][:, 0] += X1[:, 0] * lowf * .07 * np.clip(np.linalg.norm(Dw[n], axis=1) / .018, 0, 1)
    iz = np.where(zf > 0)[0]; oz = np.where(zf == 0)[0]; Adj = (M.A > 0).astype(float).tocsr(); inn = np.where(np.linalg.norm(Pw - [0, 1.131, .078], axis=1) < .05, 1., 0.) * np.where((zf == 0) & (Pw[:, 2] < .045), 0., 1.); lk_ = sp.diags(np.where(zf == 2, .02, 1.) * np.where(zf == 0, inn, 1.)); Adj = Adj @ lk_; Lb = (sp.diags(np.maximum(np.asarray(Adj.sum(1)).ravel(), 1e-9)) - Adj).tocsr(); LU = spla.splu(Lb[iz][:, iz].tocsc()); LO = Lb[iz][:, oz]
    for n in M.names: Dw[n][iz] = LU.solve(-(LO @ Dw[n][oz]))   # the first centimetre behind the lips is a membrane between the lips and the deep mouth: no tears at the corners
    # ---- lids: a blink must end with the upper lid edge on the lower one, on the ball
    for k, (e, side) in enumerate(zip(EC, ('Left', 'Right'))):
        n = 'eyeBlink' + side; o = order_loop(M, loops[k]); ru, rl = split(X1[o]); up = o[ru]; su = arc(X1[up]); sl2 = arc(X1[o[rl]])
        lo = o[rl]; lw = X1[lo]; mid = np.stack([np.interp(su, sl2, lw[:, a]) for a in range(3)], 1); wide = np.sin(np.pi * np.clip(su, 0, 1)) ** .8; wlo = np.sin(np.pi * np.clip(sl2, 0, 1)) ** .8
        onball = lambda p, k=1.014: e + (p - e) / np.linalg.norm(p - e, axis=1)[:, None] * np.maximum(np.linalg.norm(p - e, axis=1), RAD * k)[:, None]
        g = dijkstra(M.G, indices=np.concatenate([up, lo]), min_only=True, limit=.05, return_predecessors=True); dist, src = g[0], g[2]; isup = np.zeros(nw, bool); isup[up] = True
        wallm = np.isfinite(dist) & (dist < .0025)   # the tight rings of the edge go as one piece with their edge point
        def solve(tu, tl, reach):
            eu, el = tu - X1[up], tl - X1[lo]; D = np.zeros((nw, 3)); ed = {int(a): q for a, q in zip(lo, el)}; ed.update({int(a): q for a, q in zip(up, eu)})
            wi_ = np.where(wallm)[0]; 
            for q in wi_: D[q] = ed[int(src[q])]
            # the wall field is softened along the edge, then the skin round it follows as a thin sheet (bi-harmonic): no folds
            act = np.isfinite(dist) & (dist < reach) & ~wallm; ia = np.where(act)[0]; Lb = (sp.identity(nw, format='csr') - M.A); BB = (Lb @ Lb).tocsr(); K = BB[ia][:, ia]; rhs = -(BB[ia] @ D); D[ia] = spla.spsolve(K.tocsc(), rhs); return D
        bump = lambda u: (.0006 * np.sin(np.pi * np.clip(u, 0, 1)) ** .8 + .0011 * np.exp(-((u - .27) / .19) ** 2) * np.clip(u / .08, 0, 1))[:, None] * np.array([0, 1, 0])   # the lids meet on a level line, not on the slanted lower lid: a half shut eye must not look sly
        raise_ = bump(sl2); bt = onball(mid + bump(su), 1.022); Dw[n] = solve(bt, lw + raise_, float(os.environ.get('LIDR', .017)))
        arch = float(os.environ.get('ARCH', .0062)); Dw['eyeHappy' + side] = solve(onball(mid + arch * wide[:, None] * np.array([0, 1, 0]), 1.024), onball(lw + (arch - .0004) * wlo[:, None] * np.array([0, 1, 0]), 1.014), .017) + carry2(Dold['cheekSquint' + side]) * .5 * (1 - np.clip(1 - dist / .012, 0, 1))[:, None] if True else 0
        for nn in (n, 'eyeHappy' + side):
            B = X1 + Dw[nn]; v = B - e; l = np.linalg.norm(v, axis=1); ins_ = (l < RAD * 1.014) & (v[:, 2] > 0) & (dist < .03) & ~wallm; Dw[nn][ins_] += v[ins_] / l[ins_, None] * (RAD * 1.014 - l[ins_])[:, None]
        g2 = (X1 + Dw[n])[up] - np.stack([np.interp(su, sl2, (X1 + Dw[n])[lo, a]) for a in range(3)], 1); log('%s: lid edges meet, gap mm mean %.2f worst %.2f' % (n, np.linalg.norm(g2, axis=1).mean() * 1e3, np.linalg.norm(g2, axis=1).max() * 1e3))
    # ---- every point of Face and FaceParts
    base = np.zeros((M.n, 3)); base[fs] = (X1 - Pw)[M.wi]; S = {n: np.zeros((M.n, 3)) for n in M.names}
    for n in M.names: S[n][fs] = Dw[n][M.wi]
    Xp = X0[fp]; lash = Xp[:, 1] > 1.148; dq, jq = M.tree.query(Xp, k=4); wq = 1 / (dq + 1e-4) ** 2; wq /= wq.sum(1)[:, None]
    # a lash is long: tip and root must move as one piece, so every lash point hangs on the lid EDGE (not on the skin nearest to its tip)
    lgd = dijkstra(M.G, indices=np.concatenate(loops), min_only=True, limit=.01); rimv = np.where(np.isfinite(lgd) & (lgd < .003))[0]; rt = cKDTree(Pw[rimv]); K = 60; dr, jr = rt.query(Xp[lash], k=K)
    mo = lambda n: (weld(M.old[n][fs])[rimv][jr], M.old[n][fp][lash][:, None])   # a lash belongs to the lid that moves like it (an upper lash never hangs on the lower lid)
    cost = dr ** 2
    for n in ('eyeBlinkLeft', 'eyeBlinkRight', 'eyeWideLeft', 'eyeWideRight'): a_, b_ = mo(n); cost = cost + ((a_ - b_) ** 2).sum(2)
    o6 = np.argsort(cost, 1)[:, :6]; jr = np.take_along_axis(jr, o6, 1); wr = np.exp(-np.take_along_axis(cost, o6, 1) / .003 ** 2) + 1e-9; wr /= wr.sum(1)[:, None]
    jq[lash] = 0; wq[lash] = 0; jq = np.concatenate([jq, np.zeros((len(Xp), 2), int)], 1); wq = np.concatenate([wq, np.zeros((len(Xp), 2))], 1); jq[lash] = rimv[jr]; wq[lash] = wr
    # lashes ride on the lid skin: rest move and every shape of their nearest skin points (so they stay on the lid in a blink)
    anc = (Pw[jq] * wq[:, :, None]).sum(1); sl_, Rl = np.where(lash, se[jq[:, 0]], s[jq[:, 0]]), np.where(lash[:, None, None], Re[jq[:, 0]], R[jq[:, 0]]); bl = ((X1 - Pw)[jq] * wq[:, :, None]).sum(1) + carry(sl_, Rl, Xp - anc) - (Xp - anc)
    # teeth and tongue: one turn, size and place for all of them (from the smooth warp that carried the closed lips, see rest.py)
    tw = C['teeth'].astype(float); st, Rt, tt = tw[0], tw[1:10].reshape(3, 3), tw[10:13]; log('teeth and tongue: size %.3f, moved mm %s' % (st, np.round((st * Rt @ np.array([0, 1.131, .075]) + tt - [0, 1.131, .075]) * 1e3, 1)))
    bt = C['tb'].astype(float); b = np.where(lash[:, None], bl, bt); base[fp] = b   # teeth and tongue: their own rest places from the cache (upper row bigger, see rest.py)
    for n in M.names:
        Do = M.old[n][fp]; skin_old = (weld(M.old[n][fs])[jq] * wq[:, :, None]).sum(1); skin_new = (Dw[n][jq] * wq[:, :, None]).sum(1)
        Dl = skin_new + carry(sl_, Rl, Do - skin_old)   # lashes: the skin's new move plus their own extra move, turned
        Dt = Do * np.array([1, 1, 1.]) * AMT.get(n, 1.); S[n][fp] = np.where(lash[:, None], Dl, Dt)
    # ---- normals
    N1 = M.wnormals(X1); bn = np.zeros((M.n, 3)); bn[fs] = N1[M.wi] - M.raw['Face']['N']; Nfp = M.raw['FaceParts']['N']; Rp = np.where(lash[:, None, None], Rl, Rt[None]); bn[fp] = np.einsum('iab,ib->ia', Rp, Nfp) - Nfp
    SN = {}
    for n in M.names:
        dn = np.zeros((M.n, 3)); dn[fs] = (M.wnormals(X1 + Dw[n]) - N1)[M.wi]; dn[fp] = np.einsum('iab,ib->ia', Rp, M.oldN[n][fp]); SN[n] = dn
    json.dump([int(i) for i in np.flatnonzero(zf[M.wi] == 2)], open(d + '/face_cut.json', 'w'))
    LA = lashes(M, X1, Dw, loops, d, mouth(M, X1, Dw, AMT, zf, JA)); log('new lashes, teeth, tongue: %d points %d triangles' % LA)
    sculpt.write(M, d, (base, bn), {n: (S[n], SN[n]) for n in M.names}, list(M.names))
    # ---- neck: the top follows the skin under the chin, the lowest ring stays where it is
    Nk = np.fromfile(d + '/Neck.pos.f32', np.float32).reshape(-1, 3).astype(float); up = Nk[:, 1] > 1.0; h = sm((Nk[:, 1] - 1.052) / (1.105 - 1.052)) * up; dk, jk = M.tree.query(Nk, k=6); wk = 1 / (dk + 2e-3) ** 2; wk /= wk.sum(1)[:, None]; mv = ((X1 - Pw)[jk] * wk[:, :, None]).sum(1) * h[:, None]
    axc = np.array([0, 0, Nk[up][:, 2].mean()]); rd = (Nk - axc) * [1, 0, 1]; rd /= np.maximum(np.linalg.norm(rd, axis=1), 1e-9)[:, None]; mv = mv - rd * (.0030 * sm((Nk[:, 1] - 1.066) / .02) * up)[:, None]   # the tube stands 3 mm inside the skin of the head: one clean edge, no patches where both would cross
    Nn = Nk + mv; NI = np.fromfile(d + '/Neck.idx.u32', np.uint32).reshape(-1, 3); NN = np.fromfile(d + '/Neck.nor.f32', np.float32).reshape(-1, 3).astype(float)
    fn = np.cross(Nn[NI[:, 1]] - Nn[NI[:, 0]], Nn[NI[:, 2]] - Nn[NI[:, 0]]); nn = np.zeros_like(Nn)
    for k in range(3): np.add.at(nn, NI[:, k], fn)
    # welded normals for the tube (points are doubled along the uv seam)
    key = np.round(Nn / 2e-5).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); acc = np.zeros((inv.max() + 1, 3)); np.add.at(acc, inv, nn); nn = acc[inv]; nn /= np.maximum(np.linalg.norm(nn, axis=1), 1e-12)[:, None]; NN[up] = nn[up]
    Nn.astype(np.float32).tofile(d + '/Neck.new.pos.f32'); NN.astype(np.float32).tofile(d + '/Neck.new.nor.f32'); o = json.load(open(d + '/out.json')); o['Neck'] = {'base': True}; json.dump(o, open(d + '/out.json', 'w'))
    log('neck: top ring moved mm %.1f, lowest ring moved mm %.3f' % (np.linalg.norm(mv[Nk[:, 1] > 1.12], axis=1).mean() * 1e3, np.linalg.norm(mv[up & (Nk[:, 1] < 1.052)], axis=1).max() * 1e3))
    return dict(X1=X1, Dw=Dw, s=s, R=R)
