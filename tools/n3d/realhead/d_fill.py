"""Step d: which directions show true skin, and the soft filling of the rest (lids under the lashes, skin under the hair line, head side under the ears). -> $W/rh/surf.npz : r (metres from C), known, N (fine normals of the generated head), eye and lip curves on the map"""
from rc import *
from scipy.sparse import coo_matrix, diags
import scipy.sparse.linalg as spla
z = np.load(RH+'cast.npz'); gz = np.load(RH+'guide.npz'); r, c, NF, N = z['r'].astype(float), z['c'], z['NF'], z['N']; rg = gz['r'].astype(float); P = Pic(); yy, xx = np.mgrid[0:NG, 0:NG]; m = g2m(np.stack([xx.ravel()+.5, yy.ravel()+.5], 1)); D = m2d(m).reshape(NG, NG, 3); X = C+D*np.nan_to_num(r, nan=.1)[..., None]
R_, G_, B_ = c[..., 0], c[..., 1], c[..., 2]; hair = (G_ < R_*.50)&(B_ > G_*1.08); cloth = ((B_ < R_*.40)&(G_ > R_*.55)&(R_ > .45))|(B_ > R_*1.05); dark = c.max(2) < .30
bad = hair|cloth|dark|np.isnan(r)
# on the front the brows and lips have the colour of hair: below the hair line they are skin
v = cam(X.reshape(-1, 3)).reshape(NG, NG, 2); LV = P.m['LV']; face = np.zeros((900, 900), np.uint8)
BR = [[70,63,105,66,107,55,65,52,53,46], [300,293,334,296,336,285,295,282,283,276]]; [cv2.fillConvexPoly(face, cv2.convexHull(LV[b].astype(np.int32)), 1) for b in BR]; face = cv2.dilate(face, np.ones((9, 9), np.uint8)); cv2.fillPoly(face, [cv2.convexHull(LV[[61, 291, 0, 17, 37, 267, 84, 314, 164, 18, 205, 425]].astype(np.int32))], 1)
front = X[..., 2] > .03; keep = (samp(face.astype(float), v.reshape(-1, 2)).reshape(NG, NG) > .5)&front; bad &= ~keep
bad = ndi.binary_opening(bad, iterations=1)|np.isnan(r); lab, n = ndi.label(bad); s_ = np.bincount(lab.ravel()); bad = (s_ > 60)[lab]&(lab > 0); bad = ndi.binary_dilation(bad, iterations=5)
bad &= ~(keep&~ndi.binary_dilation(np.isnan(r), iterations=3))
# ears: the head side under them is filled (the ears themselves stay pieces of the generated head)
ear = (np.abs(X[..., 0]) > .0735)&(X[..., 1] > 1.10)&(X[..., 1] < 1.215)&(X[..., 2] < .034); ear |= ndi.binary_dilation((np.abs(X[..., 0]) > .0800)&(X[..., 1] > 1.10)&(X[..., 1] < 1.215), iterations=4)
bad |= ear
# eyes: everything inside the lashes is new: from the opening (on the eyeball) to the first clean skin
eyeM = np.zeros((NG, NG), bool); curves = []
for k, e in enumerate(EC):
    q = P.m['eye'+'LR'[k]]; qc = q.mean(0); q = qc+(q-qc)*[1.025, 1.065]; px = P.p2v(q, .5); edge = sphere(px, e, RAD*1.030); mp = d2m(edge-C); gp = m2g(mp); curves.append((gp, np.linalg.norm(edge-C, axis=1), edge)); hole = np.zeros((NG, NG), np.uint8); cv2.fillPoly(hole, [np.round(gp-.5).astype(np.int32)], 1)
    dd = ndi.distance_transform_edt(hole == 0); up = np.linspace(0, 1, 1); a = np.arctan2(-(yy-gp[:, 1].mean()), (xx-gp[:, 0].mean())*(1 if k == 0 else -1)); lim = 13+6*np.clip(np.sin(a), 0, 1)+7*np.clip(np.cos(a), 0, 1)**2; eyeM |= dd < lim; bad |= dd < lim
    print('eye', k, 'opening mm', (np.ptp(edge, axis=0)*1e3).round(1), 'centre', edge.mean(0).round(4))
