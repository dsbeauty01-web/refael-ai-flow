"""RIO-HEAD (lane n45): the new head, rebuilt from the target picture.
The form is changed only by smooth moves of SPACE (a warp): every point of the face, the mouth inside, and every face shape (blink, smile, speech: the shape is warped as base+shape) goes through the same move, so all shapes are carried over.
Steps: 1 narrower head  2 the target's camera for this head  3 fit to the target's marks in the picture plane, the same on both halves (jaw and cheek outline, ear, nose, chin, eye corners)
       4 the eye opening = the target's lid lines  5 by eye: forehead, ears, nose  6 eyeballs, lashes, brows built new (eyes.py)  7 curls built new (hair.py)
run(d) reads the raw arrays of `io.mjs dump` in folder d, writes the new ones and returns what io.mjs has to put back."""
import numpy as np, json, os, sys
from scipy.optimize import least_squares
from PIL import Image, ImageDraw
from geo import *
import marks as K, eyes, hair
SC = 384 / 1398.; WH = (384, 406); NIT = int(os.environ.get('NIT', 6))
P_ = dict(iris=.445, sx=float(os.environ.get('SX', .94)), yaw=float(os.environ.get('YAW', -24.)), eye_open=1.16, ear=1.34, ear_out=13., forehead=.012, chin_back=.006, log=1)   # the few numbers chosen by eye; all else is measured

