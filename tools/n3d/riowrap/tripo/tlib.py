"""RIOWRAP, bought head (run B): small tools. The raw head lies OUTSIDE the repo ($TRIPO, default /home/claude/wrapbig/tripo/rio-tripo-200k.glb): it is the owner's paid asset and must not be committed."""
import numpy as np, os, json, trimesh
from PIL import Image
from scipy import ndimage
TRIPO = os.environ.get('TRIPO', '/home/claude/wrapbig/tripo/rio-tripo-200k.glb')
nm = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def load():
    """points, triangles, a colour for every point (from the base colour picture, as plain 0..1 numbers), uv, the picture"""
    sc = trimesh.load(TRIPO, process=False); g = list(sc.geometry.values()) if hasattr(sc, 'geometry') else [sc]; assert len(g) == 1, len(g); m = g[0]
    T = sc.graph.get(sc.graph.nodes_geometry[0])[0] if hasattr(sc, 'graph') else np.eye(4); V = np.asarray(m.vertices, float) @ T[:3, :3].T + T[:3, 3]; F = np.asarray(m.faces, int); uv = np.asarray(m.visual.uv, float)
    tex = np.asarray(m.visual.material.baseColorTexture.convert('RGB'), float) / 255; h, w = tex.shape[:2]; x = np.clip((uv[:, 0] % 1) * w, 0, w - 1).astype(int); y = np.clip((1 - uv[:, 1] % 1) * h, 0, h - 1).astype(int)
    return V, F, tex[y, x], uv, tex
def vnormals(V, F):
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, F[:, k], fn)
    return nm(N)
def dense(V, F, C, k=3):
    b = np.array([(i / k, j / k, 1 - i / k - j / k) for i in range(k + 1) for j in range(k + 1 - i)]); return np.einsum('bk,fkc->fbc', b, V[F]).reshape(-1, 3), np.einsum('bk,fkc->fbc', b, C[F]).reshape(-1, 3)
def flat(P, C, R, s, tx, ty, size):
    """a flat look along -z after turning by R: nearest point wins. Returns picture and depth (in the turned space)"""
    W, H = size; Q = P @ R.T; x = np.round(tx + s * Q[:, 0]).astype(int); y = np.round(ty - s * Q[:, 1]).astype(int); ok = (x >= 0) & (x < W) & (y >= 0) & (y < H); i = y[ok] * W + x[ok]; z = Q[ok, 2]; o = np.argsort(z)
    zb = np.full(W * H, -9.); zb[i[o]] = z[o]; img = np.full((W * H, 3), .5); img[i[o]] = C[ok][o]; zb = zb.reshape(H, W); img = img.reshape(H, W, 3); m = zb > -8
    for _ in range(2):
        d = ndimage.maximum_filter(zb, 3); hole = ~m & (d > -8)
        for k in range(3): img[..., k][hole] = ndimage.maximum_filter(np.where(m, img[..., k], 0), 3)[hole]
        zb[hole] = d[hole]; m |= hole
    return (np.clip(img, 0, 1) * 255).astype(np.uint8), zb
def roty(a): a = np.radians(a); return np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
