"""Hair made by hand for New Nova: strand cards (long thin see-through strips with a picture of single hairs) laid along the flow of her own hair.
hair(D) -> base hair without the thick flat locks at face and hair line, and one new mesh "Strands". D = folder of dump.mjs."""
import numpy as np
from scipy.spatial import cKDTree
from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator
rng = np.random.default_rng(84); nrm = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
L_ = lambda D, n, t='f4', c=3: np.fromfile(f'{D}/{n}', t).reshape(-1, c)
# lower edge of the braid: angle round the head (degrees, + = her left, the picture's right) and height
BR = np.array([(-100, 1.197), (-80, 1.199), (-62, 1.199), (-50, 1.209), (-40, 1.217), (-30, 1.233), (-20, 1.244), (0, 1.251), (15, 1.251), (25, 1.244), (35, 1.227), (45, 1.216), (55, 1.206), (65, 1.199), (80, 1.197), (100, 1.197)])
braid = lambda a: np.interp(a, BR[:, 0], BR[:, 1])
def hair(D, names):
    P, N, T, C = L_(D, 'Tail.P'), L_(D, 'Tail.N'), nrm(L_(D, 'Tail.TAN')), L_(D, 'Tail.COLOR_0', c=4); J, W = L_(D, 'Tail.J', 'u1', 4), L_(D, 'Tail.W', c=4); fp = L_(D, 'Face.P'); ix = {n: i for i, n in enumerate(names)}; head = ix['Head']
    az = np.degrees(np.arctan2(P[:, 0], P[:, 2]+.01)); b = C[:, 2]
    # ---- away with the thick locks
    bad = (b > .9) | (abs(b-.5) < .1) | ((b < .4) & (abs(az) < 76) & (P[:, 1] < braid(az)-.001)) ; base = {}
    for l in ('Tail', 'TailMid', 'TailFar'): F = L_(D, l+'.F', 'u4'); base[l] = F[~(bad[F].sum(1) >= 2)]
    # crumbs: small loose bits that are left over in front
    import scipy.sparse as sp, scipy.sparse.csgraph as cg
    wk = np.unique(np.round(P*2e4).astype(int), axis=0, return_inverse=True)[1].ravel()
    for l, F in base.items(): e = np.vstack([wk[F[:, [0, 1]]], wk[F[:, [1, 2]]]]); _, cl = cg.connected_components(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (wk.max()+1,)*2), False); c = cl[wk[F[:, 0]]]; n_ = np.bincount(c); base[l] = F[~((n_[c] < 120) & (P[F[:, 0], 2] > -.02) & (b[F[:, 0]] < .15))]
    # ---- cards
    out = dict(P=[], N=[], T=[], UV=[], C=[], J=[], W=[], F=[], K=[]); nv = [0]
    def card(p, n, w, tile, sh, late, cls, jw, bend=.75, ph=None, v=(0, 1), lift=None):
        """p (m,3) middle line, n (m,3) out of the hair, w (m,) half width"""
        m = len(p); t = nrm(np.gradient(p, axis=0)); n = nrm(n-(n*t).sum(1, keepdims=True)*t); s = np.cross(t, n); ph = rng.random() if ph is None else ph; w = np.broadcast_to(w, m)[:, None]
        q = np.stack([p-s*w, p+s*w], 1).reshape(-1, 3); nn = nrm(np.stack([n-s*bend, n+s*bend], 1).reshape(-1, 3)); vv = np.linspace(v[0], v[1], m); fl = rng.random() < .5; u0, u1 = (tile+.02)/4, (tile+.98)/4
        if fl: u0, u1 = u1, u0
        uv = np.stack([np.stack([np.full(m, u0), vv], 1), np.stack([np.full(m, u1), vv], 1)], 1).reshape(-1, 2)
        cc = np.repeat(np.stack([np.broadcast_to(sh, m), np.broadcast_to(late, m), np.full(m, cls), np.full(m, ph)], 1), 2, 0); k = np.arange(m-1)*2; f = np.concatenate([np.stack([k, k+1, k+2], 1), np.stack([k+1, k+3, k+2], 1)])
        j, we = jw; out['J'].append(np.repeat(np.broadcast_to(j, (m, 4)), 2, 0)); out['W'].append(np.repeat(np.broadcast_to(we, (m, 4)), 2, 0)); out['P'].append(q); out['N'].append(nn); out['T'].append(np.repeat(t, 2, 0)); out['UV'].append(uv); out['C'].append(cc); out['F'].append(f+nv[0]); nv[0] += 2*m; out['K'].append((len(f), float(np.mean(n[:, 2]))))
    HW = (np.array([head, 0, 0, 0], 'u1'), np.array([1, 0, 0, 0], 'f4'))
    # ---- the ponytail, built new after the picture: a middle line with a round cut, locks of hair on it that wave more and more and end one by one; inside a dark core so nobody looks through
    KN = np.array([(.046, 1.272, -.060), (.074, 1.291, -.082), (.103, 1.288, -.102), (.128, 1.255, -.116), (.141, 1.203, -.126), (.143, 1.140, -.134), (.139, 1.078, -.140), (.138, 1.018, -.143), (.148, .968, -.140)]); AR = np.r_[0, np.cumsum(np.linalg.norm(np.diff(KN, axis=0), axis=1))]; LEN = AR[-1]; AR /= LEN
    from scipy.interpolate import CubicSpline
    line = CubicSpline(AR, KN); ra = lambda s: np.interp(s, [0, .06, .18, .34, .52, .70, .86, 1, 1.15], [.018, .030, .045, .056, .060, .056, .046, .032, .018]); rb = lambda s: np.interp(s, [0, .06, .18, .34, .52, .70, .86, 1, 1.15], [.013, .021, .032, .038, .038, .034, .027, .018, .010])
    def frame(s): t = nrm(line(np.minimum(s, 1.0), 1)); e2 = nrm(np.cross(t, np.broadcast_to(np.array([.25, .15, 1.]), t.shape))); return line(np.minimum(s, 1.))+t*(np.maximum(s-1, 0)*LEN)[:, None], t, e2, np.cross(e2, t)
    # how the old tail hung on her hair bones, by "how late"
    tl = np.where(b > .9)[0]; WB = np.zeros((11, len(names)))
    for i in range(11):
        m = tl[abs(C[tl, 1]-i/10) < .06]; 
        for c in range(4): np.add.at(WB[i], J[m, c], W[m, c])
        WB[i] /= WB[i].sum()
    def onbones(g): g = np.clip(g, 0, 1)*10; i = np.minimum(g.astype(int), 9); f = (g-i)[:, None]; w = WB[i]*(1-f)+WB[i+1]*f; o = np.argsort(-w, 1)[:, :4]; v = np.take_along_axis(w, o, 1); return o.astype('u1'), (v/v.sum(1, keepdims=True)).astype('f4')
    late = lambda s: np.clip(s*.98, 0, 1)**1.15
    NL = 19; gold = 2.39996
    for l in range(NL):
        th0 = l*gold*1.0+rng.normal(0, .15); rho = [.93, .80, .98, .66][l % 4]; end = rng.uniform(.80, 1.10) if l % 3 else rng.uniform(.62, .84); tw = rng.uniform(-.9, .9); wa = rng.uniform(.009, .019); wl = rng.uniform(.085, .135); w0 = rng.random()*6.28; flip = rng.uniform(.0, .016)*(1 if l % 2 else -.4)
        sz = rng.uniform(.8, 1.2); cards = 8 if rho > .7 else 6
        for c in range(cards):
            e_ = min(1.14, end*rng.uniform(.90, 1.06)); m = 29; s = np.linspace(0, 1, m)**1.2*e_; M, t, e2, e3 = frame(s); u = s/e_; th = th0+tw*s
            inl = (c/(cards-1)-.5)*2; wd = .52*sz*inl*(1-.62*np.clip((u-.5)/.5, 0, 1)**1.3)                       # place in the lock: the lock closes to its tip
            A_ = wa*np.clip((s-.16)*1.9, 0, 1)**1.2; ph = s*LEN/wl*6.283+w0+inl*.35; q = th+wd; r = rho*(1+.05*np.cos(c*2.4)+rng.normal(0, .03)); x = np.cos(q)*ra(s)*r+A_*np.sin(ph)+flip*np.clip(u-.72, 0, 1)**2*9; z = np.sin(q)*rb(s)*r+A_*.6*np.cos(ph)
            p = M+e2*x[:, None]+e3*z[:, None]; n = nrm(e2*(np.cos(q)/ra(s)*.045)[:, None]+e3*(np.sin(q)/rb(s)*.035)[:, None]); n = nrm(n*.75+(e2*np.cos(th)[:, None]+e3*np.sin(th)[:, None])*.15+nrm(np.cross(t, n))*(-inl*.55))
            w = .0125*sz*rng.uniform(.8, 1.15)*np.interp(s, [0, .1, .3, .6, 1.1], [.45, .75, 1.05, 1., .72]); G = late(s); sh = (.72+.34*((l*.618) % 1))*(.50+.5*np.clip((rho-.55)/.35, 0, 1))*(1-.28*abs(inl)**3)*np.interp(s, [0, .08, .2], [.55, .8, 1]); card(p, n, w, [0, 1, 0, 0, 1, 2, 1, 2][c], sh, G, 1., onbones(G), bend=.45, ph=(l*.37) % 1)
    for q in range(52):   # thin wisps and single hairs round it
        e_ = rng.uniform(.75, 1.15); s0 = rng.uniform(.02, .45); m = 15; s = np.linspace(s0, e_, m); M, t, e2, e3 = frame(s); th = rng.random()*6.283+rng.normal(0, .5)*s; r = 1.03+rng.uniform(.02, .30)*((s-s0)/(e_-s0))**1.4; A_ = rng.uniform(.004, .011)*np.clip((s-s0)*2.5, 0, 1); ph = s*LEN/rng.uniform(.07, .12)*6.283+rng.random()*6
        p = M+e2*(np.cos(th)*ra(s)*r+A_*np.sin(ph))[:, None]+e3*(np.sin(th)*rb(s)*r+A_*np.cos(ph)*.6)[:, None]; n = nrm(e2*np.cos(th)[:, None]+e3*np.sin(th)[:, None]); G = late(s); card(p, n, rng.uniform(.007, .012), 3 if q % 4 else 2, 1., G, 1., onbones(G))
    ntail = len(out['K'])
    # the core
    ms, mt = 15, 12; s = np.linspace(.0, .52, ms); M, t, e2, e3 = frame(s); th = np.arange(mt)/mt*6.283; k_ = np.interp(s, [0, .1, .3, .52], [.85, .74, .66, .05])[:, None]; cr = np.stack([np.cos(th)]*ms)*(ra(s)[:, None]*k_*(1+.07*np.sin(th*5+s[:, None]*9))); ci = np.stack([np.sin(th)]*ms)*(rb(s)[:, None]*k_*(1+.07*np.sin(th*5+s[:, None]*9)))
    cp_ = (M[:, None]+e2[:, None]*cr[..., None]+e3[:, None]*ci[..., None]).reshape(-1, 3); cn = nrm(e2[:, None]*np.cos(th)[None, :, None]+e3[:, None]*np.sin(th)[None, :, None]).reshape(-1, 3); i0 = (np.arange(ms-1)[:, None]*mt+np.arange(mt)).ravel(); i1 = (np.arange(ms-1)[:, None]*mt+(np.arange(mt)+1) % mt).ravel(); cf = np.concatenate([np.stack([i0, i1, i0+mt], 1), np.stack([i1, i1+mt, i0+mt], 1)])
    g_ = np.repeat(late(s), mt); cj, cw = onbones(g_); core = dict(P=cp_, N=cn, T=np.repeat(t, mt, 0), C=np.stack([np.full(ms*mt, .55), g_, np.ones(ms*mt), np.full(ms*mt, .5)], 1), J=cj, W=cw, F=cf)
    # ---- the hair line: fine hairs from under the braid, parted in the middle, over the temples
    fa = np.degrees(np.arctan2(fp[:, 0], fp[:, 2]+.01)); fr = np.hypot(fp[:, 0], fp[:, 2]+.01); ok = (abs(fa) < 100) & (fp[:, 1] > 1.06) & (fp[:, 2] > -.03); Q = np.c_[fa[ok]/400, fp[ok, 1]]
    # the outermost skin for an angle and a height
    f1, f2 = LinearNDInterpolator(Q, fr[ok]), NearestNDInterpolator(Q, fr[ok]); R = lambda a, y: np.where(np.isnan(f1(a/400, y)), f2(a/400, y), f1(a/400, y))
    at = lambda a, y, o: np.stack([np.sin(np.radians(a))*(R(a, y)+o), y, np.cos(np.radians(a))*(R(a, y)+o)-.01], 1)
    rad = lambda p: nrm(np.stack([p[:, 0], (p[:, 1]-1.17)*.5, p[:, 2]+.01], 1)); bez = lambda a, b, c, d, t: (1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d
    for s in (-1, 1):
        n = 26
        for i in range(n):
            k = i/(n-1); a0 = 1+39*k**.9+rng.normal(0, 1.2); y0 = braid(s*a0)+.005; a3 = 45+14*k+rng.normal(0, 3); y3 = 1.196-.006*rng.random()-.014*(1-k)*rng.random(); t = np.linspace(0, 1, 11)
            # first along the forehead line, then down to the temple
            a1, y1 = a0+(a3-a0)*.38, y0-.004-.006*k; a2, y2 = a0+(a3-a0)*.80, y3+(y0-y3)*.45+.002*rng.normal(); a = bez(a0, a1, a2, a3, t); y = bez(y0, y1, y2, y3, t)
            p = at(s*a, y, .0015+.0055*np.sin(np.pi*np.clip(t*.9+.1, 0, 1))+.0035*rng.random()); card(p, rad(p), .0062*rng.uniform(.7, 1.2)*(1-.35*t), [1, 1, 2, 0][i % 4], .80+.2*rng.random(), .25*t**2, .5, HW, bend=.5)
        for i in range(8):   # short baby hairs at the parting and the line
            a0 = rng.uniform(2, 34); y0 = braid(s*a0)+.002; t = np.linspace(0, 1, 6); a = a0+rng.uniform(5, 12)*t; y = y0-rng.uniform(.006, .016)*t**1.3; p = at(s*a, y, .002+.004*t); card(p, rad(p), .0055, 3, .95, .15*t, .5, HW)
    # ---- the loose curls beside the face
    #       side angle top    end    swing  bow    half-width start
    CUR = [(-1, 47, 1.201, 1.040, .0125, .078, .0085, .2), (-1, 52, 1.199, 1.070, .0095, .062, .0060, 1.6), (-1, 42, 1.206, 1.105, .0050, .085, .0045, 2.4), (1, 48, 1.201, 1.048, .0120, .074, .0085, .7), (1, 53, 1.199, 1.082, .0090, .060, .0060, 2.3), (1, 43, 1.206, 1.112, .0050, .085, .0045, 1.2), (-1, 70, 1.197, 1.108, .007, .060, .0045, .5), (1, 72, 1.196, 1.100, .007, .060, .0045, 2.7)]
    for s, a0, y0, y1, amp, wl, wid, w0 in CUR:
        m = 30; t = np.linspace(0, 1, m); y = y0+(y1-y0)*t; a = a0+5*np.sin(t*1.6); r = np.maximum.accumulate(R(s*a, np.maximum(y, 1.125)))+.003+.007*np.clip(t*3, 0, 1); base_ = np.stack([np.sin(np.radians(s*a))*r, y, np.cos(np.radians(s*a))*r-.01], 1)
        o = nrm(base_*np.array([1, 0, 1])+np.array([0, 0, .01])); sd = np.stack([o[:, 2], np.zeros(m), -o[:, 0]], 1)*s; A = amp*np.clip((t-.10)*2.0, 0, 1)**.8*(1+.25*np.sin(t*5+w0)); ph = (y0-y)/wl*6.283*(.85+.45*t)+w0
        mid = base_+sd*(A*(np.sin(ph)-np.sin(w0)*(1-t)))[:, None]+o*(A*.8*(1+np.cos(ph)))[:, None]; mid = mid+sd*(.005*t**2)[:, None]
        for c in range(4 if wid > .007 else 3):
            tw = [0, .9, -.9, .2][c]; n = nrm(o*np.cos(tw)+sd*np.sin(tw)); fr_ = rng.normal(0, .0028)*t**1.5; pp = mid+sd*fr_[:, None]+o*(rng.normal(0, .0016)*t)[:, None]; card(pp, n, wid*[.80, .6, .6, 1.1][c]*np.minimum(1, .35+t*4)*(1-.30*t**2), [1, 2, 2, 3][c] if wid > .005 else 2, [1., .8, .8, 1][c], .88*t**1.2, .5, HW, bend=.6, v=(0, rng.uniform(.86, 1)))
    # ---- over braid and cap: thin hairs that lift off; at the neck: short soft ends instead of a cut edge
    cp = np.where((b < .15) & (P[:, 1] > 1.20) & (P[:, 1] > braid(az)+.052*(abs(az) < 100)))[0]; Kc = cKDTree(P[cp]); e = np.array([.045, 1.268, -.06])
    for q in range(70):   # from the edge up to the band, in one soft arc over the cap
        k = cp[rng.integers(len(cp))]; p0, a_, b_ = P[k], *np.sort(rng.random(2)); fly = q < 30; m = 11; t = np.linspace(0, .55+.4*rng.random(), m); L = p0+(e-p0)*t[:, None]; ce = np.array([0, 1.19, -.03]); dr = nrm(L-ce); h = np.array([np.linalg.norm(P[cp[Kc.query(x, 6)[1]]]-ce, axis=1).mean() for x in L])
        for _ in range(3): dd, kk = Kc.query(ce+dr*h[:, None], 6); h = np.linalg.norm(P[cp[kk]]-ce, axis=2).mean(1)
        for _ in range(4): h[1:-1] = (h[:-2]+2*h[1:-1]+h[2:])/4
        lf = rng.uniform(.004, .012) if fly else 0; L = ce+dr*(h+.0015+lf*np.sin(np.pi*np.linspace(0, 1, m)))[:, None]; card(L, dr, rng.uniform(.006, .010), 3 if fly else 2, .95, 0., 0., HW)
    bk = np.where((b < .15) & (abs(az) > 98) & (P[:, 1] < 1.150))[0]
    for q in range(34):
        k = bk[rng.integers(len(bk))]; a = az[k]+rng.normal(0, 2); t = np.linspace(0, 1, 7); ln = rng.uniform(.014, .030); p0 = P[k]+N[k]*.001; o = nrm(np.array([p0[0], 0, p0[2]+.01])); p = p0+np.array([0, .010, 0])*(1-t)[:, None]+np.array([0, -ln, 0])*t[:, None]-o*(.010*t**1.5*rng.uniform(.3, 1.3))[:, None]+np.array([rng.normal(0, .004), 0, 0])*(t**2)[:, None]; card(p, np.broadcast_to(o, (7, 3)), rng.uniform(.005, .008), [2, 3, 1][q % 3], .62+.25*t, .35*t, .5, HW)
    o = {k: np.concatenate(v) for k, v in out.items() if k != 'K'}; print('strand cards', len(out['K']), 'tail', ntail, 'triangles', len(o['F'])); return base, o, core
