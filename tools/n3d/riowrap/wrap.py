"""RIOWRAP (lane n52): Rio's own head mesh laid onto a GENERATED head (same points, same order, same UVs, so every face shape, the skin weights and the eyes keep working).
The generated head (TripoSG, MIT) was brought into Rio's metres by align.py. Here: a smooth move of all of space, built up from coarse to fine, takes Rio's skin (posed with the target's small smile) onto the generated surface:
marks read by eye (nose, mouth corners, ears) + nearest places on the surface (moves across the surface only, so lids, lips and ears do not slide). Every face shape goes through the same move (tools/n3d/riohead Head.warp).
Not taken from the generated head: the eye openings (it has closed lumps there: they come from the target picture's lid lines, as in rio-head), the skull under the curls, the neck (it has to fit the collar).
run(d, g) : d = folder of `io.mjs dump` of rio-star.glb, g = folder of the generated head (worksR.npz, picks_Rfront.json, pick_Rfront.json, pick_Rfront_z.npy)."""
import numpy as np, json, os, sys
H_ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H_); sys.path.insert(0, os.path.join(H_, '../riohead'))
from geo import *
import marks as K, eyes, hair as RHAIR, head as RH
from scipy.spatial import cKDTree
P_ = dict(pose={'smile': .55}, eye_r=1.45, sched=[(.034, .026, .30), (.026, .020, .25), (.020, .014, .2), (.016, .010, .18), (.012, .008, .15), (.010, .007, .14)], eye_wide=1.10, eye_open=1.16, yaw=-24., iris=.445, log=1)
P_.update(json.loads(os.environ.get('WRAP', '{}')))

def gen_load(g):
    M = np.load(g + '/worksR.npz'); V = M['V'].astype(float); F = M['F'].astype(int); n = len(V)
    if np.einsum('ij,ij->i', V[F[:, 0]] - V.mean(0), np.cross(V[F[:, 1]] - V.mean(0), V[F[:, 2]] - V.mean(0))).sum() < 0: F = F[:, ::-1].copy()
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, F[:, k], fn)
    N = nm(N); tr = cKDTree(V); sub = np.arange(0, n, 3); nb = cKDTree(V[sub]).query_ball_point(V[sub], .008); calm = np.array([np.linalg.norm(N[sub][q].mean(0)) for q in nb])      # curls: the surface turns every way inside 8 mm; skin does not
    _, j = cKDTree(V[sub]).query(V); bump = 1 - calm[j]; hairy = (bump > .30) & (V[:, 1] > 1.12) & ~((np.abs(V[:, 0]) > .075) & (V[:, 2] < .045) & (V[:, 1] < 1.165))
    dh, _ = cKDTree(V[hairy]).query(V); hairy = dh < .009      # the whole mop, not only the tips
    return dict(V=V, F=F, N=N, hairy=hairy, bump=bump, tree=cKDTree(V))

def picks(g, view='Rfront'):
    pk = json.load(open(f'{g}/picks_{view}.json')); pv = json.load(open(f'{g}/pick_{view}.json')); zb = np.load(f'{g}/pick_{view}_z.npy'); R0 = np.array(pv['R']); o = {}
    for k, (x, y) in pk.items():
        w = zb[int(y) - 3:int(y) + 4, int(x) - 3:int(x) + 4]; w = w[w > -8]
        if len(w) < 10: print('mark', k, 'is not on the mesh: left out'); continue
        o[k] = R0.T @ np.array([(x - pv['tx']) / pv['s'], (pv['ty'] - y) / pv['s'], np.median(w)])
    return o

