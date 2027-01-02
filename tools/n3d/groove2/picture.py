"""GROOVE2 step 1: read the film picture by picture, from the picture itself (no body model): collar, hem of the hoodie, shoulder outline left and right, face.
python3 picture.py FRAMES_DIR out.npz      (frames 0001.jpg .. 720 x 1280). Out, in film pixels: collar x y turn, face x y turn, hem x y (left, middle, right), shoulder outline y (left, right) at 62 px from the collar and x at 110 px below it."""
import cv2, sys, numpy as np
D, out = sys.argv[1:3]; N = 690; im = lambda i: cv2.imread(f'{D}/{i+1:04d}.jpg')
def turnpic(t, a, s=1.): h, w = t.shape[:2]; return cv2.warpAffine(t, cv2.getRotationMatrix2D((w / 2, h / 2), a, s), (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def track(refs, size, srch, A=range(-16, 17, 2)):
    """refs: [(frame, x, y)]; every picture is matched against all of them, turned by A degrees: nothing drifts"""
    w, h = size; T = []
    for f, x, y in refs:
        I = im(f)
        for a in A: pad = 30; P = I[y - h // 2 - pad:y + h // 2 + pad, x - w // 2 - pad:x + w // 2 + pad]; T.append((a, turnpic(P, a)[pad:-pad, pad:-pad]))
    R = []; px, py = refs[0][1:]; 
    for i in range(N):
        I = im(i); x0, y0 = int(max(0, px - w // 2 - srch)), int(max(0, py - h // 2 - srch)); S = I[y0:y0 + h + 2 * srch, x0:x0 + w + 2 * srch]; B = []
        for a, t in T: r = cv2.matchTemplate(S, t, cv2.TM_CCOEFF_NORMED); _, v, _, (mx, my) = cv2.minMaxLoc(r); B.append((v, mx, my, a, r))
        B.sort(key=lambda b: -b[0]); v, mx, my, a, r = B[0]; f = lambda m, c, p: 0 if not (abs(m - 2 * c + p) > 1e-6) else .5 * (m - p) / (m - 2 * c + p)
        sx = f(r[my, mx - 1], r[my, mx], r[my, mx + 1]) if 0 < mx < r.shape[1] - 1 else 0; sy = f(r[my - 1, mx], r[my, mx], r[my + 1, mx]) if 0 < my < r.shape[0] - 1 else 0
        k = np.array([b[0] for b in B[:5]]); k = (k - k.min() + 1e-4) ** 1; ang = (k * np.array([b[3] for b in B[:5]])).sum() / k.sum(); px, py = x0 + mx + sx + w / 2, y0 + my + sy + h / 2; R.append((px, py, ang, v))
    return np.array(R)
col = track([(0, 430, 445), (429, 362, 455), (452, 358, 525)], (110, 90), 40); print('collar sure', col[:, 3].min().round(2), np.median(col[:, 3]).round(2))
face = track([(0, 466, 310), (429, 380, 330), (452, 366, 400)], (110, 120), 40); print('face sure', face[:, 3].min().round(2), np.median(face[:, 3]).round(2))
hem = np.full((N, 3, 2), np.nan); sho = np.full((N, 2, 2), np.nan)
for i in range(N):
    I = cv2.GaussianBlur(im(i), (3, 3), 0).astype(float); b, g, r = I[..., 0], I[..., 1], I[..., 2]; pur = ((b > 95) & (b - g > 42) & (r - g > 18) & (r < 190) & (b > r)).astype(float); cx, cy = col[i, :2]
    for k, dx in enumerate((-55, 0, 55)):
        x = int(cx + dx); c = I[int(cy) + 200:int(cy) + 400, x - 4:x + 5].mean((1, 2)); y0 = int(cy) + 200; p = pur[y0:y0 + 200, x - 4:x + 5].mean(1); q = np.where((p[:-12] > .6) & (p[12:] < .3))[0]
        if len(q): j = q[0] + np.argmin(np.diff(c[q[0]:q[0] + 14])); hem[i, k] = x, y0 + j
    for s, sg in enumerate((-1, 1)):
        x = int(round(cx + sg * 78)); c = pur[int(cy) - 60:int(cy) + 200, x - 2:x + 3].mean(1); q = np.where((c[:-6] > .5) & (c[5:-1] > .5))[0]
        if len(q): sho[i, s, 1] = int(cy) - 60 + q[0]
        row = pur[int(cy) + 85:int(cy) + 92].mean(0); xs = np.arange(len(row)); j = int(cx + sg * 20)
        while 0 < j < 719 and row[j] > .4: j += sg
        sho[i, s, 0] = j
np.savez(out, col=col, face=face, hem=hem, sho=sho); print('hem found', np.isfinite(hem[..., 1]).mean(0).round(2), 'shoulder', np.isfinite(sho[..., 1]).mean(0).round(2))
