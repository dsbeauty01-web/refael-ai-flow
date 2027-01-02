"""GROOVE2 step 2: the dance of o-groove (live/groove/nova.bin: feet, arms, hands, timing) gets the film's own bounce, chest, shoulders, neck and head, read from the picture (picture.py) and the tracker's points (track.py qa).
python3 solve.py pic.npz film.npz rest.json OUTDIR [key=value ..]     writes OUTDIR/nova.bin + nova.json. Turns only: no bone gets longer, her form stays hers."""
import numpy as np, json, sys, os
from scipy.spatial.transform import Rotation as R
from scipy.ndimage import median_filter as mf, gaussian_filter1d as gf
HERE = os.path.dirname(os.path.abspath(__file__)); G1 = HERE + '/../../../public/n3d/live/groove/nova'
pic, film, rest, out = sys.argv[1:5]; o = dict(a.split('=') for a in sys.argv[5:]); num = lambda k, d: float(o.get(k, d))
d = np.load(pic); K = np.load(film)['k']; O = {k: np.array(v) for k, v in json.load(open(rest)).items()}; A = np.fromfile(G1 + '.bin', '<i2').reshape(-1, 79) / 16000.; N = len(A); M = json.load(open(G1 + '.json')); S = 647.; t = np.arange(N) / 30.
deg = np.radians; rx = lambda a: R.from_rotvec(np.outer(a, [1, 0, 0])); ry = lambda a: R.from_rotvec(np.outer(a, [0, 1, 0])); rz = lambda a: R.from_rotvec(np.outer(a, [0, 0, 1]))
J = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand', 'LeftFoot', 'RightFoot']; W = {k: R.from_quat(A[:, [i * 4 + 1, i * 4 + 2, i * 4 + 3, i * 4]]) for i, k in enumerate(J)}
def fill(a): i = np.arange(len(a)); k = np.isfinite(a); return np.interp(i, i[k], a[k])
cl = lambda a, s=.6, m=5: gf(mf(fill(a), m), s)
# ---------- the film, in metres at her size (x to her left, y up) ----------
hem = np.stack([cl(d['hem'][:, k, 1], .01) for k in range(3)]); hipp = (K[:, 11, 1] + K[:, 12, 1]) / 2
three = np.stack([hem[1] - np.median(hem[1]), hem.mean(0) - np.median(hem.mean(0)), hipp - np.median(hipp)]); m3 = np.median(three, 0); c0 = mf(d['col'][:, 1], 3); c0 = c0 + gf(m3 - c0, 12); hy = cl(np.sort(np.vstack([three, c0]), 0)[1:3].mean(0), .9)   # the two middle readings of four: one wrong one does not count
hx = cl((K[:, 11, 0] + K[:, 12, 0]) / 2) - 360
shm = K[:, [5, 6], :2].mean(1); cy = cl(.65 * (d['col'][:, 1] - np.median(d['col'][:, 1])) + .35 * (shm[:, 1] - np.median(shm[:, 1]))); cx = cl(.5 * d['col'][:, 0] + .5 * (shm[:, 0] + np.median(d['col'][:, 0] - shm[:, 0]))) - 360
fx = cl(K[:, 0:5, 0].mean(1)) - 360; fy = cl(K[:, 0:5, 1].mean(1)); roll = cl((lambda e: np.arctan2(e[:, 1], e[:, 0]))(K[:, 1, :2] - K[:, 2, :2]), 1.); shr = cl(np.arctan2(K[:, 5, 1] - K[:, 6, 1], K[:, 5, 0] - K[:, 6, 0]), 1.)
# ---------- hips: the film's own depth and side; standing = her legs almost straight ----------
leg = .30447 + .29175; hip0 = O['Hips']; tgtY = -hy / S * num('DEEP', 1.0); tgtX = (hx - 12) / S
foot = [A[:, 59 + 3 * i:62 + 3 * i] + O[s + 'Foot'] for i, s in enumerate(('Left', 'Right'))]
def reach(Hq, px, pz): # highest hips the legs allow
    y = []
    for i, s in enumerate(('Left', 'Right')): j = Hq.apply(O[s + 'UpLeg']); dx = foot[i][:, 0] - px - j[:, 0]; dz = foot[i][:, 2] - pz - j[:, 2]; y.append(foot[i][:, 1] + np.sqrt(np.maximum(.01, (leg * num('STRAIGHT', .990)) ** 2 - dx ** 2 - dz ** 2)) - j[:, 1])
    return np.min(y, 0)
