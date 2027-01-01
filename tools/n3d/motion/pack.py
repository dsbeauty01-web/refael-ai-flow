"""MOTION, last step: NAME.her.npz (retarget) -> live/motion/<char>.bin + .json for the page add-on mods/motion.js. Film speed, nothing stretched, nothing smoothed.
python3 pack.py CHAR WORKDIR name[:label] ...     row = 109 numbers, int16 / 16000 (the same row as real.bin and rio/moves.bin)"""
import sys, json, os, numpy as np
from scipy.spatial.transform import Rotation as R
char, wd = sys.argv[1:3]; OUT = {}; BUF = []; off = 0
for a in sys.argv[3:]:
    n, lab = (a.split(':') + [a.split(':')[0]])[:2]; d = np.load(f'{wd}/mo/{n}.her.npz'); G = d['G'].copy(); G[:, [16, 19]] = d['rf']; N = len(G); q = R.from_matrix(G.reshape(-1, 3, 3)).as_quat().reshape(N, 20, 4)
    for i in range(1, N): m = (q[i] * q[i - 1]).sum(-1) < 0; q[i][m] *= -1
    A = np.concatenate([q.reshape(N, 80), d['root'], d['ank'].reshape(N, 6), d['toe'], d['curl'], d['spread'], d['face'], d['stand']], 1)
    OUT[n] = dict(o=off, n=N, rate=round(float(d['fps']), 4), label=lab); BUF.append(np.round(A * 16000).clip(-32767, 32767).astype('<i2')); off += A.size
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/motion'); os.makedirs(P, exist_ok=True)
b = np.concatenate([x.ravel() for x in BUF]); b.tofile(f'{P}/{char}.bin'); json.dump(OUT, open(f'{P}/{char}.json', 'w'))
import gzip; sec = sum(v['n'] / v['rate'] for v in OUT.values()); print(char, len(OUT), 'clips', round(sec, 1), 's', off * 2 // 1024, 'KB =', round(off * 2 / 1024 / sec, 1), 'KB a second,', round(len(gzip.compress(b.tobytes())) / 1024 / sec, 1), 'KB a second zipped')
