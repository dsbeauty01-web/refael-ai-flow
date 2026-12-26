import sys, json, numpy as np
from scipy.spatial.transform import Rotation as R, Slerp
from scipy.ndimage import gaussian_filter1d as gf
d = np.load(sys.argv[1]); name = sys.argv[2]; rest = json.load(open('rest.json')) if len(sys.argv) > 3 else {'hip': .60, 'foot': .06, 'leg': .558}
W = d['world'].copy(); I = d['img'].copy(); V = d['vis']; N = len(W); fps = float(d['fps'])
W[..., 1] *= -1; W[..., 2] *= -1                      # three.js: x right, y up, z to the camera
SG = float(sys.argv[4]) if len(sys.argv) > 4 else 1.1
W = gf(W, SG, axis=0, mode='nearest'); I = gf(I, SG, axis=0, mode='nearest')
n = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def basis(x, up):
    x = n(x); y = n(up - x * (up * x).sum(-1, keepdims=True)); z = np.cross(x, y); return R.from_matrix(np.stack([x, y, z], -1))
def aim(a, b):                                          # shortest turn taking unit a to unit b (arrays)
    a = n(a); b = n(b); ax = np.cross(a, b); s = np.linalg.norm(ax, axis=-1, keepdims=True); c = (a * b).sum(-1, keepdims=True)
    return R.from_rotvec(ax / (s + 1e-9) * np.arctan2(s, c))
P = lambda i: W[:, i]; mid = lambda a, b: (P(a) + P(b)) / 2
hipM, shM = mid(23, 24), mid(11, 12); up = shM - hipM
qh = basis(P(23) - P(24), up); qc = basis(P(11) - P(12), up)
def mixq(a, b, k): return R.from_quat([Slerp([0, 1], R.concatenate([a[i], b[i]]))(k).as_quat() for i in range(N)])
earM = mid(7, 8); hq0 = basis(P(7) - P(8), np.cross(P(0) - earM, P(7) - P(8)))   # up = forward x left... fixed below
fw = n(P(0) - earM); xl = n(P(7) - P(8)); hq0 = R.from_matrix(np.stack([xl, n(np.cross(fw - xl * (fw * xl).sum(-1, keepdims=True), xl)), np.cross(xl, n(np.cross(fw - xl * (fw * xl).sum(-1, keepdims=True), xl)))], -1))
rel = qc.inv() * hq0; m = rel.mean(); rel = m.inv() * rel
HK = .85; rel = R.from_rotvec(gf(rel.as_rotvec(), 1.5, axis=0) * HK); qhead = qc * rel; qneck = mixq(qc, qhead, .45)
J = [qh, mixq(qh, qc, .3), mixq(qh, qc, .65), qc, qneck, qhead]
ppm = np.median(np.linalg.norm((I[:, 11] + I[:, 12]) / 2 - (I[:, 23] + I[:, 24]) / 2, axis=1)) / np.median(np.linalg.norm(shM - hipM, axis=1))
def limb(a, b):                                         # screen direction is the truth; depth from the 3D points, never more than the shortening allows
    v = (I[:, b] - I[:, a]) * [1, -1]; l = np.linalg.norm(v, axis=1); L = max(np.percentile(l, 97), np.median(np.linalg.norm(P(b) - P(a), axis=1)) * ppm)
    zm = np.sqrt(np.maximum(0, L * L - l * l)); z = np.clip((P(b) - P(a))[:, 2] * ppm, -zm, zm); return gf(np.concatenate([v, z[:, None]], 1), .6, axis=0)
for s, (sh, el, wr, ix, pk) in ((1, (11, 13, 15, 19, 17)), (-1, (12, 14, 16, 20, 18))):
    X = np.tile([s, 0, 0.], (N, 1)); ua = aim(X, limb(sh, el)); F = limb(el, wr); fa = aim(X, F); hd = aim(X, n(F) * .7 + n((P(ix) + P(pk)) / 2 - P(wr)) * .3); J += [ua, fa, hd]
# places: screen x,y for hips and feet (so it matches the picture), depth from the 3D points
legW = np.median(np.linalg.norm(P(25) - P(23), axis=1) + np.linalg.norm(P(27) - P(25), axis=1) + np.linalg.norm(P(26) - P(24), axis=1) + np.linalg.norm(P(28) - P(26), axis=1)) / 2
s3 = rest['leg'] / legW
hipI = (I[:, 23] + I[:, 24]) / 2; ank = [I[:, 27], I[:, 28]]; ground = np.percentile(np.concatenate([ank[0][:, 1], ank[1][:, 1]]), 92)
hpx = ground - hipI[:, 1]; k = (rest['hip'] - rest['foot']) / np.percentile(hpx, 90)
cx = np.median(hipI[:, 0]); hx = (hipI[:, 0] - cx) * k; hy = hpx * k + rest['foot'] - rest['hip']; hy = np.minimum(hy, .03)
feet = []; yaw = []
for s, (a, hl, toe, hp) in enumerate(((27, 29, 31, 23), (28, 30, 32, 24))):
    fx = (I[:, a, 0] - cx) * k; fy = np.maximum(0, (ground - I[:, a, 1]) * k); fy[fy < .025] = 0; fy = gf(fy, .8); fz = (P(a) - hipM)[:, 2] * s3 * .8
    planted = fy < .01                                   # a foot on the floor does not slide: hold its place while it stays down
    i = 0
    while i < N:
        if planted[i]:
            j = i
            while j < N and planted[j]: j += 1
            if j - i >= 3: fx[i:j] = fx[i:j].mean() * .8 + fx[i:j] * .2; fz[i:j] = fz[i:j].mean() * .8 + fz[i:j] * .2
            i = j
        else: i += 1
    fx = gf(fx, .7); fz = gf(fz, 1.5); feet.append(np.stack([fx, fy, fz], 1))
    t = P(toe) - P(hl); yw = np.unwrap(np.arctan2(t[:, 0], t[:, 2])); yw = gf(np.clip(yw, -1.0, 1.0), 2); yaw.append(yw); J.append(R.from_rotvec(np.outer(yw, [0, 1, 0])))
out = np.zeros((N, 65))
for j, q in enumerate(J):
    x = q.as_quat()                                      # x y z w
    for i in range(1, N):
        if (x[i] * x[i - 1]).sum() < 0: x[i] *= -1
    out[:, j * 4] = x[:, 3]; out[:, j * 4 + 1:j * 4 + 4] = x[:, :3]
out[:, 56] = hx; out[:, 57] = hy; out[:, 58] = 0; out[:, 59:62] = feet[0]; out[:, 62:65] = feet[1]
np.round(out * 16000).clip(-32767, 32767).astype('<i2').tofile(name + '.bin')
json.dump({'frames': N, 'fps': fps, 'scale': float(k)}, open(name + '.json', 'w'))
print(name, N, 'frames', fps, 'fps | hip y', hy.min().round(3), hy.max().round(3), '| hip x', hx.min().round(3), hx.max().round(3), '| feet x', feet[0][:, 0].mean().round(3), feet[1][:, 0].mean().round(3), '| lift max', feet[0][:, 1].max().round(3), feet[1][:, 1].max().round(3), '| vis min', V.mean(0)[[13, 14, 15, 16, 25, 26, 27, 28]].round(2))