class Head:
    def __init__(s, d):
        s.d = d; s.m = {n: load(d, n) for n in ('Face', 'Mouth', 'Brows')}; F = s.m['Face']; P = F['P']; s.iv = weld(P); s.I = F['I']
        hj = F['joints'].index('Head'); s.hw = ((F['J'] == hj) * F['Wt']).sum(1)                                  # how much a point belongs to the head bone
        s.pts = dict(eyeL=np.array([0.034008, 1.104764, 0.054339]), eyeR=np.array([-0.034008, 1.104764, 0.054339])); s.ball = .030538
        ix = {}; near = lambda x, y, z, m: int(np.where(m)[0][np.argmin(np.linalg.norm(P[m] - [x, y, z], axis=1))]); fr = P[:, 2] > .08
        for l in loops(s.I, s.iv, P):
            if len(l) != 40: continue
            q = P[l]; sd = 'L' if q[:, 0].mean() > 0 else 'R'; ix[sd + 'i'] = l[np.argmin(np.abs(q[:, 0]))]; ix[sd + 'o'] = l[np.argmax(np.abs(q[:, 0]))]; ix[sd + 'loop'] = l
        for sd, sg in (('L', 1), ('R', -1)):
            ix['m' + sd] = near(sg * .0245, 1.0385, .093, fr); w = np.where((np.abs(P[:, 1] - 1.071) < .007) & (P[:, 0] * sg > .012) & (P[:, 0] * sg < .022) & (P[:, 2] > .0955))[0]; ix['n' + sd] = int(w[np.argmax(P[w, 0] * sg)])
            e = np.where((P[:, 0] * sg > .096) & (P[:, 2] < .03) & (P[:, 1] < 1.125))[0]; ix['earT' + sd] = int(e[np.argmax(P[e, 1])]); ix['earB' + sd] = int(e[np.argmin(P[e, 1])])
        c = np.where((np.abs(P[:, 0]) < .003) & (P[:, 2] > .06))[0]; ix['chin'] = int(c[np.argmin(P[c, 1])]); ix['nb'] = near(0, 1.062, .103, fr); ix['tip'] = near(0, 1.075, .114, fr); ix['nas'] = near(0, 1.103, .09, fr)
        s.ix = ix; s.pts['hairline'] = np.array([0, 1.169, .09])
        # the old job's nose places (|x|, y on the skin, in its metres) and where they lie in the picture
        Ih = s.I[np.cross(P[s.I[:, 1]] - P[s.I[:, 0]], P[s.I[:, 2]] - P[s.I[:, 0]])[:, 2] > 0]; s.nose = []
        def pick(x, y):
            a, b, c = (P[Ih[:, k]] for k in range(3)); dd = (b[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 1] - c[:, 1]) + 1e-15; w0 = ((b[:, 1] - c[:, 1]) * (x - c[:, 0]) + (c[:, 0] - b[:, 0]) * (y - c[:, 1])) / dd; w1 = ((c[:, 1] - a[:, 1]) * (x - c[:, 0]) + (a[:, 0] - c[:, 0]) * (y - c[:, 1])) / dd
            w = np.stack([w0, w1, 1 - w0 - w1], 1); z = (w * np.stack([a[:, 2], b[:, 2], c[:, 2]], 1)).sum(1); z[~(w > -.02).all(1)] = -9; t = z.argmax(); return Ih[t], w[t]
        for (x, y), v in K.NOSE.items():
            x *= .72; y *= .72
            if len(v) == 1: s.nose.append((pick(0, y), np.array(v[0], float) * SC, 0))
            else: s.nose.append((pick(-x, y), np.array(v[0], float) * SC, -1)); s.nose.append((pick(x, y), np.array(v[1], float) * SC, 1))
        s.anch = P[(P[:, 2] < -.03) | (P[:, 1] < .985)][::9]

    def nosep(s): P = s.m['Face']['P']; return np.array([(P[t] * w[:, None]).sum(0) for (t, w), u, sd in s.nose])
    def warp(s, f0):
        f = lambda p: p + (f0(p) - p) * ss(.972, 1.004, p[:, 1])[:, None]      # the neck below the jaw keeps its place: it has to fit into the collar of the body on main
        for n, m in s.m.items():
            P0 = m['P']; P1 = f(P0); T = m['T']; mv = np.abs(T).max(2) > 1e-7
            for k in range(len(T)):
                i = np.where(mv[k])[0]
                if len(i): T[k, i] = f(P0[i] + T[k, i]) - P1[i]
            m['P'] = P1
        for k in s.pts: s.pts[k] = f(s.pts[k][None])[0]
        s.anch = f(s.anch)
    def expr(s, e):
        F = s.m['Face']; return F['P'] + sum(F['T'][F['names'].index(k)] * v for k, v in e.items())

    # ---- step 2: the camera of the target for this head (the turn of the head is chosen, the rest is solved)
    def camfit(s, yaw):
        P = s.m['Face']['P']; ix = s.ix; X = np.vstack([P[[ix['Ro'], ix['Ri'], ix['Lo'], ix['Li'], ix['chin']]], s.nosep()]); U = np.vstack([np.array([K.EYE_R['up'][0], K.EYE_R['up'][-1], K.EYE_L['up'][0], K.EYE_L['up'][-1], (520, 1150)], float) * SC, [u for _, u, _ in s.nose]])
        cam = lambda p: dict(at=[float(p[3]), float(p[4]), .03], yaw=float(yaw), pitch=float(p[0]), roll=float(p[1]), dist=float(p[2]), fov=14); r = least_squares(lambda p: (project(X, cam(p)) - U).ravel(), [-4, -19, 1.6, .03, 1.12]); c = cam(r.x); e = np.linalg.norm(project(X, c) - U, axis=1); c['err'] = [float(e.mean()), float(e.max())]; return c

    # ---- outlines of the head in the picture
    def outline(s, c, P, keep):
        U = project(P, c); im = Image.new('L', WH, 0); dr = ImageDraw.Draw(im)
        for t in s.I[keep[s.I].all(1)]: dr.polygon([tuple(U[k]) for k in t], fill=255)
        m = np.array(im) > 0; from scipy.ndimage import binary_erosion, distance_transform_edt; edge = m & ~binary_erosion(m, iterations=1); dist = distance_transform_edt(~edge)
        ui = np.clip(np.round(U).astype(int), 0, [WH[0] - 1, WH[1] - 1]); on = keep & (dist[ui[:, 1], ui[:, 0]] < 1.6); return U, m, on

    def contour_pairs(s, c, P, marks, on, U, side):
        """every mark of a target outline -> the nearest outline point of the model on that side; the move is taken across the outline only"""
        N = normals(P, s.I, s.iv); n2 = project(P + N * .002, c) - U; n2 = nm(n2); ids = np.where(on & (P[:, 0] * side > -.004) & ((side != 0) | (P[:, 1] < 1.035)))[0]; out = []
        for u in marks:
            k = ids[np.argmin(np.linalg.norm(U[ids] - u, axis=1))]; dU = u - U[k]; out.append((k, n2[k] * (dU @ n2[k])))
        return out