# every drop as deep as the film's own (GAIN = a small file this tool writes: what the run before still missed, drop by drop)
GF = o.get('gain'); g0 = json.load(open(GF)) if GF and os.path.exists(GF) else dict(h=[1.] * 18, c=[0.] * 18); BT_ = np.array(M['bottom'])
t0_ = np.array([tgtY[max(0, i - 20):i + 21].max() for i in range(N)]); t0_ = gf(t0_, 5); gh = np.interp(t, BT_, g0['h']); bump = sum(c * np.exp(-.5 * ((t - b) / .12) ** 2) for c, b in zip(g0['c'], BT_ + .03)); tgtY = np.where(tgtY < t0_, t0_ - (t0_ - tgtY) * gh, tgtY)
# ---------- trunk: lean to the side as the line hips to collar, sink as its length ----------
e = (cy - hy) / S + bump / num('SINK', .75) / S; e = e - np.percentile(e[:130], 50); sink = np.clip(e * num('SINK', .75) + num('SLOUCH', .016), 0, .05)
lean = np.arctan2(cx - hx, 290.) * num('LEAN', 1.38)                                       # + = to her left
top = gf(np.array([tgtY[max(0, i - 22):i + 23].max() for i in range(N)]), 6); dep = np.clip((top - tgtY) / .11, 0, 1.2); late = lambda a, k: np.interp(t - k / 30, t, a)
LN = [O['Spine'], O['Spine1'], O['Spine2'], O['Neck']]; wt = np.array([num('P0', -.30), .15, .75, 1.25])   # the pelvis tucks, the chest rounds
sw = np.array([.12, .80, 1.2, 1.35]); ang = np.linspace(0, deg(60), 241); H_ = np.array([sum(l[1] * np.cos(w * a) for l, w in zip(LN, wt)) for a in ang]); th = np.interp(-( .3137 - sink), -H_, ang); th = np.clip(gf(th, .5), 0, deg(num('MAXB', 38)))
yaw = lambda q: gf(mf(np.unwrap(np.arctan2(q.as_matrix()[:, 0, 2], q.as_matrix()[:, 2, 2])), 3), .6); yw = [yaw(W[k]) for k in J[:4]]
k_ = np.array([l[1] for l in LN]); sc = (sw * k_).sum() / k_.sum(); Q = []
for i in range(4): Q.append(rz(-lean * sw[i] / sc) * rx(th * wt[i]) * ry(yw[i]))
# the shoulder line as in the film: the chest turns to it for a part, the collar bones do the rest
have = np.arcsin(Q[3].apply([1, 0, 0])[:, 1]); want = -shr * num('ROLL', 1.0); df = gf(want - have, .5); Q[3] = rz(df * .55) * Q[3]; Q[2] = rz(df * .25) * Q[2]
W2 = dict(W); [W2.__setitem__(J[i], Q[i]) for i in range(4)]
pos = [np.zeros((N, 3))]; [pos.append(pos[-1] + Q[i].apply(LN[i])) for i in range(4)]; neck = pos[-1]
# the side roll moved the collar: put it back over the same place by the lower spine
err = .3137 * np.sin(lean) - neck[:, 0]; fxr = np.arcsin(np.clip(err / .30, -.3, .3))
for i in range(4): Q[i] = rz(-fxr) * Q[i] if i < 3 else Q[i]
err2 = None; [W2.__setitem__(J[i], Q[i]) for i in range(4)]; pos = [np.zeros((N, 3))]; [pos.append(pos[-1] + Q[i].apply(LN[i])) for i in range(4)]; neck = pos[-1]
# balance: the collar stays over the feet, so the hips go back when the chest rounds
z0 = (foot[0][:, 2] + foot[1][:, 2]) / 2; hz = z0 + .02 - neck[:, 2] * num('BACK', .6) - .025 * gf(dep, .5)
lim = reach(Q[0], tgtX, hz); off = np.percentile((lim - tgtY)[dep < .15], num('TOPP', 35)); Y = np.minimum(tgtY + off, lim); 
# ---------- neck and head ----------
nl = np.arctan2(fx - cx, 150.) * num('NLEAN', 1.25); NF = deg(num('NF', 34)); HP = deg(num('HP', 2)); nod = gf(late(dep, 2.) - dep, .6)
hyaw = yaw(W['Head']); nyaw = .5 * hyaw + .5 * yw[3]
W2['Neck'] = rz(-nl * 1.0) * ry(nyaw) * rx(np.full(N, NF) + .30 * (th - np.median(th))); pitch = np.arcsin(np.clip(-W['Head'].apply([0, 0, 1])[:, 1], -1, 1)); pitch = gf(mf(pitch, 3), .6); pd = np.clip((pitch - gf(pitch, 25)), -.12, .12)
W2['Head'] = rz(-roll * num('HROLL', 1.0)) * ry(hyaw) * rx(HP + pd * .6 + nod * num('NOD', .10))
# ---------- the arms of the bent phrases (hands on the hips, sign): the old ones reached 30 cm in front of her. Wrist and elbow where the film has them from the shoulder, in arm lengths; the hands close to the body ----------
def clav(s, sg, c): up = np.clip(W2[s + 'Arm'].apply([sg, 0, 0])[:, 1], -.4, 1); lift = num('SHU', .22) - num('SHD', .30) * late(dep, 1.) + sg * np.clip(df * .5, -.15, .15); return up, lift
ease = lambda a, b, x=t: (lambda v: v * v * (3 - 2 * v))(np.clip((x - a) / (b - a), 0, 1))
bent = ease(8.72, 9.02) * (1 - ease(18.15, 18.55)); KA = num('ARMK', .80); hipsP = np.stack([tgtX, Y, hz], 1); ARM = {}
def keys(ks): x = np.array([k[0] for k in ks]); v = np.array([k[1] for k in ks], float); from scipy.interpolate import PchipInterpolator as PC; return PC(x, v)(np.clip(t, x[0], x[-1]))
from scipy.spatial.transform import Slerp
def hk(dr, back, sg): x = np.array(dr, float); x /= np.linalg.norm(x); x = x * sg; y = np.array(back, float); y -= x * (x @ y); y /= np.linalg.norm(y); return R.from_matrix(np.stack([x, y, np.cross(x, y)], 1))
ZW = {'Left': [(8.7, .05), (9.1, .055), (13.3, .055), (13.55, .03), (13.85, .06), (14.15, .165), (17.9, .165), (18.5, .05)], 'Right': [(8.7, .05), (9.1, .055), (13.3, .055), (13.55, .03), (13.85, .08), (14.15, .16), (17.9, .16), (18.5, .05)]}
for s, sg, e_, w_, sh_ in (('Left', 1, 7, 9, 5), ('Right', -1, 8, 10, 6)):
    l1, l2 = np.linalg.norm(O[s + 'ForeArm']), np.linalg.norm(O[s + 'Hand']); v2 = lambda j: np.stack([cl(K[:, j, 0] - K[:, sh_, 0], .8), -cl(K[:, j, 1] - K[:, sh_, 1], .8)], 1) * KA / S
    el, wr = v2(e_), v2(w_); sg_ = ease(13.85, 14.15) * (1 - ease(17.95, 18.35)); wr[:, 1] *= (num('KY', .60) * (1 - sg_) + num('KYS', .51) * sg_) / KA; el[:, 1] *= num('KYE', .66) / KA; el[:, 0] = el[:, 0] * (1 + num('ELX', .5) * (1 - sg_)) + sg * num('ELS', .055) * sg_; SIGN = sg_; up, lift = clav(s, sg, 0); sh = hipsP + neck - W2['Spine2'].apply(O['Neck']) + W2['Spine2'].apply(O[s + 'Shoulder']) + (W2['Spine2'] * rz(sg * (up * .34 + lift - up * .34))).apply(O[s + 'Arm'])
    goal = np.stack([sh[:, 0] + wr[:, 0], sh[:, 1] + wr[:, 1], hz + keys(ZW[s])], 1)
    mid = K[:, [5, 6], 0].mean(1); wide = cl(K[:, w_, 0] - mid) / S * (.70 + (.16 if s == 'Right' else .02) * sg_); goal[:, 0] = tgtX + neck[:, 0] * .5 + wide    # sideways from the middle of the chest: her shoulders are half as wide as the hoodie's
    lo = num('OUTX', .165) * (1 - ease(13.8, 14.05)); goal[:, 0] = np.where(sg * (goal[:, 0] - tgtX) < lo, tgtX + sg * lo, goal[:, 0]); goal[:, 0] = gf(goal[:, 0], .8)
    g = goal - sh; D = np.linalg.norm(g, axis=1); Dm = np.clip(D, .05, (l1 + l2) * .985); g *= (Dm / D)[:, None]; D = Dm; u = g / D[:, None]; c = np.clip((l1 ** 2 + D ** 2 - l2 ** 2) / (2 * l1 * D), -1, 1); rad = l1 * np.sqrt(1 - c * c)
    b1 = np.cross(u, [0, 0, 1.]); b1 /= np.linalg.norm(b1, axis=1)[:, None]; b2 = np.cross(u, b1); phi = np.linspace(-np.pi, np.pi, 91)[:-1]; E_ = (u * (l1 * c)[:, None])[:, None] + rad[:, None, None] * (b1[:, None] * np.cos(phi)[None, :, None] + b2[:, None] * np.sin(phi)[None, :, None])
    cost = ((E_[..., :2] - el[:, None]) ** 2).sum(-1) + .10 * np.maximum(0, E_[..., 2] - .015) ** 2 * 4 + .6 * np.maximum(0, .02 - sg * E_[..., 0]) ** 2 + .4 * np.maximum(0, -.085 - E_[..., 2]) ** 2; V = cost[0].copy(); BT = []
    dphi = np.abs((phi[:, None] - phi[None] + np.pi) % (2 * np.pi) - np.pi); 
    for i in range(1, N): q = V[None] + .06 * dphi ** 2; j = q.argmin(1); BT.append(j); V = q[np.arange(90), j] + cost[i]
    p_ = [int(V.argmin())]; [p_.append(int(b[p_[-1]])) for b in BT[::-1]]; ph = gf(np.unwrap(phi[np.array(p_[::-1])]), 1.5); El = u * (l1 * c)[:, None] + rad[:, None] * (b1 * np.cos(ph)[:, None] + b2 * np.sin(ph)[:, None])
    for nm, dirv, of_ in ((s + 'Arm', El, O[s + 'ForeArm']), (s + 'ForeArm', g - El, O[s + 'Hand'])):
        cur = W2[nm].apply(of_); cur /= np.linalg.norm(cur, axis=1)[:, None]; dv = dirv / np.linalg.norm(dirv, axis=1)[:, None]; ax = np.cross(cur, dv); sn = np.linalg.norm(ax, axis=1); an = np.arctan2(sn, (cur * dv).sum(1)); W2[nm] = R.from_rotvec(ax / np.maximum(sn, 1e-9)[:, None] * (an * bent)[:, None]) * W2[nm]
    # the sign: the pointing finger looks up across the chest, the open hand up and out, as in the film (only while she is up: in the drop both hands tip flat)
    upk = SIGN * (1 - .7 * np.clip(dep, 0, 1)); W2[s + 'Hand'] = R.from_rotvec(np.outer(upk * (num('SL', -.28) if s == 'Left' else num('SR', -.30)), [0, 0, 1])) * W2[s + 'Hand']
    # from the hips over the loose fist to the sign (13.2 to 14.3 s), read picture by picture: nothing snaps
    HK = {'Right': [(13.20, (.92, -.28, .12), (0, -.75, .66)), (13.38, (.45, -.85, .25), (-.1, .1, 1)), (13.52, (.12, -1, .05), (-.25, 0, 1)), (13.68, (-.05, -1, .15), (-.3, .1, 1)), (13.80, (-.45, -.6, .6), (-.5, -.5, .5)), (13.92, (-.75, .05, .6), (0, -1, .1)), (14.06, (-.72, .40, .50), (-.25, -.8, .45))],
          'Left': [(13.20, (-.92, -.28, .12), (0, -.75, .66)), (13.38, (-.45, -.85, .25), (.1, .1, 1)), (13.52, (-.05, -1, .05), (.25, 0, 1)), (13.72, (-.05, -1, .2), (.2, .15, 1)), (13.88, (-.3, -.85, .45), (.2, .5, .85)), (14.02, (-.75, -.2, .6), (.1, .75, .65))]}[s]
    last = HK[-1][0] + .20; i1 = int(round(last * 30)); rots = [hk(a_, b_, sg) for _, a_, b_ in HK] + [W2[s + 'Hand'][i1]]; tt = [k[0] for k in HK] + [i1 / 30]; h = W2[s + 'Hand'].as_quat(); m = (t >= 13.20) & (t <= i1 / 30); i0 = np.where(m)[0]; rots[0] = W2[s + 'Hand'][int(13.2 * 30)]; sl = Slerp(tt, R.concatenate(rots))(np.clip(t[i0], tt[0], tt[-1])); h[i0] = sl.as_quat()
    for r_ in range(3): hh = h.copy(); hh[1:-1] = (h[:-2] * np.sign((h[:-2] * h[1:-1]).sum(1))[:, None] + 2 * h[1:-1] + h[2:] * np.sign((h[2:] * h[1:-1]).sum(1))[:, None]); ii = np.arange(390, 436); h[ii] = hh[ii] / np.linalg.norm(hh[ii], axis=1)[:, None]
    W2[s + 'Hand'] = R.from_quat(h)
