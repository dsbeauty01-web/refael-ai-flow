"""[round 3] does TODAY's hair still fit the new skin?  python3 haircheck.py  (needs $W/head/nfu = novafilm/unpack.mjs of nova-film.glb, and m/nova)"""
import sys, os, numpy as np
os.environ['NF'] = '/dev/shm/nw/head/nfu'; sys.path.insert(0, '/home/claude/refael-ai-flow/tools/n3d/novafilm'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import g, sculpt
from scipy.spatial import cKDTree
M = sculpt.Model('/dev/shm/nw/head/m/nova', ['Face', 'FaceParts']); C = np.load(os.path.dirname(os.path.abspath(__file__)) + '/wrap.npz'); X1 = M.Pw + C['dX'].astype(float)
for mesh in ('Hair', 'Tail'):
    H = g.skin(mesh); res = {}
    for nm, X in (('today', M.Pw), ('new', X1)):
        N = M.wnormals(X); d, j = cKDTree(X).query(H); sd = ((H - X[j]) * N[j]).sum(1); res[nm] = (d, sd, j)
    near = res['today'][0] < .012; d0, s0, j0 = res['today']; d1, s1, j1 = res['new']; moved = np.linalg.norm((X1 - M.Pw)[j0], axis=1)
    print('%-5s points %5d, within 12 mm of the skin %5d | under the skin: today %4d, new %4d (newly under: %d, deepest new mm %.1f) | more than 3 mm further from the skin than today: %d (worst extra gap mm %.1f) | skin under these hair points moved: mean %.2f mm, worst %.2f' % (mesh, len(H), near.sum(), (s0[near] < -.0003).sum(), (s1[near] < -.0003).sum(), ((s1 < -.0003) & (s0 >= -.0003) & near).sum(), (-s1[near].min() * 1e3 if near.any() else 0), ((d1 - d0 > .003) & near).sum(), ((d1 - d0)[near].max() * 1e3 if near.any() else 0), (moved[near].mean() * 1e3 if near.any() else 0), (moved[near].max() * 1e3 if near.any() else 0)))
