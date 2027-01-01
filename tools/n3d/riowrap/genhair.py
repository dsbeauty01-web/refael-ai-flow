"""RIOWRAP step 3: the curls of the GENERATED head as Rio's hair (they are its best part).
Cut the mop off the generated mesh (where the surface turns every way inside 8 mm), throw away what can never be seen from outside, reduce to three levels for the phone, and give every point what the page paint wants:
 col.r = how open to the light (counted from 70 sides: deep gaps are dark), col.g = teal (read from the target picture through the generated head's own camera where the picture sees the point; behind, by the rule "front and top, his left"),
 col.b = which lock (for the late swing in groups), col.a = how much it swings (more at the tips), tan = the way the curl runs (the direction in which its surface does not turn).
Under the curls a dark core: Rio's own scalp lifted, so no skin shows through the gaps. Loose hairs round the outline as in rio-head.
build(H, G, g, Nf, c) -> {'Hair','HairMid','HairFar','Wisps'} as arrays for io.mjs, and facts for the log."""
import numpy as np, json, os
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components
from PIL import Image
from geo import *
import fast_simplification as fs
Q_ = dict(tri=(44000, 18000, 7500), lift=.55, wisps=520, teal_back=.45, seed=5)
Q_.update(json.loads(os.environ.get('GENHAIR', '{}')))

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
    c0 = np.array(json.load(open(H.d + '/meta.json'))['bones']['Head']).reshape(4, 4).T[:3, 3] + [0, .105, -.005]; Ry = np.array([[np.cos(turn), 0, np.sin(turn)], [0, 1, 0], [-np.sin(turn), 0, np.cos(turn)]]); V0 = V; V = ((V0 - c0) @ Ry.T) * Q_.get('fit', .985) + c0 - [0, Q_.get('drop', .002), 0]      # a little smaller and lower: the mop sits down on his skull, no skin shows under it
    Pf = H.m['Face']['P']; hm = H.hw > .5; trf = cKDTree(Pf[hm]); _, j = G['tree'].query(V0); ds, js = trf.query(V); outw = ((V - Pf[hm][js]) * Nf[hm][js]).sum(1)
    dcur, _ = cKDTree(G['V'][G['hairy']]).query(V0); hv = (outw > Q_.get('out', .0035)) & (V[:, 1] > 1.11) & (dcur < .02) & ~((G['bump'][j] < .14) & (outw < .016)) & (outw > .006) & ~((outw < Q_.get('front_out', .011)) & (V[:, 2] > .045) & (V[:, 1] < H.pts['hairline'][1] + .025)) & ~((np.abs(V[:, 0]) > .075) & (V[:, 2] < .045) & (V[:, 1] < 1.165)); Vh, Fh, outw, Vh0 = compact(V, F[hv[F].all(1)], outw, V0)
    # 1 what can be seen from outside, and how open it lies. Whole pieces that no side ever sees (the inner wall of the hollow mesh) go out; the pieces that stay are kept whole, so no holes open up
    D = fib(110); D = D[D[:, 1] > -.30]; vis = seen_from(Vh, D); n = len(Vh); A = coo_matrix((np.ones(len(Fh) * 6), (np.r_[Fh.ravel(), np.roll(Fh, 1, 1).ravel()], np.r_[np.roll(Fh, 1, 1).ravel(), Fh.ravel()])), shape=(n, n)).tocsr(); A.data[:] = 1
    nc, lab_c = connected_components(A, directed=False); top = np.zeros(nc); np.maximum.at(top, lab_c, vis); size = np.bincount(lab_c, minlength=nc); good = (top > .12) & (size > Q_.get('min_piece', 1500)); keep = good[lab_c][Fh].all(1)
    L = diags(1 / np.maximum(A.sum(1).A1, 1)) @ A
    for _ in range(Q_.get('calm', 5)): Vh = Vh + .5 * (L @ Vh - Vh); Vh = Vh - .53 * (L @ Vh - Vh)      # the decoder's fine steps go, the curls stay
    Vh, Fh, vis, outw, Vh0 = compact(Vh, Fh[keep], vis, outw, Vh0); Nh = vnorm(Vh, Fh); n_full = len(Fh)
    ao = np.clip(vis / .42, 0, 1) ** .85
    # 2 teal from the target picture, through the generated head's own flat camera
    reg = json.load(open(g + '/reg2d.json')); Gg = (Vh0 - np.array(AL['t'])) @ R / AL['s']; Ga = (V0 - np.array(AL['t'])) @ R / AL['s']; Nh0 = Nh @ Ry
    px = lambda X: np.c_[reg['tx'] + reg['s'] * X[:, 0], reg['ty'] - reg['s'] * X[:, 1]]; U = px(Gg); Ua = np.floor(px(Ga) / 1.6).astype(int); Ua -= Ua.min(0); ka = Ua[:, 0] * (Ua[:, 1].max() + 1) + Ua[:, 1]; zm = np.full(ka.max() + 1, -9.); np.maximum.at(zm, ka, Ga[:, 2])
    Uh = np.floor(U / 1.6).astype(int) - np.floor(px(Ga) / 1.6).astype(int).min(0); kh = Uh[:, 0] * (Ua[:, 1].max() + 1) + Uh[:, 1]; front = (Gg[:, 2] > zm[np.clip(kh, 0, len(zm) - 1)] - .04) & (Nh0 @ R[:, 2] > -.05)   # R[:,2] = the picture's viewing axis in Rio's space
    T = np.array(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../riohead/target_closeup.png')).convert('RGB')).astype(float); xi = np.clip(np.round(U[:, 0]).astype(int), 0, T.shape[1] - 1); yi = np.clip(np.round(U[:, 1]).astype(int), 0, T.shape[0] - 1); rgb = T[yi, xi]
    facing = Nh0 @ R[:, 2] > .2; tl = np.clip((np.minimum(rgb[:, 1], rgb[:, 2]) - rgb[:, 0] - 8) / 45, 0, 1) * facing
    # single curls: every bump of the mop that stands out is one curl (tops = points further out than all their neighbours, at least 9 mm apart); a point belongs to the nearest top
    n = len(Vh); A = coo_matrix((np.ones(len(Fh) * 6), (np.r_[Fh.ravel(), np.roll(Fh, 1, 1).ravel()], np.r_[np.roll(Fh, 1, 1).ravel(), Fh.ravel()])), shape=(n, n)).tocsr(); A.data[:] = 1; L = diags(1 / np.maximum(A.sum(1).A1, 1)) @ A
    hgt = outw.copy()
    for _ in range(6): hgt = .5 * hgt + .5 * (L @ hgt)
    E_ = np.vstack([Fh[:, [0, 1]], Fh[:, [1, 2]], Fh[:, [2, 0]]]); nbmax = np.full(n, -9.); np.maximum.at(nbmax, E_[:, 0], hgt[E_[:, 1]]); np.maximum.at(nbmax, E_[:, 1], hgt[E_[:, 0]]); tops = np.where(hgt >= nbmax)[0]; tops = tops[np.argsort(-hgt[tops])]; seeds = []
    for t in tops:
        if not seeds or np.min(np.linalg.norm(Vh[seeds] - Vh[t], axis=1)) > Q_.get('curl_gap', .009): seeds.append(t)
    cen = Vh[seeds]; dseed, lab = cKDTree(cen).query(Vh); cn = np.bincount(lab, minlength=len(cen)); lo = np.full(len(cen), 9.); hi = np.full(len(cen), -9.); np.minimum.at(lo, lab, hgt); np.maximum.at(hi, lab, hgt); relh = (hgt - lo[lab]) / np.maximum(hi[lab] - lo[lab], 1e-4)
    zc = ((cen - c0) @ Ry + c0 - np.array(AL['t'])) @ R[:, 2] / AL['s']; seenshare = np.where(zc > np.median(Gg[:, 2]) - Q_.get('front_depth', .12), 1., 0.); lt = np.bincount(lab, tl, len(cen)) / np.maximum(np.bincount(lab, facing, len(cen)), 1)      # a lock in the front half of the mop takes the picture's colour at its place, a lock behind follows the rule
    rule = np.clip(.85 * ss(.20, .55, ss(-.02, .09, cen[:, 2]) * ss(-.03, .06, cen[:, 0])) + .25 * ss(1.24, 1.28, cen[:, 1]) * ss(-.02, .09, cen[:, 2]), 0, .85) * Q_['teal_back']
    lock_rule = (rng.random(len(cen)) < rule).astype(float)
    rule0 = rule / max(Q_['teal_back'], 1e-6); curl_teal = np.where(seenshare > 0, ((lt > Q_.get('teal_thr', .16)) & (rule0 > .04)) | ((rule0 > .32) & (rng.random(len(cen)) < Q_.get('fore', .85))), lock_rule > .5).astype(float); teal = curl_teal[lab]      # whole curls are teal or brown
    for _ in range(2): teal = .5 * teal + .5 * (L @ teal)
    grp = rng.random(len(cen))[lab]
    # 3 the way the strands run
    rad = nm(Vh - c0); tan = nm(np.cross(Nh, rad) + 1e-6 * np.array([1, 0, 0]))      # strands wind round the way out of the head
    swing = ss(.004, .035, outw) * .9
    shade = np.clip(ao * (.30 + .70 * relh ** .8) * 1.25, 0, 1)      # every curl: light on its top, dark at its foot, black in the gaps
    col = np.c_[shade, np.clip(teal, 0, 1), grp, swing]; uvh = np.c_[grp * 40, dseed]
    if Q_.get('mode', 'coils') == 'coils': return coils_on_layout(H, Vh, Fh, Nh, vis, hgt, teal, c0, rng, n_full, turn)
    # 4 the dark core: his own scalp lifted under the mop
    trh = cKDTree(Vh); dh, jh = trh.query(Pf, distance_upper_bound=.045); cov = np.isfinite(dh) & hm; jh = np.where(cov, jh, 0); up = np.where(cov, ((Vh[jh] - Pf) * Nf).sum(1), 0); cov &= (up > .003) & (dh < .03) & (Pf[:, 1] > H.pts['hairline'][1] - .002 - .30 * np.maximum(0, H.pts['hairline'][2] - Pf[:, 2]))      # only the scalp under the mop, never the forehead under the fringe
    if not Q_.get('core', 0): cov[:] = False      # the core drew black blocks at the hairline; his own scalp paint is dark under the mop
    I = H.I; ft = I[cov[I].all(1)]; lift = np.clip(up * Q_['lift'], .0015, .014); Pc = Pf + Nf * lift[:, None]; Pc, Ic, Nc = compact(Pc, ft, Nf)
    core = dict(pos=Pc, nor=Nc, uv=np.zeros((len(Pc), 2)), col=np.c_[np.full(len(Pc), .16), np.zeros(len(Pc)), np.full(len(Pc), .5), np.zeros(len(Pc))], tan=nm(np.cross(Nc, [0, 1, 0]) + 1e-6), idx=Ic)
    out = {}; tr_full = cKDTree(Vh)
    for name, target in zip(('Hair', 'HairMid', 'HairFar'), Q_['tri']):
        v2, f2 = fs.simplify(Vh.astype(np.float32), Fh.astype(np.int32), target_count=target - len(Ic), agg=Q_.get('agg', 4)); v2 = v2.astype(float); f2 = f2.astype(int); ok = (f2[:, 0] != f2[:, 1]) & (f2[:, 1] != f2[:, 2]) & (f2[:, 0] != f2[:, 2]); v2, f2 = compact(v2, f2[ok]); _, jj = tr_full.query(v2); n2 = vnorm(v2, f2); t2 = nm(np.cross(n2, nm(v2 - c0)) + 1e-6 * np.array([1, 0, 0]))
        o = dict(pos=np.vstack([v2, core['pos']]), nor=np.vstack([n2, core['nor']]), uv=np.vstack([uvh[jj], np.zeros((len(Pc), 2))]), col=np.vstack([col[jj], core['col']]), tan=np.vstack([t2, core['tan']]), idx=np.vstack([f2, core['idx'] + len(v2)])); out[name] = o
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
    info = dict(turn_deg=float(np.degrees(turn)), source_triangles=int(n_full), tris={k: int(len(v['idx'])) for k, v in out.items()}, core_tris=int(len(Ic)), teal_share=float((teal > .5).mean()), seen_by_picture=float(front.mean()), curls=int(len(cen)))
    print('generated curls: %d triangles seen from outside -> near/mid/far/loose %s, dark core %d, teal %.0f %% of the points, the picture sees %.0f %%' % (n_full, [info['tris'][k] for k in ('Hair', 'HairMid', 'HairFar', 'Wisps')], len(Ic), 100 * info['teal_share'], 100 * info['seen_by_picture']))
    return out, info


def coils_on_layout(H, Vh, Fh, Nh, vis, hgt, teal, c0, rng, n_full, turn):
    """Round 4: the generated mop gives the LAYOUT (where every curl stands, which way it points, which are teal, the outline), and each curl is drawn as a clean coil of tube (the coil of tools/n3d/riohead/hair.py, smaller and more of them).
    Why: three judged rounds said the generated curls themselves read as lumps, not as coils. The generated mop itself stays inside as the dark core, drawn in by 9 mm."""
    import hair as RHAIR
    n = len(Vh); E_ = np.vstack([Fh[:, [0, 1]], Fh[:, [1, 2]], Fh[:, [2, 0]]]); nbmax = np.full(n, -9.); np.maximum.at(nbmax, E_[:, 0], hgt[E_[:, 1]]); np.maximum.at(nbmax, E_[:, 1], hgt[E_[:, 0]]); tops = np.where((hgt >= nbmax) & (vis > .15))[0]; tops = tops[np.argsort(-hgt[tops])]; gap = Q_.get('coil_gap', .0105)
    while True:
        seeds = []
        for t in tops:
            if not seeds or np.min(np.linalg.norm(Vh[seeds] - Vh[t], axis=1)) > gap: seeds.append(t)
        if len(seeds) <= Q_.get('coils', 128): break
        gap *= 1.05
    seeds = np.array(seeds); tr = cKDTree(Vh); k = Q_.get('coil_size', .93); coils = []
    for j in seeds:
        nb = tr.query_ball_point(Vh[j], .008); N = nm(nm(Nh[nb].mean(0)) + nm(Vh[j] - c0)); top = ss(.13, .17, Vh[j][1] - c0[1] + .105); tilt = rng.normal(0, 1, 3); tilt -= N * (tilt @ N); a = nm(N * .8 + nm(tilt) * rng.uniform(.5, 1.8) + np.array([0, -.30, 0]) * (1 - top)); coils.append((Vh[j] - N * Q_.get('coil_in', .010), a, float(teal[j] > .5), int(rng.integers(1 << 30))))
    vc, fc = fs.simplify(Vh.astype(np.float32), Fh.astype(np.int32), target_count=Q_.get('core_tri', 4500), agg=4); vc = vc.astype(float); fc = fc.astype(int); ok = (fc[:, 0] != fc[:, 1]) & (fc[:, 1] != fc[:, 2]) & (fc[:, 0] != fc[:, 2]); vc, fc = compact(vc, fc[ok]); ncn = vnorm(vc, fc); Ac = coo_matrix((np.ones(len(fc) * 6), (np.r_[fc.ravel(), np.roll(fc, 1, 1).ravel()], np.r_[np.roll(fc, 1, 1).ravel(), fc.ravel()])), shape=(len(vc), len(vc))).tocsr(); Ac.data[:] = 1; Lc = diags(1 / np.maximum(Ac.sum(1).A1, 1)) @ Ac
    ncc, labc = connected_components(Ac, directed=False); big = np.bincount(labc)[labc] > 150; vc, fc = compact(vc, fc[big[fc].all(1)]); Ac = coo_matrix((np.ones(len(fc) * 6), (np.r_[fc.ravel(), np.roll(fc, 1, 1).ravel()], np.r_[np.roll(fc, 1, 1).ravel(), fc.ravel()])), shape=(len(vc), len(vc))).tocsr(); Ac.data[:] = 1; Lc = diags(1 / np.maximum(Ac.sum(1).A1, 1)) @ Ac      # small loose bits out: smoothed, they shrink to a point, and the page's lock sorter stops on a lock without size
    for _ in range(10): vc = vc + .6 * (Lc @ vc - vc)      # the core is a calm dark body, no edges
    ncn = vnorm(vc, fc); vc = vc - ncn * Q_.get('core_in', .006)
    L = {'Hair': dict(spt=10, sides=5, fat=1.25), 'HairMid': dict(spt=7, sides=4, fat=1.3), 'HairFar': dict(spt=5, sides=3, fat=1.45)} if Q_.get('small') else {'Hair': dict(spt=13, sides=6, fat=1.05), 'HairMid': dict(spt=9, sides=5, fat=1.1), 'HairFar': dict(spt=6, sides=3, fat=1.2)}; out = {}; nt = sum(c_[2] for c_ in coils)
    for name, o in L.items():
        A = [[], [], [], [], [], []]; n0 = 0
        for lid, (p, a, tl, sd) in enumerate(coils):
            q = list(RHAIR.coil(p, a, np.random.default_rng(sd), lid, o['spt'], o['sides'], 0, tl, o['fat'])); q[0] = p + (q[0] - p) * k
            for u, v in zip(A[:5], q[:5]): u.append(v)
            A[5].append(q[5] + n0); n0 += len(q[0])
        A[0].append(vc); A[1].append(ncn); A[2].append(np.c_[np.full(len(vc), len(coils) + 1.5), vc[:, 1] * 40]); A[3].append(np.c_[np.full(len(vc), Q_.get('core_shade', .15)), np.zeros(len(vc)), np.full(len(vc), .5), np.zeros(len(vc))]); A[4].append(nm(np.cross(ncn, [0, 1, 0]) + 1e-6)); A[5].append(fc + n0)
        o_ = dict(pos=np.vstack(A[0]), nor=np.vstack(A[1]), uv=np.vstack(A[2]), col=np.clip(np.vstack(A[3]), 0, 1), tan=np.vstack(A[4])); ix = np.vstack(A[5]); used = np.unique(ix); re = -np.ones(len(o_['pos']), int); re[used] = np.arange(len(used)); out[name] = {kk: v[used] for kk, v in o_.items()}; out[name]['idx'] = re[ix]
    cand = np.where(vis > .45)[0]; pw = cand[rng.choice(len(cand), Q_['wisps'], replace=False)]; Wl = [[], [], [], [], [], []]; n0 = 0
    for j in pw:
        Nj = Nh[j]; t0 = rng.normal(0, 1, 3); t0 = nm(t0 - Nj * (t0 @ Nj)); L_ = rng.uniform(.010, .022); s = np.linspace(0, 1, 6); dr = nm(Nj * .8 + t0 * rng.uniform(.3, 1.2)); ax = nm(rng.normal(0, 1, 3)); ang = rng.uniform(.8, 1.5) * rng.choice([-1, 1]); pts = [Vh[j] + Nj * .004]
        for kk in range(5): dr = nm(dr * np.cos(ang) + np.cross(ax, dr) * np.sin(ang) + ax * (ax @ dr) * (1 - np.cos(ang))); pts.append(pts[-1] + dr * L_ / 5)
        pts = np.array(pts); Tn = nm(np.gradient(pts, axis=0)); tlw = float(teal[j] > .5)
        for kk in range(6):
            for sgn in (-1, 1): Wl[0].append(pts[kk]); Wl[1].append(Nj); Wl[2].append([sgn, s[kk]]); Wl[3].append([1, tlw, rng.random(), .9]); Wl[4].append(Tn[kk])
        for kk in range(5): q = n0 + kk * 2; Wl[5] += [[q, q + 1, q + 2], [q + 2, q + 1, q + 3]]
        n0 += 12
    out['Wisps'] = dict(pos=np.array(Wl[0]), nor=np.array(Wl[1]), uv=np.array(Wl[2]), col=np.array(Wl[3]), tan=np.array(Wl[4]), idx=np.array(Wl[5]))
    info = dict(mode='coils on the generated layout', turn_deg=float(np.degrees(turn)), source_triangles=int(n_full), coils=len(coils), teal_coils=int(nt), gap_mm=float(gap * 1000), tris={kk: int(len(v['idx'])) for kk, v in out.items()})
    print('coils on the generated layout: %d coils (%d teal), %.1f mm apart, triangles near/mid/far/loose %s' % (len(coils), nt, gap * 1000, [info['tris'][kk] for kk in ('Hair', 'HairMid', 'HairFar', 'Wisps')])); return out, info