def run(d):
    H = Head(d); F = H.m['Face']; ix = H.ix; log = {}
    # 1 narrower head (the neck keeps its width)
    sx = P_['sx']; H.warp(lambda p: p * np.array([1, 1, 1.]) + np.c_[(sx - 1) * p[:, 0] * ss(.985, 1.03, p[:, 1]), 0 * p[:, 0], 0 * p[:, 0]])
    # 5a by eye, before the fit: ears larger and standing out (the fit then moves them to the target's outline)
    def ear(p, sg):
        o = np.array([sg * .086, 1.092, -.004]); w = (ss(.074, .088, p[:, 0] * sg) * ss(.045, .020, p[:, 2]))[:, None]; q = p - o; a = np.radians(P_['ear_out']) * sg; ca, sa = np.cos(a), np.sin(a); q = np.c_[ca * q[:, 0] - sa * q[:, 2], q[:, 1], sa * q[:, 0] + ca * q[:, 2]] * P_['ear']; return p + w * (o + q - p)
    H.warp(lambda p: ear(ear(p, 1), -1))
    for it in range(NIT + 1):
        c = H.camfit(P_['yaw']); P = F['P']; keep = (H.hw > .55) & (P[:, 1] > .99); notear = ~((np.abs(P[:, 0]) > .078) & (P[:, 2] < .04)); Pe = H.expr({'smirk': 1})
        U, m, on = H.outline(c, P, keep & notear); X = []; D = []
        jaw = np.array(K.JAW, float) * SC; prs = H.contour_pairs(c, P, jaw[:7], on, U, -1) + H.contour_pairs(c, P, jaw[12:], on, U, 1)
        Ue, me, one = H.outline(c, P, keep & ~notear); prs += H.contour_pairs(c, P, np.array(K.EAR_R, float)[1:-1] * SC, one, Ue, -1)
        for k, dU in prs: X.append(P[k]); D.append(lift(dU[None], P[k][None], c)[0])
        Xn = H.nosep(); Dn = lift(np.array([u for _, u, _ in H.nose]) - project(Xn, c), Xn, c); X += list(Xn); D += list(Dn)
        for k, u in ((ix['Ro'], K.EYE_R['up'][0]), (ix['Ri'], K.EYE_R['up'][-1]), (ix['Lo'], K.EYE_L['up'][0]), (ix['Li'], K.EYE_L['up'][-1]), (ix['chin'], (520, 1150))): X.append(P[k]); D.append(lift((np.array(u, float) * SC - project(P[k], c))[None], P[k][None], c)[0])
        X = np.array(X); D = np.array(D); res = np.linalg.norm(D, axis=1) * 1000; log[f'fit{it}'] = dict(cam=c, mm_mean=float(res.mean()), mm_max=float(res.max()), n=len(X))
        if P_['log']: print(f'fit {it}: camera pitch {c["pitch"]:.1f} roll {c["roll"]:.1f} dist {c["dist"]:.2f} | marks off by {res.mean():.2f} mm on average, {res.max():.2f} mm worst ({len(X)} marks)')
        if it == NIT: break
        H.warp(field(X, D, sigma=.028, floor=.30))
    # 5b by eye: the single chin mark pulls the chin forward (in a picture a move to the side and a move forward look the same on the middle line): the chin is set back again, the fit in the picture changes by under a millimetre
    z0 = F['P'][ix['chin']].copy(); H.warp(lambda p: p - np.c_[0 * p[:, 0], 0 * p[:, 0], P_['chin_back'] * np.exp(-(((p - z0) / [.034, .026, .030]) ** 2).sum(1))]); c = H.camfit(P_['yaw'])
    # 5c by eye: smile shapes without the deep fold from nose to mouth (a fold ages him): the moves of the cheek are smoothed, the lips keep theirs
    Pf = F['P']; mask = ss(.016, .030, np.abs(Pf[:, 0])) * ss(1.022, 1.036, Pf[:, 1]) * ss(1.112, 1.092, Pf[:, 1]) * ss(.03, .05, Pf[:, 2]); E_ = np.vstack([H.I[:, [0, 1]], H.I[:, [1, 2]], H.I[:, [2, 0]]]); iv = H.iv; nv = iv.max() + 1
    for nme in ('smirk', 'smile', 'smileOpen', 'mouthSmileLeft', 'mouthSmileRight', 'laugh', 'cheekSquintLeft', 'cheekSquintRight', 'grit'):
        if nme not in F['names']: continue
        k = F['names'].index(nme); D_ = F['T'][k].copy()
        for _ in range(10):
            S_ = np.zeros((nv, 3)); C_ = np.zeros(nv)
            for a_, b_ in ((0, 1), (1, 0)): np.add.at(S_, iv[E_[:, a_]], D_[E_[:, b_]]); np.add.at(C_, iv[E_[:, a_]], 1)
            D_ = D_ + ((S_ / np.maximum(C_, 1)[:, None])[iv] - D_) * (.6 * mask)[:, None]
        F['T'][k] = D_
    H.cam = c
    # 4 the eye opening = the target's lid lines; the ball under it
    log['eye_mm'] = eyes.open_eye(H, c, P_['eye_open']); r = eyes.seat_ball(H); log['ball'] = r
    if P_['log']: print('eye opening: marks off by %.2f mm on average, %.2f worst; ball radius %.4f' % (*log['eye_mm'], r))
    # ---- write
    out = {}
    for n, m in H.m.items():
        if n == 'Brows': continue
        iv = H.iv if n == 'Face' else weld(m['P']); N = normals(m['P'], m['I'], iv); a = dict(pos=m['P'], nor=N, tpos=m['T'])
        if m['hasN']: a['tnor'] = np.array([normals(m['P'] + t, m['I'], iv) - N for t in m['T']])
        save(d, n, **a); out[n] = dict(base=1, names=m['names'], normals=bool(m['hasN']))
    E = eyes.caps(H); save(d, 'Eyes', **E); out['Eyes'] = dict(replace=1)
    L = eyes.lashes(H); B = eyes.brows(H, c); TB = eyes.ride(H, B['pos']); nb = len(B['pos'])
    save(d, 'Brows', pos=np.vstack([B['pos'], L['pos']]), nor=np.vstack([B['nor'], L['nor']]), uv=np.vstack([B['uv'], L['uv']]), idx=np.vstack([B['idx'], L['idx'] + nb]), tpos=np.concatenate([TB, L['T']], 1)); out['Brows'] = dict(replace=1, names=F['names'], normals=False)
    # 7 the curls
    Nf = normals(F['P'], H.I, H.iv); bf = d + '/hairbody.json'; xb = np.array(json.load(open(bf))) if os.path.exists(bf) and not os.environ.get('HAIRFIT') else None
    if xb is None: xb, iou, _, _ = hair.fit_body(hair.dense(F['P'], H.I), c); json.dump([float(v) for v in xb], open(bf, 'w')); log['hair_body_overlap'] = iou
    hm = H.hw > .5; HR, hinfo = hair.build(F['P'][hm], Nf[hm], c, xb); log['hair'] = hinfo
    for nme, k in (('Hair', 0), ('HairMid', 1), ('HairFar', 2), ('Wisps', 'wisps')): save(d, nme, **HR[k]); out[nme] = dict(replace=1)
    hj = F['joints'].index('Head'); R_ = np.array(json.load(open(d + '/meta.json'))['bones']['Head']).reshape(4, 4).T[:3, 3]
    out['_extras'] = dict(eye=dict(L=(H.pts['eyeL'] - R_).round(6).tolist(), R=(H.pts['eyeR'] - R_).round(6).tolist(), r=round(float(H.ball), 6), iris=P_.get('iris', .42)))
    json.dump(dict(cam=H.cam, log=log, pts={k: v.tolist() for k, v in H.pts.items()}, ix={k: (v.tolist() if np.ndim(v) else int(v)) for k, v in ix.items()}), open(d + '/head.json', 'w'))
    return out
