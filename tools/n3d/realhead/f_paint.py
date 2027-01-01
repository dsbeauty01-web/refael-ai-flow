"""Step f: the skin picture on the new net: the generated head's own colours everywhere, the approved picture itself laid on top where it shows the skin from the front; lashes, hair and eyes are taken out and the skin under them is filled softly.
-> $W/rh/skin.png, $W/rh/uv.npz (new uv, points doubled at the seams). env PICW = how much of the picture (1)"""
from rc import *
z = np.load(RH+'surf.npz'); m = np.load(RH+'mesh.npz'); S = int(os.environ.get('RES', 2048)); ar = m['area']; r = m['rr']; P0, F, part, N0 = m['P'], m['F'], m['part'], m['N']; L_ = Pic()
ys, xs = np.where(ar); cx, cy = (xs.min()+xs.max())/2, (ys.min()+ys.max())/2; hw = max(np.ptp(xs), np.ptp(ys))/2*1.012; g2uv = lambda g: np.stack([(g[:, 0]-cx)/hw/2+.5, (g[:, 1]-cy)/hw/2+.5], 1); print('texel mm', (r[int(cy), int(cx)]*2*AMAX/NG*2*hw/S*1e3).round(3))
lin = lambda c: np.where(c < .04045, c/12.92, ((np.maximum(c, 0)+.055)/1.055)**2.4); srgb = lambda c: np.where(c < .0031308, c*12.92, 1.055*np.maximum(c, 1e-9)**(1/2.4)-.055)
def fill(img, w):          # soft filling from what is known (push and pull)
    I = [img*w[..., None]]; A = [w.astype(np.float32)]
    while min(A[-1].shape) > 4:
        a = cv2.pyrDown(A[-1]); i = cv2.pyrDown(I[-1]); I.append(i); A.append(a)
    o = I[-1]/np.maximum(A[-1], 1e-6)[..., None]
    for i, a in zip(I[-2::-1], A[-2::-1]):
        u = cv2.pyrUp(o, dstsize=(a.shape[1], a.shape[0])); k = np.clip(a*1., 0, 1)[..., None]; o = i/np.maximum(a, 1e-6)[..., None]*k+u*(1-k)
    return o
