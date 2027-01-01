# KLIK (lane n61): hard parts on bones; only the grey tubes (neck, arms, legs) bend
from rig import *
def rig(m):
    W0 = m.W; x, y, z = W0.T; B = [('root', -1, [0, 0, 0]), ('body', 0, [0, .27, 0]), ('head', 1, [0, .56, 0]), ('aer0', 2, [0, .845, 0]), ('aer1', 3, [.022, .90, 0]), ('dial', 1, [0, .417, .11])]; N = {b[0]: i for i, b in enumerate(B)}
    for s, k in ((1, 'L'), (-1, 'R')): B += [('sh' + k, 1, [s * .172, .50, 0]), ('el' + k, len(B), [s * .222, .435, 0]), ('ha' + k, len(B) + 1, [s * .262, .365, 0])]
    B += [('ftL', 0, [.093, .164, 0]), ('ftR', 0, [-.093, .164, 0])]; N = {b[0]: i for i, b in enumerate(B)}; W = np.zeros((m.nw, len(B))); fx = np.zeros((m.nw, 2)); part = np.ones(m.nw)
    W[:, N['body']] = 1; W[:, N['body']] = smoothstep(.172, .262, y); lo = y < .30; ft = np.where(x > 0, N['ftL'], N['ftR']); r = np.arange(m.nw)
    armz = (abs(x) > .168) & (y < .545) & (y > .18)
    W[r[lo & ~armz], ft[lo & ~armz]] = 1 - W[lo & ~armz, N['body']]; W[~lo, N['body']] = 1; part[(y < .2) & ~armz] = np.where(x[(y < .2) & ~armz] > 0, 6, 7)
    # head over the neck gap, and the spring on top
    h = smoothstep(.552, .569, y); k = y > .55; W[k] = 0; W[k, N['body']] = 1 - h[k]; W[k, N['head']] = h[k]; part[y > .56] = 2
    a = (y > .846); t = np.clip((y - .846) / .12, 0, 1); w = np.c_[1 - smoothstep(.0, .3, t), np.zeros_like(t), np.zeros_like(t)]; w[:, 2] = smoothstep(.35, .7, t); w[:, 1] = 1 - w[:, 0] - w[:, 2]; W[a] = 0
    for i, n in enumerate(('head', 'aer0', 'aer1')): W[a, N[n]] = w[a, i]
    part[a] = 8
    # the dial: a round plate that stands out of the chest
    d = np.hypot(x, y - .417); q = (d < .0735) & (z > .118) & (y < .55); W[q] = 0; W[q, N['dial']] = 1; part[q] = 3; fx[q, 0] = (np.arctan2(y[q] - .417, x[q]) / 2 / np.pi) % 1
    for s, K in ((1, 'L'), (-1, 'R')):
        P = np.array([[s * .172, .50, 0], [s * .222, .435, 0], [s * .262, .365, 0], [s * .305, .27, 0]]); ball = np.linalg.norm(W0 - P[0], axis=1); u = s * x
        arm = armz & (s * x > 0) & ((ball < .047) | (u > .182)); best = np.full(m.nw, 9.); tt = np.zeros(m.nw); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
        for i in range(3): ab = P[i + 1] - P[i]; v = np.clip((W0 - P[i]) @ ab / (ab @ ab), 0, 1); e = np.linalg.norm(W0 - P[i] - v[:, None] * ab, axis=1); g = e < best; best[g] = e[g]; tt[g] = L[i] + v[g] * (L[i + 1] - L[i])
        e1 = smoothstep(L[1] - .024, L[1] + .024, tt); e2 = smoothstep(L[2] - .016, L[2] - .004, tt); W[arm] = 0; W[arm, N['sh' + K]] = 1 - e1[arm]; W[arm, N['el' + K]] = (e1 * (1 - e2))[arm]; W[arm, N['ha' + K]] = (e1 * e2)[arm]; part[arm] = 4 if s > 0 else 5; fx[arm, 0] = (tt / L[-1])[arm]
        rim = arm & (u < .168) ; print(K, arm.sum(), 'arm points')
    fx[:, 1] = part / 16
    calm(m, (abs(x) < .150) & (abs(y - .696) < .088) & (z > .08), n=120)
    f = dict(o=[0, .696, 0], x=[1, 0, 0], u=[0, 1, 0], f=[0, 0, 1], eyes=[[-.080, .002, .038, .038], [.080, .002, .038, .038]], skin=[[[0, 0, 0]] * 4] * 2, ez=[.14, .14], mouth=[0, -.040, .024, .012], glass=[.157, .0975, .062])
    global B_tip; import rig as R; R.B_tip += [('sh' + K, [0, 0, 0]) for K in ()]; R.B_tip += [('haL', [.305, .27, 0]), ('haR', [-.305, .27, 0]), ('aer', [.065, .965, 0])]
    return B, W, fx, dict(H=1.0, face=f, rough=.45)
