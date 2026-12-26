"""A dance video -> a beat-timed move for Nova. python3 motion.py jobs.json out_dir
Each job: body points (cap.py), hands (hands.py), the times of the low points, how many beats, where the loop starts.
Row = 69 numbers: 14 joint turns (w x y z), hips, left foot, right foot, finger curl L R, shoulder lift L R. 16 rows a beat, x16000."""
import sys, json, os, numpy as np
from scipy.spatial.transform import Rotation as R, Slerp
from scipy.ndimage import gaussian_filter1d as gf
from scipy.interpolate import PchipInterpolator
SPB = 16
n = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def aim(a, b):
    a = n(a); b = n(b); ax = np.cross(a, b); s = np.linalg.norm(ax, axis=-1, keepdims=True); c = (a * b).sum(-1, keepdims=True)
    return R.from_rotvec(ax / (s + 1e-9) * np.arctan2(s, c))
def bas(x, z):                                           # columns x, y, z
    x = n(x); z = n(z - x * (z * x).sum(-1, keepdims=True)); return R.from_matrix(np.stack([x, np.cross(z, x), z], -1))
def smq(q, s): return R.from_quat(n(gf(cont(q.as_quat()), s, axis=0, mode='nearest')))
def cont(x):
    x = x.copy()
    for i in range(1, len(x)):
        if (x[i] * x[i - 1]).sum() < 0: x[i] *= -1
    return x
def mix(a, b, k): return a * R.from_rotvec((a.inv() * b).as_rotvec() * k)
def grow(q, k):                                          # bigger around its own middle
    m = q.mean(); return m * R.from_rotvec((m.inv() * q).as_rotvec() * k)