# 1. the generated head's colours on the map
c = np.nan_to_num(z['c']).astype(np.float32); kn = z['known']&~ndi.binary_dilation(z['eyeM'], iterations=2); hue = cv2.cvtColor(c, cv2.COLOR_RGB2HSV); kn &= hue[..., 2] > .33; brow = (hue[..., 0] > 300)&(hue[..., 1] > .5); yy, xx = np.mgrid[0:S, 0:S]; g = np.stack([((xx.ravel()+.5)/S-.5)*2*hw+cx, ((yy.ravel()+.5)/S-.5)*2*hw+cy], 1)
knf = ndi.binary_erosion(kn, iterations=2).astype(np.float32); base = fill(c, knf); ba = samp(base, g).reshape(S, S, 3).astype(np.float32)
# 2. the picture
X = C+m2d(g2m(g))*samp(r, g)[:, None]; Ns = samp(m['Nm'], g); vd = CAMP-X; vd /= np.linalg.norm(vd, axis=1)[:, None]; fa = (Ns*vd).sum(1)/np.maximum(np.linalg.norm(Ns, axis=1), 1e-9); q = L_.v2p(cam(X)); PIC = np.asarray(Image.open(sys.argv[1]).convert('RGB'), np.float32)/255; K = 3; big = cv2.resize(PIC, None, fx=K, fy=K, interpolation=cv2.INTER_LANCZOS4); big = np.clip(big+.35*(big-cv2.GaussianBlur(big, (0, 0), 2.2)), 0, 1)
h_ = cv2.cvtColor(cv2.GaussianBlur(PIC, (0, 0), .8), cv2.COLOR_RGB2HSV); H_ = (h_[..., 0]+180) % 360-180; lum = PIC@np.array([.3, .59, .11]); brs = np.zeros(PIC.shape[:2], np.uint8); LP = L_.m['LP']
for b in ([70,63,105,66,107,55,65,52,53,46], [300,293,334,296,336,285,295,282,283,276]): cv2.fillConvexPoly(brs, cv2.convexHull(LP[b].astype(np.int32)), 1)
brs = cv2.dilate(brs, np.ones((7, 7), np.uint8)) > 0; lips = np.zeros_like(brs, np.uint8); cv2.fillPoly(lips, [cv2.convexHull(LP[[61, 291, 0, 17, 37, 267, 84, 314, 91, 321, 185, 409]].astype(np.int32))], 1); lips = cv2.dilate(lips, np.ones((7, 7), np.uint8)) > 0
hair = ((H_ < -8)&(h_[..., 1] > .45))&~brs&~lips; hair |= (H_ < -20); hair = ndi.binary_opening(hair, iterations=1); hair = ndi.binary_dilation(hair, iterations=3)
eye = np.zeros_like(lips, np.uint8); [cv2.fillPoly(eye, [np.round(L_.m[k]).astype(np.int32)], 1) for k in ('eyeL', 'eyeR')]; de = ndi.distance_transform_edt(eye == 0); fine = lum-cv2.GaussianBlur(lum.astype(np.float32), (0, 0), 5); lash = (de < 30)&((lum < .36)&(h_[..., 2] < .50)|(fine < -.035)&(h_[..., 2] < .62))&~brs; lash = ndi.binary_dilation(lash, iterations=3)|(de < 4); bg = (PIC[..., 2] > PIC[..., 0]*1.02); ok = ~(hair|lash|ndi.binary_dilation(bg, iterations=4)|(h_[..., 2] < .30)&~brs&~lips)
okb = cv2.resize(ok.astype(np.float32), None, fx=K, fy=K, interpolation=cv2.INTER_LINEAR); okb = np.clip((cv2.GaussianBlur(okb, (0, 0), 2.5)-.5)*2, 0, 1); wp = samp(okb, q*K+.0).reshape(S, S)*np.clip((fa.reshape(S, S)-.36)/.30, 0, 1)*(X[:, 2] > .0).reshape(S, S); inp = ((q[:, 0] > 2)&(q[:, 0] < 1020)&(q[:, 1] > 2)&(q[:, 1] < 640)).reshape(S, S); wp = wp*inp*float(os.environ.get('PICW', 1)); pc = samp(big, q*K).reshape(S, S, 3).astype(np.float32)
# broad tone of the generated colours moved to the picture's, so the sides go on in the same tone
sg = S*.05; bl = lambda a, w: cv2.GaussianBlur((a*w[..., None]).astype(np.float32), (0, 0), sg)+0; wm = (wp > .5).astype(np.float32); den = cv2.GaussianBlur(wm, (0, 0), sg); med = np.median((pc/np.maximum(ba, .05))[wm > 0][::50], axis=0); ra = (bl(pc, wm)+med*bl(ba, np.ones((S, S), np.float32))*.01)/(bl(ba, wm)+bl(ba, np.ones((S, S), np.float32))*.01); print('picture / generated colours', med.round(3)); ba2 = ba*np.clip(ra, .6, 1.5)
# one filling of what neither shows: lids, under the hair line
kng = np.clip(samp(ndi.gaussian_filter(knf, 1.), g).reshape(S, S)*1.4-.2, 0, 1)
known = np.clip(wp+kng*(1-wp), 0, 1); mix = (pc*wp[..., None]+ba2*(kng*(1-wp))[..., None])/np.maximum(known, 1e-4)[..., None]; out = fill(mix.astype(np.float32), (known*(known > .6)).astype(np.float32)); kk = np.clip((known-.6)/.3, 0, 1)[..., None]; out = mix*kk+out*(1-kk)
# hair line: under the edge of the hair the skin is painted as hair (the generated colours, in the tone of the picture), so no bare strip shows between the locks
hz = ((c[..., 1] < c[..., 0]*.50)&(c[..., 2] > c[..., 1]*1.08)&(c[..., 0] > .1)).astype(np.float32); Xg = C+m2d(g2m(np.stack([x_.ravel()+.5 for x_ in np.meshgrid(np.arange(NG), np.arange(NG))], 1)))*r.ravel()[:, None]; fz = (Xg[:, 1].reshape(NG, NG) > 1.203)&~ndi.binary_dilation(cv2.erode((hz*(Xg[:, 1].reshape(NG, NG) < 1.222)*(np.abs(Xg[:, 0]).reshape(NG, NG) < .062)).astype(np.uint8), np.ones((1, 1))) > 0, iterations=3); hz = hz*fz; hz = ndi.binary_opening(hz > 0, iterations=3).astype(np.float32); hw_ = samp(ndi.gaussian_filter(hz, 1.3), g).reshape(S, S)[..., None]; hc = fill(c, ndi.binary_erosion(hz > 0, iterations=2).astype(np.float32)); hc = samp(hc, g).reshape(S, S, 3)*np.array([1.05, .95, 1.0]); out = out*(1-hw_)+hc*hw_
# the skin round the eyes: what is left of the painted lashes goes; the broad shade of the picture stays (a wide soft mean of the clean skin)
mmt = r[int(cy), int(cx)]*2*AMAX/NG*2*hw/S*1e3; zl = np.zeros((S, S), np.float32); brt = samp(ndi.gaussian_filter(brs.astype(float), 2), q).reshape(S, S)*(X[:, 2] > .03).reshape(S, S)
for k in (0, 1):
    e = g2uv(z['e'+'LR'[k]])*S; im = np.zeros((S, S), np.uint8); cv2.fillPoly(im, [np.round(e).astype(np.int32)], 1); d = ndi.distance_transform_edt(im == 0)*mmt; a = np.arctan2(-(yy-e[:, 1].mean()), (xx-e[:, 0].mean())*(1 if k == 0 else -1)); far_ = 5.0+5.*np.clip(np.sin(a), 0, 1)+4.5*np.clip(np.cos(a), 0, 1)**2+2.5*np.clip(-np.cos(a), 0, 1)**2; zl = np.maximum(zl, 1-sm((d-far_+1.)/4.5).astype(np.float32))
