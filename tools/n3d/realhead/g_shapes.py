"""Step g: teach the new skin to move. The 44 movements are read from her present face (lane n57's mesh, already on the same head) by place and by side of the lip line, softly; lids are made new: they turn round the eyeball. Lash cards, mouth inside, neck.
-> $W/rh/out/*.f32 + out.json for pack.mjs"""
from rc import *
from scipy.spatial import cKDTree
import glob
OUT = RH+'out/'; os.makedirs(OUT, exist_ok=True); [os.remove(f) for f in glob.glob(OUT+'*')]
m = np.load(RH+'mesh.npz'); u_ = np.load(RH+'uv.npz'); P = m['P']; F0 = m['F']; part = m['part']; n = len(P); N0 = m['N']; ev = lambda k, v: float(os.environ.get(k, v))
d = RH+'m/f3/'; meta = json.load(open(d+'meta.json'))['meshes']; NAMES = meta['Face']['names']; rd = lambda f, k: np.fromfile(d+f, np.float32).reshape(-1, k).astype(float)
T = rd('Face.pos.f32', 3); TD = np.fromfile(d+'Face.tpos.f32', np.float32).reshape(len(NAMES), -1, 3).astype(float); _, ix = np.unique(np.round(T/2e-5).astype(np.int64), axis=0, return_index=True); T = T[ix]; TD = TD[:, ix]; J = {k: i for i, k in enumerate(NAMES)}
jw = np.linalg.norm(TD[J['jawOpen']], axis=1); jw = jw/np.percentile(jw, 99.5)
# the lip line of the old net: places where a still point and a jaw point touch
a = np.where((T[:, 2] > .055)&(jw < .25)&(np.abs(T[:, 1]-1.13) < .03))[0]; b = np.where((T[:, 2] > .055)&(jw > .55)&(np.abs(T[:, 1]-1.13) < .03))[0]; dd, jj = cKDTree(T[b]).query(T[a]); k = dd < .0013; mp = (T[a[k]]+T[b[jj[k]]])/2; xs = np.linspace(-.026, .026, 53); lz = np.full(53, np.nan); ly = lz.copy()
for i, x in enumerate(xs):
    s = np.abs(mp[:, 0]-x) < .0015
    if s.sum() > 2: q = mp[s]; f = q[:, 2] > q[:, 2].max()-.0012; lz[i] = q[f, 2].mean(); ly[i] = q[f, 1].mean()
ok = np.isfinite(ly); ly = np.interp(xs, xs[ok], ly[ok]); lz = np.interp(xs, xs[ok], lz[ok]); LN = P[m['lipup']]; o_ = LN[:, 0].argsort(); LN = LN[o_]; print('old lip line found for x', xs[ok].min().round(3), xs[ok].max().round(3), 'new corners x', LN[[0, -1], 0].round(4), 'old-new y mm at -15, 0, 15:', ((np.interp([-.015, 0, .015], xs, ly)-np.interp([-.015, 0, .015], LN[:, 0], LN[:, 1]))*1e3).round(2))
lyT = lambda x: np.interp(x, xs, ly); lyN = lambda x: np.interp(x, LN[:, 0], LN[:, 1])
inT = (T[:, 2] < np.interp(T[:, 0], xs, lz)-.0035)&(np.abs(T[:, 1]-lyT(T[:, 0])) < .010)&(np.abs(T[:, 0]) < .032); use = np.where(~inT)[0]; Tu = T[use]; upT = np.where(jw[use] < .5, Tu[:, 1] > lyT(Tu[:, 0])-.0004, False); near = lambda X, f: np.exp(-((X[:, 1]-f(X[:, 0]))/.010)**4)*(np.abs(X[:, 0]) < .034)*(X[:, 2] > .045)
# side of the new points: twins of the lip line are lower
mask = np.where(part == 0)[0]; side = P[:, 1] > lyN(P[:, 0]); side[m['lipup']] = True; side[m['liplo'][1:-1]] = False
sh = np.zeros_like(P); k = near(P, lyN); sh[:, 1] = (lyT(P[:, 0])-lyN(P[:, 0]))*k
def carry(ids, K=14, sig=.0026):
    X = P[ids]+sh[ids]; Q = lambda Y, s: np.c_[Y, np.where(s, 1., -1.)*.006*near(Y, lyT)]; t = cKDTree(Q(Tu, upT)); ds, j = t.query(Q(X, side[ids]), k=K); w = np.exp(-(ds/np.maximum(sig, ds[:, :1]*1.3))**2)+1e-12; w /= w.sum(1)[:, None]; return np.einsum('inka,nk->ina', TD[:, use[j]], w)
