"""Sculpt-like moves on a face that was read by io.mjs (lane n44, job FACE).
A model = some parts (Face first). All points of all parts lie in one long list, in metres, rest pose: +x = the character's own left, +y up, +z forward.
A shape = one delta for every point. A Pose collects moves: old shapes (as raw clay) and brush strokes on the skin; brows and lashes ride on the skin.
Nothing here knows a file format; apply.py reads, builds and writes."""
import numpy as np, json
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import dijkstra

sm = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))


class Model:
    def __init__(s, d, parts, wrap=None):
        s.d = d; s.meta = json.load(open(d + '/meta.json')); s.names_part = {}; s.parts = parts; P = []; s.sl = {}; n0 = 0; s.raw = {}
        for p in parts:
            m = s.meta['meshes'][p]; a = np.fromfile(f'{d}/{p}.pos.f32', np.float32).reshape(-1, 3).astype(np.float64); s.sl[p] = slice(n0, n0 + len(a)); n0 += len(a); P.append(a)
            s.raw[p] = dict(N=np.fromfile(f'{d}/{p}.nor.f32', np.float32).reshape(-1, 3).astype(np.float64), I=np.fromfile(f'{d}/{p}.idx.u32', np.uint32).reshape(-1, 3), names=m['names'],
                            TP=np.fromfile(f'{d}/{p}.tpos.f32', np.float32).reshape(len(m['names']), -1, 3).astype(np.float64),
                            TN=np.fromfile(f'{d}/{p}.tnor.f32', np.float32).reshape(len(m['names']), -1, 3).astype(np.float64) if m['hasTargetNormals'] else None, hasN=m['hasTargetNormals'])
            for e in ('uv', 'col'):
                try: s.raw[p][e] = np.fromfile(f'{d}/{p}.{e}.f32', np.float32).reshape(len(a), -1)
                except FileNotFoundError: s.raw[p][e] = None
        s.X0 = np.concatenate(P); s.n = len(s.X0); s.face = parts[0]; s.fs = s.sl[s.face]; s.names = list(s.raw[s.face]['names'])
        s.old = {}; s.oldN = {}
        for k, nm in enumerate(s.names):
            D = np.zeros((s.n, 3)); Dn = np.zeros((s.n, 3))
            for p in parts:
                r = s.raw[p]
                if nm in r['names']:
                    D[s.sl[p]] = r['TP'][r['names'].index(nm)]
                    if r['TN'] is not None: Dn[s.sl[p]] = r['TN'][r['names'].index(nm)]
            s.old[nm] = D; s.oldN[nm] = Dn
        s.N0 = np.concatenate([s.raw[p]['N'] for p in parts])
        s._topo(s.X0[s.fs]); s.wrapmask = np.zeros(s.n, bool)
        if wrap is not None: s.set_wrap(wrap)

    # ---- the skin as a net: welded points, edges, distances along the skin
    def _topo(s, F):
        key = np.round(F / 2e-5).astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); s.wi = inv; s.nw = inv.max() + 1
        s.Pw = np.zeros((s.nw, 3)); np.add.at(s.Pw, inv, F); s.Pw /= np.bincount(inv)[:, None]
        I = inv[s.raw[s.face]['I']]; s.Iw = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
        e = np.concatenate([s.Iw[:, [0, 1]], s.Iw[:, [1, 2]], s.Iw[:, [2, 0]]]); e = np.unique(np.sort(e, 1), axis=0); L = np.linalg.norm(s.Pw[e[:, 0]] - s.Pw[e[:, 1]], axis=1)
        s.G = coo_matrix((np.r_[L, L], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(s.nw, s.nw)).tocsr()
        A = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(s.nw, s.nw)).tocsr(); s.A = diags(1 / np.maximum(A.sum(1).A1, 1)) @ A
        s.tree = cKDTree(s.Pw); s.Nw = s.wnormals(s.Pw)
        if 'jawOpen' in s.old:   # how much of the jaw every skin point is: 0 = upper lip and above, 1 = chin
            j = np.zeros(s.nw); np.maximum.at(j, s.wi, np.linalg.norm(s.old['jawOpen'][s.fs], axis=1)); s.jw = np.clip(j / np.percentile(j, 99.5), 0, 1)

    def wnormals(s, Pw):
        a, b, c = Pw[s.Iw[:, 0]], Pw[s.Iw[:, 1]], Pw[s.Iw[:, 2]]; fn = np.cross(b - a, c - a); N = np.zeros_like(Pw)
        for k in range(3): np.add.at(N, s.Iw[:, k], fn)
        return N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]

    def loops(s):
        """the open edges of the skin (eye holes, neck): lists of welded points"""
        if not hasattr(s, '_lp'):
            e = np.concatenate([s.Iw[:, [0, 1]], s.Iw[:, [1, 2]], s.Iw[:, [2, 0]]]); u, c = np.unique(np.sort(e, 1), axis=0, return_counts=True); b = u[c == 1]; par = {}
            def f(a):
                while par.setdefault(a, a) != a: par[a] = par[par[a]]; a = par[a]
                return a
            for a, c2 in b: par[f(a)] = f(c2)
            g = {}
            for a in par: g.setdefault(f(a), []).append(a)
            s._lp = [np.array(v) for v in g.values()]
        return s._lp

    def lid(s, eye, lower=True, r=.014, pw=.8, edge=None):
        """the whole lower (or upper) lid as one band: full in the middle, pinned at both corners, soft into the cheek (or brow) over r"""
        L = min(s.loops(), key=lambda l: np.linalg.norm(s.Pw[l].mean(0) - eye)); P = s.Pw[L]; c = P.mean(0); x0, x1 = P[:, 0].min(), P[:, 0].max(); sel = (P[:, 1] < c[1]) if lower else (P[:, 1] >= c[1]); seeds = L[sel]
        prof = np.sin(np.pi * np.clip((s.Pw[seeds, 0] - x0) / (x1 - x0), 0, 1)) ** pw
        d, _, src = dijkstra(s.G, indices=seeds, limit=r * 1.05, min_only=True, return_predecessors=True); ok = np.isfinite(d) & (src >= 0); w = np.zeros(s.nw); pm = dict(zip(seeds.tolist(), prof)); w[ok] = sm(1 - d[ok] / r) * np.array([pm[i] for i in src[ok]]); return w

    def near(s, p): return int(s.tree.query(np.asarray(p, float))[1])

    def geo(s, seeds, maxd):
        seeds = [s.near(p) if np.ndim(p) else int(p) for p in (seeds if isinstance(seeds, (list, tuple)) and np.ndim(seeds[0]) or isinstance(seeds, list) else [seeds])]
        return dijkstra(s.G, indices=seeds, limit=maxd, min_only=True)

    def w_geo(s, p, r, hard=0.0):
        """weight per welded skin point: 1 at p, soft to 0 at distance r ALONG the skin (so the upper lip does not pull the lower one)"""
        d = s.geo(p, r * 1.05); return sm(1 - (np.where(np.isfinite(d), d, 9) - hard) / max(r - hard, 1e-9))

    def w_ball(s, p, r, hard=0.0, scale=(1, 1, 1)):
        d = np.linalg.norm((s.Pw - np.asarray(p, float)) / np.asarray(scale, float), axis=1); return sm(1 - (d - hard) / max(r - hard, 1e-9))

    def w_old(s, name, lo=.0003, hi=.004):
        """where an old shape moves the skin: a mask from 0 to 1"""
        m = np.zeros(s.nw); np.maximum.at(m, s.wi, np.linalg.norm(s.old[name][s.fs], axis=1)); return sm((m - lo) / (hi - lo))

    def mark(s, name, side=0, part=None):
        """the point that an old shape moves most (side: +1 = own left, -1 = own right, 0 = any)"""
        D = np.linalg.norm(s.old[name][s.fs], axis=1); X = s.X0[s.fs]
        if side: D = D * ((X[:, 0] * side) > .002)
        return X[D.argmax()].copy()

    def set_wrap(s, mask):
        """points of other parts that ride on the skin (brows, lashes): each one follows its nearest skin points"""
        s.wrapmask = mask; idx = np.where(mask)[0]; d, j = s.tree.query(s.X0[idx], k=4); w = 1 / (d + 1e-4) ** 2; s.wrap = (idx, j, w / w.sum(1)[:, None])

    def smooth_field(s, E, w, it=4, k=.6):
        """soften a delta field where w > 0 (E and w live on the welded points)"""
        for _ in range(it): E = E + (k * w)[:, None] * (s.A @ E - E)
        return E

    def mirror_map(s):
        if not hasattr(s, '_mm'):
            t = cKDTree(s.X0); R = s.X0 * [-1, 1, 1]; d, j = t.query(R); s._mm = j; s.mirr_err = d
            for p in s.parts[1:]:   # other parts: only inside the same part
                sl = s.sl[p]; t2 = cKDTree(s.X0[sl]); d2, j2 = t2.query(R[sl]); s._mm[sl] = j2 + sl.start
        return s._mm

    def mirror(s, D): return D[s.mirror_map()] * [-1, 1, 1]


