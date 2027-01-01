"""RIOWRAP step 3, second builder (run B): the generated curls as Rio's hair. Same input and output as ../genhair.py (run A), from which the cut, the picture reading and the loose hairs are taken.
What is different, all of it in the DATA (the page paint riowrap.js is not touched):
 1 coils: every bump of the mop is found as its own coil (each point climbs to the highest point near it; points that end on the same top are one coil). Teal is decided per coil, so a coil is teal or brown as a whole, with dark roots.
 2 light and dark: col.r is not only "open to the sky" but also how deep a point lies under the tops of the coils round it. Gaps go nearly black, tops stay light: the coils separate.
 3 form: the mop is made a little fuller (the target's mop is wider than the generated one), and the coils are sharpened (the difference to a smoothed copy is added once more).
 4 hairline: small shreds and thin cut edges near the scalp are dropped; the dark core under the mop ends one ring inside the mop, so no black blocks show under it.
build(H, G, g, Nf, c) -> {'Hair','HairMid','HairFar','Wisps'} as arrays for io.mjs, and facts for the log."""
import numpy as np, json, os
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components
from PIL import Image
from geo import *
import fast_simplification as fs
Q_ = dict(tri=(44000, 18000, 7000), lift=.55, wisps=460, teal_back=.75, seed=5, full=1.0, sharp=0., cutlow=.013, coil_smooth=5, shred=350, gap=.014, dark=1.0, teal_min=.16, calm=3)
Q_.update(json.loads(os.environ.get('HAIRB', '{}')))

def fib(n):
    i = np.arange(n) + .5; ph = np.arccos(1 - 2 * i / n); th = np.pi * (1 + 5 ** .5) * i; return np.c_[np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)]

def seen_from(V, dirs, cell=.0016, tol=.0035):
    """for every point: from how many of the directions it is the nearest thing in its cell"""
    cnt = np.zeros(len(V))
    for d in dirs:
        a = nm(np.cross(d, [.3, 1, .2])); b = np.cross(d, a); u = np.floor(V @ a / cell).astype(int); v = np.floor(V @ b / cell).astype(int); u -= u.min(); v -= v.min(); k = u * (v.max() + 1) + v; z = V @ d; zm = np.full(k.max() + 1, -9.); np.maximum.at(zm, k, z); cnt += z > zm[k] - tol
    return cnt / len(dirs)

def compact(V, F, *more):
    used = np.unique(F); re = -np.ones(len(V), int); re[used] = np.arange(len(used)); return (V[used], re[F]) + tuple(m[used] for m in more)

def vnorm(V, F):
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, F[:, k], fn)
    return nm(N)