D = np.zeros((len(NAMES), n, 3)); own = np.where((part == 0)|(part == 3))[0]; D[:, own] = carry(own)
ear = np.r_[m['earL'], m['earR']]; D[:, ear] *= .0    # the ears keep still
# a soft pass so that no point moves alone (not across the lip line)
import scipy.sparse as sp
Fm = F0[(part[F0] == 0).all(1)]; e = np.concatenate([Fm[:, [0, 1]], Fm[:, [1, 2]], Fm[:, [2, 0]]]); A = sp.coo_matrix((np.ones(2*len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr(); A.data[:] = 1; A = sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(), 1))@A; has = np.asarray(A.sum(1)).ravel() > 0
for i in range(len(NAMES)):
    for _ in range(3): D[i][has] = .5*D[i][has]+.5*(A@D[i])[has]
# ---------- lids
dirs = lambda X, e: (X-e)/np.linalg.norm(X-e, axis=1)[:, None]
lids = {}
for kk, (e, rows, rim) in enumerate(zip(EC, m['eyes'], (m['rim0'], m['rim1']))):
    ring = rows[0]; X = P[ring]; sx = 1 if kk == 0 else -1; out_ = (X[:, 0]*sx).argmax(); inn = (X[:, 0]*sx-.9*(X[:, 1].mean()-X[:, 1])*-1).argmin() if False else np.argmin(X[:, 0]*sx+.55*(X[:, 1]-X[:, 1].mean())); nr = len(ring); r1 = (out_+np.arange((inn-out_) % nr+1)) % nr; r2 = (out_-np.arange((out_-inn) % nr+1)) % nr; ru, rl = (r1, r2) if X[r1, 1].mean() > X[r2, 1].mean() else (r2, r1)
    al = lambda q: (lambda c: c/c[-1])(np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); sU, sL = al(X[ru]), al(X[rl]); lids[kk] = dict(e=e, rows=rows, ru=ru, rl=rl, sU=sU, sL=sL, rim=rim, X=X)
def slerp_to(V, A_, B_, w):      # turn V (n,3) by w times the turn that brings direction A_ to B_
    ax = np.cross(A_, B_); s = np.linalg.norm(ax, axis=1); c = (A_*B_).sum(1); an = np.arctan2(s, c)*w; ax = ax/np.maximum(s, 1e-9)[:, None]; return V*np.cos(an)[:, None]+np.cross(ax, V)*np.sin(an)[:, None]+ax*((ax*V).sum(1)*(1-np.cos(an)))[:, None]
pk = {}
def lid(kk, tu, tl, ru_=.0150, rl_=.008, over_=0.):
    """tu(s), tl(s): where the upper / lower edge goes, as directions from the eye centre (functions of 0 outer .. 1 inner on the edge points)"""
    L = lids[kk]; e = L['e']; out = np.zeros((n, 3)); 
    if kk not in pk:
        ids = np.where((np.linalg.norm(P-e, axis=1) < .046)&(part == 0)&(P[:, 2] > .03))[0]; res = []
        for r_ in (L['ru'], L['rl']):
            q = L['X'][r_]; s = L['sU'] if r_ is L['ru'] else L['sL']; ss = np.linspace(0, 1, 400); qq = np.stack([np.interp(ss, s, q[:, a]) for a in range(3)], 1); dq, j = cKDTree(qq).query(P[ids]); res.append((ss[j], dq))
        pk[kk] = ids, res
    ids, ((su, du), (sl, dl)) = pk[kk]; X = P[ids]; up = du < dl; V = X-e; ends = lambda s: np.clip(np.minimum(s, 1-s)/.02, 0, 1)
    fu = lambda s, q, sq: np.stack([np.interp(s, sq, q[:, a]) for a in range(3)], 1); nrm = lambda a: a/np.linalg.norm(a, axis=1)[:, None]
    Au, Bu = nrm(fu(su, L['X'][L['ru']]-e, L['sU'])), nrm(fu(su, tu, L['sU'])); Al, Bl = nrm(fu(sl, L['X'][L['rl']]-e, L['sL'])), nrm(fu(sl, tl, L['sL']))
    wu = np.clip(1-du/ru_, 0, 1)**1.7; wl = np.clip(1-dl/rl_, 0, 1)**1.6; b = np.clip((dl-du)/np.maximum(dl+du, 1e-6)*3+.5, 0, 1)
    Vu = slerp_to(V, Au, Bu, wu); Vl = slerp_to(V, Al, Bl, wl); ring = np.isin(ids, L['rows'][0]); upset = set(L['rows'][0][L['ru']].tolist()); b[ring] = [1. if int(i) in upset else 0. for i in ids[ring]]
    W_ = Vu*b[:, None]+Vl*(1-b)[:, None]; l = np.linalg.norm(W_, axis=1); W_ *= ((np.maximum(l, RAD*(1.030-.012*(over_ > 0)*wl*(1-b)))+over_*np.sqrt(wu)*b)/l)[:, None]; mv = W_-V; out[ids] = mv
    rg = L['rim']; E0 = out[rg[0]]      # the rim goes with its edge point, held on the ball
    for r in rg[1:]:
        q = P[r]+E0-e; l = np.linalg.norm(q, axis=1); out[r] = q/l[:, None]*np.linalg.norm(P[r]-e, axis=1)[:, None]-(P[r]-e)
    return out
nrm = lambda a: a/np.linalg.norm(a, axis=1)[:, None]
for kk, s_ in ((0, 'Left'), (1, 'Right')):
    L = lids[kk]; e = L['e']; U = L['X'][L['ru']]-e; Lo = L['X'][L['rl']]-e; loAt = lambda s: np.stack([np.interp(s, L['sL'], Lo[:, a]) for a in range(3)], 1); upAt = lambda s: np.stack([np.interp(s, L['sU'], U[:, a]) for a in range(3)], 1); bow = lambda s: (np.sin(np.pi*np.clip(s, 0, 1))**.8)[:, None]
    mu = nrm(loAt(L['sU'])*(1-.10*bow(L['sU']))+U*.10*bow(L['sU'])); ml = nrm(Lo*(1-.10*bow(L['sL']))+upAt(L['sL'])*.10*bow(L['sL'])); over = np.array([0, -.030, 0])
    D[J['eyeBlink'+s_]] = lid(kk, nrm(mu+over*bow(L['sU'])), ml, over_=.0011)
    hu = nrm(loAt(L['sU'])*(1-.42*bow(L['sU']))+U*.42*bow(L['sU'])); hl = nrm(Lo*(1-.42*bow(L['sL']))+upAt(L['sL'])*.42*bow(L['sL'])); D[J['eyeHappy'+s_]] = lid(kk, nrm(hu+over*bow(L['sU'])), hl, over_=.0011)+D[J['cheekSquint'+s_]]*.5*(np.clip((np.minimum.reduce([np.linalg.norm(P-(e+q), axis=1) for q in (U[::4].tolist()+Lo[::4].tolist())])-.002)/.01, 0, 1))[:, None]
    D[J['eyeWide'+s_]] = lid(kk, nrm(U-.10*bow(L['sU'])*(loAt(L['sU'])-U)), nrm(Lo-.05*bow(L['sL'])*(upAt(L['sL'])-Lo)))+.0
    far = np.clip((np.linalg.norm(P-e, axis=1)-.028)/.012, 0, 1)[:, None]; D[J['eyeSquint'+s_]] = lid(kk, nrm(U*(1-.10*bow(L['sU']))+loAt(L['sU'])*.10*bow(L['sU'])), nrm(Lo*(1-.16*bow(L['sL']))+upAt(L['sL'])*.16*bow(L['sL'])))+D[J['eyeSquint'+s_]]*far
    for nm in NAMES:      # every other movement: the rim follows its edge
        if nm[:3] == 'eye': continue
        E0 = D[J[nm]][L['rim'][0]]
        for r in L['rim'][1:]: D[J[nm]][r] = E0
# round mouths pull the corners in only three quarters as far: the cheek stays smooth
mz = sm((.052-np.linalg.norm((P-[0, 1.128, .078])*[1, 1.1, .8], axis=1))/.02)*(part == 0)
for nm, k_ in (('viseme_O', 1.05), ('viseme_U', .95), ('mouthPucker', .90), ('wow', .95), ('viseme_RR', .85), ('viseme_CH', .85)): i = J[nm]; inw = np.sign(D[i][:, 0]) != np.sign(P[:, 0]); D[i][:, 0] *= 1-(1-k_)*inw
# the skin round the lips moves as one soft sheet (the lips are two sheets: the net has no edge across the lip line except at its corners)
for i in range(len(NAMES)):
    for _ in range(9): t_ = A@D[i]; D[i][has] = (D[i]+(.6*mz)[:, None]*(t_-D[i]))[has]
# ---------- the opening of the mouth is an oval: full in the middle, closed at the corners. The difference is given to both lips and fades out over the skin round them
uL = np.linspace(-1, 1, len(m['lipup'])); LU_, LO_ = m['lipup'], m['liplo']; lmask = np.where((part == 0)&(np.linalg.norm((P-[0, P[LU_, 1].mean(), .075])*[1, 1, .7], axis=1) < .056))[0]; dl_, jl_ = cKDTree(P[LU_]).query(P[lmask]); isup = np.zeros(n, bool); isup[lmask] = side[lmask]
for i, nm in enumerate(NAMES):
    gp = D[i][LU_]-D[i][LO_]; op = np.linalg.norm(gp, axis=1); mx_ = op.max()
    if mx_ < .0015: continue
    op_ = ndi.gaussian_filter1d(op, 1.5); want_ = mx_*np.clip(1-np.abs(uL)**2.1, 0, 1)**.72; f = np.minimum(1, want_/np.maximum(op_, 1e-6)); f[[0, -1]] = 0; cu, cl_ = -gp*(1-f)[:, None]*.5, gp*(1-f)[:, None]*.5
    for a in range(3): cu[:, a] = ndi.gaussian_filter1d(cu[:, a], 1); cl_[:, a] = ndi.gaussian_filter1d(cl_[:, a], 1)
    cu[[0, -1]] = cl_[[0, -1]] = 0; w = sm(1-dl_/.011)[:, None]; D[i][lmask] += np.where(isup[lmask][:, None], cu[jl_], cl_[jl_])*w
    lk = D[i][LU_]-D[i][LO_]
ROUND = ('viseme_O', 'viseme_U', 'mouthPucker')
# ---------- round and open mouths drawn as a mouth: half width, height of the corners, upper and lower lip in the middle, how far forward (mm, from the middle of the resting lip line)
RL = P[LU_]; c0_ = np.array([0, RL[len(RL)//2, 1], RL[len(RL)//2, 2]]); o2 = np.argsort(np.abs(RL[:, 0])); zc = np.interp(np.arange(28.), np.abs(RL[o2, 0])*1e3, ndi.gaussian_filter1d(RL[o2, 2]*1e3, 2)); zc = zc-zc[0]
MO = dict(viseme_aa=(19.5, -5.5, 2.4, -19.5, .0), jawOpen=(21, -6., 1.0, -21., 0.), viseme_O=(12.6, -5.2, 1.4, -13.0, 2.4), viseme_U=(8.8, -2.2, 1.0, -6.2, 3.6), mouthPucker=(8.6, -.2, .5, -.5, 4.2), wow=(14.5, -6., 3.4, -19., 1.2), viseme_RR=(15., -1.6, .6, -4.2, 2.2), viseme_CH=(14., -1.2, 1.0, -4.0, 2.6))
for nm, (a_, yc_, yu, yl, fw_) in MO.items():
    i = J[nm]; th = uL*np.pi/2; x_ = a_*np.sin(th)*(.25+.75*np.abs(np.sin(th))**.0); env = np.cos(th)**.85; bow = .9*np.exp(-(uL/.34)**2)-.9*np.exp(-(uL/.10)**2)*.45 if yu-yl > 3 else 0*uL
    zz = np.interp(np.abs(x_), np.arange(28), zc)*.9+fw_*np.exp(-(x_/(a_*1.1))**2)*.8+fw_*.35; jawz = (yl/23.)*8.2
    yU = yc_+(yu-yc_)*env; yL = yc_+(yl-yc_)*env; rad_ = sm(1-np.maximum(dl_-.0005, 0)/(.030 if nm in ROUND else .019))[:, None]
    tU = np.c_[x_, yU, zz+.15*yc_]*1e-3+c0_; tL = np.c_[x_, yL, zz+.15*yc_-(env**1.2)*(-jawz)+0*env]*1e-3+c0_; cU = tU-(RL+D[i][LU_]); cL = tL-(RL+D[i][LO_]); D[i][lmask] += np.where(isup[lmask][:, None], cU[jl_], cL[jl_])*rad_
    for _ in range(40 if nm in ROUND else 10): t_ = A@D[i]; edge = np.zeros(n); edge[LU_] = edge[LO_] = 1; D[i][has] = (D[i]+(.55*mz*(1-edge))[:, None]*(t_-D[i]))[has]
# the lower lids come up only half as far in the big smiles: bright round eyes
for nm in ('smileOpen', 'laugh'):
    i = J[nm]; de_ = np.minimum(*[np.linalg.norm(P-e_, axis=1) for e_ in EC]); w = sm((.040-de_)/.012)*(part != 3); D[i] *= (1-.60*w)[:, None]; D[i] += .55*(D[J['cheekSquintLeft']]+D[J['cheekSquintRight']])*(1-w)[:, None]+.45*(D[J['eyeSquintLeft']]+D[J['eyeSquintRight']])*w[:, None]
# ---------- inside of the lips
for nm in ('lipU', 'lipL'):
    I = m[nm]
    for a, w in zip(range(1, len(I)), (1., .97, .86, .66)):
        for i in range(len(NAMES)): D[i][I[a]] = D[i][I[0]]*w
for a in m['neck'][1:]: D[:, a] = 0
for k_ in ('sock0', 'sock1'): D[:, m[k_]] = 0
Fv = F0; Nb = vnormals(P, Fv)
# ---------- points with seams; normals
src = u_['src']; F = u_['F']; uv = u_['uv']
# the back of the lids: past the eyeball, from the side, one looks at their inner face (a second set of triangles the other way round, instead of drawing the whole skin from both sides)
inr = np.zeros(n, bool); inr[np.concatenate([e_[:3].ravel() for e_ in m['eyes']])] = True; inr[np.r_[m['rim0'].ravel(), m['rim1'].ravel()]] = True
ib = inr[src[F]].all(1); F = np.r_[F, F[ib][:, ::-1]]; print('inner lid triangles', ib.sum())
X = P[src]; Nn = N0[src]; nt = len(X); TP = D[:, src]; TN = np.zeros_like(TP)
for i in range(len(NAMES)): TN[i] = (vnormals(P+D[i], Fv)-Nb)[src]
# the folds of the closed smile are in her fine normals: where a round mouth pulls the corners in, the cheek gets smooth ones
cc_ = np.minimum(np.linalg.norm(P-P[LU_[0]], axis=1), np.linalg.norm(P-P[LU_[-1]], axis=1)); wc = (sm((.026-cc_)/.014)*(part == 0))
for nm, am in (('viseme_O', 1.), ('viseme_U', 1.), ('mouthPucker', 1.), ('wow', .8), ('viseme_RR', .6), ('viseme_CH', .6), ('viseme_aa', .5), ('jawOpen', .5)):
    i = J[nm]; M_ = vnormals(P+D[i], Fv)
    for _ in range(40): M_[has] = .4*M_[has]+.6*(A@M_)[has]
    M_ /= np.maximum(np.linalg.norm(M_, axis=1), 1e-9)[:, None]; lipd = np.minimum(cKDTree(P[LU_]).query(P)[0]/.004, 1); w_ = (wc*am*lipd)[src][:, None]; TN[i] = TN[i]*(1-w_)+(M_[src]-Nn)*w_
neckw = sm((1.112-X[:, 1])/.045)*sm((.052-np.hypot(X[:, 0], X[:, 2]+.0))/.012)
# ---------- lash cards
def lashes(D_, clo):
    out = []
    for kk in (0, 1):
        L = lids[kk]; e = L['e']; Xr = P+D_; rg = L['rows'][0]
        for up, M_, K_ in ((1, 60, 6), (0, 44, 4)):
            r_ = L['ru'] if up else L['rl']; s = L['sU'] if up else L['sL']; q = Xr[rg[r_]]; ss = np.linspace(0, 1, 181); c = np.stack([np.interp(ss, s, q[:, a]) for a in range(3)], 1); rest = np.stack([np.interp(ss, s, P[rg[r_]][:, a]) for a in range(3)], 1)
            for _ in range(8): c[1:-1] = .5*c[1:-1]+.25*(c[2:]+c[:-2])
            tg = np.gradient(c, axis=0); tg = nrm(tg); r = nrm(c-e); nn = np.cross(r, tg); nn = nrm(nn); nn *= np.sign(nn[:, 1].mean())*(1 if up else -1); nn = np.stack([ndi.gaussian_filter1d(nn[:, a], 6) for a in range(3)], 1); nn = nrm(nn)
            i = np.linspace(0, 180, M_).round().astype(int); c, tg, r, nn, s1 = c[i], tg[i], r[i], nn[i], ss[i]; cl = clo[kk]; o = 1-s1      # o: 1 at the outer corner
            if up: Ln = (ev('LU0', .0040)+ev('LU1', .0064)*np.clip(o, 0, 1)**1.15)*np.clip(s1*0+1, 0, 1)*np.clip((1-s1)/.16, .18, 1); fan = -(.06+.72*o**1.3); lift = 1-1.42*cl
            else: Ln = (.0016+.0017*o)*np.clip((1-s1)/.3, .2, 1)*(1-cl); fan = -(.1+.6*o); lift = 1-.9*cl; Ln = Ln*(1-cl)
            for k_ in range(K_):
                t = k_/(K_-1); rt = .62*(t-.38*t*t); nt_ = (.50*t+.62*t**1.9)*lift; p = c+(r*.0004-nn*(.0006 if up else .0005)*(1-t))*(1 if up else 1-cl)+Ln[:, None]*(r*rt+nn*nt_*(1. if up else .9)+tg*(fan*.62*(.5*t+.5*t*t))[:, None]); out.append(p)
    return np.concatenate(out)
LF, LU = [], []; b = 0
for kk in (0, 1):
    for up, M_, K_ in ((1, 60, 6), (0, 44, 4)):
        for k_ in range(K_):
            LU += [[1-i/(M_-1), k_/(K_-1)+(0 if up else 2)] for i in range(M_)]
            if k_ < K_-1: LF += [t for i in range(M_-1) for t in ([b+k_*M_+i, b+k_*M_+i+1, b+(k_+1)*M_+i], [b+k_*M_+i+1, b+(k_+1)*M_+i+1, b+(k_+1)*M_+i])]
        b += K_*M_
B0 = lashes(np.zeros((n, 3)), (0, 0)); LT = np.stack([lashes(D[i], [1. if nm in ('eyeBlink'+s, 'eyeHappy'+s) else 0. for s in ('Left', 'Right')])-B0 for i, nm in enumerate(NAMES)])
# ---------- teeth, tongue, mouth cave: her present parts, moved to the new lip line
fp = rd('FaceParts.pos.f32', 3); fn = rd('FaceParts.nor.f32', 3); fu_ = rd('FaceParts.uv.f32', 2); fi = np.fromfile(d+'FaceParts.idx.u32', np.uint32).reshape(-1, 3).astype(int); ft = np.fromfile(d+'FaceParts.tpos.f32', np.float32).reshape(len(NAMES), -1, 3).astype(float); kp = fu_[:, 1] > .2; mpx = np.cumsum(kp)-1; fi = mpx[fi[kp[fi].all(1)]]; dy = np.array([0, np.interp(0, LN[:, 0], LN[:, 1])-np.interp(0, xs, ly), np.interp(0, LN[:, 0], LN[:, 2])-np.interp(0, xs, lz)]); print('mouth parts moved mm', (dy*1e3).round(2)); fp = fp[kp]+dy+[0, ev('TY', 0), ev('TZ', -.0012)]
lw = np.arange(len(fp)); lw = (lw >= 438)&(lw < 804); ut = np.arange(len(fp)) < 438; ra_ = np.radians(ev('TROLL', 2.)); pv = fp[ut].mean(0); q_ = fp[ut]-pv; fp[ut] = np.c_[q_[:, 0]*np.cos(ra_)-q_[:, 1]*np.sin(ra_), q_[:, 0]*np.sin(ra_)+q_[:, 1]*np.cos(ra_), q_[:, 2]]+pv; fp[lw] = fp[lw]*[.84, 1, 1]+[0, -.0034, -.0030]; ft = ft[:, kp]; ft[:, lw, 0] *= .86
fp[ut, 1] += .0024*fu_[kp][ut, 0]**2
for nm, up_ in (('viseme_O', .0030), ('viseme_U', .0030), ('mouthPucker', .0020)): ft[J[nm]][ut, 1] += up_; tg_ = (np.arange(len(fp)) >= 804)&(np.arange(len(fp)) < 969); ft[J[nm]][tg_, 1] -= up_*1.25; ft[J[nm]][tg_, 2] -= .004
cv_ = np.arange(len(fp)) >= 969; cy_ = np.median(fp[cv_, 1]); lo_ = cv_&(fp[:, 1] < cy_); ft[J['viseme_FF']][lo_, 1] += (cy_-fp[lo_, 1])*.45; ft[J['viseme_FF']][ut, 1] += .0008; ft[J['viseme_FF']][ut, 2] -= .0008      # the floor of the mouth stays off the skin of the chin (it showed as a dark speck in an F)
ms = {'Face': dict(P=X, N=Nn, UV=uv, F=F, T=TP, TN=TN, W=np.stack([1-neckw, neckw], 1)), 'FaceParts': dict(P=fp, N=fn[kp], UV=fu_[kp], F=fi, T=ft), 'Lashes': dict(P=B0, N=np.tile([0, 0, 1.], (len(B0), 1)), UV=np.array(LU), F=np.array(LF), T=LT)}
# ---------- the old neck tube: as wide as the new neck, hidden inside it, colours from the new picture
nk = rd('Neck.pos.f32', 3); cx, cy, hw = u_['g2uv']; up = nk[:, 1] > 1.0; k = sm((nk[:, 1]-1.045)/.018)*up; ax = np.array([0, 0, .0]); yy_ = nk[:, 1]; cz = np.interp(yy_, [1.049, 1.069, 1.084, 1.098, 1.111, 1.132], [-.013, -.010, .005, .0095, .0135, .013]); q = nk-np.c_[np.zeros(len(nk)), np.zeros(len(nk)), cz]; tz = np.interp(yy_, [1.05, 1.07, 1.10], [.004, .006, .004]); f = 1+(ev('NECKW', .80)-1)*k; nk2 = np.c_[q[:, 0]*f, nk[:, 1], q[:, 2]*f+cz]; g = m2g(d2m(nk-C)); nuv = np.stack([(g[:, 0]-cx)/hw/2+.5, (g[:, 1]-cy)/hw/2+.5], 1); nuv[~up] = nuv[up][np.argmin(nk[up, 1])]; nuv = np.clip(nuv, .01, .99)
W_ = lambda f, a, t=np.float32: np.ascontiguousarray(a, dtype=t).tofile(OUT+f); o = {'names': NAMES, 'meshes': {}}
for nm, q in ms.items():
    for k_, v in q.items(): W_(f'{nm}.{k_}', v, np.uint32 if k_ == 'F' else np.float32)
    o['meshes'][nm] = dict(n=len(q['P']), tri=len(q['F']), tn='TN' in q)
W_('Neck.P', nk2); W_('Neck.UV', nuv); json.dump(o, open(OUT+'out.json', 'w')); print({k: (v['n'], v['tri']) for k, v in o['meshes'].items()})
np.savez(RH+'moves.npz', D=D.astype(np.float32), names=np.array(NAMES))
# look: some shapes, flat grey with colour
SS = 560; img = np.asarray(Image.open(RH+'skin.png'), np.float32)/255; E = np.fromfile(d+'Eyes.pos.f32', np.float32).reshape(-1, 3).astype(float); EF = np.fromfile(d+'Eyes.idx.u32', np.uint32).reshape(-1, 3).astype(int); tiles = []
def draw(w, yaw=0, mode=0):
    Y = X+sum(v*TP[J[a]] for a, v in w.items()); M = fp+sum(v*ms['FaceParts']['T'][J[a]] for a, v in w.items()); La = B0+sum(v*LT[J[a]] for a, v in w.items()); A_ = np.concatenate([Y, E, M, La]); c = np.concatenate([tex(img, uv), np.full((len(E), 3), .9), np.where(fu_[kp][:, 1:] < .4, [[.2, .03, .03]], np.where(fu_[kp][:, 1:] > .8, [[.7, .3, .3]], [[.9, .88, .84]])), np.full((len(La), 3), .08)]); FF = np.concatenate([F, EF+len(Y), fi+len(Y)+len(E), np.array(LF)+len(Y)+len(E)+len(M)]); nv = vnormals(A_, FF); R = rotY(np.radians(-yaw)); q = (A_-[0, 1.155, .02])@R.T; p2 = np.stack([q[:, 0]*3300+SS/2, -q[:, 1]*3300+SS/2], 1); fid, bar, _ = rast(p2, q[:, 2], FF, SS, SS); im = shade(fid, bar, FF, col=c, N=nv@R.T); return (np.clip(im, 0, 1)*255).astype(np.uint8)
B_ = lambda v: dict(eyeBlinkLeft=v, eyeBlinkRight=v)
L1 = [({}, 0), (B_(.5), 0), (B_(1), 0), (dict(eyeHappyLeft=1, eyeHappyRight=1), 0), (dict(jawOpen=1), 0), (dict(viseme_aa=1), 0), (dict(viseme_O=1), 0), (dict(viseme_U=1), 0), (dict(smileOpen=1), 0), (dict(laugh=1), 0), (dict(wow=1), 0), (dict(mouthSmileLeft=1, mouthSmileRight=1), 0), (dict(viseme_PP=1), 0), (dict(viseme_FF=1), 0), (dict(mouthPucker=1), 0), (B_(1), 40)]
t = [draw(w, y) for w, y in L1]; Image.fromarray(np.concatenate([np.concatenate(t[i:i+4], 1) for i in range(0, 16, 4)])).save(W+'tmp/g.jpg', quality=88)
