# DOTTIE (lane n61): a pup who stands like a child. A small copy of our own skeleton (the same 22 names), so our move files play on her; ears of 2 bones, cap 1, tail 2, and 4 finger bones a hand for the fist and the point
from rig import *
import rig as R
def rig(m):
    x, y, z = m.W.T; G = graph(m); B = [('root', -1, [0, 0, 0]), ('Hips', 0, [0, .315, -.005]), ('Spine', 1, [0, .36, -.005]), ('Spine1', 2, [0, .42, -.005]), ('Spine2', 3, [0, .48, -.005]), ('Neck', 4, [0, .565, -.005]), ('Head', 5, [0, .595, -.005])]
    ix = lambda n: [b[0] for b in B].index(n); S = {}
    for s, k in ((1, 'Left'), (-1, 'Right')):
        B += [(k + 'Shoulder', ix('Spine2'), [s * .05, .525, 0]), (k + 'Arm', len(B), [s * .118, .508, 0]), (k + 'ForeArm', len(B) + 1, [s * .178, .458, .002]), (k + 'Hand', len(B) + 2, [s * .236, .412, .006])]
        B += [(k + 'UpLeg', ix('Hips'), [s * .085, .295, 0]), (k + 'Leg', len(B), [s * .091, .208, .004]), (k + 'Foot', len(B) + 1, [s * .095, .118, -.01]), (k + 'ToeBase', len(B) + 2, [s * .10, .03, .075])]
    FT = dict(A=(.233, .340, .012), B=(.286, .321, .02), C=(.332, .343, .016), D=(.332, .402, .0)); wr = np.array([.236, .412, .006])
    for s, k in ((1, 'Left'), (-1, 'Right')):
        for f, t in FT.items(): d = np.array(t) - wr; d /= np.linalg.norm(d); p = wr + d * .066; B.append((k + 'F' + f, ix(k + 'Hand'), [s * p[0], p[1], p[2]])); R.B_tip.append((k + 'F' + f, [s * t[0], t[1], t[2]]))
    B += [('earL0', ix('Head'), [.165, .862, 0]), ('earL1', len(B), [.262, .80, .0]), ('earR0', ix('Head'), [-.165, .862, 0]), ('earR1', len(B) + 2, [-.262, .80, 0]), ('cap', ix('Head'), [0, .855, -.02]), ('tail0', ix('Hips'), [.01, .345, -.115]), ('tail1', len(B) + 5, [.03, .315, -.215])]
    N = {b[0]: i for i, b in enumerate(B)}; W = np.zeros((m.nw, len(B))); fx = np.zeros((m.nw, 2)); part = np.ones(m.nw)
    def put(mask, name, w): W[mask, N[name]] = w[mask]
    # trunk, then legs
    ce = [('Hips', .33), ('Spine', .385), ('Spine1', .445), ('Spine2', .52)]; s_ = np.interp(y, [c[1] for c in ce], [0, 1, 2, 3]); i = np.minimum(np.floor(s_).astype(int), 2); u = s_ - i; r = np.arange(m.nw)
    for q in range(4): W[:, N[ce[q][0]]] = np.where(i == q, 1 - u, 0) + np.where(i + 1 == q, u, 0)
    lw = 1 - smoothstep(.262, .322, y); W *= (1 - lw)[:, None]; ls = smoothstep(-.012, .012, x); kn = smoothstep(.232, .186, y); an = smoothstep(.140, .112, y); to = smoothstep(.055, .10, z) * smoothstep(.09, .06, y)
    for s, k, side in ((1, 'Left', ls), (-1, 'Right', 1 - ls)):
        a = lw * side; W[:, N[k + 'UpLeg']] += a * (1 - kn); W[:, N[k + 'Leg']] += a * kn * (1 - an); W[:, N[k + 'Foot']] += a * an * (1 - to); W[:, N[k + 'ToeBase']] += a * an * to
    part[y < .25] = 6
    # neck and head
    h = smoothstep(.567, .603, y); h = np.maximum(h, (y > .574) * smoothstep(.066, .082, np.hypot(x, z)));   # the chin is head, not neck
    hm = y > .56; nk = smoothstep(.553, .575, y) * (1 - h); W[hm] *= np.maximum(0, 1 - h - nk)[hm][:, None]; W[hm, N['Neck']] += nk[hm]; W[hm, N['Head']] += h[hm]; part[y > .585] = 2
    # arms: how far along the surface from the finger tip; so the side of the shirt under the arm stays shirt
    for s, k in ((1, 'Left'), (-1, 'Right')):
        sel = np.where((s * x > .2) & (y < .5) & (y > .25))[0]; tip = sel[np.argmax(s * x[sel] - y[sel])]; g = dijkstra(G, indices=tip); P = np.array([[s * .118, .508, 0], [s * .178, .458, 0], [s * .236, .412, 0], [s * .30, .36, 0]]); ax = (P[2] - P[0]) / np.linalg.norm(P[2] - P[0]); t = (m.W - P[0]) @ ax; L1 = np.linalg.norm(P[1] - P[0]); L2 = np.linalg.norm(P[2] - P[0])
        arm = (1 - smoothstep(.262, .345, g)) * (y < .565) * (s * x > .06); cut = smoothstep(-.045, .035, t); arm = arm * cut; e = smoothstep(L1 - .026, L1 + .026, t); w = smoothstep(L2 - .014, L2 + .014, t); M = arm > 0; W[M] *= (1 - arm)[M][:, None]
        d = np.linalg.norm(m.W - [s * wr[0], wr[1], wr[2]], axis=1); fq = smoothstep(.058, .082, d) * w; D = []
        for f, tt in FT.items(): a0 = np.array([s * wr[0], wr[1], wr[2]]); ab = np.array([s * tt[0], tt[1], tt[2]]) - a0; v = np.clip((m.W - a0) @ ab / (ab @ ab), 0, 1); D.append(np.linalg.norm(m.W - a0 - v[:, None] * ab, axis=1))
        D = np.array(D); sm = np.exp(-(D - D.min(0)) / .0035); sm /= sm.sum(0)
        W[M, N[k + 'Arm']] += (arm * (1 - e))[M]; W[M, N[k + 'ForeArm']] += (arm * e * (1 - w))[M]; W[M, N[k + 'Hand']] += (arm * e * w * (1 - fq))[M]
        for j, f in enumerate(FT): W[M, N[k + 'F' + f]] += (arm * e * w * fq * sm[j])[M]
        sh = (1 - smoothstep(.0, .09, np.linalg.norm(m.W - [s * .10, .53, 0], axis=1))) * .45 * (y < .565); W *= (1 - sh)[:, None]; W[:, N[k + 'Shoulder']] += sh; part[arm > .6] = 4 if s > 0 else 5; fx[arm > .2, 0] = np.clip(t / .30, 0, 1)[arm > .2]; print(k, 'arm points', M.sum())
    for s, k in ((1, 'L'), (-1, 'R')):
        c = comps(m, (s * x > .182) & (y > .62))[0]; tip = c[np.argmax(s * x[c] * .5 - y[c])]; g = dijkstra(G, indices=tip); q = np.zeros(m.nw, bool); q[c] = 1; rr = np.array([s * .165, .862, 0]); d = np.linalg.norm(m.W - rr, axis=1); a = np.zeros(m.nw); a[c] = smoothstep(.178, .215, s * x[c]); t = np.clip(d / .24, 0, 1); b = smoothstep(.35, .7, t); W[q] *= (1 - a)[q][:, None]; W[q, N['ear' + k + '0']] += (a * (1 - b))[q]; W[q, N['ear' + k + '1']] += (a * b)[q]
    px = np.asarray(Image.open(io.BytesIO(m.col)).convert('RGB')).astype(float) / 255; H, Wd = px.shape[:2]; c = px[np.clip((m.UV[:, 1] % 1 * H).astype(int), 0, H - 1), np.clip((m.UV[:, 0] % 1 * Wd).astype(int), 0, Wd - 1)]; C = np.zeros((m.nw, 3)); C[m.w] = c; G.data[:] = 1; dg = np.maximum(1, np.asarray(G.sum(1)).ravel()); red = (C[:, 0] > C[:, 1] * 2.0) & (y > .77) & (abs(x) < .19)
    for _ in range(3): red = (G @ red.astype(float)) / dg > .5
    red &= (y > .78); W[red] = 0; W[red, N['cap']] = 1; part[red] = 3
    tl = comps(m, (z < -.116) & (y < .45) & (y > .2) )[0]; tm = np.zeros(m.nw, bool); tm[tl] = 1; d = np.linalg.norm(m.W - [.0, .345, -.11], axis=1); a = smoothstep(.0, .05, d) * tm; b = smoothstep(.09, .16, d); W[tm] *= (1 - a)[tm][:, None]; W[tm, N['tail0']] += (a * (1 - b))[tm]; W[tm, N['tail1']] += (a * b)[tm]
    W /= W.sum(1, keepdims=True); fx[:, 1] = part / 16; R.B_tip += [('LeftToeBase', [.105, .02, .17]), ('RightToeBase', [-.105, .02, .17]), ('LeftHand', [.30, .36, .012]), ('RightHand', [-.30, .36, .012]), ('Head', [0, .9, 0]), ('earL', [.27, .67, .02]), ('earR', [-.27, .67, .02]), ('tail', [.17, .36, -.22]), ('cap', [0, .97, 0])]
    calm(m, eyes(m, [0, .749, 0], [[-.089, .004, .0335, .0405], [.089, .004, .0335, .0405]], k=1.35) & (z < .175))
    f = face(m, [0, .749, 0], [[-.089, 0, .0335, .0405], [.089, 0, .0335, .0405]], [0, -.077, .072, .026])
    for k_ in f['skin']: k_[1] = [round(.5 * (a_ + b_), 4) for a_, b_ in zip(k_[0], k_[2] if k_ is f['skin'][0] else k_[3])]   # under the eye lies the pale muzzle: her lids stay fur
    f['skin'][0][3] = f['skin'][0][0]; f['skin'][1][2] = f['skin'][1][0]; return B, W, fx, dict(H=1.0, face=f, rough=.8)