def build(H, G, g, Nf, c):
    rng = np.random.default_rng(Q_['seed']); M = np.load(g + '/fullR.npz'); V = M['V'].astype(float); F = M['F'].astype(int)
    if np.einsum('ij,ij->i', V[F[:, 0]] - V.mean(0), np.cross(V[F[:, 1]] - V.mean(0), V[F[:, 2]] - V.mean(0))).sum() < 0: F = F[:, ::-1].copy()
    # the generated head reads the picture as a nearly frontal face; Rio's picture camera (chosen, as in rio-head) looks from his right. The mop is turned round the upright axis by the difference, so from that camera it lies as in the picture
    AL = json.load(open(g + '/align.json')); R = np.array(AL['R']); vdir = R[:, 2]; yaw_gen = np.degrees(np.arctan2(vdir[0], vdir[2])); turn = np.radians(Q_.get('turn', c['yaw'] - yaw_gen) if Q_.get('turn', 'auto') != 'auto' else c['yaw'] - yaw_gen)
    c0 = np.array(json.load(open(H.d + '/meta.json'))['bones']['Head']).reshape(4, 4).T[:3, 3] + [0, .105, -.005]; Ry = np.array([[np.cos(turn), 0, np.sin(turn)], [0, 1, 0], [-np.sin(turn), 0, np.cos(turn)]]); V0 = V; V = (V0 - c0) @ Ry.T + c0
    Pf = H.m['Face']['P']; hm = H.hw > .5; trf = cKDTree(Pf[hm]); _, j = G['tree'].query(V0); ds, js = trf.query(V); outw = ((V - Pf[hm][js]) * Nf[hm][js]).sum(1)
    dcur, _ = cKDTree(G['V'][G['hairy']]).query(V0); hv = (outw > Q_.get('out', .0035)) & (V[:, 1] > 1.11) & (dcur < .02) & ~((G['bump'][j] < .14) & (outw < .016)) & (outw > Q_['cutlow']) & ~((np.abs(V[:, 0]) > .075) & (V[:, 2] < .045) & (V[:, 1] < 1.165)); Vh, Fh, outw, Vh0 = compact(V, F[hv[F].all(1)], outw, V0)
    # 1 what can be seen from outside, and how open it lies. Whole pieces that no side ever sees (the inner wall of the hollow mesh) go out; the pieces that stay are kept whole, so no holes open up
    D = fib(110); D = D[D[:, 1] > -.30]; vis = seen_from(Vh, D); n = len(Vh); A = coo_matrix((np.ones(len(Fh) * 6), (np.r_[Fh.ravel(), np.roll(Fh, 1, 1).ravel()], np.r_[np.roll(Fh, 1, 1).ravel(), Fh.ravel()])), shape=(n, n)).tocsr(); A.data[:] = 1
    nc, lab_c = connected_components(A, directed=False); top = np.zeros(nc); np.maximum.at(top, lab_c, vis); size = np.bincount(lab_c, minlength=nc); good = (top > .12) & (size > Q_['shred']); keep = good[lab_c][Fh].all(1)
    L = diags(1 / np.maximum(A.sum(1).A1, 1)) @ A
    for _ in range(Q_.get('calm', 5)): Vh = Vh + .5 * (L @ Vh - Vh); Vh = Vh - .53 * (L @ Vh - Vh)      # the decoder's fine steps go, the curls stay
    hl = H.pts['hairline']; low = (Vh[:, 2] > hl[2] - .05) & (Vh[:, 1] < hl[1] + Q_.get('brow_clear', .006)) & (Vh[:, 0] < Q_.get('fringe_x', .022))      # 4 the target's forehead is clean on his right and in the middle (a crisp hairline); only over his left brow the fringe hangs down
    hang = Vh[:, 1] < hl[1] - Q_.get('hang', .05)      # the fringe ends at the brow, it does not hang to the temple
    Fk = Fh[keep & ~low[Fh].any(1) & ~hang[Fh].any(1) & ~(vis[Fh].max(1) < Q_.get('hidden', .04))]
    for _ in range(Q_.get('trim', 4)):      # 4 thin cut edges near the scalp go: a triangle at the open edge of the cut whose points lie low over the skin is dropped, a few times
        e = np.sort(np.vstack([Fk[:, [0, 1]], Fk[:, [1, 2]], Fk[:, [2, 0]]]), 1); ue, inv, cn = np.unique(e, axis=0, return_inverse=True, return_counts=True); onb = np.zeros(len(Vh), bool); onb[ue[cn == 1].ravel()] = True
        Fk = Fk[~(onb[Fk].any(1) & (outw[Fk].min(1) < Q_.get('trim_out', .022)))]
    Vh, Fh, vis, outw, Vh0 = compact(Vh, Fk, vis, outw, Vh0); n = len(Vh)
    A = coo_matrix((np.ones(len(Fh) * 3), (Fh.ravel(), np.roll(Fh, 1, 1).ravel())), shape=(n, n)); nc, lab_c = connected_components(A, directed=False); big = np.bincount(lab_c)[lab_c] > Q_['shred']; Vh, Fh, vis, outw, Vh0 = compact(Vh, Fh[big[Fh].all(1)], vis, outw, Vh0); n = len(Vh)      # bits set free by the trim
    A = coo_matrix((np.ones(len(Fh) * 6), (np.r_[Fh.ravel(), np.roll(Fh, 1, 1).ravel()], np.r_[np.roll(Fh, 1, 1).ravel(), Fh.ravel()])), shape=(n, n)).tocsr(); A.data[:] = 1; L = diags(1 / np.maximum(A.sum(1).A1, 1)) @ A
    Vs = Vh.copy()
    for _ in range(14): Vs = Vs + .5 * (L @ Vs - Vs)
    Vh = Vh + Q_['sharp'] * (Vh - Vs)                                   # 3 sharper coils
    cm = Vh[outw > .02].mean(0); Vh = Vh + (Vh - cm) * (Q_['full'] - 1) * ss(.004, .03, outw)[:, None] * np.array([1.25, 1, 1])   # 3 a fuller mop, most at the tips, widest sideways; the roots stay on the scalp
    Nh = vnorm(Vh, Fh); n_full = len(Fh)
    # 1 coils: climb to the highest point near by (height = how far out of the scalp, smoothed)
    hgt = outw.copy()
    for _ in range(Q_.get('coil_smooth', 12)): hgt = .5 * hgt + .5 * (L @ hgt)
    Ac = A.tocoo(); best = np.arange(n); bh = hgt.copy(); better = hgt[Ac.col] > bh[Ac.row]
    order = np.argsort(hgt[Ac.col]); r_, c_ = Ac.row[order], Ac.col[order]; best[r_] = np.where(hgt[c_] > hgt[r_], c_, best[r_])      # the last write wins = the highest neighbour
    for _ in range(40): best = best[best]
    tops, coil = np.unique(best, return_inverse=True); ncoil = len(tops)
    # 2 how deep under the tops round it
    trt = cKDTree(Vh[tops]); dk, jk = trt.query(Vh, k=min(4, ncoil)); toph = hgt[tops][jk].max(1); deep = np.clip(toph - hgt, 0, None)
    ao = np.clip(vis / .42, 0, 1) ** .85 * (Q_.get('floor', .22) + (1 - Q_.get('floor', .22)) * ss(Q_['gap'], .0015, deep)) * Q_['dark']
    # 2 teal from the target picture, through the generated head's own flat camera
    reg = json.load(open(g + '/reg2d.json')); Gg = (Vh0 - np.array(AL['t'])) @ R / AL['s']; Ga = (V0 - np.array(AL['t'])) @ R / AL['s']; Nh0 = Nh @ Ry
    px = lambda X: np.c_[reg['tx'] + reg['s'] * X[:, 0], reg['ty'] - reg['s'] * X[:, 1]]; U = px(Gg); Ua = np.floor(px(Ga) / 1.6).astype(int); Ua -= Ua.min(0); ka = Ua[:, 0] * (Ua[:, 1].max() + 1) + Ua[:, 1]; zm = np.full(ka.max() + 1, -9.); np.maximum.at(zm, ka, Ga[:, 2])
    Uh = np.floor(U / 1.6).astype(int) - np.floor(px(Ga) / 1.6).astype(int).min(0); kh = Uh[:, 0] * (Ua[:, 1].max() + 1) + Uh[:, 1]; front = (Gg[:, 2] > zm[np.clip(kh, 0, len(zm) - 1)] - .04) & (Nh0 @ R[:, 2] > -.05)   # R[:,2] = the picture's viewing axis in Rio's space
    T = np.array(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../riohead/target_closeup.png')).convert('RGB')).astype(float); xi = np.clip(np.round(U[:, 0]).astype(int), 0, T.shape[1] - 1); yi = np.clip(np.round(U[:, 1]).astype(int), 0, T.shape[0] - 1); rgb = T[yi, xi]
    facing = Nh0 @ R[:, 2] > .2; tl = np.clip((np.minimum(rgb[:, 1], rgb[:, 2]) - rgb[:, 0] - 8) / 45, 0, 1) * facing
    # locks: groups of near points; a lock the picture sees takes its own teal, a hidden one follows the rule (his left, front and top)
    lab = coil; cen = Vh[tops]; cnt = np.maximum(np.bincount(lab, minlength=ncoil), 1)
    zc = ((cen - c0) @ Ry + c0 - np.array(AL['t'])) @ R[:, 2] / AL['s']; infront = zc > np.median(Gg[:, 2]) - Q_.get('front_depth', .12)
    seenpts = np.bincount(lab, facing & front, ncoil); lt = np.bincount(lab, tl * (facing & front), ncoil) / np.maximum(seenpts, 1); seen = infront & (seenpts > .12 * cnt) & (seenpts > 8)
    rule = np.clip(.90 * ss(.20, .55, ss(-.02, .09, cen[:, 2]) * ss(-.03, .06, cen[:, 0])) + .30 * ss(1.24, 1.28, cen[:, 1]) * ss(-.02, .09, cen[:, 2]), 0, .9) * Q_['teal_back']
    coil_teal = np.where(seen, lt > Q_['teal_min'], rng.random(ncoil) < rule).astype(float); coil_teal *= cen[:, 1] > hl[1] - Q_.get('teal_low', .02)
    teal = coil_teal[lab]
    for _ in range(2): teal = .5 * teal + .5 * (L @ teal)
    teal = ss(.3, .7, teal) * (.25 + .75 * ss(Q_['gap'] * 1.3, .003, deep))      # teal on the turns that stand out, dark roots
    grp = rng.random(len(cen))[lab]
    # 3 the way the strands run
    rad = nm(Vh - c0); tan = nm(np.cross(Nh, rad) + 1e-6 * np.array([1, 0, 0]))      # strands wind round the way out of the head
    swing = ss(.004, .035, outw) * .9
    col = np.c_[ao, np.clip(teal, 0, 1), grp, swing]
    # 4 the dark core: his own scalp lifted under the mop
    trh = cKDTree(Vh); dh, jh = trh.query(Pf, distance_upper_bound=.045); cov = np.isfinite(dh) & hm; jh = np.where(cov, jh, 0); up = np.where(cov, ((Vh[jh] - Pf) * Nf).sum(1), 0); cov &= (up > .003) & (dh < Q_.get('core_reach', .02)) & ((Pf[:, 2] < H.pts['hairline'][2] - .035) | (Pf[:, 1] > H.pts['hairline'][1] + Q_.get('core_front', .004))) & (Pf[:, 1] > H.pts['hairline'][1] - .002 - .30 * np.maximum(0, H.pts['hairline'][2] - Pf[:, 2]))      # only the scalp under the mop, never the forehead under the fringe
    I = H.I; bad = np.zeros(len(Pf), bool); e_ = np.vstack([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); np.logical_or.at(bad, H.iv[e_[:, 0]], ~cov[e_[:, 1]]); np.logical_or.at(bad, H.iv[e_[:, 1]], ~cov[e_[:, 0]]); cov &= ~bad[H.iv]; ft = I[cov[I].all(1)]; lift = np.clip(up * Q_['lift'], .0015, .008); Pc = Pf + Nf * lift[:, None]; Pc, Ic, Nc = compact(Pc, ft, Nf)
    core = dict(pos=Pc, nor=Nc, uv=np.zeros((len(Pc), 2)), col=np.c_[np.full(len(Pc), .16), np.zeros(len(Pc)), np.full(len(Pc), .5), np.zeros(len(Pc))], tan=nm(np.cross(Nc, [0, 1, 0]) + 1e-6), idx=Ic)
    out = {}; tr_full = cKDTree(Vh)
    for name, target in zip(('Hair', 'HairMid', 'HairFar'), Q_['tri']):
        v2, f2 = fs.simplify(Vh.astype(np.float32), Fh.astype(np.int32), target_count=target - len(Ic), agg=Q_.get('agg', 4)); v2 = v2.astype(float); f2 = f2.astype(int); ok = (f2[:, 0] != f2[:, 1]) & (f2[:, 1] != f2[:, 2]) & (f2[:, 0] != f2[:, 2]); v2, f2 = compact(v2, f2[ok]); _, jj = tr_full.query(v2); n2 = vnorm(v2, f2); t2 = nm(np.cross(n2, nm(v2 - c0)) + 1e-6 * np.array([1, 0, 0]))
        o = dict(pos=np.vstack([v2, core['pos']]), nor=np.vstack([n2, core['nor']]), uv=np.zeros((len(v2) + len(Pc), 2)), col=np.vstack([col[jj], core['col']]), tan=np.vstack([t2, core['tan']]), idx=np.vstack([f2, core['idx'] + len(v2)])); out[name] = o
    # 5 loose hairs round the outline (as rio-head): small thin arcs that leave the mop
    cand = np.where(vis > .45)[0]; pw = cand[rng.choice(len(cand), Q_['wisps'], replace=False)]; Wl = [[], [], [], [], [], []]; n0 = 0
    for j in pw:
        Nj = Nh[j]; t0 = rng.normal(0, 1, 3); t0 = nm(t0 - Nj * (t0 @ Nj)); L_ = rng.uniform(.010, .022); s = np.linspace(0, 1, 6); dr = nm(Nj * .8 + t0 * rng.uniform(.3, 1.2)); ax = nm(rng.normal(0, 1, 3)); ang = rng.uniform(.8, 1.5) * rng.choice([-1, 1]); pts = [Vh[j] + Nj * .001]
        for k in range(5): dr = nm(dr * np.cos(ang) + np.cross(ax, dr) * np.sin(ang) + ax * (ax @ dr) * (1 - np.cos(ang))); pts.append(pts[-1] + dr * L_ / 5)
        pts = np.array(pts); Tn = nm(np.gradient(pts, axis=0)); tlw = float(teal[j] > .5)
        for k in range(6):
            for sgn in (-1, 1): Wl[0].append(pts[k]); Wl[1].append(Nj); Wl[2].append([sgn, s[k]]); Wl[3].append([1, tlw, rng.random(), .9]); Wl[4].append(Tn[k])
        for k in range(5): q = n0 + k * 2; Wl[5] += [[q, q + 1, q + 2], [q + 2, q + 1, q + 3]]
        n0 += 12
    out['Wisps'] = dict(pos=np.array(Wl[0]), nor=np.array(Wl[1]), uv=np.array(Wl[2]), col=np.array(Wl[3]), tan=np.array(Wl[4]), idx=np.array(Wl[5]))
    info = dict(coils=int(ncoil), coils_teal=int(coil_teal.sum()), coils_seen=int(seen.sum()), turn_deg=float(np.degrees(turn)), source_triangles=int(n_full), tris={k: int(len(v['idx'])) for k, v in out.items()}, core_tris=int(len(Ic)), teal_share=float((teal > .5).mean()), seen_by_picture=float(front.mean()), locks=int(ncoil))
    print('generated curls: %d triangles seen from outside -> near/mid/far/loose %s, dark core %d, teal %.0f %% of the points, the picture sees %.0f %%' % (n_full, [info['tris'][k] for k in ('Hair', 'HairMid', 'HairFar', 'Wisps')], len(Ic), 100 * info['teal_share'], 100 * info['seen_by_picture']))
    return out, info
