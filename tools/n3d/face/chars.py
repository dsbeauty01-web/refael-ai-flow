"""The faces themselves (lane n44, job FACE): base repairs and every face shape of Rio and New Nova, as strokes. Read sculpt.py first.
Each character keeps every shape name it had (games write to them) and gets new ones. +x = own left."""
import numpy as np
from sculpt import Pose, sm
PARTS = {'rio': ['Face', 'Mouth', 'Brows'], 'nova': ['Face', 'FaceParts']}
V = lambda *a: np.array(a, float)
mx = lambda p, s: V(p[0] * s, p[1], p[2])


def rio(M):
    M.set_wrap(np.r_[np.zeros(M.sl['Mouth'].stop, bool), np.ones(M.sl['Brows'].stop - M.sl['Brows'].start, bool)])
    LW = {s: M.lid(mx(V(.039, 1.102, .079), s), True, .016) for s in (1, -1)}
    lowlid = lambda P, s, up: P.grab(LW[s], V(0, up, up * .1)).soften(M.w_ball(M.Pw[LW[s].argmax()], .03), it=3, k=.5)
    C, EC, LL, CK, NW = V(.026, 1.044, .092), V(.034, 1.1048, .0543), V(.035, 1.0927, .0837), V(.038, 1.076, .090), V(.0136, 1.0749, .1079)
    # ---------- base: a boy's rest face. Under the eyes smooth, mouth corners without the old crease, eyes a little more open
    B = Pose(M); X = M.X0; ms = M.sl['Mouth']; col = M.raw['Mouth']['col']; mo = np.zeros(M.n, bool); mo[ms] = True
    up = mo.copy(); up[ms] = (col[:, 0] > .5) & (col[:, 2] < .5)   # upper teeth
    for s in (1, -1):
        B.relax(M.w_ball(mx(V(.036, 1.084, .086), s), .017), it=8, k=.5)
        B.relax(M.w_ball(mx(V(.033, 1.044, .087), s), .010), it=6, k=.5)
        B.add('eyeBlinkLeft' if s > 0 else 'eyeBlinkRight', -.10)
    # the row of upper teeth as a smile arc: the outer teeth are shorter and sit further back, so the white tapers to the corners
    top = 1.0562; D = np.zeros((M.n, 3))
    for lo, hi, k, back in ((.0116, .0187, .07, .0004), (.0187, .0249, .16, .0010), (.0249, .05, .26, .0018)):
        t = up & (np.abs(X[:, 0]) > lo) & (np.abs(X[:, 0]) <= hi); D[t, 1] = (top - X[t, 1]) * k; D[t, 2] = -back
    B.part(None, D=D)
    base = (B.delta(), B.normals()); bs = B.E.copy()
    S = {n: (M.old[n], M.oldN[n]) for n in M.names}; order = list(M.names)
    def put(n, P):
        S[n] = (P.delta(), P.normals(bs))
        if n not in order: order.append(n)
    # ---------- smile: corners up and back, cheeks rise, lower lids rise and flatten, soft line only
    def smile(P, s, k=1.):
        ck = mx(CK, s); P.grab(M.w_geo(ck, .034), V(.0008 * s, .0045, .0015) * k).puff(M.w_geo(mx(V(.040, 1.070, .088), s), .026), .0022 * k)
        P.relax(M.w_ball(mx(V(.037, 1.083, .087), s), .015), it=4, k=.4 * min(k, 1)).relax(M.w_ball(mx(V(.031, 1.060, .093), s), .022), it=8, k=.5 * min(k, 1))   # the lower lid is NOT in here: the acting file raises it with the smile and lets it go in a blink
        P.relax(M.w_ball(mx(V(.030, 1.058, .094), s), .016), it=4, k=.35 * k)
        return P
    jw = M.jw
    def lips(P, k=1.):
        P.grab(M.w_ball(V(0, 1.040, .108), .020, scale=(1.4, 1, 1)) * jw, V(0, -.0022, 0) * k)          # lower lip: a U
        for s in (1, -1): P.grab(M.w_ball(mx(V(.021, 1.043, .097), s), .010) * jw, V(0, .0012, 0) * k)
        w = M.w_ball(V(0, 1.049, .108), .018, scale=(1.7, 1, 1)) * (1 - jw); P.puff(w, .0012 * k).grab(w, V(0, .0008, 0) * k)   # upper lip keeps some body
        return P
    low = sm((1.090 - M.Pw[:, 1]) / .016)   # 1 below the eyes, 0 from the lower lid up: the old smiles squeezed the eyes into folds that made him a grown man
    P = Pose(M).add('smile', .86, low); smile(P, 1); smile(P, -1); lips(P); put('smile', P)
    P = Pose(M).add('smirk', .88, low); smile(P, -1, 1.); smile(P, 1, .25); lips(P, .6); put('smirk', P)   # his crooked grin (the corner on his own right)
    P = Pose(M).add('smileOpen', 1, low); smile(P, 1, 1.25); smile(P, -1, 1.25); put('smileOpen', P)
    for n in ('browOuterUpLeft', 'browOuterUpRight'): put(n, Pose(M).add(n, 1.35))   # wonder is a high arch of the whole brow
    for s, n in ((1, 'Left'), (-1, 'Right')):
        P = Pose(M).add('mouthSmile' + n, 1, low); smile(P, s, .6); put('mouthSmile' + n, P)
        P = Pose(M).add('cheekSquint' + n, .30); P.relax(M.w_ball(mx(V(.036, 1.082, .087), s), .026), it=14, k=.5); put('cheekSquint' + n, P)
        P = Pose(M).add('eyeWide' + n, 1).add('eyeBlink' + n, -.08); put('eyeWide' + n, P)
        P = Pose(M).add('eyeBlink' + n, 1.0); P.relax(M.w_ball(mx(V(.010, 1.108, .100), s), .016), it=12, k=.5).relax(M.w_ball(mx(V(.037, 1.126, .088), s), .013), it=10, k=.5).relax(M.w_ball(mx(V(.019, 1.120, .094), s), .013), it=14, k=.5)   # only away from the lash line: strokes near it made the lashes jagged; put('eyeBlink' + n, P)   # a blink is not a wince: no creases at the root of the nose
        P = Pose(M); lowlid(P, s, .0040); P.relax(M.w_ball(mx(V(.037, 1.084, .087), s), .015), it=8, k=.5); put('eyeSquint' + n, P)
        P = Pose(M).add('eyeBlink' + n, 1.0); P.grab(M.w_ball(mx(V(.038, 1.100, .082), s), .024, scale=(1.5, 1, 1)), V(0, .0030, 0)).grab(M.w_geo(mx(CK, s), .03), V(0, .002, .001)).relax(M.w_ball(mx(V(.037, 1.080, .088), s), .013), it=8, k=.5).relax(M.w_ball(mx(V(.037, 1.126, .088), s), .013), it=10, k=.5).relax(M.w_ball(mx(V(.019, 1.120, .094), s), .013), it=14, k=.5); put('eyeHappy' + n, P)   # a laughing eye: the upper lid comes down on a lower lid that is pushed up, the lash line stays on top
    # ---------- new whole mouths
    P = Pose(M).add('smileOpen', 1, low).add('jawOpen', .28); smile(P, 1, 1.4); smile(P, -1, 1.4); put('laugh', P)
    P = Pose(M).add('jawOpen', 1.0).add('mouthPucker', .36); P.grab(M.w_ball(V(0, 1.050, .108), .016, scale=(1.5, 1, 1)) * (1 - jw), V(0, -.0012, 0))
    for s in (1, -1): P.relax(M.w_ball(mx(V(.030, 1.030, .085), s), .022), it=5, k=.45)
    put('wow', P)
    P = Pose(M).add('smile', .5); P.grab(M.w_ball(V(0, 1.050, .106), .024, scale=(1.6, 1, 1)) * (1 - jw), V(0, .0018, 0)).grab(M.w_ball(V(0, 1.040, .106), .026, scale=(1.6, 1, 1)) * jw, V(0, -.0036, 0))
    for s in (1, -1): P.grab(M.w_geo(mx(C, s), .014), V(.001 * s, -.0016, 0))
    put('grit', P)
    P = Pose(M).add('mouthLeft', 1.6).add('mouthPressLeft', .5).add('mouthPressRight', .5); P.grab(M.w_ball(V(0, 1.044, .095), .034), V(.005, .0006, 0)).grab(M.w_geo(C, .02), V(.003, .004, -.002)); put('mouthSide', P)
    return base, S, order


