"""Step e: a new net of triangles on the skin of the generated head: closed rings of points round the eye openings and the lip line, free even triangles between them, finer at the nose and mouth. Lips get an inner wall, lids a thickness, the ears are the generated head's own ears (reduced).
-> $W/rh/mesh.npz : P, N, UV, F, part (0 mask, 1 inner lips, 2 lid rim, 3 ear), ring data for lids and lips"""
from rc import *
import triangle as tr, numba as nb
z = np.load(RH+'surf.npz'); r = ndi.gaussian_filter(z['r'], 1.6); rng = np.random.default_rng(3); PX = lambda g: samp(r, g)*(2*AMAX/NG)*1e3      # mm a map pixel
# normals of the generated head, soft; where it is filled: of the surface
yy, xx = np.mgrid[0:NG, 0:NG]; D = m2d(g2m(np.stack([xx.ravel()+.5, yy.ravel()+.5], 1))).reshape(NG, NG, 3); Xf = C+D*r[..., None]; nn = np.cross(np.gradient(Xf, axis=1), -np.gradient(Xf, axis=0)); nn /= np.linalg.norm(nn, axis=2)[..., None]
kn = ndi.gaussian_filter(ndi.binary_erosion(z['known'], iterations=3).astype(float), 2); NF = z['NF']*.55+z['N']*.45; NF[np.isnan(NF)] = 0; Nm = NF*kn[..., None]+nn*(1-kn)[..., None]; Nm = np.stack([ndi.gaussian_filter(Nm[..., k], 1.2) for k in range(3)], 2); Nm /= np.maximum(np.linalg.norm(Nm, axis=2), 1e-9)[..., None]
c2 = lambda a, b: a[:, 0]*b[:, 1]-a[:, 1]*b[:, 0]
def resample(q, n, closed):
    q = np.r_[q, q[:1]] if closed else q; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; u = np.linspace(0, d[-1], n+1)[:-1] if closed else np.linspace(0, d[-1], n); return np.stack([np.interp(u, d, q[:, k]) for k in (0, 1)], 1)
