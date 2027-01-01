"""RIOWRAP, bought head: python3 tryt.py NAME : only the hair again on the wrapped head that buildt.py left in $W/mt (20 s), then shott.py."""
import sys, os, json, subprocess, numpy as np
H_ = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(H_); sys.path[:0] = [H_, UP, os.path.join(UP, '../riohead')]
W = os.environ.get('W', '/dev/shm/wrap/'); d = W + 'mt'; g = W + 'tripoR'
from geo import *; import head as RH, wrap1 as wrap, hairt
H = RH.Head(d); hj = json.load(open(d + '/head.json')); F = H.m['Face']; F['P'] = np.fromfile(d + '/Face.wrap.pos.f32', np.float32).reshape(-1, 3).astype(float); H.pts = {k: np.array(v) for k, v in hj['pts'].items()}; c = hj['cam']
F['T'] = F['T']; G = wrap.gen_load(g); Nf = normals(F['P'], H.I, H.iv); HR, info = hairt.build(H, G, g, Nf, c)
for n in ('Hair', 'HairMid', 'HairFar', 'Wisps'): save(d, n, **HR[n])
r = subprocess.run(['node', UP + '/io.mjs', 'write', os.path.join(UP, '../../../public/n3d/puppet/rio-star.glb'), d, W + 'root/public/n3d/puppet/rio-wrap-t.glb'], capture_output=True, text=True); print(r.stdout.strip().splitlines()[-1][:330], r.stderr[-300:])
subprocess.run([sys.executable, H_ + '/shott.py', sys.argv[1]])
