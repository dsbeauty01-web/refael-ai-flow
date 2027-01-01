# FRIENDS lane (n61): the owner's own filmed steps, small, for Dottie. Takes two loops (8 beats each) out of live/real.bin, every second picture, columns 0..90 (20 joint turns, hips, ankles, toes). -> live/friends/dottie-moves.bin
import json, numpy as np, os
L = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live'); M = json.load(open(L + '/real.json')); b = np.fromfile(L + '/real.bin', '<i2'); out = []; J = {}; o = 0
for n in ('step', 'step2'): m = M[n]; a = b[m['o']:m['o'] + m['n'] * 109].reshape(-1, 109)[::2, :91]; J[n] = dict(o=o, n=len(a), beats=m['beats']); out.append(a); o += a.size
q = np.concatenate([a.ravel() for a in out]); q.tofile(L + '/friends/dottie-moves.bin'); r = np.concatenate(out)[:, 80:89] / 16000.; J['hip'] = [round(float(v), 4) for v in r[:, :3].mean(0)]; J['ank'] = [round(float(v), 4) for v in np.median(r[:, 3:9], 0)]; J['low'] = round(float(np.percentile(r[:, [4, 7]], 5)), 4); print(J, q.nbytes)