# ---------- hanging arms are weights on a string: they answer the chest late (a spring of her arm's length), not in the bent phrases ----------
shy = gf(Y + neck[:, 1], .8); shx = gf(tgtX + neck[:, 0], .8); acc = lambda v: np.gradient(np.gradient(v)) * 900
def spring(a, w=8.5, z=.38, n=4):
    x = v = 0.; r = []
    for i in range(N):
        for _ in range(n): v += (-w * w * x - 2 * z * w * v - a[i]) / 30 / n; x += v / 30 / n
        r.append(x)
    return np.array(r)
free = (1 - bent) * num('SWING', 1.0); sx = np.clip(spring(acc(shx)) / .37, -.16, .16) * free; sy = np.clip(spring(acc(shy)) / .37, -.20, .20) * free
for s_, sg in (('Left', 1), ('Right', -1)):
    for nm, k, f in (('Arm', .45, .25), ('ForeArm', 1., 1.), ('Hand', 1.35, 1.2)): W2[s_ + nm] = rz(k * sx + sg * np.maximum(0, sy) * .5 * k) * rx(-f * np.abs(sy) * .9) * W2[s_ + nm]
print('arms swing', np.degrees(np.abs(sx)).max().round(0), np.degrees(np.abs(sy)).max().round(0), 'degrees')
# ---------- soft hands: turns of arm, forearm and hand lose what is quicker than a hand can be (the film's blurred pictures gave jumps of 30 to 60 degrees) ----------
def qsm(r, s_):
    q = r.as_quat().copy()
    for i in range(1, N): q[i] *= 1 if (q[i] * q[i - 1]).sum() >= 0 else -1
    q = gf(q, s_, axis=0); return R.from_quat(q / np.linalg.norm(q, axis=1)[:, None])
