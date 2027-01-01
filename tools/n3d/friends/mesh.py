# FRIENDS lane (n61): read a reduced model, turn it to face +z with its feet on y = 0, and write it again with bones. Free tools only (numpy, scipy, pillow).
import json, struct, io, sys
import numpy as np
from PIL import Image
CT = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
class M: pass
def load(path, rot=True):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = NC[a['type']]; dt = np.dtype(CT[a['componentType']]); o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 0) or dt.itemsize * c
        return np.ndarray((a['count'], c), dt, B, o, (st, dt.itemsize)).copy()
    p = j['meshes'][0]['primitives'][0]; m = M(); m.P = acc(p['attributes']['POSITION']).astype(float); m.N = acc(p['attributes']['NORMAL']).astype(float) if 'NORMAL' in p['attributes'] else None; m.UV = acc(p['attributes']['TEXCOORD_0']).astype(float); m.I = acc(p['indices']).reshape(-1, 3).astype(int)
    def img(t): s = j['images'][j['textures'][t['index']]['source']]; v = j['bufferViews'][s['bufferView']]; return B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
    mt = j['materials'][0]; m.col = img(mt['pbrMetallicRoughness']['baseColorTexture']); m.nrm = img(mt['normalTexture']); m.mr = img(mt['pbrMetallicRoughness']['metallicRoughnessTexture'])
    R = np.array([[0, 0, -1], [0, 1, 0], [1, 0, 0]], float) if rot else np.eye(3); m.P = m.P @ R.T
    if m.N is not None: m.N = m.N @ R.T
    m.y0 = m.P[:, 1].min(); m.P[:, 1] -= m.y0
    if m.N is None: smooth(m)
    # one number per PLACE (points that lie on each other at a picture seam share it)
    _, m.w = np.unique(np.round(m.P, 5), axis=0, return_inverse=True); m.w = m.w.reshape(-1); m.nw = m.w.max() + 1; m.W = np.zeros((m.nw, 3)); m.W[m.w] = m.P; E = m.w[m.I]; E = np.vstack([E[:, [0, 1]], E[:, [1, 2]], E[:, [2, 0]]]); m.E = np.unique(np.sort(E, 1), axis=0)
    return m
def smooth(m):
    f = np.cross(m.P[m.I[:, 1]] - m.P[m.I[:, 0]], m.P[m.I[:, 2]] - m.P[m.I[:, 0]]); k = np.unique(np.round(m.P, 5), axis=0, return_inverse=True)[1].reshape(-1); a = np.zeros((k.max() + 1, 3)); [np.add.at(a, k[m.I[:, i]], f) for i in range(3)]; n = a[k]; m.N = n / np.maximum(1e-9, np.linalg.norm(n, axis=1, keepdims=True))
def graph(m):
    from scipy.sparse import coo_matrix
    d = np.linalg.norm(m.W[m.E[:, 0]] - m.W[m.E[:, 1]], axis=1) + 1e-9; return coo_matrix((np.r_[d, d], (np.r_[m.E[:, 0], m.E[:, 1]], np.r_[m.E[:, 1], m.E[:, 0]])), shape=(m.nw, m.nw)).tocsr()
def comps(m, mask):
    from scipy.sparse.csgraph import connected_components
    G = graph(m); ix = np.where(mask)[0]; n, l = connected_components(G[ix][:, ix], directed=False); out = [ix[l == i] for i in range(n)]; return sorted(out, key=len, reverse=True)
def ray(m, o, d):   # first hit from o along d -> (point, colour 0..1)
    o = np.asarray(o, float); d = np.asarray(d, float); A, Bb, C = m.P[m.I[:, 0]], m.P[m.I[:, 1]], m.P[m.I[:, 2]]; e1, e2 = Bb - A, C - A; h = np.cross(d, e2); a = (e1 * h).sum(1); a = np.where(abs(a) < 1e-12, 1e-12, a); s = o - A; u = (s * h).sum(1) / a; q = np.cross(s, e1); v = (q @ d) / a; t = (e2 * q).sum(1) / a; ok = (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6)
    if not ok.any(): return None, None
    i = np.where(ok)[0][np.argmin(t[ok])]; uv = (1 - u[i] - v[i]) * m.UV[m.I[i, 0]] + u[i] * m.UV[m.I[i, 1]] + v[i] * m.UV[m.I[i, 2]]
    if not hasattr(m, 'px'): m.px = np.asarray(Image.open(io.BytesIO(m.col)).convert('RGB')).astype(float) / 255
    H, W = m.px.shape[:2]; x, y = int(uv[0] % 1 * W), int(uv[1] % 1 * H); return o + d * t[i], np.median(m.px[max(0, y - 2):y + 3, max(0, x - 2):x + 3].reshape(-1, 3), axis=0)
def smoothstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def write(path, m, bones, W, fx, extras, normal=True):
    """bones: [(name, parent index or -1, [x, y, z] in the model)], W: (points, bones), fx: (points, 2) in 0..1"""
    W = np.asarray(W, float); ix = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, ix, 1); w = np.where(w < .004, 0, w); w /= w.sum(1, keepdims=True); ix = np.where(w > 0, ix, 0)
    buf = bytearray(); bv = []; ac = []
    def add(a, t, target=None, mm=False):
        while len(buf) % 4: buf.append(0)
        a = np.ascontiguousarray(a); bv.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': a.nbytes, **({'target': target} if target else {})}); buf.extend(a.tobytes()); e = {'bufferView': len(bv) - 1, 'componentType': {np.dtype(v): k for k, v in CT.items()}[a.dtype], 'count': len(a), 'type': t}
        if mm: e['min'] = a.min(0).tolist(); e['max'] = a.max(0).tolist()
        ac.append(e); return len(ac) - 1
    def pic(b):
        while len(buf) % 4: buf.append(0)
        bv.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(b)}); buf.extend(b); return len(bv) - 1
    at = {'POSITION': add(m.P.astype(np.float32), 'VEC3', 34962, True), 'NORMAL': add(m.N.astype(np.float32), 'VEC3', 34962), 'TEXCOORD_0': add(m.UV.astype(np.float32), 'VEC2', 34962), 'JOINTS_0': add(ix.astype(np.uint16), 'VEC4', 34962), 'WEIGHTS_0': add(w.astype(np.float32), 'VEC4', 34962), '_FX': add(np.clip(fx, 0, 1).astype(np.float32), 'VEC2', 34962)}
    ii = add(m.I.astype(np.uint32).reshape(-1), 'SCALAR', 34963); ib = np.tile(np.eye(4), (len(bones), 1, 1))
    for i, b in enumerate(bones): ib[i, :3, 3] = -np.asarray(b[2])
    ibm = add(ib.transpose(0, 2, 1).reshape(-1, 16).astype(np.float32), 'MAT4'); nodes = [{'name': 'friend', 'mesh': 0, 'skin': 0}]
    for i, (n, p, o) in enumerate(bones): q = np.asarray(o, float) - (np.asarray(bones[p][2]) if p >= 0 else 0); nodes.append({'name': n, 'translation': [round(float(v), 5) for v in q], **({'children': [k + 1 for k, b in enumerate(bones) if b[1] == i]} if any(b[1] == i for b in bones) else {})})
    im = [{'bufferView': pic(m.col), 'mimeType': 'image/jpeg'}, {'bufferView': pic(m.nrm), 'mimeType': 'image/jpeg'}]
    j = {'asset': {'version': '2.0', 'generator': 'refael-ai-flow tools/n3d/friends'}, 'scene': 0, 'scenes': [{'nodes': [0] + [i + 1 for i, b in enumerate(bones) if b[1] < 0], 'extras': extras}], 'nodes': nodes, 'skins': [{'joints': list(range(1, len(bones) + 1)), 'inverseBindMatrices': ibm}], 'meshes': [{'primitives': [{'attributes': at, 'indices': ii, 'material': 0}]}],
         'materials': [{'name': 'friend', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': extras.get('rough', .7)}, **({'normalTexture': {'index': 1}} if normal else {})}], 'textures': [{'source': 0, 'sampler': 0}, {'source': 1, 'sampler': 0}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987}], 'images': im, 'accessors': ac, 'bufferViews': bv}
    while len(buf) % 4: buf.append(0)
    j['buffers'] = [{'byteLength': len(buf)}]; js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(buf)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(buf), 0x004E4942) + bytes(buf))
    print(path, len(m.P), 'points', len(m.I), 'triangles', len(bones), 'bones')
