"""Step a: the generated head (the owner's file, never in the repo) in her own metres, joined points, pieces -> $W/rh/raw.npz. python3 a_load.py HEAD.glb"""
import json, struct, numpy as np, io, sys, os
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
H = os.path.dirname(os.path.abspath(__file__)); W = os.environ.get('W', '/dev/shm/w/') + 'rh/'
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); B = b[28+n:]
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; t = np.dtype({5126: np.float32, 5125: np.uint32, 5123: np.uint16}[a['componentType']]); o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride', k*t.itemsize)
    return np.ndarray((a['count'], k), t, B, o, (s, t.itemsize)).copy()
p = j['meshes'][0]['primitives'][0]; P = acc(p['attributes']['POSITION']).astype(float); N = acc(p['attributes']['NORMAL']).astype(float); uv = acc(p['attributes']['TEXCOORD_0']).astype(float); F = acc(p['indices']).reshape(-1, 3).astype(int)
for i in j['images']:
    v = j['bufferViews'][i['bufferView']]; I = Image.open(io.BytesIO(B[v.get('byteOffset', 0):v.get('byteOffset', 0)+v['byteLength']])).convert('RGB'); print(i['name'][:10], I.size); I.save(W+'tripo_%s.png' % i['name'].split('_')[0])
al = json.load(open(H+'/../face3/run1/align.json')); s, R, t = al['s'], np.array(al['R']), np.array(al['t']); X = s*P@R.T+t; NN = N@R.T
key = np.round(P*1e5).astype(np.int64); _, idx, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); Fw = inv[F]; Xw = X[idx]; nw = len(Xw)
a_ = np.zeros((nw, 3)); np.add.at(a_, inv, NN); NW = a_/np.linalg.norm(a_, axis=1)[:, None]
_, l = connected_components(coo_matrix((np.ones(len(Fw)*2), (np.r_[Fw[:, 0], Fw[:, 1]], np.r_[Fw[:, 1], Fw[:, 2]])), shape=(nw, nw)), directed=False)
c = np.bincount(l[Fw[:, 0]]); o = np.argsort(-c); print('welded', nw, 'comps', len(c))
for k in o[:16]: print(int(c[k]), Xw[l == k].mean(0).round(3).tolist(), np.ptp(Xw[l == k], axis=0).round(3).tolist())
e = np.linalg.norm(Xw[Fw[:, 0]]-Xw[Fw[:, 1]], axis=1); m = (np.linalg.norm(Xw[Fw].mean(1)-[0, 1.155, .07], axis=1) < .05); print('face tris', m.sum(), 'edge mm', np.percentile(e[m]*1e3, [5, 50, 95]).round(2))
np.savez(W+'raw.npz', X=X, N=NN, uv=uv, F=F, inv=inv, Xw=Xw, NW=NW, Fw=Fw, comp=l)
