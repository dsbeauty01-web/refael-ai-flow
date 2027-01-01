"""MOTION QA, part 2: film against character, the SAME tracker (RTMW3D-x) on both, plus the page's own bones for what a tracker cannot see.
python3 qa.py film.mp4 char.mp4 char.bones.json OUTBASE [label]
 -> OUTBASE.json (all numbers), OUTBASE.md (table), OUTBASE.mp4 (film | character | both skeletons), prints the score.
Score 0..100, fixed weights (PLAN-MOTION part 3). Times are measured at the film's rate and written as frames at 30 a second. sw = shoulder widths of the film body."""
import sys, os, json, subprocess, numpy as np, cv2
from track import qa as track_qa
CONTACT = os.environ.get('CONTACT', '1') == '1'   # 0 = foot slide measured at the toe bone (the measure of 31 Dec)
SEEN = float(os.environ.get('SEEN', '.75'))   # .75 = joint timing only from pictures where the joint is seen (0 = every picture, the ruler up to 1 Jan morning)
KP = [7, 8, 9, 10, 13, 14, 15, 16, 0, 5, 6, None, None]
WEIGHT = dict(position=15, angle=15, timing=12, hits=15, isolation=8, waves=5, slide=8, contact=7, through=5, shake=5, hands=5)
FULL = dict(position=(0, .35), angle=(0, 30), timing=(0, 3), slide=(0, 4), through=(0, 5), shake=(1, 2))        # value with all points, value with none
nrm = lambda v: np.linalg.norm(v, axis=-1)
def fill(K, thr=.25):                                                  # points the tracker was not sure of: carried over from the neighbours
    xy = K[..., :2].astype(np.float64).copy(); c = K[..., 3]; t = np.arange(len(K))
    for j in range(K.shape[1]):
        ok = c[:, j] > thr
        if ok.sum() > 2 and not ok.all(): xy[:, j, 0] = np.interp(t, t[ok], xy[ok, j, 0]); xy[:, j, 1] = np.interp(t, t[ok], xy[ok, j, 1])
    return xy, c
def body(K):
    xy, c = fill(K); hip = (xy[:, 11] + xy[:, 12]) / 2; sh = (xy[:, 5] + xy[:, 6]) / 2; L = lambda a, b: np.percentile(nrm(xy[:, a] - xy[:, b]), 95)
    return dict(xy=xy, c=c, hip=hip, sh=sh, torso=np.median(nrm(sh - hip)), sw=np.percentile(nrm(xy[:, 5] - xy[:, 6]), 90), arm=[L(5, 7) + L(7, 9), L(6, 8) + L(8, 10)], leg=[L(11, 13) + L(13, 15), L(12, 14) + L(14, 16)], head=np.percentile(nrm(xy[:, 0] - sh), 95))
JOINTS = ['elbow L', 'elbow R', 'wrist L', 'wrist R', 'knee L', 'knee R', 'ankle L', 'ankle R', 'head', 'shoulder L', 'shoulder R', 'chest', 'hips']
def places(b, f):
    """every joint from its own anchor, in its own limb length, then in the FILM's shoulder widths: so a character with other proportions is asked for the same pose, not the same pixels"""
    xy = b['xy']; s = lambda k, i=None: (f[k][i] if i is not None else f[k]) / f['sw']; o = []
    for i, (a, e, w) in enumerate(((5, 7, 9), (6, 8, 10))): o += [(xy[:, e] - xy[:, a]) / b['arm'][i] * s('arm', i), (xy[:, w] - xy[:, a]) / b['arm'][i] * s('arm', i)]
    for i, (a, k, n) in enumerate(((11, 13, 15), (12, 14, 16))): o += [(xy[:, k] - xy[:, a]) / b['leg'][i] * s('leg', i), (xy[:, n] - xy[:, a]) / b['leg'][i] * s('leg', i)]
    o = [o[0], o[2], o[1], o[3], o[4], o[6], o[5], o[7]]
    o += [(xy[:, 0] - b['sh']) / b['head'] * s('head'), (xy[:, 5] - b['sh']) / b['sw'], (xy[:, 6] - b['sh']) / b['sw'], (b['sh'] - b['hip']) / b['torso'] * s('torso'), (b['hip'] - np.median(b['hip'], 0)) / b['torso'] * s('torso')]   # each shoulder from the middle of the shoulders in shoulder widths (lift, roll), the chest from the hips in trunk lengths (lean, shrug), the hips on the floor
    return np.stack(o, 1)                                              # [frames, 13, 2]
