"""GROOVE (lane n70): mo/NAME.her.npz (retarget for the ELLIE rig) -> live/groove/nova.bin + .json. Film speed, nothing smoothed.
python3 pack.py WORKDIR NAME beats.json   row = the engine's own pose, 69 numbers, then 10 finger curls (left thumb .. little, right thumb .. little), int16 / 16000: 14 joint turns w x y z | hips | left foot | right foot | curl L R | shoulder lift L R
beats.json = {"top": [seconds of every top arrival in the film], "bottom": [...], "phrases": [[name, first bounce, bounces], ..]}"""
import sys, json, os, numpy as np
from scipy.spatial.transform import Rotation as R
from scipy.ndimage import median_filter
wd, name, bj = sys.argv[1:4]; d = np.load(f'{wd}/mo/{name}.her.npz'); RS = json.load(open(f'{wd}/m/rest.json')); P0 = {k: np.array(v['p']) for k, v in RS.items()}
J = ['Hips','Spine','Spine1','Spine2','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot']
JN = ['Hips','Spine','Spine1','Spine2','Neck','Head','LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand']
G = d['G'].copy(); G[:, [16, 19]] = d['rf']; N = len(G)
# the face tracker reads this cartoon face as looking 17 degrees down: the mean is put at HEADP, every nod stays
fx = G[:, 5] @ np.array([1., 0, 0]); pit = np.degrees(np.arcsin(np.clip((G[:, 5] @ np.array([0, 0, 1.]))[:, 1], -1, 1))); dp = np.radians(float(os.environ.get('HEADP', '-6')) - pit[:640].mean()); G[:, 5] = R.from_rotvec(-fx * dp).as_matrix() @ G[:, 5]; G[:, 4] = R.from_rotvec(-fx * dp * .35).as_matrix() @ G[:, 4]; print('head pitch was', pit[:640].mean().round(1))
# how far the trunk leans to the camera or back cannot be read from one front film over a whole phrase (it came out 10 degrees forward in one phrase, 15 back in the next): the slow part is pulled to LEAN, the quick part (the chest answering the knees) stays
from scipy.ndimage import gaussian_filter1d as gf
u = G[:, 3] @ np.array([0, 1., 0]); lean = np.degrees(np.arctan2(u[:, 2], u[:, 1])); slow = gf(lean, 1.2 * float(d['fps']), mode='nearest'); L0 = float(os.environ.get('LEAN', '5')); dl = np.radians((L0 + .25 * (slow - 5)) - slow)
for j, w in ((0, .6), (1, .8), (2, .9), (3, 1.), (4, .5), (6, 1.), (10, 1.)): G[:, j] = R.from_rotvec(np.outer(dl * w, [1, 0, 0])).as_matrix() @ G[:, j]
print('lean was', slow[::90].round(0), 'bounce part', (lean - slow).std().round(1))
# one film from the front shows the chest sinking into the drop only as a shorter trunk (the fit keeps it straight): the chest rounds and the shoulders sink with the depth of the drop, one picture after the knees
y = d['root'][:, 1]; top = gf(np.array([y[max(0, i - 22):i + 23].max() for i in range(N)]), 6); dep = np.clip((top - y) / .09, 0, 1); dep = gf(np.r_[dep[:1], dep[:-1]], .6); ROUND = np.radians(float(os.environ.get('ROUND', '15')))
for j, w in ((2, .45), (3, 1.), (4, .6), (6, 1.), (10, 1.)): G[:, j] = R.from_rotvec(np.outer(dep * ROUND * w, [1, 0, 0])).as_matrix() @ G[:, j]
# wrists, set by hand where the tracker cannot read them (both judges named them): dir = where the fingers point, back = where the back of the hand looks. Half of the twist goes into the forearm
def wrist(w, side, dr, back):
    h, f = (9, 8) if side > 0 else (13, 12); x = np.array(dr, float); x /= np.linalg.norm(x); x = x * side; y = np.array(back, float); y -= x * (x @ y); y /= np.linalg.norm(y); Tg = R.from_matrix(np.stack([x, y, np.cross(x, y)], 1)); F_ = R.from_matrix(G[:, f]); ax = F_.apply([side, 0, 0]); rel = (Tg * F_.inv()).as_quat(); tw = 2 * np.arctan2((rel[:, :3] * ax).sum(1), rel[:, 3]); tw = (tw + np.pi) % (2 * np.pi) - np.pi; G[:, f] = (R.from_rotvec(ax * (np.clip(tw, -1.9, 1.9) * .55 * w)[:, None]) * F_).as_matrix()
    H_ = R.from_matrix(G[:, h]); G[:, h] = (H_ * R.from_rotvec((H_.inv() * Tg).as_rotvec() * w[:, None])).as_matrix()