zl *= (1-np.clip(brt*1.6, 0, 1)).astype(np.float32); wk_ = (known*(known > .8)*(1-np.clip(brt*2, 0, 1))).astype(np.float32); sg_ = 3.6/mmt; lo_ = cv2.GaussianBlur((out*wk_[..., None]).astype(np.float32), (0, 0), sg_)/np.maximum(cv2.GaussianBlur(wk_, (0, 0), sg_), 1e-3)[..., None]; kw = np.clip(cv2.GaussianBlur(wk_, (0, 0), sg_)*2.5, 0, 1)[..., None]; kw = kw*kw*(3-2*kw); fl_ = cv2.GaussianBlur(fill(out.astype(np.float32), wk_), (0, 0), sg_*.7); lo_ = lo_*kw+fl_*(1-kw); lo_ = cv2.GaussianBlur(lo_.astype(np.float32), (0, 0), sg_*.5); out = out*(1-zl[..., None])+lo_*zl[..., None]
# the painted dark mouth corners: half as dark (the lips have real corners now, and the paint would travel into the cheek in an O)
ww_ = np.zeros((S, S), np.float32); uvc = g2uv(z['lip'])*S
for p_ in (uvc[0], uvc[-1]): ww_ = np.maximum(ww_, np.exp(-((np.hypot(xx-p_[0]-(2.5/mmt)*np.sign(p_[0]-uvc[:, 0].mean()), yy-p_[1])*mmt/5.6)**4)).astype(np.float32))
bl_ = cv2.GaussianBlur(out.astype(np.float32), (0, 0), 3.2/mmt); HP = int(8.5/mmt); cen_ = [np.round(p_+[np.sign(p_[0]-uvc[:, 0].mean())*1.5/mmt, 0]).astype(int) for p_ in (uvc[0], uvc[-1])]; keepP = [out[c_[1]-HP:c_[1]+HP, c_[0]-HP:c_[0]+HP].copy() for c_ in cen_]; dk = np.clip((bl_-out).mean(2), 0, 1)[..., None]; out = out+ww_[..., None]*(bl_-out)*(dk > 0)*float(os.environ.get('CORN', 1.))
# the hair line of the picture, strand by strand, painted on the skin from the brow up (the locks of the hair stand in front of it)
pz = (sm((X[:, 1]-1.2045)/.006)*sm((.060-np.abs(X[:, 0]))/.010)*np.clip((fa-.30)/.2, 0, 1)*(X[:, 2] > .03)).reshape(S, S, 1)*(1-np.clip(brt*1.6, 0, 1))[..., None]; pz = ndi.gaussian_filter(pz, (2, 2, 0)); out = out*(1-pz)+pc*pz
sd = ndi.distance_transform_edt(~ndi.binary_opening((c[..., 1] < c[..., 0]*.50)&(c[..., 2] > c[..., 1]*1.08)&(c[..., 0] > .08), iterations=3)); sdz = ndi.gaussian_filter((np.exp(-(sd*(r*(2*AMAX/NG)*1e3)/2.6)**1.5)*(~z['eyeM'])*(np.abs(Xg[:, 0]).reshape(NG, NG) > .050)*(Xg[:, 1].reshape(NG, NG) > 1.185)).astype(float), 1.5); sdz = samp(sdz, g).reshape(S, S)[..., None]*.72; out = out*(1-sdz)+np.array([.34, .085, .15])*sdz      # the hair line at the temples grows out of the skin, no hard cut
free_ = (z['known']&(Xg[:, 1].reshape(NG, NG) > 1.196)&(np.abs(Xg[:, 0]).reshape(NG, NG) < .050)&(Xg[:, 2].reshape(NG, NG) > .03)); free_ = ndi.binary_dilation(free_, iterations=4)|((np.abs(Xg[:, 0]).reshape(NG, NG) > .064)&(Xg[:, 1].reshape(NG, NG) > 1.13)&(Xg[:, 1].reshape(NG, NG) < 1.205)&(Xg[:, 2].reshape(NG, NG) > -.02)); ez_ = (np.abs(Xg[:, 0]).reshape(NG, NG) > .066)&(Xg[:, 1].reshape(NG, NG) > 1.13)&(Xg[:, 1].reshape(NG, NG) < 1.193)&(Xg[:, 2].reshape(NG, NG) < .016)&(Xg[:, 2].reshape(NG, NG) > -.02); (free_.astype(np.uint8)+2*ez_.astype(np.uint8)).tofile(RH+'hairfree.u8'); r.astype(np.float32).tofile(RH+'hairfree_r.f32')
# 3. lids: the brown blush of the picture's upper lid, darker to the edge; a rosy thin lower edge
uvE = []
for k in (0, 1):
    e = g2uv(z['e'+'LR'[k]])*S; im = np.zeros((S, S), np.uint8); cv2.fillPoly(im, [np.round(e).astype(np.int32)], 1); d = ndi.distance_transform_edt(im == 0)*(r[int(cy), int(cx)]*2*AMAX/NG*2*hw/S*1e3); a = np.arctan2(-(yy-e[:, 1].mean()), (xx-e[:, 0].mean())*(1 if k == 0 else -1)); upk = sm((np.sin(a)+.25)/.6)
    w = np.exp(-(d/5.)**2)*upk*.55; out = out*(1-w[..., None])+np.array([.76, .45, .335], np.float32)*w[..., None]; w = np.exp(-(d/1.)**2)*upk*.35; out = out*(1-w[..., None])+np.array([.56, .31, .24], np.float32)*w[..., None]; w = np.exp(-(d/.8)**2)*(1-upk)*.45; out = out*(1-w[..., None])+np.array([.62, .36, .30], np.float32)*w[..., None]; out[im > 0] = [.50, .29, .22]