LINES = [('upper arm L', 5, 7), ('upper arm R', 6, 8), ('forearm L', 7, 9), ('forearm R', 8, 10), ('thigh L', 11, 13), ('thigh R', 12, 14), ('shin L', 13, 15), ('shin R', 14, 16), ('trunk', 'hip', 'sh'), ('shoulder line', 6, 5), ('hip line', 12, 11), ('neck and head', 'sh', 0), ('head tilt', 4, 3), ('hand L', 9, 100), ('hand R', 10, 121), ('foot L', 19, 17), ('foot R', 22, 20)]
def lines(b):
    g = lambda k: b[k] if isinstance(k, str) else b['xy'][:, k]; V = np.stack([g(q) - g(p) for _, p, q in LINES], 1); return np.arctan2(V[..., 1], V[..., 0]), nrm(V)
vel = lambda P, fps: np.gradient(P, axis=0) * fps
def landing(b, f):
    """where each hand lands on the BODY: wrist from the middle of the shoulders, in trunk lengths (in the film's shoulder widths)"""
    return np.stack([(b['xy'][:, w] - b['sh']) / b['torso'] * f['torso'] / f['sw'] for w in (9, 10)], 1)
def lag(a, b, mx=6):
    """how many frames b comes after a (positive = late), finer than a frame; a, b = [frames, dims]"""
    a = a - a.mean(0); b = b - b.mean(0); d = np.sqrt((a * a).sum() * (b * b).sum()) + 1e-12; c = []
    for l in range(-mx, mx + 1): c.append(((a[max(0, -l):len(a) - max(0, l)] * b[max(0, l):len(b) - max(0, -l)]).sum()) / d)
    c = np.array(c); k = int(c.argmax()); x = 0.
    if 0 < k < len(c) - 1: den = c[k - 1] - 2 * c[k] + c[k + 1]; x = .5 * (c[k - 1] - c[k + 1]) / den if abs(den) > 1e-12 else 0.
    return k - mx + float(np.clip(x, -.5, .5)), float(c[k])
def hits(Pf, Pc, fps):
    """sharp stops of the film: a peak of slowing down after real speed. Is it on the character, when, how big?"""
    out = []; names = []
    for j in (2, 3, 0, 1, 8, 9, 10, 11, 12):
        sf = nrm(vel(Pf[:, j], fps)); sc = nrm(vel(Pc[:, j], fps)); df = -np.gradient(sf) * fps; dc = -np.gradient(sc) * fps; thr = 10.; n = len(df)                    # a fixed size: 10 sw a second, each second
        for t in range(4, n - 4):
            if df[t] >= thr and df[t] == df[t - 2:t + 3].max() and sf[t - 3:t + 1].max() > 1.0:
                w = dc[t - 2:t + 3]; k = int(w.argmax()); out.append((j, t, float(df[t]), k - 2, float(max(w[k], 0) / df[t]))); names.append(JOINTS[j])
    return out
def held(Pf, Pc, fps):
    """isolation: where the film holds a part still (inside a small limit for 0.3 s) while another part moves, the character must hold it too"""
    G = {'arm L': 2, 'arm R': 3, 'head': 8, 'chest': 11, 'hips': 12, 'leg L': 6, 'leg R': 7}; W = max(3, int(round(fps * .15)))
    def rng(P):
        o = []
        for g, j in G.items():
            p = P[:, j] if isinstance(j, int) else P[:, list(j)].mean(1); r = np.zeros(len(p))
            for t in range(len(p)): s = p[max(0, t - W):t + W + 1]; r[t] = nrm(s - s.mean(0)).max()
            o.append(r)
        return np.stack(o, 1)
    Rf, Rc = rng(Pf), rng(Pc); still = (Rf < .05) & ((Rf.max(1) > .22)[:, None]); n = int(still.sum()); ok = (Rc[still] < .09)
    return n, float(ok.mean()) if n else None, {g: (int(still[:, i].sum()), float((Rc[:, i][still[:, i]] < .09).mean()) if still[:, i].any() else None) for i, g in enumerate(G)}
