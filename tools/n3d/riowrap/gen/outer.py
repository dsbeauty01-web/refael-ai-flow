"""RIOWRAP step 1: only the OUTER skin of a generated volume. TripoSG leaves hollow pockets and thin double walls inside the head; they show as ripples.
The outside is the part of "outside the surface" that reaches the edge of the volume through openings wider than ~2*R cells; everything else is filled.
python outer.py VOL.npy OUT.glb [R=2]"""
import sys, numpy as np, trimesh
from scipy import ndimage
from skimage import measure
V = np.load(sys.argv[1]).astype(np.float32); n = V.shape[0]; R = int(sys.argv[3]) if len(sys.argv) > 3 else 2; B = 1.005
out = V > 0; er = ndimage.binary_erosion(out, iterations=R, border_value=1); lab, k = ndimage.label(er); edge = np.unique(np.r_[lab[0].ravel(), lab[-1].ravel(), lab[:, 0].ravel(), lab[:, -1].ravel(), lab[:, :, 0].ravel(), lab[:, :, -1].ravel()]); edge = edge[edge > 0]
reach = np.isin(lab, edge); reach = ndimage.binary_dilation(reach, iterations=R + 1) & out; filled = out & ~reach; print('cells outside the surface', int(out.sum()), 'of them hidden pockets, now filled', int(filled.sum()))
W = V.copy(); W[filled] = -np.minimum(np.abs(V[filled]), 1.0) - .05
v, f, _, _ = measure.marching_cubes(W, 0); v = v / (n - 1) * 2 * B - B; m = trimesh.Trimesh(v, f[:, ::-1]); m.export(sys.argv[2]); print('mesh', len(v), len(f))
