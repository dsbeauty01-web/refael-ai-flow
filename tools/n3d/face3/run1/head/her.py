"""loads her dumped arrays (io.mjs dump -> m/nova)"""
import numpy as np,json
D='/dev/shm/nw/head/m/nova/'
meta=json.load(open(D+'meta.json'))
def A(p,e,k): return np.fromfile(f'{D}{p}.{e}',np.float32).reshape(-1,k).astype(float)
def I(p): return np.fromfile(f'{D}{p}.idx.u32',np.uint32).reshape(-1,3).astype(int)