t_ = np.arange(N) / float(d['fps']); win = lambda a, b, e=.2: (lambda v: v * v * (3 - 2 * v))(np.clip((t_ - a) / e, 0, 1) * np.clip((b - t_) / e, 0, 1))
for sd in (1, -1):
    wrist(win(8.95, 13.38), sd, (-.92 * sd, -.28, .12), (0, -.75, .66))     # hands on the hips: flat, fingers in to the waist
    wrist(win(13.3, 13.9, .1), sd, (-.10 * sd, -1, .05), (.25 * sd, 0, 1))   # loose fists hang under high elbows
wrist(win(13.85, 18.25) * np.clip(dep * 1.3, 0, 1) * .85, -1, (-.45, .25, .80), (0, -1, .35))   # the sign stays a sign at the bottom: palm up, fingers out
NK = np.radians(float(os.environ.get('NECK', '9'))); G[:, 4] = R.from_rotvec([NK, 0, 0]).as_matrix() @ G[:, 4]   # the head sits forward and low between the shoulders
ix = [J.index(j) for j in JN] + [16, 19]; A = np.zeros((N, 79))
q = R.from_matrix(G[:, ix].reshape(-1, 3, 3)).as_quat().reshape(N, 14, 4)
for i in range(1, N): m = (q[i] * q[i - 1]).sum(-1) < 0; q[i][m] *= -1
for j in range(14): A[:, j * 4] = q[:, j, 3]; A[:, j * 4 + 1:j * 4 + 4] = q[:, j, :3]
A[:, 56:59] = d['root'] - P0['Hips']
for f in (0, 1): A[:, 59 + f * 3:62 + f * 3] = d['ank'][:, f] - [0, P0['LeftFoot'][1], P0['LeftFoot'][2]]
c = d['curl']; A[:, 65] = np.clip(c[:, 1:5].mean(1), 0, 1); A[:, 66] = np.clip(c[:, 6:10].mean(1), 0, 1)
# fingers: the picture tracker is not sure of them; what is plain to see in the film is set by hand for each phrase (thumb, index, middle, ring, little; 0 open .. 1 closed)
def hand(a, b, L, Rr, e=.18):
    t = np.arange(N) / float(d['fps']); w = np.clip((t - a) / e, 0, 1) * np.clip((b - t) / e, 0, 1); w = (w * w * (3 - 2 * w))[:, None]; c[:] = c * (1 - w) + np.array(list(L) + list(Rr)) * w
