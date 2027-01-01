"""Step 2, the heavy fit (about 2 minutes, needs prep.py's tp.npz = the Tripo head, which is never in the repo):
her Face with the smile on (0.67 smileOpen = the Tripo expression) is wrapped onto the Tripo skin: marks -> smooth warp -> closest-point fit with a stiffness that goes down.
Writes $W/head/fit.npz : Y0 (her welded skin with the smile, before), Y1 (after the fit), data weights, and the marks. rest.py makes the rest face from it."""
from common import *; import json, lm
sys.path.insert(0, '/dev/shm/nw/r57/tools/n3d/face'); import sculpt
from scipy.spatial import cKDTree
from scipy.interpolate import RBFInterpolator
from scipy.sparse import coo_matrix, csr_matrix, identity, kron, diags, bmat
from scipy.sparse.linalg import spsolve
from scipy.sparse.csgraph import dijkstra
import os
WH = '/dev/shm/f3/head/'; SMILE = float(os.environ.get('SMILE', .67))
M = sculpt.Model(WH + 'm/nova', ['Face', 'FaceParts']); nw = M.nw; fpI = I('FaceParts'); nF = len(P)
tp = np.load(WH + 'tp.npz'); TX, TN, TFc, cls = tp['X'].astype(float), tp['N'].astype(float), tp['F'], tp['cls']
weld = lambda D: (lambda o: (np.add.at(o, M.wi, D), o / np.bincount(M.wi)[:, None])[1])(np.zeros((nw, 3)))
# [face3] the generated head of lane n57 has a closed mouth with a soft smile. The expression her face wears while it is fitted is a mix of her own shapes (EXPR, json), not the open smile
import json as _json
EXPR = _json.loads(os.environ.get('EXPR', '{"mouthSmileLeft": 0.4, "mouthSmileRight": 0.4, "cheekSquintLeft": 0.15, "cheekSquintRight": 0.15}')); SMILE = 1.
EX_ALL = sum(M.old[n] * w for n, w in EXPR.items()) if EXPR else np.zeros_like(M.X0)
DE = weld(EX_ALL[M.fs]); Y0 = M.Pw + DE

# ---------- marks: the landmark model on both heads (front pictures), lifted to the meshes
S, sc = int(tp['view'][0]), tp['view'][1]; c0 = tp['view'][2:5]
Yf = M.X0.copy(); Yf += EX_ALL; PA_ = np.concatenate([Yf, E]); FA_ = np.concatenate([F, fpI + nF, EF + len(Yf)]); col = np.concatenate([colA[:nF], np.ones((len(Yf) - nF, 3)) * .9, eyecol(E)])
p2 = np.stack([(PA_[:, 0] - c0[0]) * sc + S / 2, -(PA_[:, 1] - c0[1]) * sc + S / 2], 1); fid, bar, zb = rast(p2, PA_[:, 2], FA_, S, S); LH = lm.detect(shade(fid, bar, FA_, col=col)); XH, fH, bH = lm.lift(LH, fid, bar, FA_, PA_)
OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]
LT, fT = tp['LT'], tp['LTf']; ok = (fH >= 0) & (fH < len(F)) & (fT >= 0) & (np.arange(len(LH)) < 468); ok[OVAL] = False
ok &= (cls[TFc[np.maximum(fT, 0)]] == 0).all(1); NH = vnormals(Yf[:nF], F); fnH = NH[F[np.clip(fH, 0, len(F) - 1)]].mean(1); fnT = TN[TFc[np.maximum(fT, 0)]].mean(1); ok &= (fnH[:, 2] > .35) & (fnT[:, 2] > .35)
mi = np.where(ok)[0]; mv = M.wi[F[fH[mi]]]; mb = bH[mi].astype(float); mt = LT[mi]; print('marks from the landmark model', len(mi))
LIPS = set([61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 185, 40, 39, 37, 0, 267, 269, 270, 409, 78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 191, 80, 81, 82, 13, 312, 311, 310, 415]); islip = np.array([i in LIPS for i in mi])