# the hole in her neck and everything far behind: guided by the template, then smooth
known = ~bad&(np.hypot(*(m.T)).reshape(NG, NG) < .97)
step = 2; K_ = known[::step, ::step]; n = NG//step; rs = r[::step, ::step].copy(); fix = K_.copy(); val = np.where(K_, rs, 0)
for gp, rr, _ in curves:    # the lid edge lies on the eyeball
    i = np.clip(np.round((gp-.5)/step).astype(int), 0, n-1); val[i[:, 1], i[:, 0]] = rr; fix[i[:, 1], i[:, 0]] = True; hole = np.zeros((n, n), np.uint8); cv2.fillPoly(hole, [i.astype(np.int32)], 1)
# thin plate under tension where the skin is not seen
idx = np.arange(n*n).reshape(n, n); ins = np.ones((n, n), bool); e = [(idx[:-1].ravel(), idx[1:].ravel()), (idx[:, :-1].ravel(), idx[:, 1:].ravel())]; a = np.concatenate([e[0][0], e[1][0]]); b = np.concatenate([e[0][1], e[1][1]]); A = coo_matrix((np.ones(2*len(a)), (np.r_[a, b], np.r_[b, a])), shape=(n*n, n*n)).tocsr(); L = diags(np.asarray(A.sum(1)).ravel())-A; fre = np.where(~fix.ravel())[0]; fx = np.where(fix.ravel())[0]
Q = (L@L+.03*L).tocsr(); sol = spla.spsolve(Q[fre][:, fre].tocsc(), -(Q[fre][:, fx]@val.ravel()[fx])); val = val.ravel(); val[fre] = sol; val = val.reshape(n, n)
big = cv2.resize(val.astype(np.float32), (NG, NG), interpolation=cv2.INTER_LINEAR).astype(float); M = np.float32([[step, 0, 0], [0, step, 0]]); big = cv2.warpAffine(val.astype(np.float32), M, (NG, NG), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(float)
w = np.clip(ndi.distance_transform_edt(known)/4, 0, 1); rf = np.where(known, r*w+big*(1-w), big); rf = np.where(np.isnan(rf), big, rf)
# lips: the line from the picture, on the generated surface
lp = P.p2v(P.m['lip']); g0 = None; Xv = v[front&(X[..., 1] < 1.15)]; gi = np.stack([xx[front&(X[..., 1] < 1.15)]+.5, yy[front&(X[..., 1] < 1.15)]+.5], 1); from scipy.spatial import cKDTree; d_, j_ = cKDTree(Xv).query(lp, k=4); ww = 1/(d_+1e-3)**2; ww /= ww.sum(1)[:, None]; lipg = (gi[j_]*ww[:, :, None]).sum(1)
Xf = C+D*rf[..., None]; np.savez(RH+'surf.npz', r=rf, known=known, eyeM=eyeM, NF=NF, N=N, c=c, lip=lipg, eL=curves[0][0], eR=curves[1][0], eL3=curves[0][2], eR3=curves[1][2])
dx = np.gradient(Xf, axis=1); dy = np.gradient(Xf, axis=0); nn = np.cross(dx, -dy); nn = nn/np.linalg.norm(nn, axis=2)[..., None]; sh = (.3+.7*np.clip(nn@np.array([-.3, .4, .87]), 0, 1))[..., None].repeat(3, 2); im = np.concatenate([c*np.where(known, 1, .35)[..., None], sh], 1); im = (np.clip(im, 0, 1)*255).astype(np.uint8).copy()
for off in (0, NG):
    for gp in curves: cv2.polylines(im, [np.round(gp[0]-.5+[off, 0]).astype(np.int32)], True, (255, 0, 0), 1)
    cv2.polylines(im, [np.round(lipg-.5+[off, 0]).astype(np.int32)], False, (0, 0, 255), 1)
q = int(NG*.18); Image.fromarray(np.concatenate([im[q:NG-q, q:NG-q], im[q:NG-q, NG+q:2*NG-q]], 1)).save(W+'tmp/d.jpg', quality=90); ir = P.m['iris']; 
for k in (0, 1): s = sphere(P.p2v(ir[k:k+1, :2], .5), EC[k], RAD)[0]-EC[k]; print('iris looks', np.degrees(np.arctan2(s[0], s[2])).round(1), 'deg to her left,', np.degrees(np.arcsin(s[1]/RAD)).round(1), 'up; radius / ball', (ir[k, 2]*np.hypot(*P.A[0, :2])*.42*AS/900/RAD).round(3))