def fit(H, G, lm, log):
    F = H.m['Face']; ix = H.ix; rng = np.random.default_rng(3)
    for it, (sigma, thr, floor) in enumerate(P_['sched']):
        Pe = H.expr(P_['pose']); N = normals(Pe, H.I, H.iv); P = F['P']
        eye = np.minimum(np.linalg.norm(Pe - H.pts['eyeL'], axis=1), np.linalg.norm(Pe - H.pts['eyeR'], axis=1)) < H.ball * P_['eye_r']
        low = (Pe[:, 1] < H.pts['eyeL'][1] - .012) & (Pe[:, 2] > .02) & (np.abs(Pe[:, 0]) < .074)      # the face under the eyes (not the ears): the generated head has a hard smile crease, a soft chin and a baby jaw there, so only the coarse steps take it; the fine steps are for forehead, temples, skull and ears
        m = (H.hw > .55) & (P[:, 1] > .995) & ~eye & ~(low & (it >= P_.get('low_its', 2))); ids = np.where(m)[0]; dd, j = G['tree'].query(Pe[ids]); ok = (dd < thr) & ((G['N'][j] * N[ids]).sum(1) > .45) & ~G['hairy'][j]; ids, j = ids[ok], j[ok]
        D = G['N'][j] * ((G['V'][j] - Pe[ids]) * G['N'][j]).sum(1, keepdims=True); res = np.abs((D * G['N'][j]).sum(1)) * 1000
        if len(ids) > 2600: s = rng.choice(len(ids), 2600, replace=False); ids, D = ids[s], D[s]
        X = [Pe[ids]]; Dl = [D]
        for k, q in lm.items():      # the read marks: each counts like twelve surface points while the fit is coarse
            w = 12 if it < 4 else 4; X.append(np.repeat(Pe[ix[k]][None], w, 0)); Dl.append(np.repeat((q - Pe[ix[k]])[None], w, 0))
        X = np.vstack(X); D = np.vstack(Dl); log[f'wrap{it}'] = dict(sigma=sigma, pairs=int(len(ids)), skin_off_mm=float(res.mean()), share_matched=float(ok.mean()))
        if P_['log']: print(f'wrap {it}: sigma {sigma * 1000:.1f} mm, {ok.sum()} of {len(ok)} skin points matched ({100 * ok.mean():.0f} %), off by {res.mean():.2f} mm on average, 90 % under {np.percentile(res, 90):.2f}', flush=True)
        H.warp(field(X, D, sigma=sigma, floor=floor, sym=bool(P_.get('sym', 1))))

