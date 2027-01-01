# FRIENDS lane (n61): step 2, bones and face data. python3 rig.py NAME red.glb out.glb
from mesh import *
from scipy.sparse.csgraph import dijkstra
lin = lambda c: [round(float(v), 4) for v in np.where(np.asarray(c) <= .04045, np.asarray(c) / 12.92, ((np.asarray(c) + .055) / 1.055) ** 2.4)]
def frame(yaw, roll=0, pitch=0):   # right, up, forward of a face that looks to +z turned by yaw (towards +x)
    y, r, p = np.radians([yaw, roll, pitch]); f = np.array([np.sin(y) * np.cos(p), np.sin(p), np.cos(y) * np.cos(p)]); x = np.cross([0, 1, 0], f); x /= np.linalg.norm(x); u = np.cross(f, x); return x * np.cos(r) + u * np.sin(r), u * np.cos(r) - x * np.sin(r), f
def face(m, o, eyes, mouth, yaw=0, roll=0, pitch=0, ring=1.28, **more):
    """o: middle of the face; eyes [[x, y, rx, ry], ..] in the face's own flat picture; the skin colour round each eye is read from the model, so a lid has the right colour"""
    X, U, F = frame(yaw, roll, pitch); o = np.asarray(o, float); sk = []; zs = []
    for x, y, rx, ry in eyes:
        c = []
        for a, b in ((0, 1), (0, -1), (-1, 0), (1, 0)): p, q = ray(m, o + X * (x + a * rx * ring) + U * (y + b * ry * ring) + F * 2, -F); c.append(lin(q))
        sk.append(c); p, _ = ray(m, o + X * x + U * y + F * 2, -F); zs.append(round(float((p - o) @ F), 4))
    return dict(o=[round(float(v), 4) for v in o], x=[round(float(v), 5) for v in X], u=[round(float(v), 5) for v in U], f=[round(float(v), 5) for v in F], eyes=eyes, skin=sk, ez=zs, mouth=mouth, **more)
def chain(m, ix, root, bins=14):
    """a limb (its points ix): how far along is every point, and the middle line. root = where it grows from"""
    G = graph(m)[ix][:, ix]; d = np.linalg.norm(m.W[ix] - root, axis=1); s = ix[d < np.quantile(d, .05)]; loc = np.searchsorted(ix, s) if (np.diff(ix) > 0).all() else np.array([np.where(ix == q)[0][0] for q in s]); g = dijkstra(G, indices=loc, min_only=True); g = np.where(np.isfinite(g), g, d); g /= g.max()
    c = np.array([m.W[ix][(g >= a - .5 / bins) & (g <= a + .5 / bins)].mean(0) for a in np.linspace(0, 1, bins + 1)]); c[0] = .5 * (c[0] + root)
    for _ in range(2): c[1:-1] = .25 * c[:-2] + .5 * c[1:-1] + .25 * c[2:]
    # nearest place on the middle line, as a part of its length
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; best = np.full(len(ix), 9.); t = np.zeros(len(ix))
    for i in range(bins): a, b = c[i], c[i + 1]; ab = b - a; u = np.clip(((m.W[ix] - a) @ ab) / (ab @ ab), 0, 1); q = np.linalg.norm(m.W[ix] - a - u[:, None] * ab, axis=1); k = q < best; best[k] = q[k]; t[k] = (L[i] + u[k] * (L[i + 1] - L[i])) / L[-1]
    at = lambda s: np.array([np.interp(s, L / L[-1], c[:, k]) for k in range(3)]); return t, at, L[-1]
def hats(t, n):   # soft weights of n bones along 0..1
    s = np.clip(np.asarray(t) * n - .5, 0, n - 1); k = np.minimum(np.floor(s).astype(int), n - 2) if n > 1 else np.zeros(len(s), int); u = s - k; w = np.zeros((len(s), n)); r = np.arange(len(s))
    if n == 1: w[:, 0] = 1; return w
    u = u * u * (3 - 2 * u); w[r, k] = 1 - u; w[r, k + 1] = u; return w

