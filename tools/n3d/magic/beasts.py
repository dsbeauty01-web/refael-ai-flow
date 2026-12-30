"""The four animals of the magic moments (30 Dec 2026): own models, made here from soft shapes melted together (no outside model used).
   python3 tools/n3d/magic/beasts.py [tiger monkey frog dragon]  ->  public/n3d/live/magic/<name>.bin + bodies.json
   One skeleton for all (names in PAR). Per point: place, direction, 4 paint numbers (light, inner, extra, fur length), 4 bone weights.
   Stripes, scales and spots are painted by the shader from the rest place, so they stay sharp. Same method as tools/n3d/live/body.py."""
import numpy as np, json, sys, os
from skimage.measure import marching_cubes
from scipy.sparse import coo_matrix
A = np.array
def ell(p, c, r): r = A(r, float); q = (p - A(c)) / r; k = np.linalg.norm(q, axis=-1); g = np.linalg.norm(q / r, axis=-1); return k * (k - 1) / np.maximum(g, 1e-6)
def cap(p, a, b, ra, rb, sc=(1, 1, 1)): sc = A(sc, float); p, a, b = p * sc, A(a) * sc, A(b) * sc; d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def smin(a, b, k): h = np.maximum(k - abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def rot(p, c, ax, an): c = A(c); q = p - c; s, k = np.sin(an), np.cos(an); o = q.copy(); i, j = [(1, 2), (2, 0), (0, 1)][ax]; o[..., i] = k * q[..., i] + s * q[..., j]; o[..., j] = -s * q[..., i] + k * q[..., j]; return o + c
def chain(p, pts, rad, k=.03):
    d = None
    for a, b, ra, rb in zip(pts[:-1], pts[1:], rad[:-1], rad[1:]): e = cap(p, a, b, ra, rb); d = e if d is None else smin(d, e, k)
    return d
sg = lambda a, s: 1 / (1 + np.exp(-np.clip(a / s, -60, 60)))
soft = lambda d, s=.012: np.exp(-np.maximum(d, 0) / s)

TAIL = dict(
    tiger=([(0, .300, -.095), (0, .275, -.185), (.010, .330, -.265), (.018, .425, -.290), (.020, .515, -.262)], [.034, .031, .029, .028, .030]),
    monkey=([(0, .300, -.095), (0, .262, -.190), (.004, .320, -.290), (.008, .435, -.300), (.010, .490, -.215)], [.027, .023, .021, .020, .019]),
    dragon=([(0, .295, -.080), (0, .205, -.185), (0, .135, -.285), (0, .125, -.385), (0, .165, -.465)], [.082, .062, .044, .030, .016]),
    frog=([(0, .30, -.05), (0, .30, -.06), (0, .30, -.07), (0, .30, -.08), (0, .30, -.09)], [.03] * 5))
ARM = dict(tiger=(.052, .047, .047), monkey=(.045, .039, .038), dragon=(.048, .041, .040), frog=(.036, .028, .026))
UA, FA = .235, .345

def parts(p, K):
    m = p.copy(); m[..., 0] = abs(m[..., 0]); P = {}
    r = ARM[K]
    P['arm'] = smin(cap(m, (.095, .52, 0), (UA, .52, 0), r[0], r[1]), cap(m, (UA, .52, 0), (FA, .52, 0), r[1], r[2]), .03)
    if K == 'tiger':
        P['torso'] = smin(ell(p, (0, .43, 0), (.122, .16, .104)), ell(p, (0, .345, .014), (.140, .112, .122)), .08)
        h = ell(p, (0, .770, 0), (.200, .172, .165)); h = smin(h, ell(m, (.115, .705, .040), (.092, .080, .090)), .06)
        h = smin(h, ell(m, (.034, .706, .140), (.050, .043, .054)), .035); h = smin(h, ell(p, (0, .745, .150), (.036, .030, .045)), .035); h = smin(h, ell(p, (0, .668, .118), (.048, .030, .050)), .03); P['head'] = h
        P['ear'] = np.maximum(ell(m, (.142, .930, -.020), (.066, .072, .034)), -ell(m, (.140, .925, .026), (.046, .050, .032)))
        P['hand'] = smin(ell(m, (.398, .518, .002), (.066, .050, .060)), ell(m, (.440, .512, .004), (.040, .040, .054)), .03)
        P['leg'] = smin(cap(m, (.075, .27, 0), (.085, .17, .004), .076, .062), cap(m, (.085, .17, .004), (.088, .07, 0), .060, .056), .03)
        P['foot'] = ell(m, (.092, .046, .045), (.068, .047, .098))
    if K == 'monkey':
        P['torso'] = smin(ell(p, (0, .43, 0), (.112, .15, .096)), ell(p, (0, .350, .014), (.126, .105, .116)), .08)
        h = ell(p, (0, .775, -.008), (.178, .172, .162)); h = smin(h, ell(p, (0, .700, .105), (.100, .064, .070)), .05); h = smin(h, ell(m, (.080, .735, .085), (.075, .060, .070)), .05)
        h = smin(h, chain(p, [(0, .925, .02), (.006, .975, .03), (.024, 1.0, .05)], [.034, .022, .008]), .035); P['head'] = h
        P['ear'] = np.maximum(ell(m, (.222, .775, -.012), (.078, .082, .030)), -ell(m, (.226, .772, .022), (.054, .058, .026)))
        P['hand'] = smin(smin(ell(m, (.392, .516, 0), (.050, .036, .044)), cap(m, (.41, .518, .018), (.468, .516, .024), .017, .013), .02), smin(cap(m, (.41, .518, -.012), (.470, .516, -.016), .017, .013), cap(m, (.380, .525, .035), (.402, .536, .072), .016, .012), .015), .018)
        P['leg'] = smin(cap(m, (.070, .27, 0), (.082, .17, .004), .062, .048), cap(m, (.082, .17, .004), (.088, .07, 0), .046, .042), .03)
        P['foot'] = smin(ell(m, (.092, .038, .045), (.050, .037, .092)), cap(m, (.07, .035, .05), (.036, .032, .085), .022, .016), .02)
    if K == 'frog':
        P['torso'] = smin(ell(p, (0, .42, .0), (.118, .16, .102)), ell(p, (0, .345, .022), (.146, .118, .130)), .09)
        h = ell(p, (0, .720, .010), (.222, .118, .165)); h = smin(h, ell(p, (0, .672, .055), (.190, .066, .125)), .05); h = smin(h, ell(m, (.108, .835, .020), (.076, .076, .072)), .05); P['head'] = h
        P['ear'] = np.full(p.shape[:-1], 9.)
        f = ell(m, (.372, .518, .0), (.036, .026, .036))
        for z, x in ((-.050, .425), (-.004, .446), (.044, .428)): f = smin(f, cap(m, (.38, .518, z * .3), (x, .516, z), .013, .010), .018); f = smin(f, ell(m, (x + .010, .516, z * 1.1), (.021, .016, .021)), .012)
        P['hand'] = f
        P['leg'] = smin(cap(m, (.082, .27, 0), (.100, .17, .010), .076, .048), cap(m, (.100, .17, .010), (.094, .06, 0), .046, .032), .03)
        f = ell(m, (.096, .030, .030), (.042, .028, .060))
        for x, z in ((.040, .120), (.098, .148), (.160, .122)): f = smin(f, cap(m, (.096, .024, .045), (x, .018, z), .022, .013), .022); f = smin(f, ell(m, (x, .020, z + .008), (.024, .018, .024)), .012)
        P['foot'] = f
    if K == 'dragon':
        P['torso'] = smin(smin(ell(p, (0, .43, 0), (.118, .158, .104)), ell(p, (0, .340, .020), (.142, .118, .130)), .09), cap(p, (0, .53, -.005), (0, .66, -.01), .072, .070), .07)
        h = ell(p, (0, .785, -.010), (.172, .152, .160)); h = smin(h, ell(p, (0, .725, .115), (.108, .070, .098)), .06); h = smin(h, ell(m, (.044, .758, .185), (.030, .024, .026)), .022); h = smin(h, ell(m, (.100, .720, .055), (.070, .058, .070)), .05)
        h = smin(h, ell(m, (.080, .860, .085), (.055, .030, .045)), .035); P['head'] = h
        P['ear'] = smin(cap(m, (.150, .800, -.045), (.225, .840, -.095), .026, .024, (1, 1, 1.4)), cap(m, (.225, .840, -.095), (.272, .895, -.135), .024, .006, (1, 1, 1.4)), .02)
        P['hand'] = smin(ell(m, (.384, .518, .0), (.046, .038, .044)), smin(smin(cap(m, (.40, .515, .024), (.442, .508, .030), .018, .012), cap(m, (.40, .515, .0), (.452, .508, .0), .018, .012), .012), cap(m, (.40, .515, -.024), (.442, .508, -.030), .018, .012), .012), .018)
        P['leg'] = smin(cap(m, (.080, .27, 0), (.090, .17, .006), .080, .058), cap(m, (.090, .17, .006), (.092, .06, 0), .056, .050), .03)
        P['foot'] = smin(ell(m, (.094, .040, .036), (.060, .042, .086)), smin(ell(m, (.066, .028, .115), (.022, .024, .030)), smin(ell(m, (.096, .028, .125), (.022, .024, .030)), ell(m, (.126, .028, .115), (.022, .024, .030)), .008), .008), .02)
    P['tail'] = chain(p, *TAIL[K]) if K != 'frog' else np.full(p.shape[:-1], 9.)
    return P

def make(K, h=.0195):
    def S(p):
        P = parts(p, K); a = smin(P['torso'], P['arm'], .045); a = smin(a, P['hand'], .022); b = smin(P['leg'], P['foot'], .03); a = smin(a, b, .04); a = smin(a, P['tail'], .035); a = smin(a, P['head'], .045); return smin(a, P['ear'], .022)
    lo = A([-.56, -.03, -.53]); hi = A([.56, 1.06, .30]); n = ((hi - lo) / h).astype(int) + 1
    g = np.stack(np.meshgrid(*[lo[i] + h * np.arange(n[i]) for i in range(3)], indexing='ij'), -1); V, F, _, _ = marching_cubes(S(g), 0, spacing=(h,) * 3); V = V + lo
    grad = lambda p, e=.0015: np.stack([S(p + e * np.eye(3)[i]) - S(p - e * np.eye(3)[i]) for i in range(3)], -1) / (2 * e)
    E = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); W = coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(len(V),) * 2).tocsr(); W.data[:] = 1; deg = A(W.sum(1)).ravel()
    for _ in range(12):
        V = V + .5 * ((W @ V) / deg[:, None] - V)
        for _ in range(2): G = grad(V); V = V - (S(V)[:, None] * G / np.maximum((G ** 2).sum(1), .05)[:, None])
    G = grad(V, .003); N = G / np.linalg.norm(G, axis=1, keepdims=True)
    f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    if (f * N[F[:, 0]]).sum() < 0: F = F[:, ::-1]
    P = parts(V, K); x, y, z = V.T; ax = abs(x); T = TAIL[K][0]
    earAt = dict(tiger=(.130, .875, -.02), monkey=(.165, .775, -.012), dragon=(.150, .800, -.045), frog=(.10, .85, 0))[K]
    B = dict(hips=(0, .30, 0), chest=(0, .44, 0), head=(0, .60, 0), armL=(.115, .52, 0), foreL=(UA, .52, 0), handL=(FA + .012, .52, 0), armR=(-.115, .52, 0), foreR=(-UA, .52, 0), handR=(-FA - .012, .52, 0), legL=(.078, .275, 0), shinL=(.085, .17, .004), legR=(-.078, .275, 0), shinR=(-.085, .17, .004), footL=(.088, .07, 0), footR=(-.088, .07, 0), earL=earAt, earR=(-earAt[0], *earAt[1:]), t0=T[0], t1=T[1], t2=T[2], t3=T[3])
    PAR = dict(hips='', chest='hips', head='chest', armL='chest', foreL='armL', handL='foreL', armR='chest', foreR='armR', handR='foreR', legL='hips', shinL='legL', legR='hips', shinR='legR', footL='shinL', footR='shinR', earL='head', earR='head', t0='hips', t1='t0', t2='t1', t3='t2')
    k = {n_: i for i, n_ in enumerate(B)}; w = np.zeros((len(V), len(B)))
    hd = soft(P['head']); er = soft(P['ear'], .008) * sg(P['head'] - .010, .006); hd = hd * (1 - er) * sg(y - .590, .012)
    tl = soft(P['tail'], .010) * sg(-z - .085, .012) * (P['head'] > .02); tor = soft(P['torso'] - .01, .014); arm = soft(np.minimum(P['arm'], P['hand']) - .008, .010) * sg(ax - .108, .014) * sg(.60 - y, .01); tor = tor * (1 - sg(ax - .13, .012) * (y > .45)); leg = soft(np.minimum(P['leg'], P['foot']), .010) * sg(.285 - y, .014) * (1 - tl); tor = tor * sg(y - .235, .014)
    up = sg(y - .385, .022); w[:, k['hips']] = tor * (1 - up) * (1 - tl); w[:, k['chest']] = tor * up * (1 - hd * .9); w[:, k['head']] = hd
    fo = sg(ax - UA, .012); ha = sg(ax - FA - .012, .010); sh = sg(.17 - y, .012); ft = sg(.075 - y, .008)
    for s, q in ((x > 0, 'L'), (x <= 0, 'R')):
        w[:, k['arm' + q]] = arm * (1 - fo) * s; w[:, k['fore' + q]] = arm * fo * (1 - ha) * s; w[:, k['hand' + q]] = arm * ha * s
        w[:, k['leg' + q]] = leg * (1 - sh) * s; w[:, k['shin' + q]] = leg * sh * (1 - ft) * s; w[:, k['foot' + q]] = leg * ft * s; w[:, k['ear' + q]] = er * s
    if K != 'frog':     # the tail: by the nearest place on its middle line
        TP = A(T); L = np.linalg.norm(np.diff(TP, axis=0), axis=1); best = np.full(len(V), 9.); u = np.zeros(len(V))
        for i in range(4): d = TP[i + 1] - TP[i]; t = np.clip(((V - TP[i]) @ d) / (d @ d), 0, 1); D = np.linalg.norm(V - TP[i] - t[:, None] * d, axis=1); q = D < best; u[q] = i + t[q]; best = np.minimum(best, D)
        for i in range(4): w[:, k['t%d' % i]] = tl * np.clip(1 - abs(u - (i + .5)) if 0 < i < 3 else (np.clip(1.5 - u, 0, 1) if i == 0 else np.clip(u - 2.5, 0, 1)), 0, 1)
        w[:, k['hips']] += tl * np.clip(.35 - u, 0, .3)
    else: u = np.zeros(len(V))
    w += 1e-9
    for _ in range(3): w = w * .5 + .5 * (W @ w) / deg[:, None]
    ix = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, ix, 1); ww /= ww.sum(1, keepdims=True)
    # paint: 0 light (belly, muzzle), 1 inner (ear inside, bare skin), 2 extra (dark hands and feet; for the tail 0..1 along it)
    front = sg(N[:, 2] - .15, .12); body_ = (y < .60)
    light = np.zeros(len(V)); inner = light.copy(); extra = light.copy(); L = np.full(len(V), .030)
    ein = (P['ear'] < .02) & (P['head'] > .004) & (N[:, 2] > .2)
    if K == 'tiger': ein = ein & (ell(np.c_[ax, y, z], (.140, .925, .010), (.044, .048, .050)) < 0)
    if K == 'tiger':
        light = np.maximum.reduce([sg(.012 - ell(V, (0, .345, .13), (.095, .15, .075)), .008), sg(.010 - ell(np.c_[ax, y, z], (.045, .690, .155), (.075, .052, .075)), .008), sg(.006 - ell(np.c_[ax, y, z], (.150, .690, .040), (.050, .058, .070)), .010) * .9, sg(.004 - ell(np.c_[ax, y, z], (.078, .868, .13), (.036, .022, .06)), .006), sg(.045 - y, .010), sg(ax - .420, .012) * body_ * (y > .42)])
        inner = ein * 1.; L = .032 + .022 * np.exp(-(((ax - .19) / .06) ** 2 + ((y - .69) / .07) ** 2)) + .012 * np.exp(-((x / .08) ** 2 + ((y - .94) / .05) ** 2)); L = np.where(body_ & (ax > .37), .018, L); L = np.where(y < .08, .018, L); L = np.where(P['ear'] < .015, .017, L); L = L * (1 - .75 * np.exp(-((x / .085) ** 2 + ((y - .690) / .055) ** 2 + ((z - .17) / .08) ** 2)))
    if K == 'monkey':
        fc = np.minimum(ell(np.c_[ax, y, z], (.066, .790, .135), (.082, .072, .075)), ell(V, (0, .700, .135), (.105, .064, .085))); inner = np.maximum.reduce([sg(.004 - fc, .005), ein * 1., sg(ax - .368, .006) * body_ * (y > .42), sg(.052 - y, .006)])
        light = sg(.012 - ell(V, (0, .350, .12), (.082, .13, .07)), .010); L = .032 + .016 * np.exp(-(((ax - .16) / .05) ** 2 + ((y - .80) / .10) ** 2)); L = L * (1 - .97 * np.clip(inner * 1.3, 0, 1)); L = np.where((P['tail'] < .02) & (z < -.12), .022, L)
    if K == 'frog':
        light = np.maximum(sg(.016 - ell(V, (0, .37, .14), (.105, .19, .085)), .010), sg(.690 - y + .0 * z, .008) * sg(y - .585, .01) * front); extra = np.maximum(sg(ax - .395, .012) * body_, sg(.030 - y, .008)); L[:] = 0
    if K == 'dragon':
        light = np.maximum(sg(.012 - ell(V, (0, .355, .13), (.082, .20, .085)), .008), sg(.690 - y, .008) * sg(y - .60, .01) * front); inner = ((P['ear'] < .02) & (P['head'] > .012)) * 1.; extra = np.where((P['tail'] < .02) & (z < -.12), 0, 0); L[:] = 0
    if K in ('tiger', 'monkey'):
        e = dict(tiger=(.076, .795, .150), monkey=(.062, .790, .150))[K]
        face = np.exp(-(((ax - e[0]) / .070) ** 2 + ((y - e[1]) / .062) ** 2 + ((z - e[2]) / .09) ** 2)); mz = np.exp(-((x / .075) ** 2 + ((y - .705) / .050) ** 2 + ((z - .18) / .07) ** 2))
        L = L * (1 - .92 * np.clip(face * 1.5, 0, 1)) * (1 - .86 * np.clip(mz * 1.5, 0, 1)); L = .5 * L + .5 * (W @ L) / deg
    tailK = (P['tail'] < .022) & (z < -.11) & (P['torso'] > .012)
    if K == 'tiger': extra = np.where(tailK, .25 + .75 * u / 4, 0)
    q = lambda a, s, t: np.clip(np.round(a * s), np.iinfo(t).min, np.iinfo(t).max).astype(t)
    b = q(V, 30000, np.int16).tobytes() + b'\0' * ((-len(V) * 6) % 4) + q(np.c_[N, np.zeros(len(V))], 127, np.int8).tobytes() + q(np.c_[light, inner, extra, L * 4], 255, np.uint8).tobytes() + q(ww, 255, np.uint8).tobytes() + ix.astype(np.uint8).tobytes() + F.astype('<u2').tobytes()
    out = os.path.join(os.path.dirname(__file__), '../../../public/n3d/live/magic'); open(f'{out}/{K}.bin', 'wb').write(b)
    print(K, len(V), 'points', len(F), 'triangles', len(b), 'bytes'); return dict(v=len(V), f=len(F), bones=[[n_, PAR[n_], *map(float, B[n_])] for n_ in B])
if __name__ == '__main__':
    J = os.path.join(os.path.dirname(__file__), '../../../public/n3d/live/magic/bodies.json'); D = json.load(open(J)) if os.path.exists(J) else {}
    for K in sys.argv[1:] or ['tiger', 'monkey', 'frog', 'dragon']: D[K] = make(K)
    json.dump(D, open(J, 'w'))
