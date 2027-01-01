# TOBI (lane n61): an old tortoise. Shell fixed, neck of 3, head, woolly hat with its bobble, 4 legs, tail. What is shell, skin or wool is read from the colour of the picture
from rig import *
import rig as R
def rig(m):
    a = np.radians(-15.); Ry = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])   # his body looked 15 degrees to the side: straight now, the head turned
    m.P = m.P @ Ry.T; m.N = m.N @ Ry.T; m.W = m.W @ Ry.T; x, y, z = m.W.T
    px = np.asarray(Image.open(io.BytesIO(m.col)).convert('RGB')).astype(float) / 255; H, Wd = px.shape[:2]; c = px[np.clip((m.UV[:, 1] % 1 * H).astype(int), 0, H - 1), np.clip((m.UV[:, 0] % 1 * Wd).astype(int), 0, Wd - 1)]; C = np.zeros((m.nw, 3)); C[m.w] = c
    red = (C[:, 0] > C[:, 1] * 1.7) & (y > .44); green = (C[:, 1] > C[:, 0] * 1.05); q = lambda v: (np.asarray(v, float) @ Ry.T)
    G = graph(m); G.data[:] = 1; dg = np.maximum(1, np.asarray(G.sum(1)).ravel())
    vote = lambda b, n: (b if n == 0 else vote((G @ b.astype(float)) / dg > .5, n - 1))   # single wrong points (a pupil, a seam) go with their neighbours
    red = vote(red, 3); green = vote(green, 3); hd = q([.075, .50, .36]); B = [('root', -1, [0, 0, 0]), ('body', 0, [0, .25, 0])]
    nk = [q([.075, .20, .28]), q([.078, .29, .325]), q([.078, .37, .335]), q([.076, .435, .335])]; B += [('neck0', 1, nk[0]), ('neck1', 2, nk[1]), ('neck2', 3, nk[2]), ('head', 4, nk[3]), ('hat0', 5, hd + [0, .075, -.02]), ('hat1', 6, hd + [-.01, .155, -.05])]
    lg = [c_ for c_ in comps(m, y < .07)[:4]]; ce = [m.W[i].mean(0) for i in lg]; names = {}
    for v in ce: names[('lf' if v[2] > 0 else 'lb') + ('L' if v[0] > 0 else 'R')] = v
    print({k: v.round(3) for k, v in names.items()})
    for k in ('lfL', 'lfR', 'lbL', 'lbR'): v = names[k]; B.append((k, 1, [v[0] * .92, .20, v[2] * .92]))
    B.append(('tail', 1, [x[z < -.40].mean(), .24, -.33])); N = {b[0]: i for i, b in enumerate(B)}; W = np.zeros((m.nw, len(B))); W[:, 1] = 1; fx = np.zeros((m.nw, 2)); fx[:, 1] = 1 / 16
    d = np.hypot(x - hd[0], z - hd[2]); dn = np.hypot(x - np.interp(y, [.2, .3, .45], [nk[0][0], nk[1][0], nk[3][0]]), z - np.interp(y, [.2, .3, .45], [nk[0][2], nk[1][2], nk[3][2]]))
    shell = green & ~((y > .425) & (d < .165) & (z > .2)); nr = np.interp(y, [.15, .25, .32, .42], [.085, .085, .085, .2]); k = ~shell & (((y > .15) & (y <= .42) & (dn < nr) & (z > .10)) | ((y > .42) & (d < .21))) ; s = np.clip((y - .185) / (.455 - .185) * 4, 0, 4); i = np.minimum(np.floor(s).astype(int), 3); u = s - i; u = u * u * (3 - 2 * u); ids = [1, 2, 3, 4, 5]
    for n in np.where(k)[0]: W[n] = 0; W[n, ids[i[n]]] += 1 - u[n]; W[n, ids[i[n] + 1]] += u[n]
    fx[k, 1] = 2 / 16
    ht = k & red; b = smoothstep(.155 - .05, .155, (m.W[:, 1] - hd[1])) * ht; W[ht] = 0; W[ht, N['hat0']] = (1 - b)[ht]; W[ht, N['hat1']] = b[ht]; fx[ht, 1] = 3 / 16
    for nme, v in names.items():
        r = np.hypot(x - v[0], z - v[2]); w = (1 - smoothstep(.09, .215, y)) * (1 - smoothstep(.105, .135, r)) * ~shell * ~k; W[w > 0, 1] = 1 - w[w > 0]; W[w > 0, N[nme]] = w[w > 0]; fx[w > .5, 1] = 4 / 16
    tl = smoothstep(-.325, -.38, z) * (y > .15) * (y < .32) * ~green; W[tl > 0, 1] = 1 - tl[tl > 0]; W[tl > 0, N['tail']] = tl[tl > 0]
    X, U, Fw = frame(-37, 7.3); X0, _, _ = frame(-37); o = X0 * .193 + np.array([0, .520, 0]) + Fw * .30
    R.B_tip += [('hat', list(hd + [-.01, .2, -.06])), ('head', list(hd + [0, .12, 0])), ('tail', [0, .28, -.5])] + [(n_, [v[0], 0, v[2]]) for n_, v in names.items()]
    fx[~k & (fx[:, 1] == 1 / 16) & ~(vote(green, 1) | (y > .33)), 1] = 5 / 16   # belly: no gold light there
    sh = ~k & (fx[:, 1] == 1 / 16); print('shell', sh.sum(), 'head and neck', k.sum(), 'hat', ht.sum())
    calm(m, eyes(m, o, [[-.0745, 0, .0285, .0358], [.0745, 0, .0285, .0358]], -37, 7.3), frame(-37, 7.3)[2])
    f = face(m, o, [[-.0745, 0, .0285, .0358], [.0745, 0, .0285, .0358]], [-.007, -.0475, .054, .0155], -37, 7.3, ring=1.34)
    sp = [q([-.24, .38, .05]), q([.24, .38, .05])]; return B, W, fx, dict(H=.735, face=f, rough=.8, spiral=[[round(float(v), 4) for v in p] for p in sp])