def nova(M):
    X = M.X0; fp = M.sl['FaceParts']; w = np.zeros(M.n, bool); w[fp] = X[fp, 1] > 1.148; M.set_wrap(w)   # upper AND lower lashes   # lashes ride on the lids; teeth and tongue do not
    C, CK, LL = V(.0241, 1.130, .0771), V(.0412, 1.1497, .0812), V(.0361, 1.1608, .0734); jw = M.jw
    EC = V(.0357, 1.178, .0502); LW = {s: M.lid(mx(EC, s), True, .016) for s in (1, -1)}
    lowlid = lambda P, s, up: P.grab(LW[s], V(0, up, up * .1)).soften(M.w_ball(M.Pw[LW[s].argmax()], .03), it=3, k=.5)   # the lower lid rises as one arc and gets flatter
    bag = np.zeros(M.n, bool); bag[fp] = (np.abs(X[fp, 1] - 1.13) < .03) & (X[fp, 2] < .078)
    # ---------- base: the upper lid rests on the iris (no stare), the mouth has the start of a smile
    B = Pose(M)
    for s, n in ((1, 'Left'), (-1, 'Right')): B.add('eyeBlink' + n, .12).add('mouthSmile' + n, .16); lowlid(B, s, .0020)
    # upper teeth: the ends of the row bend back and up into the corners, so no white point stands in a wide mouth
    jo = np.linalg.norm(M.old['jawOpen'], axis=1); ut = np.zeros(M.n, bool); ut[fp] = (X[fp, 1] > 1.123) & (X[fp, 1] < 1.142) & (X[fp, 2] > .056) & (jo[fp] < .0004); ax = np.abs(X[:, 0]); e = np.clip((ax - .012) / .016, 0, 1.4) ** 1.4; D = np.zeros((M.n, 3)); D[ut, 2] = -.0075 * e[ut]; D[ut, 1] = .0030 * e[ut]; D[ut, 0] = -np.sign(X[ut, 0]) * .0030 * e[ut]   # tried in rounds 3 and 4 and NOT used: bent ends went grey and still pointed. Her tooth row needs a new mesh and paint (see report); print('nova upper teeth points', int(ut.sum()))
    base = (B.delta(), B.normals()); bs = B.E.copy()
    S = {n: (M.old[n], M.oldN[n]) for n in M.names}; order = list(M.names)
    def put(n, P):
        S[n] = (P.delta(), P.normals(bs))
        if n not in order: order.append(n)
    def smile(P, s, k=1.):
        n = 'Left' if s > 0 else 'Right'; P.grab(M.w_geo(mx(CK, s), .046), V(.0006 * s, .0032, .0010) * k).puff(M.w_geo(mx(V(.043, 1.147, .079), s), .030), .0015 * k)   # wide and soft: a narrow lift left a pouch beside the mouth
        P.relax(M.w_ball(mx(V(.036, 1.154, .079), s), .014), it=4, k=.4 * min(k, 1)); return P
    for s, n in ((1, 'Left'), (-1, 'Right')):
        P = Pose(M).add('mouthSmile' + n, 1.08); smile(P, s, .5); put('mouthSmile' + n, P)
        P = Pose(M).add('eyeBlink' + n, .88); lowlid(P, s, -.0020); put('eyeBlink' + n, P)   # the base already holds a part of the blink and a raised lower lid: closed = the two lids meet in one line, no overshoot
        P = Pose(M).add('eyeWide' + n, .6).add('eyeBlink' + n, -.07); put('eyeWide' + n, P)
        P = Pose(M); lowlid(P, s, .0046); put('eyeSquint' + n, P)
        P = Pose(M).add('cheekSquint' + n, .36); P.relax(M.w_ball(mx(V(.042, 1.152, .078), s), .024), it=10, k=.5); put('cheekSquint' + n, P)
        P = Pose(M).add('eyeBlink' + n, .88); lowlid(P, s, .0014); P.grab(M.w_old('eyeBlink' + n, .0005, .006), V(0, .0034, .0010)); put('eyeHappy' + n, P)   # [r6] the clean closed eye, then the whole closed line lifted in the middle: lashes stay on it   # a laughing eye: the upper lid comes down on a lower lid that is pushed up; the lash line stays on top and bends upward
    for n in ('browInnerUp', 'browOuterUpLeft', 'browOuterUpRight', 'browDownLeft', 'browDownRight'): put(n, Pose(M).add(n, 1.55))   # her brows are paint on the skin: they must travel further to be seen on a phone
    P = Pose(M).add('smileOpen', 1); smile(P, 1, 1.2); smile(P, -1, 1.2); put('smileOpen', P)
    P = Pose(M).add('smileOpen', 1).add('jawOpen', .18); smile(P, 1, .9); smile(P, -1, .9); D = np.zeros((M.n, 3)); D[bag] = -.18 * M.old['jawOpen'][bag]; P.part(None, D=D); put('laugh', P)
    P = Pose(M).add('jawOpen', .80).add('mouthPucker', .30); P.grab(M.w_ball(V(0, 1.137, .088), .014, scale=(1.5, 1, 1)) * (1 - jw), V(0, .0016, 0)); put('wow', P)
    P = Pose(M).add('mouthSmileLeft', .6).add('mouthSmileRight', .6); P.grab(M.w_ball(V(0, 1.137, .086), .022, scale=(1.6, 1, 1)) * (1 - jw), V(0, .0018, 0)).grab(M.w_ball(V(0, 1.128, .086), .024, scale=(1.6, 1, 1)) * jw, V(0, -.0034, 0))
    for s in (1, -1): P.grab(M.w_geo(mx(C, s), .013), V(.001 * s, -.0014, 0))
    put('grit', P)
    P = Pose(M).add('viseme_PP', .6); P.grab(M.w_ball(V(0, 1.131, .080), .034), V(.013, .001, 0)).grab(M.w_geo(C, .02), V(.003, .004, -.002)).grab(M.w_geo(mx(C, -1), .016), V(.002, -.0008, 0)); mp = np.zeros(M.n, bool); mp[fp] = X[fp, 1] < 1.148; P.part(mp, v=V(.0075, 0, 0)); put('mouthSide', P)   # teeth and tongue go along, or a tooth comes through the cheek
    return base, S, order