def waves(bf, bc, fps):
    """order and delay between neighbours of a chain, where the film shows one (clear link, delay of half a frame or more)"""
    xy = lambda b, k: b[k] if isinstance(k, str) else b['xy'][:, k] if isinstance(k, int) else b['xy'][:, list(k)].mean(1)
    def chain(b, ks, ax): return [(xy(b, k) - xy(b, a))[:, ax] / b['torso'] for k, a in ks]            # every link from its own parent, so the whole body's sway is not counted as a wave
    res = []
    for name, ks, ax in (('arms', ((9, 7), (7, 5), (5, 'sh'), (6, 'sh'), (8, 6), (10, 8)), 1), ('body', ((0, 'sh'), ('sh', 'hip'), ('hip', (15, 16)), ((13, 14), (15, 16))), 0)):
        F, C = chain(bf, ks, ax), chain(bc, ks, ax)
        for i in range(len(ks) - 1):
            vf = [np.gradient(F[i])[:, None], np.gradient(F[i + 1])[:, None]]; vc = [np.gradient(C[i])[:, None], np.gradient(C[i + 1])[:, None]]
            if min(v.std() for v in vf) * fps < .25: continue
            lf, cf = lag(vf[0], vf[1], 8); lc, cc = lag(vc[0], vc[1], 8)
            if cf > .5 and abs(lf) >= .5: res.append((name, i, lf, lc if cc > .3 else None))
    return res
def hand_state(b):
    xy, c = b['xy'], b['c']; S = []
    for h in (91, 112):
        w = xy[:, h]; r = [nrm(xy[:, h + t] - w) / (nrm(xy[:, h + k] - w) + 1e-6) for t, k in ((8, 5), (12, 9), (16, 13), (20, 17))]; r = np.stack(r, 1); ok = c[:, h:h + 21].mean(1) > .45
        st = np.where(r.mean(1) > 1.5, 1, 0); st = np.where((r[:, 0] > 1.6) & (r[:, 1:].mean(1) < 1.35), 2, st); S.append((st, ok))
    return S
def feet_state(b):
    xy = b['xy']; o = []
    for k in (19, 17, 22, 20):                                          # heel, toe, heel, toe: up = clearly above its own lowest place
        y = xy[:, k, 1]; o.append((np.percentile(y, 92) - y) / b['sw'] > .09)
    return np.stack(o, 1)
