"""Fast look without filming: the fitted skeleton's picture points against the tracker's points, with the QA's own measures (position, hits, timing). python3 proxy.py WORK/CHAR/mo/NAME.fit.npz [more]
It checks the FIT only (step 2). The real score is round.sh."""
import sys, os, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import qa
KI = None; jit = lambda P: float(np.median(qa.nrm(P[2:, :9] - 2 * P[1:-1, :9] + P[:-2, :9])))
def run(p):
    d = np.load(p); n = os.path.basename(p).split('.')[0]; K = np.load(os.path.join(os.path.dirname(p), n + '.w.npz'))['k'][:len(d['uv'])].astype(np.float64)
    ki = [5, 7, 9, 11, 13, 15, 17, 18, 19, 3, 1, 96, 100, 104, 108, 6, 8, 10, 12, 14, 16, 20, 21, 22, 4, 2, 117, 121, 125, 129, 0]; Kc = K.copy(); Kc[:, ki, :2] = d['uv']; fps = float(d['fps'])
    bf, bc = qa.body(K), qa.body(Kc); Pf, Pc = qa.places(bf, bf), qa.places(bc, bf); e = qa.nrm(Pf - Pc); H = qa.hits(Pf, Pc, fps); sc = [(1. if abs(h[3]) <= 1 else 0.) * min(1., h[4] / .7) for h in H]
    print(f"{p[-40:]:40s} position {e.mean():.3f} sw  hits {len(H)} kept {np.mean([s >= .999 for s in sc]) if H else 0:.2f} size {np.median([h[4] for h in H]) if H else 0:.2f} score {np.mean(sc) if H else 0:.2f}", {qa.JOINTS[j]: round(float(e[:, j].mean()), 3) for j in (2, 3, 9, 10, 11, 12)}, '| hits kept, size:', {qa.JOINTS[j]: (len(v), round(float(np.mean([x[0] >= .999 for x in v])), 2), round(float(np.median([x[1] for x in v])), 2)) for j in (8, 9, 11, 12) for v in [[(s_, h[4]) for h, s_ in zip(H, sc) if h[0] == j]] if v}, '| shake x', round(jit(Pc) / (jit(Pf) + 1e-9), 2))
for p in sys.argv[1:]: run(p)