for s_ in ('Left', 'Right'):
    for nm, w_ in (('Arm', 1.3), ('ForeArm', 1.5), ('Hand', 2.0)): W2[s_ + nm] = qsm(W2[s_ + nm], w_ * num('SOFT', 1.0))
B = A.copy()
for i, k in enumerate(J): q = W2[k].as_quat(); B[:, i * 4] = q[:, 3]; B[:, i * 4 + 1:i * 4 + 4] = q[:, :3]
for i in range(1, N): q = B[i, :56].reshape(14, 4); q[(q * B[i - 1, :56].reshape(14, 4)).sum(1) < 0] *= -1
B[:, 56] = tgtX; B[:, 57] = Y - hip0[1]; B[:, 58] = hz - hip0[2]
# ---------- collar bones: down with the drop, one picture after the chest; the rest of the shoulder line ----------
for s, c, sg in (('Left', 67, 1), ('Right', 68, -1)):
    up = np.clip(W2[s + 'Arm'].apply([sg, 0, 0])[:, 1], -.4, 1); B[:, c] = num('SHU', .22) - num('SHD', .30) * late(dep, 1.) - up * .34 * num('UPK', 1.) + sg * np.clip(df * .5, -.15, .15)
# fingers of the change, one after the other (thumb, index, middle, ring, little; 0 open .. 1 closed)
F0 = A[:, 69:79].copy(); i0, i1 = int(13.15 * 30), int(14.35 * 30); fk = [(13.15, F0[i0]), (13.36, [.45, .22, .28, .33, .38] * 2), (13.52, [.5, .62, .70, .76, .80] * 2), (13.68, [.5, .66, .72, .78, .82] * 2), (13.84, [.5, .70, .78, .82, .84, .35, .30, .34, .36, .30]), (13.95, [.5, .55, .80, .85, .88, .35, .12, .25, .28, .12]), (14.10, [.55, .15, .82, .88, .9, .5, .05, .70, .75, .08]), (14.35, F0[i1])]
from scipy.interpolate import PchipInterpolator as PC
B[i0:i1 + 1, 69:79] = PC([k[0] for k in fk[:-1]] + [i1 / 30 + 1e-3], np.array([k[1] for k in fk], float))(np.clip(t[i0:i1 + 1], 13.15, i1 / 30)); B[:, 69:79] = gf(B[:, 69:79], 1.8, axis=0); B[:, 65] = B[:, 70:74].mean(1); B[:, 66] = B[:, 75:79].mean(1)
# an extra place beside her form is not needed: fingers and hands stay
# her arrival at the top on the count: what jam.cjs measured on the page, in pictures, a bounce
if os.path.exists(HERE + '/adj.json'): M['top'] = [round(x + a / 30, 4) for x, a in zip(M['top'], json.load(open(HERE + '/adj.json')))]; M['teach'].update(top=M['top'][2], next=M['top'][3])
os.makedirs(out, exist_ok=True); np.round(B * 16000).clip(-32767, 32767).astype('<i2').tofile(out + '/nova.bin'); json.dump(M, open(out + '/nova.json', 'w'))
print('sink cm', (sink.min() * 100).round(1), (sink.max() * 100).round(1), 'bend', np.degrees(th.min()).round(0), np.degrees(th.max()).round(0), 'hips back cm', (hz * 100).min().round(1), (hz * 100).max().round(1), 'capped', (tgtY + off > lim + 1e-4).mean().round(2), 'cap mm', ((tgtY + off - lim).max() * 1000).round(0), 'df', np.degrees(np.abs(df)).max().round(0))