def run(d, g):
    H = RH.Head(d); F = H.m['Face']; ix = H.ix; log = {}; G = gen_load(g); lm = picks(g)
    for k in [k for k in lm if k.startswith('ear')]: lm.pop(k)      # the ears go by the surface alone
    V = G['V']; mid = np.where((np.abs(V[:, 0] - lm['nb'][0]) < .006) & (V[:, 2] > lm['nb'][2] - .05) & (V[:, 1] < lm['mR'][1] - .012) & (V[:, 1] > lm['nb'][1] - .10) & ~G['hairy'])[0]
    if len(mid) and P_.get('chin', 0): lm['chin'] = V[mid[np.argmax(V[mid] @ np.array([0, -.8, .6]))]]; print('chin of the generated head (the point furthest forward and down on the middle line):', lm['chin'].round(4), '(Rio now:', F['P'][ix['chin']].round(4), ')')
    if P_.get('face', 'riohead') == 'wrap': fit(H, G, lm, log)
    else:
        # the face of rio-head, step for step (its own code, run from its file so nothing is copied or changed): narrower head, ears, six fits to the target's marks in the picture plane, chin back, soft smile folds.
        # Why: judged in round 1, the face wrapped onto the generated head was less "the same boy" (5.6) than rio-head's (6.3): the free generator reads the 3/4 picture as a frontal face and gives it a soft, wide lower face.
        import inspect, textwrap; src = inspect.getsource(RH.run); body = src[src.index('    # 1 narrower head'):src.index('    H.cam = c')]; ns = dict(vars(RH)); ns.update(H=H, F=F, ix=ix, log=log); exec(textwrap.dedent(body), ns)
    for it in range(int(P_.get('marks2d', 3)) if P_.get('face', 'riohead') == 'wrap' else 0):
        c = H.camfit(P_['yaw']); P = F['P']; SC = RH.SC; keep = (H.hw > .55) & (P[:, 1] > .99); notear = ~((np.abs(P[:, 0]) > .078) & (P[:, 2] < .04)); U, m, on = H.outline(c, P, keep & notear); X = []; D = []
        jaw = np.array(K.JAW, float) * SC; prs = H.contour_pairs(c, P, jaw[:7], on, U, -1) + H.contour_pairs(c, P, jaw[12:], on, U, 1); Ue, me, one = H.outline(c, P, keep & ~notear); prs += H.contour_pairs(c, P, np.array(K.EAR_R, float)[1:-1] * SC, one, Ue, -1)
        for k, dU in prs: X.append(P[k]); D.append(lift(dU[None], P[k][None], c)[0])
        Xn = H.nosep(); Dn = lift(np.array([u for _, u, _ in H.nose]) - project(Xn, c), Xn, c); X += list(Xn); D += list(Dn)
        for k, u in ((ix['Ro'], K.EYE_R['up'][0]), (ix['Ri'], K.EYE_R['up'][-1]), (ix['Lo'], K.EYE_L['up'][0]), (ix['Li'], K.EYE_L['up'][-1]), (ix['chin'], (520, 1150))): X.append(P[k]); D.append(lift((np.array(u, float) * SC - project(P[k], c))[None], P[k][None], c)[0])
        X = np.array(X); D = np.array(D) * P_.get('marks2d_k', .7); res = np.linalg.norm(D, axis=1) * 1000; print(f'picture marks {it}: off by {res.mean():.2f} mm on average, {res.max():.2f} worst ({len(X)} marks)'); log[f'marks{it}'] = float(res.mean())
        H.warp(field(X, D, sigma=.028, floor=.30))
    c = H.camfit(P_['yaw']); H.cam = c; log['cam'] = c
    log['eye_mm'] = eyes.open_eye(H, c, P_['eye_open'], wide=P_['eye_wide'] if P_.get('face', 'riohead') == 'wrap' else 1.05); r = eyes.seat_ball(H); log['ball'] = r
    if P_['log']: print('camera: pitch %.1f roll %.1f dist %.2f, marks off %.1f px | eye opening: %.2f mm mean, %.2f worst; ball radius %.4f' % (c['pitch'], c['roll'], c['dist'], c['err'][0], *log['eye_mm'], r))
    out = {}
    for n, m in H.m.items():
        if n == 'Brows': continue
        iv = H.iv if n == 'Face' else weld(m['P']); N = normals(m['P'], m['I'], iv); a = dict(pos=m['P'], nor=N, tpos=m['T'])
        if m['hasN']: a['tnor'] = np.array([normals(m['P'] + t, m['I'], iv) - N for t in m['T']])
        save(d, n, **a); out[n] = dict(base=1, names=m['names'], normals=bool(m['hasN']))
    E = eyes.caps(H); save(d, 'Eyes', **E); out['Eyes'] = dict(replace=1)
    L = eyes.lashes(H); B = eyes.brows(H, c); TB = eyes.ride(H, B['pos']); nb = len(B['pos'])
    save(d, 'Brows', pos=np.vstack([B['pos'], L['pos']]), nor=np.vstack([B['nor'], L['nor']]), uv=np.vstack([B['uv'], L['uv']]), idx=np.vstack([B['idx'], L['idx'] + nb]), tpos=np.concatenate([TB, L['T']], 1)); out['Brows'] = dict(replace=1, names=F['names'], normals=False)
    Nf = normals(F['P'], H.I, H.iv)
    if os.environ.get('HAIR', 'gen') == 'runb':
        sys.path.insert(0, os.path.join(H_, 'hair')); import hairb; HR, hinfo = hairb.build(H, G, g, Nf, c); log['hair'] = hinfo
        for nme in ('Hair', 'HairMid', 'HairFar', 'Wisps'): save(d, nme, **HR[nme]); out[nme] = dict(replace=1)
    elif os.environ.get('HAIR', 'gen') == 'script':      # the curls of rio-head (script), to look at the face alone
        xb, iou, _, _ = RHAIR.fit_body(RHAIR.dense(F['P'], H.I), c); hm = H.hw > .5; HR, hinfo = RHAIR.build(F['P'][hm], Nf[hm], c, xb); log['hair'] = hinfo
        for nme, k in (('Hair', 0), ('HairMid', 1), ('HairFar', 2), ('Wisps', 'wisps')): save(d, nme, **HR[k]); out[nme] = dict(replace=1)
    else:
        import genhair; HR, hinfo = genhair.build(H, G, g, Nf, c); log['hair'] = hinfo
        for nme in ('Hair', 'HairMid', 'HairFar', 'Wisps'): save(d, nme, **HR[nme]); out[nme] = dict(replace=1)
    R_ = np.array(json.load(open(d + '/meta.json'))['bones']['Head']).reshape(4, 4).T[:3, 3]
    out['_extras'] = dict(eye=dict(L=(H.pts['eyeL'] - R_).round(6).tolist(), R=(H.pts['eyeR'] - R_).round(6).tolist(), r=round(float(H.ball), 6), iris=P_['iris']))
    json.dump(dict(cam=H.cam, log=log, pts={k: v.tolist() for k, v in H.pts.items()}, ix={k: (v.tolist() if np.ndim(v) else int(v)) for k, v in ix.items()}), open(d + '/head.json', 'w'))
    return out