# ---------- the lid edges: her two eye holes onto the Tripo eye openings (corner to corner, upper and lower arc by length), at her own distance from the eyeball
from shape import arc, order_loop, split
lidv = []; lidt = []
for k, e in enumerate(ec):
    Lp = min(M.loops(), key=lambda l: np.linalg.norm(M.Pw[l].mean(0) - e)); o = order_loop(M, Lp); p = Y0[o]; hull = tp['hullL' if k == 0 else 'hullR']
    hd = np.concatenate([np.linspace(hull[i], hull[(i + 1) % len(hull)], 12, endpoint=False) for i in range(len(hull))])   # dense outline
    hc = (hd.min(0) + hd.max(0)) / 2; hd = e[:2] + (hd - hc) * [float(os.environ.get('EYEW', .0372)) / np.ptp(hd[:, 0]), float(os.environ.get('EYEH', .0260)) / np.ptp(hd[:, 1])] + [.0005 * np.sign(e[0]), float(os.environ.get('EYEUP', -.0025))]   # [round 3] the Tripo OUTLINE only, at today's size (37.2 x 26 mm) and today's place (today's lid edge is centred 0.5 mm outside and 3 mm under the eye bone, so the upper lid rests on the iris)
    for rh, rt in zip(split(p), split(hd)):
        sh = arc(p[rh]); st = arc(hd[rt]); tx = np.interp(sh, st, hd[rt, 0]); ty = np.interp(sh, st, hd[rt, 1]); dist = .0238 * 1.012 + np.minimum(np.linalg.norm(M.Pw[o[rh]] - e, axis=1) - .0238, .0005)   # the lid edge lies on her eyeball (at most 0.5 mm off, where it was off before): no gap at the corners
        tz = e[2] + np.sqrt(np.maximum(dist ** 2 - (tx - e[0]) ** 2 - (ty - e[1]) ** 2, 1e-8)); lidv.append(o[rh]); lidt.append(np.stack([tx, ty, tz], 1))
lidv = np.concatenate(lidv); lidt = np.concatenate(lidt); lidv, ui = np.unique(lidv, return_index=True); lidt = lidt[ui]; print('lid edge points', len(lidv))
# the lid wall (the tight rings within 2.5 mm of the edge) goes with its edge point as one stiff piece
lg, _, lsrc = dijkstra(M.G, indices=lidv, min_only=True, limit=.02, return_predecessors=True); band = np.where(np.isfinite(lg) & (lg < .0025) & (lg > 0))[0]; li = {int(v): k for k, v in enumerate(lidv)}; par = np.array([li[int(x)] for x in lsrc[band]])
lidt = np.concatenate([lidt, lidt[par] + Y0[band] - Y0[lidv[par]]]); lidv = np.concatenate([lidv, band]); print('with the lid wall', len(lidv))

# ---------- A: one smooth warp of space from the marks
U = 10.   # work in units of 10 cm so the numbers are near 1
src = np.concatenate([(Y0[mv] * mb[:, :, None]).sum(1), Y0[lidv]]); dst = np.concatenate([mt, lidt]); rbf = RBFInterpolator(src * U, (dst - src) * U, kernel='linear', smoothing=float(os.environ.get('SMOOTH', .004)))
Ya = Y0 + rbf(Y0 * U) / U; print('warp: mark error mm before', np.linalg.norm(dst - src, axis=1).mean() * 1e3, 'after', np.linalg.norm(src + rbf(src * U) / U - dst, axis=1).mean() * 1e3)

# ---------- which of her points can be seen at all (the inside of the mouth and the nostrils get no target)
def seen(Y):
    v = np.zeros(nw, bool)
    for yaw in (0, 35, -35, 70, -70):
        for pit in (0, 25, -25):
            Rv = rotX(np.radians(pit)) @ rotY(np.radians(yaw)); q2, z, _ = view(Y, M.Iw, Rv, 640, 640); f_, b_, zb_ = rast(q2, z, M.Iw, 640, 640); x = np.clip(np.round(q2[:, 0]).astype(int), 0, 639); y = np.clip(np.round(q2[:, 1]).astype(int), 0, 639); v |= z > zb_[y, x] - .0012
    return v
rim = np.isfinite(lg) & (lg < float(os.environ.get('RIM', .012)))   # the lid edge band: tight rings, carried by the lid edge and the stiffness, never pulled at the Tripo lashes
vis = seen(Ya) & seen(M.Pw) & ~rim; print('her points seen from outside', vis.sum(), 'of', nw)