def convert(J, rest):
    d = np.load(J['body']); W = d['world'].copy(); I = d['img'].copy(); N = len(W); fps = float(d['fps']); S = J.get('smooth', 1.0) * fps / 24
    W[..., 1:] *= -1; W = gf(W, S * 1.2, axis=0, mode='nearest'); I = gf(I, S * .8, axis=0, mode='nearest')
    P = lambda i: W[:, i]; mid = lambda a, b: (P(a) + P(b)) / 2; Im = lambda a, b: (I[:, a] + I[:, b]) / 2
    hipM, shM, earM = mid(23, 24), mid(11, 12), mid(7, 8)
    tor2 = (Im(11, 12) - Im(23, 24)) * [1, -1]; ppm = np.median(np.linalg.norm(tor2, axis=1)) / np.median(np.linalg.norm(shM - hipM, axis=1))
    def limb(a, b, s=.6):                                # screen direction is the truth, depth only fills what the shortening allows
        v = (I[:, b] - I[:, a]) * [1, -1]; l = np.linalg.norm(v, axis=1); L = max(np.percentile(l, 97), np.median(np.linalg.norm(P(b) - P(a), axis=1)) * ppm)
        zm = np.sqrt(np.maximum(0, L * L - l * l)); z = np.clip((P(b) - P(a))[:, 2] * ppm, -zm, zm); return gf(np.concatenate([v, z[:, None]], 1), s, axis=0, mode='nearest')
    up = np.concatenate([tor2, np.clip((shM - hipM)[:, 2:] * ppm * .5, -.35 * ppm * .5, .35 * ppm * .5)], 1)
    up[:, 2] -= up[:, 2].mean() - .02 * ppm
    zz = np.tile([0, 0, 1.], (N, 1))
    def tb(l, r, gx):                                    # hips / chest: up from the picture, turn and side tilt from the line across
        x = P(l) - P(r); x[:, 1] = gf((-(I[:, l, 1] - I[:, r, 1]) / ppm), .5) * gx; y = n(up); x = n(x - y * (x * y).sum(-1, keepdims=True)); return smq(R.from_matrix(np.stack([x, y, np.cross(x, y)], -1)), S)
    qh, qc = tb(23, 24, 1.0), tb(11, 12, 1.0)
    fw = n(P(0) - earM); xl = n(P(7) - P(8)); y = n(np.cross(fw, xl)); z = np.cross(xl, y); qd = R.from_matrix(np.stack([xl, y, z], -1))
    rel = qc.inv() * qd; rel = smq(rel.mean().inv() * rel, 1.4 * S); g = J.get('gain', 1.15)
    qh, qc = grow(qh, g), grow(qc, g); qhead = qc * R.from_rotvec(rel.as_rotvec() * .9); Q = [qh, mix(qh, qc, .3), mix(qh, qc, .65), qc, mix(qc, qhead, .45), qhead]
    hand = np.load(J['hand'])['hand'] if J.get('hand') else np.full((N, 2, 21, 3), np.nan); curl = np.zeros((N, 2)); shr = np.zeros((N, 2)); y = n(up)
    neck = ((earM - shM) * y).sum(-1); sym = np.clip((np.percentile(neck, 60) - gf(neck, S)) / .16, 0, .5)
    for k, (s, sh, el, wr, ix, pk) in enumerate(((1, 11, 13, 15, 19, 17), (-1, 12, 14, 16, 20, 18))):
        X = np.tile([s, 0, 0.], (N, 1)); shw = np.median(np.abs(I[:, 11, 0] - I[:, 12, 0])) / 2; wx = np.abs(I[:, wr, 0] - Im(11, 12)[:, 0]) / shw
        w = np.clip((wx - .35) / .6, 0, 1); w = gf(w * w * (3 - 2 * w), 1.5 * S)[:, None] * J.get('wide', .15) * np.array([[s, 0, 0]])   # her shoulders are narrower: keep the hands as far apart as his, except when they meet
        ua = aim(X, n(limb(sh, el)) + w); F = n(limb(el, wr)) + w; fa = aim(X, F); H = hand[:, k]; okf = ~np.isnan(H[:, 0, 0]); t = np.arange(N)
        shr[:, k] = np.clip(sym + np.clip(((P(sh) - shM) * y).sum(-1) * 1.5, 0, .3), 0, .55)
        if okf.mean() > .3:
            H = np.stack([np.interp(t, t[okf], H[okf].reshape(okf.sum(), -1)[:, j]) for j in range(63)], 1).reshape(N, 21, 3); H = gf(H, 1.6 * S, axis=0, mode='nearest')
            dr = n(H[:, 9] - H[:, 0]); ac = H[:, 5] - H[:, 17]; tgt = bas(dr * s, ac); r = tgt * fa.inv(); rv = r.as_quat(); fx = n(F); tw = 2 * np.arctan2((rv[:, :3] * fx).sum(-1), rv[:, 3]); tw = (tw + np.pi) % (2 * np.pi) - np.pi; tw = np.clip(gf(np.unwrap(tw), S * 1.2), -1.7, 1.7)
            fa2 = R.from_rotvec(fx * tw[:, None] * .6) * fa; full = R.from_rotvec(fx * tw[:, None]) * fa; sw = (tgt * full.inv()).as_rotvec(); a = np.linalg.norm(sw, axis=1, keepdims=True); sw *= np.minimum(1, .75 / (a + 1e-6)); hd = smq(R.from_rotvec(sw * .8) * full, S); fa = smq(fa2, .6)
            c = 0
            for m in (5, 9, 13, 17): v1 = n(H[:, m] - H[:, 0]); v2 = n(H[:, m + 3] - H[:, m + 1]); c = c + np.degrees(np.arccos(np.clip((v1 * v2).sum(-1), -1, 1)))
            cu = np.clip((c / 4 - 45) / 65, 0, 1); curl[:, k] = gf(cu * cu * (3 - 2 * cu), 1.5 * S)
        else: hd = aim(X, n(F)); curl[:, k] = .4
        Q += [ua, fa, hd]
    legW = np.median(sum(np.linalg.norm(P(a) - P(b), axis=1) for a, b in ((25, 23), (27, 25), (26, 24), (28, 26)))) / 2; s3 = rest['leg'] / legW
    out = np.zeros((N, 69)); hipI = Im(23, 24); vis = d['vis']
    if vis[:, [27, 28]].mean() > .7:
        ground = np.percentile(I[:, [27, 28], 1], 92); hpx = ground - hipI[:, 1]; k = (rest['hip'] - rest['foot']) / np.percentile(hpx, 90); cx = np.median(hipI[:, 0]); out[:, 56] = (hipI[:, 0] - cx) * k; out[:, 57] = np.minimum(hpx * k + rest['foot'] - rest['hip'], .05)
        for f, (a, hl, toe) in enumerate(((27, 29, 31), (28, 30, 32))):
            fx = (I[:, a, 0] - cx) * k; fy = np.maximum(0, (ground - I[:, a, 1]) * k); fz = (P(a) - hipM)[:, 2] * s3 * .8; sp = gf(np.abs(np.gradient(fx)) + np.abs(np.gradient(fy)), 1) * fps; down = (fy < .035) & (sp < .30); fy = np.where(down, 0, np.maximum(0, fy - .012)); i = 0
            while i < N:
                if down[i]:
                    j = i
                    while j < N and down[j]: j += 1
                    fx[i:j] = np.median(fx[i:j]); fz[i:j] = np.median(fz[i:j]); i = j
                else: i += 1
            t = P(toe) - P(hl); yw = np.clip(np.unwrap(np.arctan2(t[:, 0], t[:, 2])), -1, 1); out[:, 59 + f * 3] = gf(fx, .9 * S); out[:, 60 + f * 3] = gf(fy, .8 * S); out[:, 61 + f * 3] = gf(fz, 2 * S); Q.append(R.from_rotvec(np.outer(gf(yw, 3 * S), [0, 1, 0])))
    else:                                                # upper body only: hips from the picture, feet stay
        k = rest['tor'] / np.median(np.linalg.norm(tor2, axis=1)); out[:, 56] = gf((hipI[:, 0] - np.median(hipI[:, 0])) * k, S); hy = -hipI[:, 1] * k; out[:, 57] = np.minimum(hy - np.percentile(hy, 85), .02); out[:, 59] = .115; out[:, 62] = -.115
        Q += [R.from_rotvec(np.tile([0, v, 0], (N, 1))) for v in (.25, -.25)]
    for j, q in enumerate(Q): x = cont(q.as_quat()); out[:, j * 4] = x[:, 3]; out[:, j * 4 + 1:j * 4 + 4] = x[:, :3]
    out[:, 65:67] = curl; out[:, 67:69] = shr; return out, fps