# 4. uv of every point; ears, lips inside and lid rims get their own little places in the corners
n = len(P0); uv = np.zeros((n, 2)); mk = part == 0; uv[mk] = g2uv(m['Q'][:mk.sum()]) if mk.sum() == len(m['Q']) else g2uv(m2g(d2m(P0[mk]-C)))
lipc = lambda ids: uv[ids[0]]
skinmed = np.median(out[int(S*.55):int(S*.75), int(S*.3):int(S*.7)].reshape(-1, 3), 0); P, N, UV, src = P0, N0, uv, np.arange(n)
def patch(x, y, w, h): return np.s_[int(y*S):int((y+h)*S), int(x*S):int((x+w)*S)]
# free corners?
occ = samp(ndi.binary_dilation(ar, iterations=3).astype(float), g).reshape(S, S) > .1; PL = {}
def place(w, h):
    wi, hi = int(w*S), int(h*S); I = np.pad(np.cumsum(np.cumsum(occ, 0), 1), ((1, 0), (1, 0))); s = I[hi:, wi:]-I[:-hi, wi:]-I[hi:, :-wi]+I[:-hi, :-wi]; p = np.argwhere(s == 0); assert len(p), 'no room'; y, x = p[0]; occ[y:y+hi, x:x+wi] = True; return x/S, y/S
import trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
raw = np.load(RH+'raw.npz'); col = np.asarray(Image.open(RH+'tripo_Color.png'), np.float32)/255
for k, nm in enumerate(('earL', 'earR')):
    ids = m[nm]; s = 1 if k == 0 else -1; d = np.array([.62*s, .05, .78]); d /= np.linalg.norm(d); rt = np.cross([0, 1, 0], d); rt /= np.linalg.norm(rt); u_ = np.cross(d, rt); p = P0[ids]; a, b = p@rt, p@u_; w_, h_2 = np.ptp(a), np.ptp(b); ew = .088; eh = ew*h_2/w_; x, y = place(ew+.008, eh+.008); uv[ids, 0] = x+.004+(a-a.min())/w_*ew; uv[ids, 1] = y+.004+(b.max()-b)/h_2*eh
    W_, H_2 = int((ew+.008)*S), int((eh+.008)*S); jj, ii = np.mgrid[0:H_2, 0:W_]; aa = a.min()+((ii+.5)/S-.004)/ew*w_; bb = b.max()-((jj+.5)/S-.004)/eh*h_2; o = aa.ravel()[:, None]*rt+bb.ravel()[:, None]*u_+d*.3; R = RayMeshIntersector(trimesh.Trimesh(raw['Xw'][raw['Fw']].reshape(-1, 3), np.arange(3*len(raw['Fw'])).reshape(-1, 3), process=False)); cc = np.zeros((len(o), 3), np.float32); wk = np.zeros(len(o), np.float32)
    oo = o.copy(); act = np.arange(len(o))
    for it in range(8):      # through strands of hair to the skin of the ear
        loc, ri, ti = R.intersects_location(oo[act], np.tile(-d, (len(act), 1)), multiple_hits=False)
        if not len(ri): break
        tri = raw['Xw'][raw['Fw'][ti]]; t3 = raw['uv'][raw['F'][ti]]; v0, v1, v2 = tri[:, 1]-tri[:, 0], tri[:, 2]-tri[:, 0], loc-tri[:, 0]; d0, d1, d2, d3, d4 = (v0*v0).sum(1), (v0*v1).sum(1), (v1*v1).sum(1), (v2*v0).sum(1), (v2*v1).sum(1); q_ = d0*d2-d1*d1+1e-30; v = (d2*d3-d1*d4)/q_; w = (d0*d4-d1*d3)/q_; cl = tex(col, t3[:, 0]*(1-v-w)[:, None]+t3[:, 1]*v[:, None]+t3[:, 2]*w[:, None]); sk = (cl[:, 1] > cl[:, 0]*.5)&(cl.max(1) > .2); i = act[ri]; cc[i[sk]] = cl[sk]; wk[i[sk]] = 1; oo[i] = loc-d*2e-4; act = i[~sk]
        if not len(act): break
    ci = fill(cc.reshape(H_2, W_, 3), ndi.binary_erosion(wk.reshape(H_2, W_) > 0, iterations=2).astype(np.float32)); x0, y0 = int(round(x*S)), int(round(y*S)); out[y0:y0+H_2, x0:x0+W_] = (ci*np.clip(med, .8, 1.25))[:S-y0, :S-x0]