# ---------- B: closest points, stiffness going down
skinI = np.where(cls == 0)[0]; hairI = np.where(cls == 1)[0]; tS = cKDTree(TX[skinI]); tH = cKDTree(TX[hairI])
e = np.concatenate([M.Iw[:, [0, 1]], M.Iw[:, [1, 2]], M.Iw[:, [2, 0]]]); e = np.unique(np.sort(e, 1), axis=0); ne = len(e)
Dm = coo_matrix((np.r_[np.ones(ne), -np.ones(ne)], (np.r_[np.arange(ne), np.arange(ne)], np.r_[e[:, 0], e[:, 1]])), shape=(ne, nw)).tocsr(); Lm = (Dm.T @ Dm).tocsr(); Lr = identity(nw) - M.A; L2 = (Lr.T @ Lr).tocsr()
Bm = coo_matrix((mb.ravel(), (np.repeat(np.arange(len(mi)), 3), mv.ravel())), shape=(len(mi), nw)).tocsr()
RB = .0238 * 1.03; nball = 0
I3 = identity(3, format='csr'); d = np.zeros((nw, 3)); NIT = int(os.environ.get('NIT', 16)); info = {}
for it in range(NIT):
    f = it / (NIT - 1); lam = 40 * (.6 / 40) ** f; thr = .016 * (1 - f) + .005 * f; Y = Ya + d; Nh = M.wnormals(Y)
    ds, js = tS.query(Y); dh, jh = tH.query(Y); cs = TX[skinI[js]]; ns = TN[skinI[js]]; ch = TX[hairI[jh]]; nh = TN[hairI[jh]]
    lat = np.linalg.norm((Y - cs) - ((Y - cs) * ns).sum(1)[:, None] * ns, axis=1)   # how far beside the nearest skin point: big = her point lies beyond the edge of the Tripo skin (under hair)
    okS = vis & (ds < thr) & ((Nh * ns).sum(1) > .25) & (lat < .003); under = ~okS & (dh < ds + .002)
    w = np.where(okS, 1., 0.); tau = np.where(okS, .08, 0.); c = cs.copy(); n = ns.copy()
    sd = ((Y - ch) * nh).sum(1); push = under & (sd > -.0025) & ((Nh * nh).sum(1) > 0); c[push] = Y[push] - (sd[push] + .0025)[:, None] * nh[push]; n[push] = nh[push]; w[push] = .5
    keep = vis & under & ~push & (ds > .008)   # under the hair, away from the hairline: her own skull stays (soft pull back to where it was)
    c[keep] = Y0[keep]; n[keep] = 0; w[keep] = float(os.environ.get('SKULL', 2.)); tau[keep] = 1.
    for ee in ec:   # the skin never enters her eyeball (it is bigger than the Tripo one)
        v = Y - ee; l = np.linalg.norm(v, axis=1); ins = (l < RB) & (v[:, 2] > -.006); ins[lidv] = False; c[ins] = ee + v[ins] / l[ins, None] * RB; n[ins] = v[ins] / l[ins, None]; w[ins] = 4.; tau[ins] = 0.; nball = int(ins.sum()) if ee[0] > 0 else nball
    # one system for the three coordinates
    blk = w[:, None, None] * (n[:, :, None] * n[:, None, :] + tau[:, None, None] * np.eye(3)); rows = (np.arange(nw)[:, None, None] * 3 + np.arange(3)[None, :, None]).repeat(3, 2); cols = (np.arange(nw)[:, None, None] * 3 + np.arange(3)[None, None, :]).repeat(3, 1)
    Ad = coo_matrix((blk.ravel(), (rows.ravel(), cols.ravel())), shape=(3 * nw, 3 * nw)).tocsr(); rhs = np.einsum('iab,ib->ia', blk, c - Ya).ravel()
    mu = 2. * (1 - f) + .15 * f; muL = np.where(islip, max(mu, .8), mu); Wm = diags(muL); AmS = (Bm.T @ Wm @ Bm); rm = Bm.T @ (Wm @ (mt - (Y0[mv] * mb[:, :, None]).sum(1) - ((Ya - Y0)[mv] * mb[:, :, None]).sum(1)))
    nu = np.zeros(nw); nu[lidv] = 30.; tl = np.zeros((nw, 3)); tl[lidv] = lidt - Ya[lidv]
    K = Ad + kron(lam * Lm + 4 * lam * L2 + AmS + diags(nu), I3, format='csr'); b = rhs + rm.ravel() + (nu[:, None] * tl).ravel()
    d = spsolve(K.tocsc(), b).reshape(nw, 3); Y = Ya + d; r = np.abs(((Y - cs) * ns).sum(1))[okS]
    print(f'it {it:2d} stiff {lam:6.2f} reach mm {thr * 1e3:4.1f}  on skin {okS.sum():5d}  kept under hair {push.sum():4d} (of {under.sum()})  in eyeball {nball}  plane error mm mean {r.mean() * 1e3:.3f} p95 {np.percentile(r, 95) * 1e3:.3f}')
Y1 = Ya + d; Ra = M.Pw + rbf(M.Pw * U) / U   # her REST face under the same smooth warp of space (closed lips stay closed)
Xp = M.X0[M.sl['FaceParts']]; RaP = Xp + rbf(Xp * U) / U   # teeth, tongue and lashes under the same warp
np.savez(WH + 'fit.npz', Ra=Ra, RaP=RaP, Y0=Y0, Ya=Ya, Y1=Y1, okS=okS, under=under, vis=vis, lidv=lidv, lidt=lidt, DE=DE, smile=SMILE, mv=mv, mb=mb, mt=mt)