def grow(q, mm):      # closed curve pushed out by mm (map pixels y down), kept smooth
    im = np.zeros((NG*2, NG*2), np.uint8); s = PX(q.mean(0)[None])[0]; cv2.fillPoly(im, [np.round(q*2).astype(np.int32)], 1); dd = ndi.distance_transform_edt(im == 0)/2*s; c_ = max(cv2.findContours((dd < mm).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0].astype(float)/2; n = len(c_)
    f = np.stack([ndi.gaussian_filter1d(c_[:, k], 2.5*max(mm, 1), mode='wrap') for k in (0, 1)], 1); return f
V, S = [], []; size = []; fixed = 0
def add(q, closed):
    global fixed
    b = len(V); V.extend(q.tolist()); n = len(q); S.extend([[b+i, b+(i+1) % n] for i in range(n if closed else n-1)]); return np.arange(b, b+n)
NE = 72; eyes = []
for q in (z['eL'], z['eR']):
    rows = [add(resample(q, NE, True), True)]; pr = np.array(V)[rows[0]]
    for mm in (.45, 1., 1.7, 2.6, 3.7, 5., 6.6):
        g = resample(grow(q, mm), 1200, True); g = np.roll(g, -np.linalg.norm(g-pr[0], axis=1).argmin(), 0)
        if np.linalg.norm(resample(g, NE, True)-pr, axis=1).mean() > np.linalg.norm(resample(np.r_[g[:1], g[:0:-1]], NE, True)-pr, axis=1).mean(): g = np.r_[g[:1], g[:0:-1]]
        from scipy.spatial import cKDTree
        t = cKDTree(g).query(pr)[1].astype(float); t = np.unwrap(t/1200*2*np.pi)/2/np.pi*1200; u = np.linspace(t[0], t[0]+1200, NE, endpoint=False); t = np.maximum.accumulate(.55*t+.45*u); ti = np.round(t).astype(int) % 1200; cur = g[ti]; rows.append(add(cur, True)); pr = cur
    eyes.append(np.array(rows))
NL = 45; lip = resample(z['lip'], NL, False); lipi = add(lip, False); liprows = []
band = np.zeros((NG*2, NG*2), np.uint8); cv2.polylines(band, [np.round(lip*2).astype(np.int32)], False, 1, 1); s_ = PX(lip.mean(0)[None])[0]; dd = ndi.distance_transform_edt(band == 0)/2*s_
for mm, n in ((.55, 92), (1.2, 92), (2., 88), (3.1, 84), (4.5, 76), (6.2, 68)):
    c_ = max(cv2.findContours((dd < mm).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0].astype(float)/2; c_ = np.stack([ndi.gaussian_filter1d(c_[:, k], 2, mode='wrap') for k in (0, 1)], 1); liprows.append(add(resample(c_, n, True), True))
# the area: all true skin and a strip under the hair
kn0 = z['known']|z['eyeM']; X = Xf; kn0 &= X[..., 1] > 1.072; lab, n = ndi.label(kn0); kn0 = lab == np.bincount(lab[lab > 0]).argmax(); dist = ndi.distance_transform_edt(~kn0); earz = (np.abs(X[..., 0]) > .060)&(X[..., 1] > 1.10)&(X[..., 1] < 1.225)&(X[..., 2] > -.045); area = (dist < 46)|(earz&(dist < 130)); area &= (X[..., 1] > 1.056)|(X[..., 2] > .05); area = ndi.binary_closing(area, iterations=12); area = ndi.gaussian_filter(area.astype(float), 6) > .5; area = ndi.binary_fill_holes(area); lab, n = ndi.label(area); area = lab == np.bincount(lab[lab > 0]).argmax()
ct = max(cv2.findContours(area.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0].astype(float)+.5; outer = add(resample(ct, 150, True), True); cap = (X[..., 1] < 1.0705)&(np.hypot(X[..., 0], X[..., 2]) < .06); cap = ndi.gaussian_filter(ndi.binary_closing(cap, iterations=6).astype(float), 5) > .5; lab, n = ndi.label(cap); cap = lab == np.bincount(lab[lab > 0]).argmax(); nc = max(cv2.findContours(cap.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0].astype(float)+.5; nring = add(resample(nc, 48, True), True); ncen = nc.mean(0); area &= ~cap; nfix = len(V); print('neck ring mm', [(C+m2d(g2m(nc))*samp(r, nc)[:, None]).min(0).round(3), (C+m2d(g2m(nc))*samp(r, nc)[:, None]).max(0).round(3)])
# wanted triangle edge in mm
def want(g):
    p = C+m2d(g2m(g))*samp(r, g)[:, None]; w = np.full(len(g), 5.2); fr = sm((p[:, 2]-.0)/.05)*sm((p[:, 1]-1.085)/.01)*sm((1.245-p[:, 1])/.02); w = w*(1-fr)+2.40*fr; no = np.exp(-(np.linalg.norm((p-[0, 1.148, .098])/[.017, .016, .03], axis=1))**4); w = w*(1-no)+1.15*no; mo = np.exp(-(np.linalg.norm((p-[0, 1.128, .08])/[.040, .022, .04], axis=1))**4); w = np.minimum(w, w*(1-mo)+1.65*mo); return w
cand = rng.uniform(0, NG, (400000, 2)); ok = area[cand[:, 1].astype(int), cand[:, 0].astype(int)]; cand = cand[ok]; h = want(cand)/PX(cand); VV = np.array(V)
blk = np.zeros((NG, NG), np.uint8)
for e in eyes: cv2.fillPoly(blk, [np.round(VV[e[-1]]-.5).astype(np.int32)], 1)
cv2.fillPoly(blk, [np.round(VV[liprows[-1]]-.5).astype(np.int32)], 1); cand_ok = blk[cand[:, 1].astype(int), cand[:, 0].astype(int)] == 0; cand, h = cand[cand_ok], h[cand_ok]
@nb.njit
def greedy(fx, c, h, N, cs=6.):
    G = int(N/cs)+2; head = -np.ones((G, G), np.int64); pts = np.zeros((len(fx)+len(c), 2)); nxt = -np.ones(len(pts), np.int64); k = 0; keep = np.zeros(len(c), np.bool_)
    for i in range(len(fx)): pts[k] = fx[i]; a, b = int(fx[i, 0]/cs), int(fx[i, 1]/cs); nxt[k] = head[a, b]; head[a, b] = k; k += 1
    for i in range(len(c)):
        R = h[i]*.80; a, b = int(c[i, 0]/cs), int(c[i, 1]/cs); w = int(R/cs)+1; bad = False
        for p in range(max(0, a-w), min(G, a+w+1)):
            for q in range(max(0, b-w), min(G, b+w+1)):
                j = head[p, q]
                while j >= 0:
                    if (pts[j, 0]-c[i, 0])**2+(pts[j, 1]-c[i, 1])**2 < R*R: bad = True; break
                    j = nxt[j]
                if bad: break
            if bad: break
        if not bad: keep[i] = True; pts[k] = c[i]; nxt[k] = head[a, b]; head[a, b] = k; k += 1
    return keep
free = cand[greedy(VV, cand, h, NG)]; holes = [VV[e[0]].mean(0) for e in eyes]+[ncen]
for it in range(8):
    T = tr.triangulate(dict(vertices=np.r_[VV, free], segments=np.array(S), holes=np.array(holes)), 'pQ'); F = T['triangles']; Q = T['vertices']; n = len(Q)
    if it == 7: break
    hh = want(Q)/PX(Q); acc = np.zeros((n, 2)); wt = np.zeros(n); ce = Q[F].mean(1); ar = np.abs(c2(Q[F[:, 1]]-Q[F[:, 0]], Q[F[:, 2]]-Q[F[:, 0]]))/hh[F].mean(1)**3
    for k in range(3): np.add.at(acc, F[:, k], ce*ar[:, None]); np.add.at(wt, F[:, k], ar)
    free = .3*Q[len(VV):]+.7*(acc/np.maximum(wt, 1e-12)[:, None])[len(VV):]
F = F[c2(Q[F[:, 1]]-Q[F[:, 0]], Q[F[:, 2]]-Q[F[:, 0]]) != 0]; flip = c2(Q[F[:, 1]]-Q[F[:, 0]], Q[F[:, 2]]-Q[F[:, 0]]) > 0; F[flip] = F[flip][:, ::-1]      # seen from outside: counter clockwise (map y goes down)
# cut the lip line: points between the corners get a twin for the lower lip
mid = lipi[1:-1]; n = len(Q); twin = {int(a): n+i for i, a in enumerate(mid)}; ly = lambda x: np.interp(x, lip[:, 0], lip[:, 1]); ce = Q[F].mean(1); low = ce[:, 1] > ly(ce[:, 0]); inx = np.isin(F, mid); F = np.where(inx&low[:, None], np.vectorize(lambda a: twin.get(int(a), int(a)))(F), F); Q = np.r_[Q, Q[mid]]
P = C+m2d(g2m(Q))*samp(r, Q)[:, None]; N = samp(Nm, Q); N /= np.linalg.norm(N, axis=1)[:, None]; up = np.r_[lipi[0], mid, lipi[-1]]; lo = np.r_[lipi[0], [twin[int(a)] for a in mid], lipi[-1]]
for k, (nm, e3) in enumerate((('eL3', EC[0]), ('eR3', EC[1]))): a = eyes[k][0]; v = P[a]-e3; P[a] = e3+v/np.linalg.norm(v, axis=1)[:, None]*RAD*1.030
part = np.zeros(len(P), int); XT = [P]; NT = [N]; UVp = []; PT = [part]; FT = [F]; aux = {}
def grid(rows, flipf, pt, uvv):      # rows[0] = existing points; the rest are new points
    global P
    b = sum(len(a) for a in XT); n = len(rows[0]); ids = [np.asarray(uvv[0])]
    for k, rw in enumerate(rows[1:]): XT.append(rw); PT.append(np.full(len(rw), pt)); ids.append(np.arange(b, b+n)); b += n; NT.append(None)
    out = []
    for a, c_ in zip(ids[:-1], ids[1:]):
        for i in range(n if uvv[1] else n-1): j = (i+1) % n; t = [[a[i], a[j], c_[i]], [a[j], c_[j], c_[i]]]; out += [x[::-1] for x in t] if flipf else t
    FT.append(np.array(out)); return ids
u = np.linspace(-1, 1, NL); op = np.clip(1-np.abs(u)**3, 0, 1)[:, None]; back = np.array([0, 0, -1.])
U3 = P[up]; c0 = U3.mean(0); rw = lambda b, y, s=1.: U3*[s, 1, 1]+np.c_[np.zeros(NL), y*op[:, 0], -b*(.35+.65*op[:, 0])]
aux['lipU'] = grid([U3, rw(.0007, .0003), rw(.0022, .0013), rw(.0046, .0040), rw(.0066, .0085, .97)], True, 1, (up, False)); L3 = P[lo]; aux['lipL'] = grid([L3, rw(.0007, -.0003), rw(.0022, -.0014), rw(.0046, -.0044), rw(.0062, -.0090, .97)], False, 1, (lo, False))
for k in (0, 1):
    a = eyes[k][0]; e = EC[k]; cc = P[a].mean(0)-e; v = P[a]-e; v = v/np.linalg.norm(v, axis=1)[:, None]; cn = cc/np.linalg.norm(cc); w = v+(cn-v)*.045; w /= np.linalg.norm(w, axis=1)[:, None]; w2 = v+(cn-v)*.06; w2 /= np.linalg.norm(w2, axis=1)[:, None]; cr = np.cross(P[a][10]-P[a][0], P[a][30]-P[a][0])@cn > 0; aux['rim%d' % k] = grid([P[a], e+w*RAD*1.022, e+w2*RAD*1.004], not cr, 2, (a, True))
# a rosy socket behind each eyeball, so no side look goes past the ball into the empty head
socks = []
for k in (0, 1):
    b = sum(len(a) for a in XT); nu, nv = 24, 5; th = np.linspace(0, 2*np.pi, nu, endpoint=False); ph = np.radians([87.5, 91., 97., 110., 128.]); rr_ = np.array([.985, 1.012, 1.022, .96, .80]); G_ = np.array([[np.sin(p_)*np.cos(t_), np.sin(p_)*np.sin(t_), np.cos(p_)] for p_ in ph for t_ in th]); XT.append(EC[k]+G_*RAD*np.repeat(rr_, nu)[:, None]); NT.append(G_); PT.append(np.full(nu*nv, 5)); FT.append(np.array([t for i in range(nv-1) for j in range(nu) for t in ([b+i*nu+j, b+(i+1)*nu+j, b+i*nu+(j+1) % nu], [b+i*nu+(j+1) % nu, b+(i+1)*nu+j, b+(i+1)*nu+(j+1) % nu])])); sx = 1 if k == 0 else -1; b2 = b+nu*nv; wx = EC[k][0]-sx*RAD*1.075; W_ = np.array([[wx, y_, z_] for z_ in (.022, .078) for y_ in (1.156, 1.203)]); XT.append(W_); NT.append(np.tile([sx*.8, 0, .6], (4, 1))); PT.append(np.full(4, 5)); t_ = [[b2, b2+1, b2+2], [b2+1, b2+3, b2+2]]; FT.append(np.array(t_+[q[::-1] for q in t_])); socks.append(np.arange(b, b2+4))      # and a small wall inside the bridge of the nose
# the neck goes on down into the scarf
rn = nring; top = P[rn].copy(); rowsN = [top]
for y_, f_ in ((1.066, .97), (1.050, .97), (1.030, 1.0)): q = top.copy(); t_ = np.clip((top[:, 1]-y_)/np.maximum(top[:, 1]-1.03, 1e-4), 0, 1); q[:, 1] = np.minimum(y_, top[:, 1]-.002*(1.07-y_)/.01); q[:, 0] *= f_; q[:, 2] = (q[:, 2]-.0)*f_-.012*t_; rowsN.append(q)
aux['neck'] = grid(rowsN, False, 4, (rn, True)); print('neck edge points', len(rn), top.min(0).round(3), top.max(0).round(3))
# ears: the generated head's own pieces, reduced
raw = np.load(RH+'raw.npz'); import fast_simplification as fs; col = None; Xw, Fw = raw['Xw'], raw['Fw']; tc = tex(np.asarray(Image.open(RH+'tripo_Color.png'), np.float32)/255, raw['uv']); cw = np.zeros((len(Xw), 3)); np.add.at(cw, raw['inv'], tc); cw /= np.bincount(raw['inv'])[:, None]; skinp = ~((cw[:, 1] < cw[:, 0]*.5)&(cw[:, 2] > cw[:, 1]*1.08))&(cw.max(1) > .25)
q = d2m(Xw-C); rm = samp(r, m2g(q)); out_ = np.linalg.norm(Xw-C, axis=1)-rm; ears = []
for sgn in (1, -1):
    ev = (Xw[:, 0]*sgn > .066)&(Xw[:, 1] > 1.095)&(Xw[:, 1] < 1.225)&(Xw[:, 2] < .040)&(Xw[:, 2] > -.05)&skinp&(out_ > -.0025); f = Fw[ev[Fw].all(1)]
    from scipy.sparse.csgraph import connected_components; from scipy.sparse import coo_matrix
    _, l = connected_components(coo_matrix((np.ones(len(f)*3), (f[:, [0, 1, 2]].ravel(), f[:, [1, 2, 0]].ravel())), shape=(len(Xw),)*2), directed=False); l_ = l[f[:, 0]]; f = f[l_ == np.bincount(l_).argmax()]; uq, f2 = np.unique(f, return_inverse=True); f2 = f2.reshape(-1, 3); p0 = Xw[uq]; n0 = raw['NW'][uq]; tgt = 1500
    p1, f1 = fs.simplify((p0*1000).astype(np.float32), f2.astype(np.int32), target_count=tgt) if len(f2) > tgt else (p0*1000, f2); p1 = p1.astype(float)/1000; n1 = n0[cKDTree(p0).query(p1)[1]]; b = sum(len(a) for a in XT); XT.append(p1); NT.append(n1); PT.append(np.full(len(p1), 3)); FT.append(f1+b); ears.append(np.arange(b, b+len(p1))); print('ear', sgn, len(f2), '->', len(f1), p1.min(0).round(3), p1.max(0).round(3))
nq = len(P); P = np.concatenate(XT); part = np.concatenate(PT); F = np.concatenate(FT); N_ = vnormals(P, F); i = 0
for a, b in zip(XT, NT): N_[i:i+len(a)] = b if b is not None else N_[i:i+len(a)]; i += len(a)
for a in aux['neck'][1:]: N_[a] = N_[aux['neck'][0]]
ok = np.linalg.norm(np.cross(P[F[:, 1]]-P[F[:, 0]], P[F[:, 2]]-P[F[:, 0]]), axis=1) > 1e-12; F = F[ok]
# nothing of the skin may stand inside an eyeball (the temple beside the outer corner)
for e3 in EC:
    v = P-e3; l = np.linalg.norm(v, axis=1); ins_ = (part == 0)&(l < RAD*1.03)&(l > 1e-6); P[ins_] = e3+v[ins_]/l[ins_, None]*RAD*1.03; print('points lifted off the eyeball', ins_.sum(), 'most mm', ((RAD*1.03-l[ins_]).max()*1e3).round(2) if ins_.any() else 0)
# check the facing
f0 = F[(part[F] == 0).all(1)]; fn = np.cross(P[f0[:, 1]]-P[f0[:, 0]], P[f0[:, 2]]-P[f0[:, 0]]); print('mask triangles facing in:', ((fn*N_[f0].mean(1)).sum(1) < 0).sum(), 'of', len(f0))
np.savez(RH+'mesh.npz', P=P, N=N_, F=F, part=part, Q=Q, nq=nq, eyes=np.array(eyes), lipup=up, liplo=lo, lipU=np.array(aux['lipU']), lipL=np.array(aux['lipL']), rim0=np.array(aux['rim0']), rim1=np.array(aux['rim1']), neck=np.array(aux['neck']), sock0=socks[0], sock1=socks[1], earL=ears[0], earR=ears[1], outer=outer, area=ndi.binary_fill_holes(area), Nm=Nm.astype(np.float32), rr=r, liprows=np.concatenate(liprows))
from collections import Counter; print('points', len(P), 'triangles', len(F), Counter(part[F[:, 0]].tolist()))
E_ = np.linalg.norm(P[f0[:, 0]]-P[f0[:, 1]], axis=1)*1e3; print('edge mm', np.percentile(E_, [5, 50, 95]).round(2))
import trimesh.proximity
SS = 1000
def pic(R, c0, sc, wire):
    q = (P-c0)@R.T; p2 = np.stack([q[:, 0]*sc+SS/2, -q[:, 1]*sc+SS/2], 1); fid, bar, _ = rast(p2, q[:, 2], F, SS, SS); im = (shade(fid, bar, F, col=np.full(P.shape, .85), N=N_@R.T)*255).astype(np.uint8).copy()
    if wire:
        vis = np.unique(fid[fid >= 0])
        for f in F[vis]: cv2.polylines(im, [np.round(p2[f]).astype(np.int32)], True, (60, 60, 190), 1)
    return im
Image.fromarray(np.concatenate([pic(np.eye(3), np.array([0, 1.155, 0]), 5000, 1), pic(np.eye(3), np.array([0, 1.155, 0]), 5000, 0), pic(rotY(np.radians(-60)), np.array([0, 1.155, 0]), 4500, 0)], 1)).save(W+'tmp/e.jpg', quality=90)