for nm in ('lipU', 'lipL'):      # inside of the lips: the colour of the lip, darker and redder to the back
    I = m[nm]; w, h = .17, .028; x, y = place(w+.008, h+.008); base_ = tex(out, uv[I[0]]+[0, (-1 if nm == 'lipU' else 1)*.006]); k = I.shape[0]
    for a in range(1, k): uv[I[a], 0] = x+.004+np.linspace(0, 1, I.shape[1])*w; uv[I[a], 1] = y+.004+(a-1)/(k-2)*h
    xx_ = np.clip((np.arange(int((w+.008)*S))/S-.004)/w, 0, 1); rowc = np.stack([np.interp(xx_, np.linspace(0, 1, I.shape[1]), ndi.gaussian_filter1d(base_[:, j], 2)) for j in range(3)], 1); H2 = int((h+.008)*S); t = np.clip((np.arange(H2)/S-.004)/h, 0, 1)[:, None, None]; y0, x0 = int(round(y*S)), int(round(x*S)); out[y0:y0+H2, x0:x0+len(xx_)] = rowc[None]*(1-t)*np.array([.92, .80, .80])+rowc[None]*t*np.array([.42, .16, .16])
dm = []      # the corners of the smile as they are in the picture, kept apart: the page lays them on the skin and takes them away when the mouth gets round
for c_, kp_ in zip(cen_, keepP): x, y = place((2*HP+4)/S, (2*HP+4)/S); x0, y0 = int(round(x*S))+2, int(round(y*S))+2; out[y0:y0+2*HP, x0:x0+2*HP] = kp_; dm += [c_[0]/S, c_[1]/S, (x0+HP)/S, (y0+HP)/S]
json.dump([float(v) for v in dm+[HP/S]], open(RH+'dimple.json', 'w'))
x, y = place(.03, .03); out[patch(x, y, .03, .03)] = [.60, .36, .31]
for k in ('sock0', 'sock1'): uv[m[k]] = [x+.015, y+.015]
for k in ('rim0', 'rim1'): uv[m[k][1:].ravel()] = [x+.015, y+.015]
nk_ = m['neck']
for a in range(1, len(nk_)): uv[nk_[a]] = uv[nk_[0]]
# seams: new points of lips and rims share the edge points with the mask: double them
D2 = []; F = F.copy(); pf = np.array([part[f].max() for f in F])
for nm in ('lipU', 'lipL', 'rim0', 'rim1'):
    e0 = m[nm][0]; b = len(src); src = np.r_[src, e0]; tgt = uv[m[nm][1]].copy() if nm[0] == 'r' else np.c_[uv[m[nm][1], 0], np.full(len(e0), uv[m[nm][1], 1].min())]; uv = np.r_[uv, tgt]; mp = dict(zip(e0.tolist(), range(b, b+len(e0)))); pt = 1 if nm[0] == 'l' else 2; own = set(m[nm][1:].ravel().tolist()); sel = [i for i in np.where(pf == pt)[0] if any(int(v) in own for v in F[i])]
    for i in sel: F[i] = [mp.get(int(v), int(v)) for v in F[i]]
Image.fromarray((np.clip(out, 0, 1)*255+.5).astype(np.uint8)).save(RH+'skin.png'); np.savez(RH+'uv.npz', uv=uv, src=src, F=F, g2uv=np.array([cx, cy, hw])); print('points with seams', len(src)); save(cv2.resize(out, (1100, 1100), interpolation=cv2.INTER_AREA), W+'tmp/f.jpg')