class Pose:
    """one whole face. E = brush strokes on the welded skin; old = old shapes mixed in as they are."""
    def __init__(s, M, base=None):
        s.M = M; s.E = np.zeros((M.nw, 3)); s.O = np.zeros((M.n, 3)); s.ON = np.zeros((M.n, 3)); s.extra = np.zeros((M.n, 3))
        if base is not None: s.E += base.E; s.O += base.O; s.ON += base.ON; s.extra += base.extra

    def cur(s):
        """where the welded skin is now"""
        M = s.M; o = np.zeros((M.nw, 3)); np.add.at(o, M.wi, s.O[M.fs]); return M.Pw + o / np.bincount(M.wi)[:, None] + s.E

    def add(s, name, k=1.0, w=None):
        """old shape as clay; w = optional mask on the welded skin (then other parts follow by the mask of their nearest skin point)"""
        M = s.M; D = M.old[name] * k; Dn = M.oldN[name] * k
        if w is not None:
            wf = np.ones(M.n); wf[M.fs] = w[M.wi]; rest = np.ones(M.n, bool); rest[M.fs] = False; _, j = M.tree.query(M.X0[rest]); wf[rest] = w[j]; D = D * wf[:, None]; Dn = Dn * wf[:, None]
        s.O += D; s.ON += Dn; return s

    def grab(s, w, v): s.E += w[:, None] * np.asarray(v, float); return s

    def puff(s, w, amt):
        """out along the skin's own direction (fuller) or in (a soft line)"""
        N = s.M.wnormals(s.cur()); s.E += (w * amt)[:, None] * N; return s

    def toward(s, w, p, k):
        """pull points toward a point (k = part of the way)"""
        s.E += (w * k)[:, None] * (np.asarray(p, float) - s.cur()); return s

    def scale(s, w, c, f):
        """grow or shrink around a centre, per axis"""
        s.E += w[:, None] * ((s.cur() - np.asarray(c, float)) * (np.asarray(f, float) - 1)); return s

    def turn(s, w, c, axis, ang):
        """turn points round an axis through c"""
        a = np.asarray(axis, float); a /= np.linalg.norm(a); X = s.cur() - c; co, si = np.cos(ang), np.sin(ang); R = X * co + np.cross(a, X) * si + a * (X @ a)[:, None] * (1 - co); s.E += w[:, None] * (R - X); return s

    def soften(s, w, it=4, k=.6): s.E = s.M.smooth_field(s.E, w, it, k); return s

    def relax(s, w, it=3, k=.5):
        """smooth the SURFACE itself (not the stroke): takes out bags, folds and dents"""
        M = s.M
        for _ in range(it):
            X = s.cur(); s.E += (k * w)[:, None] * (M.A @ X - X)
        return s

    def part(s, mask, v=None, D=None):
        """move points of the other parts by hand (teeth, tongue): mask over all points"""
        if v is not None: s.extra[mask] += np.asarray(v, float)
        if D is not None: s.extra += D
        return s

    def delta(s):
        """the finished shape: a delta for every point of every part, and its normals for the skin"""
        M = s.M; D = s.O + s.extra; D[M.fs] += s.E[M.wi]
        if M.wrapmask.any(): idx, j, w = M.wrap; D[idx] += (s.E[j] * w[:, :, None]).sum(1)
        return D

    def normals(s, base_shift=None):
        """normal delta of the skin: old shapes keep theirs, the strokes add the change of the real surface"""
        M = s.M; b = M.Pw if base_shift is None else M.Pw + base_shift; o = np.zeros((M.nw, 3)); np.add.at(o, M.wi, s.O[M.fs]); o /= np.bincount(M.wi)[:, None]
        dn = M.wnormals(b + o + s.E) - M.wnormals(b + o); DN = s.ON.copy(); DN[M.fs] += dn[M.wi]
        if M.wrapmask.any(): idx, j, w = M.wrap; DN[idx] += (dn[j] * w[:, :, None]).sum(1)
        return DN


def write(M, d, base, shapes, order):
    """base = (D, DN) or None; shapes = {name: (D, DN)}; order = names. Writes what io.mjs write reads."""
    out = {}
    for p in M.parts:
        sl = M.sl[p]; r = M.raw[p]; n = sl.stop - sl.start; X = M.X0[sl].copy(); N = r['N'].copy()
        if base is not None:
            X += base[0][sl]; N = N + base[1][sl]; N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
        X.astype(np.float32).tofile(f'{d}/{p}.new.pos.f32'); N.astype(np.float32).tofile(f'{d}/{p}.new.nor.f32')
        np.stack([shapes[k][0][sl] for k in order]).astype(np.float32).tofile(f'{d}/{p}.new.tpos.f32')
        if r['hasN']: np.stack([shapes[k][1][sl] for k in order]).astype(np.float32).tofile(f'{d}/{p}.new.tnor.f32')
        out[p] = {'base': True, 'names': order, 'normals': bool(r['hasN'])}
    json.dump(out, open(d + '/out.json', 'w'))
