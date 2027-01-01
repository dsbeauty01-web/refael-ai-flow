"""RIOWRAP, bought head, step 3: its PAINTED curls as Rio's hair. build(H, G, g, Nf, c) as ../genhair.py, called through wrap.py's HAIR=runb hook (buildt.py puts this file in the place of hairb).
Cut: every point of the bought head that is not skin-coloured, stands out of Rio's wrapped skin and lies in the hair zone; whole pieces only. No smoothing: the mesh is clean.
Three levels (fast_simplification), every point keeps the painted colour of the nearest point of the full mesh.
For the page paint riowrapt.js: uv = painted red, green; col = (how open, painted blue, which group for the late swing, how much it swings); tan = along the curl. Loose hairs as in rio-head, coloured from the paint under them."""
import numpy as np, json, os
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from geo import *
import fast_simplification as fs
Q_ = dict(tri=(34000, 16000, 6500), wisps=380, seed=5, out=.005, piece=300)
Q_.update(json.loads(os.environ.get('HAIRT', '{}')))
def compact(V, F, *more):
    used = np.unique(F); re = -np.ones(len(V), int); re[used] = np.arange(len(used)); return (V[used], re[F]) + tuple(m[used] for m in more)
def vnorm(V, F):
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, F[:, k], fn)
    return nm(N)