c = median_filter(c, (9, 1)); HANG = (.30, .25, .33, .38, .42); hand(-1, 4.35, HANG, HANG); hand(5.2, 8.95, HANG, HANG); hand(18.3, 99, HANG, HANG); hand(8.95, 13.35, (.75, .12, .16, .2, .25), (.75, .12, .16, .2, .25)); hand(13.3, 13.85, (.6, .92, .95, 1, 1), (.6, .92, .95, 1, 1), .12); hand(13.85, 18.3, (.55, .02, .8, .88, .9), (.6, .04, .88, .9, .08))
A[:, 65] = c[:, 1:5].mean(1); A[:, 66] = c[:, 6:10].mean(1); A[:, 67:69] += .10 - .24 * dep[:, None]
# her feet stand: in the whole film there is one small step, out into the deep stance (13.43 to 13.80 s, left foot first). Two stances, each with one place and one direction a foot; the step is lifted, never dragged
STEP = ((13.42, 13.68), (13.54, 13.80)); HOP = .042; tt = np.arange(N) / float(d['fps']); anc = d['ank'].copy(); rq = []
for f in (0, 1):
    a_, b_ = STEP[f]; m1, m2 = tt < a_, tt > b_; k = np.clip((tt - a_) / (b_ - a_), 0, 1); e = (k * k * (3 - 2 * k))[:, None]; p1, p2 = (np.median(anc[m, f], 0) for m in (m1, m2)); p1[1] = p2[1] = P0['LeftFoot'][1]; anc[:, f] = p1 * (1 - e) + p2 * e; anc[:, f, 1] += HOP * np.sin(np.pi * k)
    yw = np.arctan2(G[:, [16, 19][f], 0, 2], G[:, [16, 19][f], 2, 2]); y1, y2 = np.median(yw[m1]), np.median(yw[m2]); Yw = y1 * (1 - e[:, 0]) + y2 * e[:, 0]; qf = (R.from_rotvec(np.outer(Yw, [0, 1, 0])) * R.from_rotvec(np.outer(.10 * np.sin(np.pi * k), [1, 0, 0]))).as_quat(); qf *= np.sign((qf[:, 3:] + 1e-9)); A[:, 48 + 4 * f] = qf[:, 3]; A[:, 49 + 4 * f:52 + 4 * f] = qf[:, :3]; A[:, 59 + f * 3:62 + f * 3] = anc[:, f] - [0, P0['LeftFoot'][1], P0['LeftFoot'][2]]; print('foot', f, p1.round(3), p2.round(3), 'yaw', np.degrees([y1, y2]).round(0))
d = {**{k_: d[k_] for k_ in d.files}, 'ank': anc}
# standing tall: her hips go up until the longer leg is almost straight, so the "up" is clean
rh = np.linalg.norm(P0['LeftUpLeg'] - P0['LeftLeg']) + np.linalg.norm(P0['LeftLeg'] - P0['LeftFoot']); ym = []
for f, (ul, ft) in enumerate((('LeftUpLeg', 0), ('RightUpLeg', 1))):
    o = G[:, 0] @ (P0[ul] - P0['Hips']); dd = d['ank'][:, ft] - (d['root'] + o); ym.append(d['ank'][:, ft, 1] + np.sqrt(np.maximum(.01, (rh * .992) ** 2 - dd[:, 0] ** 2 - dd[:, 2] ** 2)) - o[:, 1])
# the drop in parts of her own leg, phrase by phrase as measured on the filmed page against the film (round 3: side phrase 30 % too small, hips and deep phrase 20 to 35 % too big by the tracker, 12 % too small by her bones: left as the fit gave them)
gain = gf(np.select([(tt > 4.7) & (tt < 8.75), (tt > 8.75) & (tt < 13.5), (tt > 13.5) & (tt < 18.2)], [1.3, .97, 1.0], 1.08), 5); ry = top - (top - d['root'][:, 1]) * gain
A[:, 57] = np.minimum(ry + float(os.environ.get('TALL', '.012')) * (1 - dep), np.min(ym, 0)) - P0['Hips'][1]
A[:, 69:79] = c
# collar bones: the engine lifts a shoulder by (arm up * .34 + this number) round the chest's own z
for f, (a, sg) in enumerate(((6, 1), (10, -1))):
    loc = np.einsum('nji,njk->nik', G[:, 3], G[:, a]); v = loc @ np.array([sg, 0, 0.]); lift = np.arcsin(np.clip(v[:, 1], -1, 1)); up = np.clip((G[:, [7, 11][f]] @ np.array([sg, 0, 0.]))[:, 1], -.4, 1); A[:, 67 + f] = lift - up * .34
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/groove'); os.makedirs(P, exist_ok=True)
np.round(A * 16000).clip(-32767, 32767).astype('<i2').tofile(f'{P}/nova.bin'); M = json.load(open(bj)); M.update(n=N, rate=round(float(d['fps']), 4)); json.dump(M, open(f'{P}/nova.json', 'w'))
print(N, 'rows', N * 158 // 1024, 'KB | hips y', A[:, 57].min().round(3), A[:, 57].max().round(3), '| feet x', A[:, 59].mean().round(3), A[:, 62].mean().round(3), '| lift', A[:, 67:].min(0).round(2), A[:, 67:].max(0).round(2), '| curl', A[:, 65:67].mean(0).round(2))