def calm(m, inside, F=(0, 0, 1), n=60):
    """the painted eye is also cut into the shape as a rim: smooth those points, so a closed lid is round and no old ring shines through"""
    G = graph(m); G.data[:] = 1; d = np.maximum(1, np.asarray(G.sum(1)).ravel()); W0 = m.W.copy()
    for _ in range(n): A = (G @ m.W) / d[:, None]; h = ((A - m.W) @ np.asarray(F))[:, None] * np.asarray(F); m.W[inside] += .6 * h[inside]   # only in depth: seen from the front nothing moves, so picture and face stay on each other
    m.P = m.W[m.w]; N0 = m.N.copy(); smooth(m); k = inside[m.w]; N1 = m.N; m.N = np.where(k[:, None], N1, N0); print('smoothed', inside.sum(), 'points, at most', round(float(np.abs(m.W - W0).max()), 4))
def eyes(m, o, E, yaw=0, roll=0, k=1.45):
    X, U, F = frame(yaw, roll); q = m.W - np.asarray(o); a, b, c = q @ X, q @ U, q @ F; r = np.zeros(m.nw, bool)
    for x, y, rx, ry in E: r |= (np.hypot((a - x) / rx, (b - y) / ry) < k) & (c > 0)
    return r

def nalu(m):
    c0 = np.array([0, .53, 0]); d = np.linalg.norm(m.W - c0, axis=1); C = comps(m, (d > .195) | (m.W[:, 1] < .37)); B = [('root', -1, [0, 0, 0]), ('head', 0, [0, .45, 0])]; W = np.zeros((m.nw, 2 + 4 * 5 + 2)); W[:, 1] = 1; fx = np.zeros((m.nw, 2)); fx[:, 0] = smoothstep(-.19, .19, m.W[:, 0])   # body: t runs across, from her right to her left
    arms = {}
    for c in C[:5]:
        c = np.sort(c); q = m.W[c].mean(0); arms['curl' if q[1] > .6 else ('up' if abs(q[0]) > .2 else 'lo') + ('L' if q[0] > 0 else 'R')] = c
    for i, k in enumerate(['upL', 'upR', 'loL', 'loR']):
        ix = arms[k]; r = m.W[ix][np.argsort(np.linalg.norm(m.W[ix] - c0, axis=1))[:30]].mean(0); t, at, L = chain(m, ix, r); base = len(B); print(k, 'length', round(L, 3), at(0).round(3), at(1).round(3))
        for j in range(5): B.append((k + str(j), 1 if j == 0 else base + j - 1, list(at(j / 5))))
        w = hats(t, 5); a = smoothstep(0, .13, t); W[ix] = 0; W[ix, 1] = 1 - a; W[np.ix_(ix, range(base, base + 5))] = w * a[:, None]; fx[ix, 0] = t; fx[ix, 1] = (i + 1) / 16
        B_tip.append((k, list(np.round(at(1), 4))))
    ix = arms['curl']; r = np.array([0, .70, 0]); t, at, L = chain(m, ix, r); base = len(B); B += [('curl0', 1, list(at(0))), ('curl1', base, list(at(.5)))]; w = hats(t, 2); a = smoothstep(0, .4, t); W[ix] = 0; W[ix, 1] = 1 - a; W[np.ix_(ix, [base, base + 1])] = w * a[:, None]; fx[ix] = np.c_[t, np.full(len(ix), 5 / 16)]
    calm(m, eyes(m, [0, .5247, 0], [[-.0905, 0, .0325, .0525], [.0897, 0, .0325, .0525]]))
    f = face(m, [0, .5247, 0], [[-.0905, 0, .0325, .0525], [.0897, 0, .0325, .0525]], [-.0025, -.0320, .027, .014])
    return B, W, fx, dict(H=.804, face=f, rough=.55)
B_tip = []
def finish(name, m, B, W, fx, ex, out):
    ex.update(name=name, tips={k: [round(float(x), 4) for x in v] for k, v in B_tip}, bmin=[round(float(v), 5) for v in m.P.min(0)], bmax=[round(float(v), 5) for v in m.P.max(0)]); write(out, m, B, W[m.w], fx[m.w], ex)
if __name__ == "__main__":
    sys.modules["rig"] = sys.modules["__main__"]
    import importlib; n, a, b = sys.argv[1:4]; m = load(a); fn = globals().get(n) or getattr(importlib.import_module('rig_' + n), 'rig'); finish(n, m, *fn(m), b)
