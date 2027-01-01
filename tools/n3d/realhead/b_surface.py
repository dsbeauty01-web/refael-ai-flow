"""Step b: the skin of the generated head as a map r(direction): measured where the generated head shows skin, filled softly (along the guide = lane n57's face) under hair and lashes. -> $W/rh/surf.npz"""
from rc import *
import trimesh, facelm
from trimesh.ray.ray_pyembree import RayMeshIntersector
raw = np.load(RH+'raw.npz'); Xw, Fw, F, uv = raw['Xw'], raw['Fw'], raw['F'], raw['uv']; col = np.asarray(Image.open(RH+'tripo_Color.png'), np.float32)/255; nrm = np.asarray(Image.open(RH+'tripo_NormalGL.png'), np.float32)/255*2-1
yy, xx = np.mgrid[0:NG, 0:NG]; m = g2m(np.stack([xx.ravel()+.5, yy.ravel()+.5], 1)); D = m2d(m); ins = np.hypot(m[:, 0], m[:, 1]) < 1
def cast(P, F_, D):
    R = RayMeshIntersector(trimesh.Trimesh(P, F_, process=False)); o = np.tile(C, (len(D), 1)); loc, ri, ti = R.intersects_location(o, D, multiple_hits=False); r = np.full(len(D), np.nan); t = np.full(len(D), -1); r[ri] = np.linalg.norm(loc-C, axis=1); t[ri] = ti; return r, t
r, t = cast(Xw, Fw, D)
def bary(P, tri):
    a, b, c = (tri[:, k] for k in range(3)); v0, v1, v2 = b-a, c-a, P-a; d00 = (v0*v0).sum(1); d01 = (v0*v1).sum(1); d11 = (v1*v1).sum(1); d20 = (v2*v0).sum(1); d21 = (v2*v1).sum(1); q = d00*d11-d01*d01; q = np.where(np.abs(q) < 1e-30, 1e-30, q); v = (d11*d20-d01*d21)/q; w = (d00*d21-d01*d20)/q; return np.stack([1-v-w, v, w], 1)
h = t >= 0; X = C+D*np.where(h, r, .1)[:, None]; B = np.zeros((len(D), 3)); B[h] = bary(X[h], Xw[Fw[t[h]]]); uvh = (uv[F[np.maximum(t, 0)]]*B[:, :, None]).sum(1); c = tex(col, uvh); c[~h] = 0
# the fine normal: the normal picture on top of the smooth normals of the file
N = (raw['N'][F[np.maximum(t, 0)]]*B[:, :, None]).sum(1); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
T3 = Xw[Fw]; e1, e2 = T3[:, 1]-T3[:, 0], T3[:, 2]-T3[:, 0]; U = uv[F]; du1, du2 = U[:, 1]-U[:, 0], U[:, 2]-U[:, 0]; det = du1[:, 0]*du2[:, 1]-du2[:, 0]*du1[:, 1]; det = np.where(np.abs(det) < 1e-14, 1e-14, det)[:, None]; Tg = (e1*du2[:, 1:]-e2*du1[:, 1:])/det; Bt = (e2*du1[:, :1]-e1*du2[:, :1])/det
tn = np.maximum(t, 0); Ta = Tg[tn]; Ta -= N*(Ta*N).sum(1)[:, None]; Ta /= np.maximum(np.linalg.norm(Ta, axis=1), 1e-12)[:, None]; Bb = np.cross(N, Ta); Bb *= np.sign((Bb*-Bt[tn]).sum(1))[:, None]; nm = tex(nrm, uvh); NF = Ta*nm[:, :1]+Bb*nm[:, 1:2]+N*nm[:, 2:3]; NF /= np.maximum(np.linalg.norm(NF, axis=1), 1e-9)[:, None]
S = (NG, NG); g = lambda a: a.reshape(S+a.shape[1:]); r0, c, N, NF, X = g(r), g(c), g(N), g(NF), g(X); h = g(h)
np.savez(RH+'cast.npz', r=r0.astype(np.float32), c=c.astype(np.float32), N=N.astype(np.float32), NF=NF.astype(np.float32), t=t.reshape(S))
# template guide
d = RH+'m/f3/'; P = np.fromfile(d+'Face.pos.f32', np.float32).reshape(-1, 3).astype(float); TF = np.fromfile(d+'Face.idx.u32', np.uint32).reshape(-1, 3).astype(int)
rg, tg = cast(P, TF, D); np.savez(RH+'guide.npz', r=g(rg).astype(np.float32), t=tg.reshape(S), P=P, F=TF)
L = np.array([-.3, .4, .87]); sh = lambda n: (.35+.65*np.clip(n@L, 0, 1))[..., None]
save(np.concatenate([c, np.repeat(sh(N), 3, 2), np.repeat(sh(NF), 3, 2), np.repeat(np.clip((r0-g(rg))/.01*.5+.5, 0, 1)[..., None], 3, 2)], 1)[::2, ::2], W+'tmp/b.jpg')