def fixq(A, ref=None):
    for j in range(14):
        q = A[:, j * 4:j * 4 + 4]; q /= np.linalg.norm(q, axis=1, keepdims=True)
    return A
def loop(A, fps, J):
    """beats: the body's low points sit half a count after the count, so the top is ON it (up=True)"""
    lows = np.array(J['lows']); B = J['beats']; s = J['start']; b = np.arange(len(lows)) - s + (.5 if J.get('up', True) else 0); tm = PchipInterpolator(b, lows, extrapolate=True)
    def at(bt):
        f = np.clip(tm(bt) * fps, 0, len(A) - 1.001); i = f.astype(int); k = (f - i)[:, None]; X, Y = A[i].copy(), A[i + 1].copy()
        for j in range(14):
            m = (X[:, j * 4:j * 4 + 4] * Y[:, j * 4:j * 4 + 4]).sum(1) < 0; Y[m, j * 4:j * 4 + 4] *= -1
        return X * (1 - k) + Y * k
    m = B * SPB; out = at(np.arange(m) / SPB)
    if J.get('loop', True):                              # last beat melts into the beat before the start
        F = J.get('fade', 1.0); nf = int(F * SPB); pre = at((np.arange(nf) - nf) / SPB); w = np.linspace(0, 1, nf + 2)[1:-1]; w = (w * w * (3 - 2 * w))[:, None]; tail = out[-nf:]
        for j in range(14):
            c = (tail[:, j * 4:j * 4 + 4] * pre[:, j * 4:j * 4 + 4]).sum(1) < 0; pre[c, j * 4:j * 4 + 4] *= -1
        out[-nf:] = tail * (1 - w) + pre * w
    return fixq(out)

if __name__ == '__main__':
    jobs = json.load(open(sys.argv[1])); D = sys.argv[2]; os.makedirs(D, exist_ok=True); meta = {}; al = []; o = 0; cache = {}
    for name, J in jobs['moves'].items():
        if J['body'] not in cache: cache[J['body']] = convert(J, jobs['rest'])
        A, fps = cache[J['body']]; L = loop(A, fps, J); meta[name] = {'o': o, 'n': len(L), 'spb': SPB, 'beats': J['beats'], 'loop': J.get('loop', True)}; o += L.size; al.append(L)
        if J.get('mirror'):                                  # the same move, left and right swapped
            M = L.copy(); q = lambda j, src: L[:, src * 4:src * 4 + 4] * [1, 1, -1, -1]
            for j, src in enumerate([0, 1, 2, 3, 4, 5, 9, 10, 11, 6, 7, 8, 13, 12]): M[:, j * 4:j * 4 + 4] = q(j, src)
            M[:, 56] = -L[:, 56]; M[:, 59:62] = L[:, 62:65] * [-1, 1, 1]; M[:, 62:65] = L[:, 59:62] * [-1, 1, 1]; M[:, [65, 66, 67, 68]] = L[:, [66, 65, 68, 67]]
            meta[name + 'M'] = {**meta[name], 'o': o}; o += M.size; al.append(M)
        seam = np.abs(L[0] - L[-1])[:56].max(); hy = L[:, 57]; ph = np.arange(len(L)) / SPB; c = np.exp(2j * np.pi * ph); top = np.degrees(np.angle((hy * c).sum()))
        print(name, len(L), 'rows | hips y %.3f..%.3f' % (hy.min(), hy.max()), '| top is %.0f deg from the count' % top, '| seam %.3f' % seam, '| curl', L[:, 65:67].mean(0).round(2), '| shrug max', L[:, 67:].max().round(2), '| lift', L[:, [60, 63]].max().round(3))
    np.round(np.concatenate([a.ravel() for a in al]) * 16000).clip(-32767, 32767).astype('<i2').tofile(D + '/motions.bin'); json.dump(meta, open(D + '/motions.json', 'w'), indent=1)
