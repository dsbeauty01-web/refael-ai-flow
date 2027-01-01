"""Step 4 (fast, no Tripo data needed): from the cached rest skin and smile (wrap.npz) to every array of the model:
all 44 shapes carried to the new rest face (turned and scaled with the skin), lids that close on the eyeball, lashes on the lids, teeth and tongue with the mouth, neck, normals.
Used by apply.py; build(M, d) writes what io.mjs write reads."""
import numpy as np, os, json
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import dijkstra
import sculpt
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


def build(M, d, C=None, log=print):
    C = C or np.load(HERE + '/wrap.npz'); nw = M.nw; fs = M.fs; Pw = M.Pw
    dr, jr_ = cKDTree(C['ref']).query(Pw)   # the cache is matched by place, so a model that was packed again (other rounding, other welding) still fits
    if dr.max() > 5e-4: raise SystemExit('REFUSED: the Face of this model is not the face the cached fit was made for (%d of %d skin points are more than 0.5 mm away from it; worst %.1f mm). Give the model BEFORE this stage, or run the fit again: REFIT=1 python3 apply.py IN OUT (needs the raw Tripo head in /dev/shm/nw/raw).' % ((dr > 5e-4).sum(), nw, dr.max() * 1e3))
    C = {'dX': C['dX'][jr_], 'dS': C['dS'][jr_], 'teeth': C['teeth'], 'smile': C['smile'], 'tb': C['tb'], 'tsm': C['tsm'], 'fold': C['fold'][jr_].astype(float), 'dR': C['dR'][jr_].astype(float), 'mz': C['mz'][jr_].astype(float)}
    weld = lambda D: (lambda o: (np.add.at(o, M.wi, D), o / np.bincount(M.wi)[:, None])[1])(np.zeros((nw, 3)))
    X1 = Pw + C['dX'].astype(float); Ds = C['dS'].astype(float); fp = M.sl['FaceParts']; X0 = M.X0
    loops = [min(M.loops(), key=lambda l: np.linalg.norm(Pw[l].mean(0) - e)) for e in EC]; lid = np.zeros(nw, bool); lid[np.concatenate(loops)] = True
    X1 = ball_out(X1, 1.012, lid); s, R = local(M, Pw, X1 - C['dR']);   # [round 4] turn and size are read from the rest face WITHOUT its built-in start of a smile: with it, the talking mouths tore at the corners (skin and inside of the mouth turned differently)
    log('size change of the skin: median %.3f, eyes %.3f, mouth %.3f' % (np.median(s), s[np.linalg.norm(Pw - EC[0], axis=1) < .03].mean(), s[np.linalg.norm(Pw - [0, 1.131, .08], axis=1) < .025].mean()))
    # ---- shapes of the skin. Round each eye ONE turn and size for the whole lid region (the lids keep their clean old travel round the ball), elsewhere point by point
    we = np.zeros(nw); Re = np.tile(np.eye(3), (nw, 1, 1)); se = np.ones(nw)
    for e in EC:
        dd = np.linalg.norm(Pw - e, axis=1); w = sm((.034 - dd) / .012); reg = dd < .03; s_, R_, _t = umeyama(Pw[reg], X1[reg], np.ones(reg.sum())); Re[w > we] = R_; se[w > we] = s_; we = np.maximum(we, w); log('lid region of the eye at x %+.3f: size %.3f' % (e[0], s_))
    def carry2(D): return carry(s, R, D) * (1 - we)[:, None] + carry(se, Re, D) * we[:, None]
    Dw = {n: carry2(weld(M.old[n][fs])) for n in M.names}
    SM = 1.; Dw['smileOpen'] = Ds   # full = the open smile of the picture (her own open smile at 0.67); SMILE_FULL=1 gives back the old travel
    for n, k in (('laugh', 1.),):   # whole mouths that were built from the old open smile keep their own size
        pass
    # [round 5] lips and the inside of the mouth must move as one skin: their carried moves are evened out along the mesh (point by point turning left a dark sawtooth at the inner mouth corners in aa / wow / jawOpen)
    for n in M.names:
        D_ = Dw[n]
        if np.abs(D_[C['mz'] > .5]).max() < 1e-4: continue
        for _ in range(int(os.environ.get('MOUTHEVEN', 5))): D_ = D_ + (.6 * C['mz'])[:, None] * (M.A @ D_ - D_)
        Dw[n] = D_
    # [round 4] the rest face already holds a share of the closed smile: the closed smile shapes travel that much less, so the acting's full values (up to 1.18) do not tear the mouth corners
    rs = float(np.load(HERE + '/wrap.npz')['restsmile']) if 'restsmile' in np.load(HERE + '/wrap.npz') else 0.
    for n in ('mouthSmileLeft', 'mouthSmileRight'): Dw[n] = Dw[n] * (1 - rs)
    # [round 4] no crease from nose wing to mouth corner in the smiles: the skin in that band is relaxed in the posed face (the carried old shapes fold it)
    fold = C['fold'] * .9
    def relax(X, it):
        X = X.copy()
        for _ in range(it): X += (.5 * fold)[:, None] * (M.A @ X - X)
        return X
    for n in ('mouthSmileLeft', 'mouthSmileRight', 'cheekSquintLeft', 'cheekSquintRight', 'smileOpen', 'laugh', 'grit'):
        if n in Dw: Dw[n] = relax(X1 + Dw[n], int(os.environ.get('FOLDSHAPE', 14))) - X1
    # ---- lids: a blink must end with the upper lid edge on the lower one, on the ball
    for k, (e, side) in enumerate(zip(EC, ('Left', 'Right'))):
        n = 'eyeBlink' + side; o = order_loop(M, loops[k]); ru, rl = split(X1[o]); up = o[ru]; su = arc(X1[up]); sl2 = arc(X1[o[rl]])
        def gapfix(n, k_=1.):
            B = X1 + Dw[n]; tgt = np.stack([np.interp(su, sl2, B[o[rl], a]) for a in range(3)], 1); gap = B[up] - tgt   # every upper edge point against the lower edge point at the same place along the lid
            g = dijkstra(M.G, indices=up, min_only=True, limit=.03, return_predecessors=True); dist, src = g[0], g[2]; okk = np.isfinite(dist) & (src >= 0); gm = {int(a): b_ for a, b_ in zip(up, gap)}; w = np.zeros(nw); w[okk] = sm(1 - dist[okk] / .012); w[o[rl]] = 0; corr = np.zeros((nw, 3)); corr[okk] = np.array([gm[int(i)] for i in src[okk]])
            Dw[n] -= k_ * w[:, None] * corr; B = X1 + Dw[n]; v = B - e; l = np.linalg.norm(v, axis=1); near = (w > 0) & (l < RAD * 1.012) & (v[:, 2] > 0); Dw[n][near] += v[near] / l[near, None] * (RAD * 1.012 - l[near])[:, None]
            B = X1 + Dw[n]; g2 = B[up] - np.stack([np.interp(su, sl2, B[o[rl], a]) for a in range(3)], 1); return np.linalg.norm(gap, axis=1), np.linalg.norm(g2, axis=1)
        g0, g1 = gapfix(n); log('%s: lid gap after carrying the old blink mm mean %.2f worst %.2f; after the fix mean %.2f worst %.2f' % (n, g0.mean() * 1e3, g0.max() * 1e3, g1.mean() * 1e3, g1.max() * 1e3))
        for n2 in ('eyeHappy' + side,): pass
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
    lz = (np.linalg.norm(Pw - [0, 1.122, .08], axis=1) < .022) & (M.jw > .5); sjaw = float(np.clip(s[lz].mean(), .6, 1.1)) if lz.any() else 1.; log('lower teeth and tongue travel with the size of the skin under the lower lip: %.3f (the squeezed chin moves less than today: unscaled, the lower teeth cut through the lip as a dark sawtooth)' % sjaw)
    for n in M.names:
        Do = M.old[n][fp]; skin_old = (weld(M.old[n][fs])[jq] * wq[:, :, None]).sum(1); skin_new = (Dw[n][jq] * wq[:, :, None]).sum(1)
        Dl = skin_new + carry(sl_, Rl, Do - skin_old)   # lashes: the skin's new move plus their own extra move, turned
        Dt = Do @ Rt.T; Dt[:, 0] = Do[:, 0]; Dt = Dt * sjaw; S[n][fp] = np.where(lash[:, None], Dl, Dt)   # [round 5] teeth and tongue move exactly as today in every shape (turned with the mouth, not scaled)
    # ---- normals
    N1 = M.wnormals(X1); bn = np.zeros((M.n, 3)); bn[fs] = N1[M.wi] - M.raw['Face']['N']; Nfp = M.raw['FaceParts']['N']; Rp = np.where(lash[:, None, None], Rl, Rt[None]); bn[fp] = np.einsum('iab,ib->ia', Rp, Nfp) - Nfp
    SN = {}
    for n in M.names:
        dn = np.zeros((M.n, 3)); dn[fs] = (M.wnormals(X1 + Dw[n]) - N1)[M.wi]; dn[fp] = np.einsum('iab,ib->ia', Rp, M.oldN[n][fp]); SN[n] = dn
    sculpt.write(M, d, (base, bn), {n: (S[n], SN[n]) for n in M.names}, list(M.names))
    # ---- neck: the top follows the skin under the chin, the lowest ring stays where it is
    Nk = np.fromfile(d + '/Neck.pos.f32', np.float32).reshape(-1, 3).astype(float); up = Nk[:, 1] > 1.0; h = sm((Nk[:, 1] - 1.052) / (1.105 - 1.052)) * up; dk, jk = M.tree.query(Nk, k=6); wk = 1 / (dk + 2e-3) ** 2; wk /= wk.sum(1)[:, None]; mv = ((X1 - Pw)[jk] * wk[:, :, None]).sum(1) * h[:, None]
    Nn = Nk + mv; NI = np.fromfile(d + '/Neck.idx.u32', np.uint32).reshape(-1, 3); NN = np.fromfile(d + '/Neck.nor.f32', np.float32).reshape(-1, 3).astype(float)
    fn = np.cross(Nn[NI[:, 1]] - Nn[NI[:, 0]], Nn[NI[:, 2]] - Nn[NI[:, 0]]); nn = np.zeros_like(Nn)
    for k in range(3): np.add.at(nn, NI[:, k], fn)
    # welded normals for the tube (points are doubled along the uv seam)
    key = np.round(Nn / 2e-5).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); acc = np.zeros((inv.max() + 1, 3)); np.add.at(acc, inv, nn); nn = acc[inv]; nn /= np.maximum(np.linalg.norm(nn, axis=1), 1e-12)[:, None]; NN[up] = nn[up]
    tint = np.load(HERE + '/necktint.npy').astype(float) if os.path.exists(HERE + '/necktint.npy') else np.ones(3); NC = np.fromfile(d + '/Neck.col.f32', np.float32).reshape(-1, 4).astype(float); NC[up, :3] = np.clip(NC[up, :3] * tint, 0, 1); NC.astype(np.float32).tofile(d + '/Neck.new.col.f32')   # [round 3] the neck tube takes the face's skin tone through its point colours; the ankles (same mesh, same colour patch) stay as they were
    Nn.astype(np.float32).tofile(d + '/Neck.new.pos.f32'); NN.astype(np.float32).tofile(d + '/Neck.new.nor.f32'); o = json.load(open(d + '/out.json')); o['Neck'] = {'base': True, 'col': True}; json.dump(o, open(d + '/out.json', 'w'))
    log('neck: top ring moved mm %.1f, lowest ring moved mm %.3f' % (np.linalg.norm(mv[Nk[:, 1] > 1.12], axis=1).mean() * 1e3, np.linalg.norm(mv[up & (Nk[:, 1] < 1.052)], axis=1).max() * 1e3))
    return dict(X1=X1, Dw=Dw, s=s, R=R)
