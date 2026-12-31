"""RIO-HEAD: small geometry tools (arrays of io.mjs, camera of shot.cjs, smooth warps, normals)."""
import numpy as np, json
from scipy.interpolate import RBFInterpolator
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
nm = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
MIR = np.array([-1., 1, 1])

def load(d, name):
    m = json.load(open(d + '/meta.json'))['meshes'][name]; g = lambda e, t=np.float32: np.fromfile(f'{d}/{name}.{e}', t)
    o = dict(P=g('pos.f32').reshape(-1, 3).astype(float), N=g('nor.f32').reshape(-1, 3).astype(float), I=g('idx.u32', np.uint32).reshape(-1, 3).astype(int), names=m['names'], joints=m['joints']); n = len(o['P'])
    for e in ('uv', 'col', 'tan'):
        try: o[e] = g(e + '.f32').reshape(n, -1).astype(float)
        except FileNotFoundError: pass
    jw = g('jw.f32'); o['J'] = jw[:n * 4].reshape(n, 4); o['Wt'] = jw[n * 4:].reshape(n, 4)
    if m['names']:
        o['T'] = g('tpos.f32').reshape(len(m['names']), n, 3).astype(float); o['hasN'] = m['hasTargetNormals']
    return o

def save(d, name, **a):
    for k, v in a.items(): np.asarray(v, np.uint32 if k == 'idx' else np.float32).tofile(f'{d}/{name}.new.{k}.{"u32" if k == "idx" else "f32"}')

def weld(P): return np.unique(np.round(P, 5), axis=0, return_inverse=True)[1].ravel()

def normals(P, I, iv):
    """smooth point normals; points that share a place (seams) share the normal"""
    fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); S = np.zeros((iv.max() + 1, 3))
    for k in range(3): np.add.at(S, iv[I[:, k]], fn)
    return nm(S)[iv]

def loops(I, iv, P):
    J = iv[I]; E = np.vstack([J[:, [0, 1]], J[:, [1, 2]], J[:, [2, 0]]]); u, c = np.unique(np.sort(E, 1), axis=0, return_counts=True); b = u[c == 1]; adj = {}
    for a, bb in b: adj.setdefault(a, []).append(bb); adj.setdefault(bb, []).append(a)
    seen = set(); out = []; first = {}
    for i, w in enumerate(iv): first.setdefault(w, i)
    for s in adj:
        if s in seen: continue
        L = [s]; seen.add(s); cur = s
        while True:
            nx = [x for x in adj[cur] if x not in seen]
            if not nx: break
            cur = nx[0]; seen.add(cur); L.append(cur)
        out.append(np.array([first[w] for w in L]))
    return out

# ---- the camera of shot.cjs
def basis(yaw, pitch, roll):
    a, e, r = np.radians([yaw, pitch, roll]); fw = np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)]); rt = nm(np.cross([0, 1, 0], fw)); u0 = np.cross(fw, rt); up = u0 * np.cos(r) + rt * np.sin(r); return fw, up, np.cross(up, fw)

def project(X, c, w=384, h=406):
    fw, up, right = basis(c.get('yaw', 0), c.get('pitch', 0), c.get('roll', 0)); at = np.array(c['at'], float); d = np.asarray(X, float) - (at + fw * c['dist']); z = -(d @ fw); f = (h / 2) / np.tan(np.radians(c.get('fov', 14)) / 2)
    return np.stack([w / 2 + f * (d @ right) / z, h / 2 - f * (d @ up) / z], -1)

def lift(dU, X, c, h=406):
    """a move in the picture (pixels) as a move in space (metres) in the picture plane, at the depth of X"""
    fw, up, right = basis(c.get('yaw', 0), c.get('pitch', 0), c.get('roll', 0)); at = np.array(c['at'], float); z = -((np.asarray(X, float) - (at + fw * c['dist'])) @ fw); f = (h / 2) / np.tan(np.radians(c.get('fov', 14)) / 2)
    return (dU[:, :1] * right - dU[:, 1:2] * up) * (z / f)[:, None]

def field(X, D, anchors=None, sigma=.03, floor=.35, sym=True):
    """a smooth move of space that takes the points X nearly by D: a weighted mean of the moves (it can never overshoot), fading to nothing away from the marks; sym: the same on both halves of the head"""
    if sym: X = np.vstack([X, X * MIR]); D = np.vstack([D, D * MIR])
    def f(p):
        o = np.empty_like(p)
        for a in range(0, len(p), 20000):
            q = p[a:a + 20000]; w = np.exp(-((q[:, None, :] - X[None]) ** 2).sum(2) / (2 * sigma * sigma)); o[a:a + 20000] = q + (w @ D) / (w.sum(1) + floor)[:, None]
        return o
    return f