def bones(bj, film=None):
    d = json.load(open(bj)); N = d['names']; P = np.array(d['p'], float); g = lambda n: P[:, N.index(n)]; fps = d['rate']; sc = np.median(g('Hips')[:, 1]) / .72
    drift = []; raw = []; segs = 0; cmsw = np.median(nrm(g('LeftArm') - g('RightArm'))) * 100 / sc   # the character's shoulder width in cm
    for S in ('Left', 'Right'):                                         # a foot that stands (ball low for 4 pictures or more): how far does it drift?
        t = g(S + 'ToeBase'); low = t[:, 1] < np.percentile(t[:, 1], 5) + .015 * sc; i = 0
        if CONTACT:                                                     # round 6: drift is measured where the foot touches the floor (under the toe bone, in the foot's own frame), not at the toe bone 2 cm above it:
            a = g(S + 'Foot'); d = t - a; d /= nrm(d)[:, None]; pit = np.arcsin(np.clip(d[:, 1], -1, 1)); flat = a[:, 1] <= np.percentile(a[:, 1], 20) + 1e-4; dl = pit - np.median(pit[flat]); h = d * [1, 0, 1]; h /= nrm(h)[:, None] + 1e-9   # a foot that rolls up on its ball (heel swivel) moved that bone forward by up to 1.8 cm and was counted as sliding
            t = t - np.percentile(t[:, 1], 5) * (-np.sin(dl)[:, None] * h + np.cos(dl)[:, None] * np.array([0, 1., 0]))
        while i < len(t):
            if not low[i]: i += 1; continue
            j = i
            while j < len(t) and low[j]: j += 1
            if j - i >= 6:
                s = t[i + 2:j - 1][:, [0, 2]]; d = nrm(s - np.median(s, 0)) * 100 / sc * 2; raw += list(d); segs += 1    # x2: from the middle to both ends
                if film is not None and CONTACT:                        # round 6: a foot that slides in the FILM (a glide) is not a fault: only drift beyond the film's own toe drift in the picture counts (depth shows small in the picture, so this stays strict)
                    q = film[S][i + 2:j - 1]; c2 = film['c' + S][i + 2:j - 1]; d = np.maximum(0, np.minimum(d, nrm(c2 - np.median(c2, 0)) * 2 * cmsw) - nrm(q - np.median(q, 0)) * 2 * cmsw)   # like against like: the character's drift as the same tracker sees it in the picture (never more than its true drift on the floor), against the film's
                drift += list(d)
            i = j
    ax = g('LeftArm') - g('RightArm'); hw = np.median(nrm(ax)) / 2; ax /= nrm(ax)[:, None]; up = g('Neck') - g('Hips'); H = nrm(up); up /= H[:, None]; fw = np.cross(ax, up); bad = np.zeros(len(P), bool); where = {}
    for S in ('Left', 'Right'):
        el, wr, kn = g(S + 'ForeArm'), g(S + 'Hand'), g(S + 'HandMiddle1')
        for nm, p in (('hand', kn), ('wrist', wr), ('forearm', (el + wr) / 2), ('elbow', el)):
            r = p - g('Hips'); u = (r * up).sum(1) / H; x = (r * ax).sum(1) / (hw * .80); z = (r * fw).sum(1) / (hw * .50); t_in = (u > .05) & (u < .9) & (x * x + z * z < 1)       # deep inside the trunk (an oval, 80 % of the shoulder joints wide)
            hc = g('Head') + up * .085 * sc; h_in = nrm(p - hc) < .075 * sc; b_ = t_in | h_in; bad |= b_; where[S + ' ' + nm] = float(b_.mean() * 100)
    return dict(slide95=float(np.percentile(drift, 95)) if drift else 0., slideMax=float(max(drift)) if drift else 0., slideRaw95=float(np.percentile(raw, 95)) if raw else 0., stands=segs, through=float(bad.mean() * 100), throughWhere={k: round(v, 1) for k, v in where.items() if v > 0})
