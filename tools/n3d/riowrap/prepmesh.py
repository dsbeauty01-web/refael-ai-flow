"""RIOWRAP: the generated mesh as plain arrays. python prepmesh.py IN.glb OUTDIR  -> full.npz (all parts, cleaned), work.npz (150k triangles for fitting)"""
import sys, numpy as np, trimesh, fast_simplification as fs
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
m = trimesh.load(sys.argv[1], force='mesh', process=False); V = np.asarray(m.vertices, float); F = np.asarray(m.faces)
n = len(V); A = coo_matrix((np.ones(len(F) * 3), (F.ravel(), np.roll(F, 1, 1).ravel())), shape=(n, n)); nc, lab = connected_components(A, directed=False); cnt = np.bincount(lab); print('parts', nc, sorted(cnt)[-6:])
keep = cnt[lab] > 400; fk = keep[F].all(1); F = F[fk]; used = np.unique(F); re = -np.ones(n, int); re[used] = np.arange(len(used)); V = V[used]; F = re[F]; print('kept', len(V), len(F), 'bbox', V.min(0).round(3), V.max(0).round(3))
np.savez(sys.argv[2] + '/full.npz', V=V.astype(np.float32), F=F.astype(np.int32))
v2, f2 = fs.simplify(V.astype(np.float32), F.astype(np.int32), target_count=150000); np.savez(sys.argv[2] + '/work.npz', V=v2, F=f2); print('work', len(v2), len(f2))
