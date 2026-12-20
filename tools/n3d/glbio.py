import json, struct
import numpy as np
from scipy.spatial.transform import Rotation as R

def load(path):
    b = open(path, 'rb').read()
    l = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + l])
    off = 20 + l
    bl = struct.unpack('<I', b[off:off + 4])[0]
    bin_ = bytearray(b[off + 8:off + 8 + bl])
    return j, bin_

def save(path, j, bin_):
    js = json.dumps(j, separators=(',', ':')).encode()
    js += b' ' * ((4 - len(js) % 4) % 4)
    bin_ = bytes(bin_) + b'\0' * ((4 - len(bin_) % 4) % 4)
    total = 12 + 8 + len(js) + 8 + len(bin_)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total))
        f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
        f.write(struct.pack('<II', len(bin_), 0x004E4942)); f.write(bin_)

def node_local(n):
    if 'matrix' in n:
        return np.array(n['matrix'], dtype=float).reshape(4, 4).T
    M = np.eye(4)
    s = n.get('scale', [1, 1, 1]); q = n.get('rotation', [0, 0, 0, 1]); t = n.get('translation', [0, 0, 0])
    M[:3, :3] = R.from_quat(q).as_matrix() @ np.diag(s)
    M[:3, 3] = t
    return M

def world_mats(j):
    parent = {}
    for i, n in enumerate(j['nodes']):
        for c in n.get('children', []):
            parent[c] = i
    W = {}
    def w(i):
        if i in W: return W[i]
        L = node_local(j['nodes'][i])
        W[i] = (w(parent[i]) @ L) if i in parent else L
        return W[i]
    for i in range(len(j['nodes'])): w(i)
    return W, parent

def acc_read(j, bin_, ai):
    a = j['accessors'][ai]; bv = j['bufferViews'][a['bufferView']]
    ncomp = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    dt = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[a['componentType']]
    start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = bv.get('byteStride', 0)
    item = np.dtype(dt).itemsize * ncomp
    if stride and stride != item:
        raw = np.frombuffer(bin_, dtype=np.uint8, count=stride * a['count'], offset=start).reshape(a['count'], stride)[:, :item]
        return np.frombuffer(raw.tobytes(), dtype=dt).reshape(a['count'], ncomp)
    return np.frombuffer(bin_, dtype=dt, count=a['count'] * ncomp, offset=start).reshape(a['count'], ncomp).copy()

def acc_write_inplace(j, bin_, ai, arr):
    a = j['accessors'][ai]; bv = j['bufferViews'][a['bufferView']]
    start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    data = np.ascontiguousarray(arr, dtype=np.float32).tobytes()
    assert not bv.get('byteStride') or bv['byteStride'] == len(data) // a['count']
    bin_[start:start + len(data)] = data