def run(film, char, bj, out, label=''):
    cf, cc = film[:-4] + '.qa.npz', char[:-4] + '.qa.npz'
    if not os.path.exists(cf): track_qa(film, cf)
    if not (os.environ.get('REUSE') and os.path.exists(cc)): track_qa(char, cc)
    Kf, Kc = np.load(cf), np.load(cc); fps = float(Kf['fps']); n = min(len(Kf['k']), len(Kc['k'])); bf, bc = body(Kf['k'][:n]), body(Kc['k'][:n]); F = 30 / fps
    #, Kc = np.load(cf), np.load(cc); fps = float(Kf['fps']); n = min(len(Kf['k']), len(Kc['k'])); bf, bc = body(Kf['k'][:n]), body(Kc['k'][:n]); F = 30 / fps
    Pf, Pc = places(bf, bf), places(bc, bf); R = dict(label=label, frames=n, fps=fps, tracker=dict(film=float(Kf['k'][:, :23, 3].mean()), char=float(Kc['k'][:, :23, 3].mean())))
    e = nrm(Pf - Pc); e[:, 2:4] = np.minimum(e[:, 2:4], nrm(landing(bf, bf) - landing(bc, bf)))   # a hand is right when it is right as the arm's shape (arm lengths) OR as the place on the body (trunk lengths): a character with longer arms cannot have both
    R['position'] = dict(mean=float(e.mean()), joint=dict(zip(JOINTS, e.mean(0).round(3).tolist())), p95=float(np.percentile(e, 95)))
    af, lf = lines(bf); ac, _ = lines(bc); d = np.degrees(np.abs((af - ac + np.pi) % (2 * np.pi) - np.pi)); w = np.clip(lf / (.3 * np.percentile(lf, 95, axis=0) + 1e-9), 0, 1); R['angle'] = dict(mean=float((d * w).sum() / w.sum()), line={LINES[i][0]: round(float((d[:, i] * w[:, i]).sum() / (w[:, i].sum() + 1e-9)), 1) for i in range(len(LINES))})
    Vf, Vc = vel(Pf, fps), vel(Pc, fps); tl = {}
    for j, nm in enumerate(JOINTS):
        vf_, vc_ = Vf[:, j], Vc[:, j]
        if SEEN > 0 and KP[j] is not None:                              # 1 Jan, second run: a joint's timing is read only from pictures where the tracker SEES the joint in film and character. In the full turn the nose is hidden behind the head and the tracker guesses it: two clips whose head turns differ by 1 degree read 0.44 and 2.38 frames
            m_ = np.minimum(bf['c'][:, KP[j]], bc['c'][:, KP[j]]) < SEEN; m_ = m_ | np.roll(m_, 1) | np.roll(m_, -1); vf_, vc_ = vf_ * ~m_[:, None], vc_ * ~m_[:, None]
        if nrm(Vf[:, j]).std() > .25: l, c = lag(vf_, vc_); tl[nm] = (round(l * F, 2), round(c, 2))
    lg, cg = lag(Vf.reshape(n, -1), Vc.reshape(n, -1)); good = [abs(v[0]) for v in tl.values() if v[1] > .3]; R['timing'] = dict(all=round(lg * F, 2), match=round(cg, 2), joint=tl, median=float(np.median(good)) if good else abs(lg * F), worst=float(max(good)) if good else abs(lg * F))
    H = hits(Pf, Pc, fps); sc_ = [(1. if abs(h[3]) <= 1 else 0.) * min(1., h[4] / .7) for h in H]; per = {}
    for h, s in zip(H, sc_): per.setdefault(JOINTS[h[0]], []).append((s, h[4], h[3]))
    R['hits'] = dict(n=len(H), kept=float(np.mean([s >= .999 for s in sc_])) if H else None, score=float(np.mean(sc_)) if H else None, size=float(np.median([h[4] for h in H])) if H else None, late=float(np.mean([h[3] for h in H]) * F) if H else None, joint={k: dict(n=len(v), kept=round(float(np.mean([x[0] >= .999 for x in v])), 2), size=round(float(np.median([x[1] for x in v])), 2)) for k, v in per.items()}, list=[(JOINTS[h[0]], h[1], round(h[2], 1), h[3], round(h[4], 2)) for h in H])
    hn, hk, hp = held(Pf, Pc, fps); R['isolation'] = dict(n=hn, held=hk, part={k: (v[0], None if v[1] is None else round(v[1], 2)) for k, v in hp.items()})
    Wv = waves(bf, bc, fps); we = [abs(w[2] - w[3]) * F if w[3] is not None else 3. for w in Wv]; R['waves'] = dict(n=len(Wv), miss=float(np.mean(we)) if Wv else None, pairs=[(w[0], w[1], round(w[2] * F, 2), None if w[3] is None else round(w[3] * F, 2)) for w in Wv])
    ff, fc = feet_state(bf), feet_state(bc); acc = []
    for i in range(4):
        u = ff[:, i]; a = [(fc[:, i][u] == True).mean()] * int(u.mean() > .03) + [(fc[:, i][~u] == False).mean()] * int((~u).mean() > .03); acc.append(float(np.mean(a)))
    R['contact'] = dict(agree=float(np.mean(acc)), part=dict(zip(['heel L', 'toe L', 'heel R', 'toe R'], np.round(acc, 2).tolist())), filmUp=np.round(ff.mean(0), 2).tolist(), charUp=np.round(fc.mean(0), 2).tolist())
    from scipy.ndimage import median_filter as _mf; R.update(bones(bj, {p + S: _mf(b_['xy'][:, k], (5, 1)) / b_['sw'] for S, k in (('Left', 17), ('Right', 20)) for p, b_ in (('', bf), ('c', bc))})); jit = lambda P: float(np.median(nrm(P[2:, :9] - 2 * P[1:-1, :9] + P[:-2, :9]))); R['shake'] = dict(film=jit(Pf), char=jit(Pc), ratio=jit(Pc) / (jit(Pf) + 1e-9))
    hf, hc = hand_state(bf), hand_state(bc); ag = []; hs = {}
    for s, nm in ((0, 'L'), (1, 'R')):
        ok = hf[s][1] & hc[s][1]; hs[nm] = dict(seen=round(float(ok.mean()), 2), agree=round(float((hf[s][0][ok] == hc[s][0][ok]).mean()), 2) if ok.sum() > 10 else None, film=[round(float((hf[s][0][hf[s][1]] == k).mean()), 2) if hf[s][1].any() else None for k in (0, 1, 2)], char=[round(float((hc[s][0][hc[s][1]] == k).mean()), 2) if hc[s][1].any() else None for k in (0, 1, 2)])
        if ok.sum() > 10: ag.append(float((hf[s][0][ok] == hc[s][0][ok]).mean()))
    R['hands'] = dict(agree=float(np.mean(ag)) if ag else None, hand=hs)
    lin = lambda v, a, b: float(np.clip(1 - (v - a) / (b - a), 0, 1)); half = lambda v: float(np.clip((v - .5) / .5, 0, 1))
    S = dict(position=lin(R['position']['mean'], *FULL['position']), angle=lin(R['angle']['mean'], *FULL['angle']), timing=lin(.5 * R['timing']['median'] + .5 * R['timing']['worst'], *FULL['timing']), hits=R['hits']['score'], isolation=None if hk is None else half(hk), waves=None if not Wv else lin(R['waves']['miss'], 0, 3),
             slide=lin(R['slide95'], *FULL['slide']), contact=half(R['contact']['agree']), through=lin(R['through'], *FULL['through']), shake=lin(R['shake']['ratio'], *FULL['shake']), hands=None if R['hands']['agree'] is None else half(R['hands']['agree']))
    have = {k: v for k, v in S.items() if v is not None}; R['parts'] = {k: (None if v is None else round(v * WEIGHT[k], 1)) for k, v in S.items()}; R['score'] = round(100 * sum(v * WEIGHT[k] for k, v in have.items()) / sum(WEIGHT[k] for k in have), 1)   # a measure the film has no case for is left out and the rest is scaled to 100
    pj = max(R['position']['joint'], key=R['position']['joint'].get); R['worst'] = dict(position=pj, angle=max(R['angle']['line'], key=R['angle']['line'].get), lost=sorted(((WEIGHT[k] - (v or 0) * WEIGHT[k]) if v is not None else 0, k) for k, v in S.items())[::-1][:3])
    json.dump(R, open(out + '.json', 'w'), indent=1, default=lambda o: o.tolist() if hasattr(o, 'tolist') else str(o)); open(out + '.md', 'w').write(table(R)); film3(film, char, bf, bc, Pf, Pc, e, out + '.mp4', fps, R)
    print(f"{label or out}: SCORE {R['score']} | position {R['position']['mean']:.3f} sw (worst {pj}) | angle {R['angle']['mean']:.1f} deg | timing {R['timing']['all']:+.2f} f (median {R['timing']['median']:.2f}, worst {R['timing']['worst']:.2f}) | hits {R['hits']['n']} kept {R['hits']['kept']} size {R['hits']['size']} | held {hk} of {hn} | waves {R['waves']['miss']} | slide {R['slide95']:.1f} cm | contact {R['contact']['agree']:.2f} | through {R['through']:.1f} % | shake x{R['shake']['ratio']:.2f} | hands {R['hands']['agree']}", flush=True); return R
