"""Step 0 of a new fit: python3 raw.py IN.glb : her model as plain arrays into $W/head/m/nova (io.mjs dump, with the old skin picture), and the raw Tripo head as plain arrays into $W/head/tripo.npz + tripo_col.png.
The Tripo data stays in the work folder, never in the repo."""
import sys, os, subprocess, shutil, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); W = os.environ.get('W', '/dev/shm/nw/'); WH = W + 'head/'; os.makedirs(WH + 'out', exist_ok=True); IN = sys.argv[1]
shutil.copy(H + '/io.mjs', WH + 'io.mjs'); subprocess.run(['node', WH + 'io.mjs', 'dump', IN, WH + 'm/nova'], check=True, stdout=subprocess.DEVNULL)
import trimesh; g = list(trimesh.load(W + 'raw/nova-face3-tripo.glb', process=False).geometry.values())[0]; uv = np.asarray(g.visual.uv, float)
np.savez(WH + 'tripo.npz', P=np.asarray(g.vertices, float), F=np.asarray(g.faces), uv=np.stack([uv[:, 0], 1 - uv[:, 1]], 1)); g.visual.material.baseColorTexture.convert('RGB').save(WH + 'tripo_col.png'); print('raw: her arrays and the Tripo head (%d points, %d triangles) are in %s' % (len(g.vertices), len(g.faces), WH))
