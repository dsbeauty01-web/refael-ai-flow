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
fx = G[:, 5] @ np.array([1., 0, 0]); pit = np.degrees(np.arcsin(np.clip((G[:, 5] @ np.array([0, 0, 1.]))[:, 1], -1, 1))); dp = np.radians(float(os.environ.get('HEADP', '-4')) - pit[:640].mean()); G[:, 5] = R.from_rotvec(-fx * dp).as_matrix() @ G[:, 5]; G[:, 4] = R.from_rotvec(-fx * dp * .35).as_matrix() @ G[:, 4]; print('head pitch was', pit[:640].mean().round(1))
# how far the trunk leans to the camera or back cannot be read from one front film over a whole phrase (it came out 10 degrees forward in one phrase, 15 back in the next): the slow part is pulled to LEAN, the quick part (the chest answering the knees) stays
from scipy.ndimage import gaussian_filter1d as gf
u = G[:, 3] @ np.array([0, 1., 0]); lean = np.degrees(np.arctan2(u[:, 2], u[:, 1])); slow = gf(lean, 1.2 * float(d['fps']), mode='nearest'); L0 = float(os.environ.get('LEAN', '5')); dl = np.radians((L0 + .25 * (slow - 5)) - slow)
for j, w in ((0, .6), (1, .8), (2, .9), (3, 1.), (4, .5), (6, 1.), (10, 1.)): G[:, j] = R.from_rotvec(np.outer(dl * w, [1, 0, 0])).as_matrix() @ G[:, j]
print('lean was', slow[::90].round(0), 'bounce part', (lean - slow).std().round(1))
ix = [J.index(j) for j in JN] + [16, 19]; A = np.zeros((N, 79))
q = R.from_matrix(G[:, ix].reshape(-1, 3, 3)).as_quat().reshape(N, 14, 4)
for i in range(1, N): m = (q[i] * q[i - 1]).sum(-1) < 0; q[i][m] *= -1
for j in range(14): A[:, j * 4] = q[:, j, 3]; A[:, j * 4 + 1:j * 4 + 4] = q[:, j, :3]
A[:, 56:59] = d['root'] - P0['Hips']
for f in (0, 1): A[:, 59 + f * 3:62 + f * 3] = d['ank'][:, f] - [0, P0['LeftFoot'][1], P0['LeftFoot'][2]]
c = d['curl']; A[:, 65] = np.clip(c[:, 1:5].mean(1), 0, 1); A[:, 66] = np.clip(c[:, 6:10].mean(1), 0, 1)
A[:, 69:79] = c
# collar bones: the engine lifts a shoulder by (arm up * .34 + this number) round the chest's own z
for f, (a, sg) in enumerate(((6, 1), (10, -1))):
    loc = np.einsum('nji,njk->nik', G[:, 3], G[:, a]); v = loc @ np.array([sg, 0, 0.]); lift = np.arcsin(np.clip(v[:, 1], -1, 1)); up = np.clip((G[:, [7, 11][f]] @ np.array([sg, 0, 0.]))[:, 1], -.4, 1); A[:, 67 + f] = lift - up * .34
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/groove'); os.makedirs(P, exist_ok=True)
np.round(A * 16000).clip(-32767, 32767).astype('<i2').tofile(f'{P}/nova.bin'); M = json.load(open(bj)); M.update(n=N, rate=round(float(d['fps']), 4)); json.dump(M, open(f'{P}/nova.json', 'w'))
print(N, 'rows', N * 158 // 1024, 'KB | hips y', A[:, 57].min().round(3), A[:, 57].max().round(3), '| feet x', A[:, 59].mean().round(3), A[:, 62].mean().round(3), '| lift', A[:, 67:].min(0).round(2), A[:, 67:].max(0).round(2), '| curl', A[:, 65:67].mean(0).round(2))