def table(R):
    f = lambda v, d=2: '-' if v is None else f'{v:.{d}f}'; p = R['parts']; L = [f"### {R['label']}: score {R['score']} of 100 ({R['frames']} pictures at {R['fps']:.0f} a second)", '', '| Measure | Value | Points |', '|---|---|---|',
        f"| Position, mean miss | {f(R['position']['mean'], 3)} sw | {p['position']} of 15 |", f"| Angle, mean miss | {f(R['angle']['mean'], 1)} degrees | {p['angle']} of 15 |", f"| Timing (frames at 30 a second, + = character late) | all {R['timing']['all']:+.2f}, middle joint {f(R['timing']['median'])}, worst joint {f(R['timing']['worst'])} | {p['timing']} of 12 |",
        f"| Hits and stops | {R['hits']['n']} in the film, kept {f(R['hits']['kept'])}, size {f(R['hits']['size'])} of the film's | {p['hits']} of 15 |", f"| Isolations held | {f(R['isolation']['held'])} of {R['isolation']['n']} still moments | {p['isolation']} of 8 |", f"| Waves, delay miss | {f(R['waves']['miss'])} frames over {R['waves']['n']} links | {p['waves']} of 5 |",
        f"| Foot slide (95th of 100, worst) | {f(R['slide95'], 1)} cm, {f(R['slideMax'], 1)} cm | {p['slide']} of 8 |", f"| Ground contact agrees | {f(R['contact']['agree'])} | {p['contact']} of 7 |", f"| Arms through the body | {f(R['through'], 1)} % of the time | {p['through']} of 5 |", f"| Shake against the film | x{f(R['shake']['ratio'])} | {p['shake']} of 5 |", f"| Hands open, closed, pointing agree | {f(R['hands']['agree'])} | {p['hands']} of 5 |", '',
        'Position by joint (sw): ' + ', '.join(f'{k} {v:.2f}' for k, v in R['position']['joint'].items()), '', 'Angle by line (degrees): ' + ', '.join(f'{k} {v:.0f}' for k, v in R['angle']['line'].items()), '', 'Timing by joint (frames, match): ' + ', '.join(f'{k} {v[0]:+.1f} ({v[1]:.2f})' for k, v in R['timing']['joint'].items()), '',
        'Hits by joint (number, kept, size): ' + ', '.join(f"{k} {v['n']}, {v['kept']:.2f}, {v['size']:.2f}" for k, v in R['hits']['joint'].items()), '']
    return '\n'.join(L)
