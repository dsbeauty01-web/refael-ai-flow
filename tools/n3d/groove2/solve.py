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
cl = lambda a, s=.8, m=5: gf(mf(fill(a), m), s)
# ---------- the film, in metres at her size (x to her left, y up) ----------
hem = np.stack([cl(d['hem'][:, k, 1], .01) for k in range(3)]); hipp = (K[:, 11, 1] + K[:, 12, 1]) / 2
hy = cl(np.median(np.stack([hem[1] - np.median(hem[1]), hem.mean(0) - np.median(hem.mean(0)), hipp - np.median(hipp)]), 0)); hx = cl((K[:, 11, 0] + K[:, 12, 0]) / 2) - 360
shm = K[:, [5, 6], :2].mean(1); cy = cl(.65 * (d['col'][:, 1] - np.median(d['col'][:, 1])) + .35 * (shm[:, 1] - np.median(shm[:, 1]))); cx = cl(.5 * d['col'][:, 0] + .5 * (shm[:, 0] + np.median(d['col'][:, 0] - shm[:, 0]))) - 360
fx = cl(K[:, 0:5, 0].mean(1)) - 360; fy = cl(K[:, 0:5, 1].mean(1)); roll = cl((lambda e: np.arctan2(e[:, 1], e[:, 0]))(K[:, 1, :2] - K[:, 2, :2]), 1.); shr = cl(np.arctan2(K[:, 5, 1] - K[:, 6, 1], K[:, 5, 0] - K[:, 6, 0]), 1.)
# ---------- hips: the film's own depth and side; standing = her legs almost straight ----------
leg = .30447 + .29175; hip0 = O['Hips']; tgtY = -hy / S * num('DEEP', 1.0); tgtX = (hx - 12) / S
foot = [A[:, 59 + 3 * i:62 + 3 * i] + O[s + 'Foot'] for i, s in enumerate(('Left', 'Right'))]
def reach(Hq, px, pz): # highest hips the legs allow
    y = []
    for i, s in enumerate(('Left', 'Right')): j = Hq.apply(O[s + 'UpLeg']); dx = foot[i][:, 0] - px - j[:, 0]; dz = foot[i][:, 2] - pz - j[:, 2]; y.append(foot[i][:, 1] + np.sqrt(np.maximum(.01, (leg * num('STRAIGHT', .990)) ** 2 - dx ** 2 - dz ** 2)) - j[:, 1])
    return np.min(y, 0)
# ---------- trunk: lean to the side as the line hips to collar, sink as its length ----------
e = (cy - hy) / S; e = e - np.percentile(e[:130], 50); sink = np.clip(e * num('SINK', .75) + num('SLOUCH', .016), 0, .05)
lean = np.arctan2(cx - hx, 290.) * num('LEAN', 1.1)                                       # + = to her left
top = gf(np.array([tgtY[max(0, i - 22):i + 23].max() for i in range(N)]), 6); dep = np.clip((top - tgtY) / .11, 0, 1.2); late = lambda a, k: np.interp(t - k / 30, t, a)
LN = [O['Spine'], O['Spine1'], O['Spine2'], O['Neck']]; wt = np.array([num('P0', -.30), .15, .75, 1.25])   # the pelvis tucks, the chest rounds
sw = np.array([.35, .75, 1.1, 1.3]); ang = np.linspace(0, deg(60), 241); H_ = np.array([sum(l[1] * np.cos(w * a) for l, w in zip(LN, wt)) for a in ang]); th = np.interp(-( .3137 - sink), -H_, ang); th = np.clip(gf(th, .5), 0, deg(num('MAXB', 38)))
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
nl = np.arctan2(fx - cx, 150.) * num('NLEAN', 1.0); NF = deg(num('NF', 34)); HP = deg(num('HP', 2)); nod = gf(late(dep, 2.) - dep, .6)
hyaw = yaw(W['Head']); nyaw = .5 * hyaw + .5 * yw[3]
W2['Neck'] = rz(-nl * 1.0) * ry(nyaw) * rx(np.full(N, NF) + .30 * (th - np.median(th))); pitch = np.arcsin(np.clip(-W['Head'].apply([0, 0, 1])[:, 1], -1, 1)); pitch = gf(mf(pitch, 3), .6); pd = np.clip((pitch - gf(pitch, 25)), -.12, .12)
W2['Head'] = rz(-roll * num('HROLL', 1.0)) * ry(hyaw) * rx(HP + pd * .6 + nod * num('NOD', .10))
B = A.copy()
for i, k in enumerate(J): q = W2[k].as_quat(); B[:, i * 4] = q[:, 3]; B[:, i * 4 + 1:i * 4 + 4] = q[:, :3]
for i in range(1, N): q = B[i, :56].reshape(14, 4); q[(q * B[i - 1, :56].reshape(14, 4)).sum(1) < 0] *= -1
B[:, 56] = tgtX; B[:, 57] = Y - hip0[1]; B[:, 58] = hz - hip0[2]
# ---------- collar bones: down with the drop, one picture after the chest; the rest of the shoulder line ----------
for s, c, sg in (('Left', 67, 1), ('Right', 68, -1)):
    up = np.clip(W2[s + 'Arm'].apply([sg, 0, 0])[:, 1], -.4, 1); B[:, c] = num('SHU', .22) - num('SHD', .30) * late(dep, 1.) - up * .34 * num('UPK', 1.) + sg * np.clip(df * .5, -.15, .15)
# an extra place beside her form is not needed: fingers and hands stay
os.makedirs(out, exist_ok=True); np.round(B * 16000).clip(-32767, 32767).astype('<i2').tofile(out + '/nova.bin'); json.dump(M, open(out + '/nova.json', 'w'))
print('sink cm', (sink.min() * 100).round(1), (sink.max() * 100).round(1), 'bend', np.degrees(th.min()).round(0), np.degrees(th.max()).round(0), 'hips back cm', (hz * 100).min().round(1), (hz * 100).max().round(1), 'capped', (tgtY + off > lim + 1e-4).mean().round(2), 'cap mm', ((tgtY + off - lim).max() * 1000).round(0), 'df', np.degrees(np.abs(df)).max().round(0))