def skin_coloured(C): return (C[:, 0] > C[:, 2] + .12) & (C[:, 0] > .35)
def build(H, G, g, Nf, c):
    rng = np.random.default_rng(Q_['seed']); M = np.load(g + '/fullR.npz'); V = M['V'].astype(float); F = M['F'].astype(int); C = M['C'].astype(float)
    u_, first, inv = np.unique(np.round(V, 5), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); V = V[first]; C = C[first]; F = inv[F]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]      # the bought mesh is cut along the seams of its picture map: points that share a place become one, or it falls into shreds
    Pf = H.m['Face']['P']; hm = H.hw > .5; trf = cKDTree(Pf[hm]); ds, js = trf.query(V); outw = ((V - Pf[hm][js]) * Nf[hm][js]).sum(1); hl = H.pts['hairline']
    c0 = np.array(json.load(open(H.d + '/meta.json'))['bones']['Head']).reshape(4, 4).T[:3, 3] + [0, .105, -.005]
    brow = (V[:, 2] > hl[2] - .04) & (V[:, 1] < hl[1] - .012) & (outw < .010)                                   # brows and lashes are dark too, but lie on the face
    ear = (np.abs(V[:, 0]) > .075) & (V[:, 2] < .045) & (V[:, 1] < 1.165)
    _, jg = G['tree'].query(V); bump = G['bump'][jg]; curly = (bump > Q_.get('bump', .22)) & (V[:, 1] > 1.12) & ~ear & ~brow; dcur, _ = cKDTree(V[curly]).query(V)      # curls turn every way inside 8 mm; the shaved sides are as dark but smooth, they stay skin
    hv = (dcur < Q_.get('reach', .012)) & ~(skin_coloured(C) & (bump < .15)) & (outw > -.03) & (V[:, 1] > 1.105) & ~brow & ~ear & (ds < .09)      # colour alone will not do: the light side of a brown curl is as warm as skin. Skin colour only counts where the surface is smooth (the forehead under the fringe)
    Vh, Fh, Ch, outw = compact(V, F[hv[F].all(1)], C, outw); n = len(Vh); A = coo_matrix((np.ones(len(Fh) * 3), (Fh.ravel(), np.roll(Fh, 1, 1).ravel())), shape=(n, n)); nc, lab = connected_components(A, directed=False); big = np.bincount(lab)[lab] > Q_['piece']
    Vh, Fh, Ch, outw = compact(Vh, Fh[big[Fh].all(1)], Ch, outw); n_full = len(Fh); tr_full = cKDTree(Vh)
    # Rio's skull under the mop was not fitted (the bought head shows no scalp there) and may stand INTO the curls and cut them to shreds: where curls lie lower than 3 mm over his scalp, the scalp is drawn in under them, smoothly
    kk = min(40, len(Vh)); dq, jq = tr_full.query(Pf, k=kk, distance_upper_bound=.035); fin = np.isfinite(dq); jq = np.where(fin, jq, 0); rel = Vh[jq] - Pf[:, None, :]; hgt = (rel * Nf[:, None, :]).sum(2); lat = np.linalg.norm(rel - hgt[..., None] * Nf[:, None, :], axis=2); use = fin & (lat < .010)
    low = np.where(use, hgt, 9.).min(1); disp = np.where((low < .003) & hm & (Pf[:, 1] > hl[1] - .03), np.clip(low - .003, -.03, 0), 0.); I = H.I; iv = H.iv; e_ = np.vstack([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); dw = np.zeros(iv.max() + 1); np.minimum.at(dw, iv, disp)
    for _ in range(12):
        sm = np.zeros_like(dw); cn = np.zeros_like(dw)
        for a_, b_ in ((0, 1), (1, 0)): np.add.at(sm, iv[e_[:, a_]], dw[iv[e_[:, b_]]]); np.add.at(cn, iv[e_[:, a_]], 1)
        dw = np.minimum(dw, .5 * dw + .5 * sm / np.maximum(cn, 1))
    disp = dw[iv] * ss(hl[1] - .03, hl[1] + .01, Pf[:, 1]) * ss(hl[2] - .015, hl[2] - .045, Pf[:, 2])      # not at the front: a ledge at the hairline shows as a band on the forehead; Pf = Pf + Nf * disp[:, None]; H.m['Face']['P'] = Pf; Nf = normals(Pf, I, iv); save(H.d, 'Face', pos=Pf, nor=Nf); np.save(H.d + '/scalp_disp.npy', disp); print('scalp drawn in under the curls: %d points, %.1f mm at most' % ((disp < -.0005).sum(), -disp.min() * 1000))
    cen = Vh[rng.choice(len(Vh), 70, replace=False)]; grpc = rng.random(70); out = {}
    for name, target in zip(('Hair', 'HairMid', 'HairFar'), Q_['tri']):
        v2, f2 = fs.simplify(Vh.astype(np.float32), Fh.astype(np.int32), target_count=target, agg=Q_.get('agg', 5)); v2 = v2.astype(float); f2 = f2.astype(int); ok = (f2[:, 0] != f2[:, 1]) & (f2[:, 1] != f2[:, 2]) & (f2[:, 0] != f2[:, 2]); v2, f2 = compact(v2, f2[ok])
        _, jj = tr_full.query(v2, k=4); cc = Ch[jj].mean(1) if name != 'Hair' else Ch[jj[:, 0]]; ow = outw[jj[:, 0]]; n2 = vnorm(v2, f2); t2 = nm(np.cross(n2, nm(v2 - c0)) + 1e-6 * np.array([1, 0, 0])); _, lc = cKDTree(cen).query(v2)
        out[name] = dict(pos=v2, nor=n2, uv=cc[:, :2], col=np.c_[np.ones(len(v2)), cc[:, 2], grpc[lc], ss(.006, .04, ow) * .9], tan=t2, idx=f2)
    # a dark core: Rio's own scalp under the mop, so no skin shows through the rings (one ring inside the mop's edge)
    dh, jh = tr_full.query(Pf, distance_upper_bound=.03); _, ja = cKDTree(V).query(Pf); cov = np.isfinite(dh) & hm & (Pf[:, 1] > hl[1] + .004) & ~skin_coloured(C)[ja];      # never where the bought paint shows skin (the forehead under the fringe) I = H.I; bad = np.zeros(len(Pf), bool); e_ = np.vstack([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); np.logical_or.at(bad, H.iv[e_[:, 0]], ~cov[e_[:, 1]]); np.logical_or.at(bad, H.iv[e_[:, 1]], ~cov[e_[:, 0]]); cov &= ~bad[H.iv]
    Pc, Ic, Nc = compact(Pf + Nf * .0012, I[cov[I].all(1)], Nf); ncore = len(Ic)
    for name in ('Hair', 'HairMid', 'HairFar'):
        o = out[name]; k = len(o['pos']); o['pos'] = np.vstack([o['pos'], Pc]); o['nor'] = np.vstack([o['nor'], Nc]); o['uv'] = np.vstack([o['uv'], np.tile([.07, .045], (len(Pc), 1))]); o['col'] = np.vstack([o['col'], np.tile([0., .03, .5, 0.], (len(Pc), 1))]); o['tan'] = np.vstack([o['tan'], nm(np.cross(Nc, [0, 1, 0]) + 1e-6)]); o['idx'] = np.vstack([o['idx'], Ic + k])
    # loose hairs round the outline (as rio-head): small thin arcs that leave the mop; teal where the paint under them is teal
    Nh = vnorm(Vh, Fh); cand = np.where((outw > .022) & ((Nh * nm(Vh - c0)).sum(1) > .5))[0]; pw = cand[rng.choice(len(cand), Q_['wisps'], replace=False)]; Wl = [[], [], [], [], [], []]; n0 = 0
    for j in pw:
        Nj = Nh[j]; t0 = rng.normal(0, 1, 3); t0 = nm(t0 - Nj * (t0 @ Nj)); L_ = rng.uniform(.010, .022); s = np.linspace(0, 1, 6); dr = nm(Nj * .8 + t0 * rng.uniform(.3, 1.2)); ax = nm(rng.normal(0, 1, 3)); ang = rng.uniform(.8, 1.5) * rng.choice([-1, 1]); pts = [Vh[j] + Nj * .001]
        for k in range(5): dr = nm(dr * np.cos(ang) + np.cross(ax, dr) * np.sin(ang) + ax * (ax @ dr) * (1 - np.cos(ang))); pts.append(pts[-1] + dr * L_ / 5)
        pts = np.array(pts); Tn = nm(np.gradient(pts, axis=0)); tlw = float(Ch[j, 2] > Ch[j, 0] + .05)
        for k in range(6):
            for sgn in (-1, 1): Wl[0].append(pts[k]); Wl[1].append(Nj); Wl[2].append([sgn, s[k]]); Wl[3].append([1, tlw, rng.random(), .9]); Wl[4].append(Tn[k])
        for k in range(5): q = n0 + k * 2; Wl[5] += [[q, q + 1, q + 2], [q + 2, q + 1, q + 3]]
        n0 += 12
    out['Wisps'] = dict(pos=np.array(Wl[0]), nor=np.array(Wl[1]), uv=np.array(Wl[2]), col=np.array(Wl[3]), tan=np.array(Wl[4]), idx=np.array(Wl[5]))
    info = dict(source_triangles=int(n_full), tris={k: int(len(v['idx'])) for k, v in out.items()}, teal_share=float((Ch[:, 2] > Ch[:, 0] + .05).mean()))
    print('painted curls: %d triangles cut off the bought head -> near/mid/far/loose %s, teal %.0f %% of the points' % (n_full, [info['tris'][k] for k in ('Hair', 'HairMid', 'HairFar', 'Wisps')], 100 * info['teal_share']))
    return out, info
