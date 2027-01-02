"""Clothes of New Nova, changed by hand on her own meshes: longer sleeves, high-top shoes, hem above the ankle; charcoal fleece with a clear lilac stripe, purple denim with worn seams and warm thread, a printed scarf, small pins instead of one big star."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as DT, map_coordinates as MC
import scipy.sparse as sp, scipy.sparse.csgraph as cg
rng = np.random.default_rng(5); ss = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1)); nrm = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
L = lambda D, n, t='f4', c=3: np.fromfile(f'{D}/{n}', t).reshape(-1, c)
def parts(P, F):
    k = np.unique(np.round(P*2e4).astype(int), axis=0, return_inverse=True)[1].ravel(); n = k.max()+1; e = np.vstack([k[F[:, [0, 1]]], k[F[:, [1, 2]]]]); _, l = cg.connected_components(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), False); return k, l[k]
def normals(P0, N0, P1, F, k):
    """turn her own (smooth) normals the way the surface turned"""
    def fn(P): n = np.cross(P[F[:, 1]]-P[F[:, 0]], P[F[:, 2]]-P[F[:, 0]]); a = np.zeros((k.max()+1, 3)); [np.add.at(a, k[F[:, c]], n) for c in range(3)]; return nrm(a)[k]
    a, b = fn(P0), fn(P1); s = np.sign((a*N0).sum(1, keepdims=True)); return nrm(N0+(b-a)*np.where(s == 0, 1, s))
def raster(UV, F, vals, S):
    """vals (n, c) spread over the picture S x S by the uv net"""
    out = np.full((S, S, vals.shape[1]), np.nan, 'f4'); p = UV*S-.5
    for f in F:
        a = p[f]; lo = np.maximum(np.floor(a.min(0)).astype(int)-1, 0); hi = np.minimum(np.ceil(a.max(0)).astype(int)+1, S-1)
        if (hi < lo).any(): continue
        d = (a[1, 1]-a[2, 1])*(a[0, 0]-a[2, 0])+(a[2, 0]-a[1, 0])*(a[0, 1]-a[2, 1])
        if abs(d) < 1e-9: continue
        x, y = np.meshgrid(np.arange(lo[0], hi[0]+1), np.arange(lo[1], hi[1]+1)); u = ((a[1, 1]-a[2, 1])*(x-a[2, 0])+(a[2, 0]-a[1, 0])*(y-a[2, 1]))/d; v = ((a[2, 1]-a[0, 1])*(x-a[2, 0])+(a[0, 0]-a[2, 0])*(y-a[2, 1]))/d; w = 1-u-v; m = (u > -.06) & (v > -.06) & (w > -.06)
        out[y[m], x[m]] = u[m][:, None]*vals[f[0]]+v[m][:, None]*vals[f[1]]+w[m][:, None]*vals[f[2]]
    return out
def noise(S, s): a = G(rng.standard_normal((S, S)).astype('f4'), s, mode='wrap'); return a/a.std()
lin = lambda c: np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
def star(d, c, r, rot, col): d.polygon([(c[0]+(r if i % 2 == 0 else r*.45)*np.sin(rot+i*np.pi/5), c[1]-(r if i % 2 == 0 else r*.45)*np.cos(rot+i*np.pi/5)) for i in range(10)], fill=col)
def scarfprint(S=1400):
    """white print of a neck scarf: drops, dots, a border; our own drawing. Box x -.075 .. .075, y .945 .. 1.095"""
    im = Image.new('L', (S, S), 0); d = ImageDraw.Draw(im); r2 = np.random.default_rng(3)
    def drop(cx, cy, r, a, fl):
        for q, w in ((1, 9), (.62, 7), (.30, 0)):
            pts = []
            for t in np.linspace(0, 2*np.pi, 60): rr = r*q*(1-.0*t); x = rr*np.cos(t)*.72*(1-.42*np.sin(t)); y = -rr*np.sin(t)*1.05; x += fl*.30*r*q*max(0, np.sin(t))**2; pts.append((cx+x*np.cos(a)-y*np.sin(a), cy+x*np.sin(a)+y*np.cos(a)))
            d.line(pts+pts[:2], fill=235, width=w, joint='curve') if w else d.polygon(pts, fill=210)
        for t in np.linspace(0, 2*np.pi, 15)[:-1]: x = r*1.26*np.cos(t)*.74*(1-.42*np.sin(t))+fl*.3*r*max(0, np.sin(t))**2; y = -r*1.22*np.sin(t)*1.05; X, Y = cx+x*np.cos(a)-y*np.sin(a), cy+x*np.sin(a)+y*np.cos(a); d.ellipse([X-6, Y-6, X+6, Y+6], fill=220)
    g = 232
    for j in range(7):
        for i in range(7): drop((i+.5+.5*(j % 2)-.3)*g+r2.normal(0, 12), (j+.35)*g*.92, 66*r2.uniform(.85, 1.1), r2.uniform(-.9, .9)+(3.1 if (i+j) % 3 == 0 else 0), 1 if (i+j) % 2 else -1)
    for j in range(7):
        for i in range(8):
            x, y = (i+.5*(j % 2)-.3)*g, (j+.35)*g*.92
            for q in range(5): a = q*2*np.pi/5; d.ellipse([x+19*np.cos(a)-8, y+19*np.sin(a)-8, x+19*np.cos(a)+8, y+19*np.sin(a)+8], fill=215)
    return np.asarray(im, 'f4')/255
def socks(D, O, I):
    """a white ribbed sock in each shoe, part of the trousers mesh"""
    names = I['names']; ix = {n: i for i, n in enumerate(names)}; ys = np.array([.085, .115, .145, .168, .186, .190, .187]); ro = np.array([.0285, .0280, .0272, .0270, .0280, .0266, .0225]); m = 16; th = np.arange(m)/m*2*np.pi; add = {k: [] for k in ('P', 'N', 'U', 'J', 'W', 'C', 'X')}; f = []; n0 = I['meshes']['Trousers']['n']
    for sx, sd in ((1, 'Left'), (-1, 'Right')):
        b = n0+sum(len(x) for x in add['P']); c = np.stack([np.cos(th), 0*th, np.sin(th)], 1); p = (c[None]*ro[:, None, None]*(1+.03*(np.arange(m) % 2))[None, :, None]*np.array([1, 1, 1.18])+np.stack([0*ys+sx*.0675, ys, 0*ys-.007], 1)[:, None]).reshape(-1, 3); k = len(p); w = np.repeat(ss(.095, .175, ys), m)
        add['P'].append(p); add['N'].append(np.tile(c, (len(ys), 1))); add['U'].append(np.tile([.735, .70], (k, 1))); add['J'].append(np.tile([ix[sd+'Foot'], ix[sd+'Leg'], 0, 0], (k, 1))); add['W'].append(np.stack([1-w, w, 0*w, 0*w], 1)); add['C'].append(np.repeat(np.stack([(.55+.45*ss(.12, .17, ys))]*3+[1+0*ys], 1), m, 0)); add['X'].append(np.zeros((k, 4)))
        i0 = (np.arange(len(ys)-1)[:, None]*m+np.arange(m)).ravel(); i1 = (np.arange(len(ys)-1)[:, None]*m+(np.arange(m)+1) % m).ravel(); f += [np.stack([i0, i0+m, i1], 1)+b, np.stack([i1, i0+m, i1+m], 1)+b]
    for k, n, t in (('P', 'P', 'f4'), ('N', 'N', 'f4'), ('U', 'TEXCOORD_0', 'f4'), ('J', 'J', 'u1'), ('W', 'W', 'f4'), ('C', 'COLOR_0', 'f4'), ('X', '_FLM', 'f4'), ):
        a = np.fromfile(f'{O}/Trousers.{n}', t); c = a.size//n0; np.concatenate([a.reshape(-1, c), np.concatenate(add[k])[:, :c]]).astype(t).tofile(f'{O}/Trousers.{n}')
    np.concatenate([np.fromfile(f'{O}/Trousers.F', 'u4').reshape(-1, 3)]+f).astype('u4').tofile(f'{O}/Trousers.F')
def build(D, O, I, out):
    names = I['names']; ix = {n: i for i, n in enumerate(names)}
    # ======== shapes
    def put(m, P, N, W=None, J=None, mat=None):
        P.astype('f4').tofile(f'{O}/{m}.P'); N.astype('f4').tofile(f'{O}/{m}.N'); (L(D, m+'.J', 'u1', 4) if J is None else J).astype('u1').tofile(f'{O}/{m}.J'); (L(D, m+'.W', c=4) if W is None else W).astype('f4').tofile(f'{O}/{m}.W'); at = I['meshes'][m]['at']
        for k, c in at.items(): L(D, f'{m}.{k}', c=c).tofile(f'{O}/{m}.{k}')
        L(D, m+'.F', 'u4').tofile(f'{O}/{m}.F'); out['meshes'][m] = dict(mat=mat, at=at)
    # trousers and shoes: one mesh
    P, N, F, U = L(D, 'Trousers.P'), L(D, 'Trousers.N'), L(D, 'Trousers.F', 'u4'), L(D, 'Trousers.TEXCOORD_0', c=2); k, l = parts(P, F); Q = P.copy(); cnt = np.bincount(l[F[:, 0]], minlength=l.max()+1); leg = (cnt[l] > 3000); cuff = (cnt[l] == 358); arm = P[:, 1] > .9; shoe = ~arm & ~leg & ~cuff & (P[:, 1] < .14)
    up = .046*ss(.068, .124, P[:, 1]); Q[shoe, 1] += up[shoe]; sx = np.sign(P[:, 0]); c_ = np.stack([sx*.068, 0*sx, 0*sx-.006], 1); t = (.10*ss(.085, .126, P[:, 1]))*shoe; Q[:, 0] += (c_[:, 0]-P[:, 0])*t; Q[:, 2] += (c_[:, 2]-P[:, 2])*t*.9
    tg = (cnt[l] == 72) & shoe; Q[tg, 0] += (P[tg, 0]-np.sign(P[tg, 0])*.0725)*.75*ss(.083, .118, P[tg, 1])   # a wider tongue closes the throat of the higher shoe
    hem = .052*(1-ss(.155, .40, P[:, 1])); Q[leg | cuff, 1] += hem[leg | cuff]
    # looser over the cuff, as sweatpants fall
    b = (leg*np.exp(-((Q[:, 1]-.262)/.045)**2)*.10); Q[:, 0] += (Q[:, 0]-c_[:, 0])*b; Q[:, 2] += (Q[:, 2]-c_[:, 2])*b
    put('Trousers', Q, normals(P, N, Q, F, k), mat='nova_B'); socks(D, O, I)
    P, N, F = L(D, 'Neck.P'), L(D, 'Neck.N'), L(D, 'Neck.F', 'u4'); Q = P.copy(); m = P[:, 1] < .3; c0 = np.sign(P[m, 0])*.0675; kk = .24; Q[m, 1] += .050*ss(.11, .17, P[m, 1]); Q[m, 0] += (c0-P[m, 0])*kk; Q[m, 2] += (-.007-P[m, 2])*kk; put('Neck', Q, N, mat='nova_fc')
    P, N, F, UJ = L(D, 'Jacket.P'), L(D, 'Jacket.N'), L(D, 'Jacket.F', 'u4'), L(D, 'Jacket.TEXCOORD_0', c=2); k, l = parts(P, F); Q = P.copy(); ax = abs(P[:, 0]); s = ax > .17; Q[s, 0] += np.sign(P[s, 0])*.066*ss(.20, .343, ax[s])
    # slimmer towards the wrist, soft gathers over the cuff
    cy, cz = .993, -.011; q = ss(.30, .44, abs(Q[:, 0])); r = 1-.13*q+.05*q*np.sin(abs(Q[:, 0])*230)*(ax < .345); Q[:, 1] = np.where(s, cy+(P[:, 1]-cy)*r, P[:, 1]); Q[:, 2] = np.where(s, cz+(P[:, 2]-cz)*r, P[:, 2])
    J, W = L(D, 'Jacket.J', 'u1', 4).copy(), L(D, 'Jacket.W', c=4).copy(); wf = np.zeros(len(P)); 
    for sd in ('Left', 'Right'): wf += (W*(J == ix[sd+'ForeArm'])).sum(1)
    b_ = np.arange(.17, .385, .01); tab = np.array([wf[abs(ax-x) < .008].mean() for x in b_]); tab = np.maximum.accumulate(tab)
    for i in np.where(s & (ax > .22))[0]: sd = 'Left' if P[i, 0] > 0 else 'Right'; f = np.interp(abs(Q[i, 0]), b_, tab, right=1.); J[i] = [ix[sd+'Arm'], ix[sd+'ForeArm'], 0, 0]; W[i] = [1-f, f, 0, 0]
    NJ = normals(P, N, Q, F, k); put('Jacket', Q, NJ, W, J, mat='nova_A')
    # ======== pictures
    S = 2048; A = np.asarray(Image.open(D+'/A_color2.webp').convert('RGB'), 'f4')/255; uv = UJ
    pos = raster(uv, F, np.c_[P, l.astype('f4')], S); part = pos[..., 3]; ok = ~np.isnan(part); near = DT(~ok, return_distances=False, return_indices=True); pos = pos[near[0], near[1]]; part = np.round(pos[..., 3]).astype(int); dist = DT(~ok)
    size = np.bincount(l[F[:, 0]]); big = np.argsort(-size); shell, scarf, top = big[0], big[1], big[2]; hemr = [big[3]]+[i for i in range(len(size)) if size[i] == 358]; collar = big[4]
    X, Y = np.meshgrid(np.arange(S), np.arange(S)); uvx, uvy = (X+.5)/S, (Y+.5)/S
    # the big star goes: cloth from the left of it, small gold star in its place
    b0 = np.s_[1420:1640, 650:840]; A[b0] = np.where(ss(0, 26, np.minimum(np.minimum(X[b0]-650, 839-X[b0]), np.minimum(Y[b0]-1420, 1639-Y[b0])))[..., None] > 0, A[1420-235:1640-235, 655:845]*ss(0, 26, np.minimum(np.minimum(X[b0]-650, 839-X[b0]), np.minimum(Y[b0]-1420, 1639-Y[b0])))[..., None]+A[b0]*(1-ss(0, 26, np.minimum(np.minimum(X[b0]-650, 839-X[b0]), np.minimum(Y[b0]-1420, 1639-Y[b0])))[..., None]), A[b0])
    lum = A@np.array([.3, .59, .11]); sat = A.max(2)-A.min(2); n1, n2, n3, n4 = noise(S, .7), noise(S, 2.2), noise(S, 9), noise(S, 40)
    sh = (part == shell) | (part == collar); stitch = sh & (lum > .48); st = G(stitch.astype('f4'), .8); wear = np.exp(-DT(~stitch)/13.)*sh
    base = np.array([.318, .205, .490]); body = np.clip(lum/ max(.05, np.median(lum[sh & ~stitch & ok])), .55, 1.35); body = G(body, 2.0)
    tw = np.sin((X+Y)*2*np.pi/5.2)*.5+np.sin((X-Y)*2*np.pi/23.)*.12
    den = base[None, None]*(body**.75*(1+.035*n1+.035*n2+.03*n3+.035*n4+.06*tw))[..., None]; den = den+np.array([.17, .16, .15])*(np.clip(.30+.25*n2+.2*n3, 0, 1)*wear*.75)[..., None]+np.array([.10, .09, .11])*(np.clip(n1*.5+tw*.5-.35, 0, 1)*.5)[..., None]
    thr = np.array([.86, .60, .42]); den = den*(1-.92*np.clip(st*1.25, 0, 1))[..., None]+thr*(.92*np.clip(st*1.25, 0, 1))[..., None]
    m = (sh*1.)[..., None]; A = A*(1-m)+den*m
    hm = np.isin(part, hemr); m = (hm*1.)[..., None]; rib = np.clip(lum/np.median(lum[hm]), .5, 1.6); A = A*(1-m)+(np.array([.245, .150, .400])*(rib**1.1)[..., None])*m
    # lilac top: calm, ribbed, no dark cloud in the middle of the chest
    m = ((part == top)*1.)[..., None]; rb = np.sin(pos[..., 0]*2*np.pi/.0042); A = A*(1-m)+(np.array([.690, .560, .830])*(1+.085*rb+.02*n2-.10*ss(.035, .075, abs(pos[..., 0])))[..., None])*m
    # scarf: deep yellow with a white print
    pr = scarfprint(); qx = (np.arctan2(pos[..., 0], pos[..., 2]+.035)*.085+.075)/.15; qy = (1.095-pos[..., 1])/.15; prt = MC(pr, [np.clip(qy, 0, .999)*1399, np.clip(qx, 0, .999)*1399], order=1); ya = np.array([.800, .520, .085])*(np.clip(G(lum, 3)/np.median(lum[part == scarf]), .72, 1.18)**.8*(1+.05*n1+.035*np.sin(X*2*np.pi/4.)*np.sin(Y*2*np.pi/4.)))[..., None]; prt = prt*(.72+.1*n2).clip(.4, 1); m = ((part == scarf)*1.)[..., None]; A = A*(1-m)+(ya*(1-prt[..., None])+np.array([1., .93, .76])*prt[..., None])*m
    im = Image.fromarray((np.clip(A, 0, 1)*255).astype('u1')); d = ImageDraw.Draw(im); c = (742, 1540); star(d, (c[0]+2, c[1]+3), 50, -.25, (52, 30, 84)); star(d, c, 48, -.25, (176, 112, 18)); star(d, c, 42, -.25, (246, 190, 52)); star(d, (c[0]-3, c[1]-4), 24, -.25, (255, 222, 120)); im.save(O+'/A.webp', quality=70, method=6)
    # trousers
    B = np.asarray(Image.open(D+'/B_color2.webp').convert('RGB'), 'f4')/255; lu = B@np.array([.3, .59, .11]); leg_ = uvx < .686; band = (uvx >= .686) & (uvy < .118); strp = (B[..., 0] > .42) & (B[..., 2] > .55) & leg_; stf = G(ss(.35, .65, G(strp.astype('f4'), 2.)), .8); sts = leg_ & ~strp & (lu > .33) & (uvy < .2)
    bd = np.clip(G(lu, 2.5)/np.median(lu[leg_ & ~strp]), .72, 1.25); hea = np.clip(1+.10*noise(S, .8)+.085*noise(S, 1.8)+.05*noise(S, 7)+.05*noise(S, 45), .6, 1.5); ch = np.array([.150, .150, .212])*(bd*hea)[..., None]; fl = np.clip(noise(S, .75)-1.25, 0, 1)[..., None]; ch = ch+fl*np.array([.08, .08, .10])
    li = np.array([.600, .430, .790])*(1+.05*noise(S, 1.)+.04*noise(S, 6))[..., None]; x0 = np.where(uvx < .34, .0545, .2250)*2+.0
    sd_ = G(strp.astype('f4'), 5); edge = np.clip(1-abs(sd_-.5)*5, 0, 1)*(1-stf); leg3 = ch*(1-.45*edge)[..., None]*(1-stf)[..., None]+li*stf[..., None]
    leg3 = leg3*(1-.55*G(sts.astype('f4'), .8))[..., None]+np.array([.42, .38, .52])*(.55*G(sts.astype('f4'), .8))[..., None]; B2 = B.copy(); B2[leg_] = leg3[leg_]; rb = np.clip(lu/np.median(lu[band]), .5, 1.8); B2[band] = (np.array([.120, .118, .165])*(rb**1.0*(1+.05*noise(S, 1.)))[..., None])[band]
    # shoes: leather, warmer white; the scattered grey points of the old bake go; rose stays
    sb = (uvx >= .686) & (uvy >= .165) & (uvy < .60); r = B[..., 0]; pink = (r-B[..., 1] > .22) & sb; w_ = np.clip(G(lu, 1.2), 0, 1); old = sb & (lu < .62) & ~pink; w_ = np.where(old, .84, w_); w_ = np.clip(.5*w_+.5*G(w_, 5), .74, .98); cr = 1-.05*np.clip(noise(S, 3.5), -1, 2)*.5; wh = np.array([.960, .935, .905])*(w_/.90*cr)[..., None]; m = (sb & ~pink); pk = G(pink.astype('f4'), .9)[..., None]; rose = np.array([.800, .330, .510])*(1+.05*noise(S, 1.5)+.05*noise(S, 12))[..., None]; seam = G((np.abs(np.gradient(G(pink.astype('f4'), 2))[0])+np.abs(np.gradient(G(pink.astype('f4'), 2))[1])), 1.)[..., None]
    B2[sb] = ((wh*(1-pk)+rose*pk)*(1-np.clip(seam*3.2, 0, .5)))[sb]
    Image.fromarray((np.clip(B2, 0, 1)*255).astype('u1')).save(O+'/B.webp', quality=66, method=6); out['textures'].update({'A_color2': O+'/A.webp', 'B_color2': O+'/B.webp'})