raw = mf(np.median(np.stack([hem[1] - np.median(hem[1]), hem.mean(0) - np.median(hem.mean(0)), hipp - np.median(hipp)]), 0), 3); rawc = mf(d['col'][:, 1], 3); ny = -(Y + neck[:, 1]) * S
dr = lambda v: np.array([np.sort(v[int(b * 30) - 2:int(b * 30) + 5])[-3:].mean() - np.median(v[max(0, int(f * 30) - 6):int(f * 30)]) for f, b in zip(M['fall'], M['bottom'])])
for nm, a_, b_ in (('hips', raw, -Y * S), ('collar', rawc, ny)): p, q = dr(a_), dr(b_); print(nm, 'drop film', p.round(0), '\n     her      ', q.round(0), '\n     middle %.1f / %.1f = %+.1f %%   deepest 4: %.1f / %.1f = %+.1f %%' % (np.median(p), np.median(q), (np.median(q) / np.median(p) - 1) * 100, np.sort(p)[-4:].mean(), np.sort(q)[-4:].mean(), (np.sort(q)[-4:].mean() / np.sort(p)[-4:].mean() - 1) * 100), 'mean of all %+.1f %%' % ((q.sum() / p.sum() - 1) * 100))

if GF:
    p, q = dr(raw), dr(-Y * S); h = np.clip(np.array(g0['h']) * (1 + .8 * (p / q - 1)), .8, 1.35); pc, qc = dr(rawc), dr(ny); c = np.clip(np.array(g0['c']) + .7 * ((pc - qc) - (p - q)), -14, 16); json.dump(dict(h=[round(float(x), 4) for x in h], c=[round(float(x), 2) for x in c]), open(GF, 'w'))

if o.get('dbg'): i = np.arange(int(17.0 * 30), int(17.6 * 30)); print('hy', (hy[i]).round(0)); print('hem', (hem[1][i] - np.median(hem[1])).round(0), 'mean', (hem.mean(0)[i] - np.median(hem.mean(0))).round(0), 'hip', (hipp[i] - np.median(hipp)).round(0), 'Y', (Y[i] * -S).round(0), 'lim', (lim[i] * -S).round(0), 'col', d['col'][i, 1].round(0))