SK = [(5, 7), (7, 9), (6, 8), (8, 10), (5, 6), (11, 12), (5, 11), (6, 12), (11, 13), (13, 15), (12, 14), (14, 16), (15, 19), (15, 17), (16, 22), (16, 20), (9, 100), (10, 121)]
def film3(film, char, bf, bc, Pf, Pc, e, out, fps, R, Hh=640):
    a, b = cv2.VideoCapture(film), cv2.VideoCapture(char); n = len(e); Wp = int(Hh * 9 / 16) // 2 * 2
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{Wp * 3}x{Hh}', '-r', str(fps), '-i', '-', '-c:v', 'libx264', '-crf', '27', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    hit = {}
    for h in R['hits']['list']: hit.setdefault(h[1], []).append(h)
    def fit(im):
        h, w = im.shape[:2]; im = cv2.resize(im, (int(w * Hh / h), Hh)); x = (im.shape[1] - Wp) // 2
        return im[:, x:x + Wp] if x >= 0 else cv2.copyMakeBorder(im, 0, 0, -x, Wp - im.shape[1] + x, cv2.BORDER_CONSTANT)
    flash = 0
    for i in range(n):
        ok1, fa = a.read(); ok2, fb = b.read()
        if not (ok1 and ok2): break
        pn = np.full((Hh, Wp, 3), 24, np.uint8)
        for bd, col, f0 in ((bf, (255, 220, 120), bf), (bc, (60, 160, 255), bf)):                    # both skeletons from the hips, in trunk lengths
            s = Hh * .21 / bd['torso']; pt = lambda k: tuple(int(v) for v in ((bd['xy'][i, k] - bd['hip'][i]) * s + [Wp / 2, Hh * .52] + (bd['hip'][i] - np.median(bd['hip'], 0)) * s))
            for p, q in SK: cv2.line(pn, pt(p), pt(q), col, 2, cv2.LINE_AA)
            cv2.circle(pn, pt(0), 7, col, 2, cv2.LINE_AA)
        if i in hit: flash = 4
        if flash: cv2.putText(pn, 'HIT', (Wp // 2 - 30, 60), cv2.FONT_HERSHEY_SIMPLEX, 1., (255, 255, 255), 2, cv2.LINE_AA); flash -= 1
        cv2.putText(pn, f'film', (10, Hh - 52), cv2.FONT_HERSHEY_SIMPLEX, .55, (255, 220, 120), 1, cv2.LINE_AA); cv2.putText(pn, f'character', (70, Hh - 52), cv2.FONT_HERSHEY_SIMPLEX, .55, (60, 160, 255), 1, cv2.LINE_AA)
        cv2.putText(pn, f'{i:3d}  miss {e[i].mean():.2f} sw', (10, Hh - 28), cv2.FONT_HERSHEY_SIMPLEX, .55, (230, 230, 230), 1, cv2.LINE_AA); cv2.putText(pn, f"{R['label']}  score {R['score']}", (10, 24), cv2.FONT_HERSHEY_SIMPLEX, .55, (230, 230, 230), 1, cv2.LINE_AA)
        ff.stdin.write(np.hstack([fit(fa), fit(fb), pn]).tobytes())
    ff.stdin.close(); ff.wait()
if __name__ == '__main__':
    run(*sys.argv[1:6])
