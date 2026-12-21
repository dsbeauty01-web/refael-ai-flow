"""Build Nova's CPU-lips face pack (Version B).
Mouths come from Nova's own talking video (Ditto output), pasted onto the calm body clip Ditto used, so light and framing match.
Outputs (into OUT): m0..mN.webp mouth patches, blink.webp, pack.json (shapes + features + per-frame face track of the body loop).
All coordinates are in the 720x720 body-video space (crop y 60..1140, scaled 2/3)."""
import sys, json, cv2, numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]
S = 2/3; CY = 60; VW, VH = 720, 720       # crop y 60..1140 of 1080x1920, scale to 720x720 (head to waist)
RIGID = [33, 133, 362, 263, 168, 6, 197, 195, 5, 4, 1]   # eye corners + nose bridge: do not move with the mouth
T = np.load(f"{SRC}/talk_lm.npz"); TP, TB, TN = T["pts"], T["bs"], list(T["names"])
B = np.load(f"{SRC}/body_lm.npz"); BP = B["pts"]

def sim(src, dst):
    """Similarity from a face to another: scale + roll from the eye line, nose base (landmark 2) pinned exactly.
    src/dst are full 478-point sets."""
    a, b = src[[33, 263]], dst[[33, 263]]
    va, vb = a[1] - a[0], b[1] - b[0]
    s = np.linalg.norm(vb) / np.linalg.norm(va)
    th = np.arctan2(vb[1], vb[0]) - np.arctan2(va[1], va[0])
    R = s * np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
    t = dst[2] - R @ src[2]
    return np.hstack([R, t[:, None]])

# canonical face = body frame 0, in 540 space
can = (BP[0] - [0, CY]) * S
# ---- per-frame track of the body loop (canonical -> frame j), smoothed ----
trk = np.array([sim(can, (BP[j] - [0, CY]) * S) for j in range(len(BP))])      # (n,2,3)
k = 5; pad = np.concatenate([trk[:1].repeat(k, 0), trk, trk[-1:].repeat(k, 0)])
trk_s = np.array([pad[i:i + 2 * k + 1].mean(0) for i in range(len(trk))])

# ---- choose mouth shapes from the talking video ----
g = lambda n: TB[:, TN.index(n)]
face = np.linalg.norm(TP[:, 10] - TP[:, 152], axis=1)
O = np.linalg.norm(TP[:, 13] - TP[:, 14], axis=1) / face
W = np.linalg.norm(TP[:, 61] - TP[:, 291], axis=1) / np.linalg.norm(TP[:, 234] - TP[:, 454], axis=1)
F = g("mouthFunnel"); PK = g("mouthPucker")
PR = (g("mouthPressLeft") + g("mouthPressRight")) / 2 + g("mouthRollLower") / 2 + g("mouthRollUpper") / 2
SM = (g("mouthSmileLeft") + g("mouthSmileRight")) / 2
BL = (g("eyeBlinkLeft") + g("eyeBlinkRight")) / 2
yaw = np.abs(np.linalg.norm(TP[:, 33] - TP[:, 1], axis=1) - np.linalg.norm(TP[:, 263] - TP[:, 1], axis=1)) / face
ratio = np.linalg.norm(TP[:, 33] - TP[:, 263], axis=1) / face
br = np.median(np.linalg.norm(BP[:, 33] - BP[:, 263], axis=1) / np.linalg.norm(BP[:, 10] - BP[:, 152], axis=1))
ok = (yaw < 0.05) & (BL < 0.35) & (np.abs(ratio / br - 1) < 0.04)
def q(a): lo, hi = np.percentile(a[ok], 3), np.percentile(a[ok], 97); return np.clip((a - lo) / (hi - lo + 1e-6), 0, 1)
X = np.stack([q(O) * 1.6, q(W), q(F) * 0.8, q(PK) * 0.8, q(PR) * 0.6, q(SM) * 0.6], 1)
idx = np.where(ok)[0]
chosen = [int(idx[np.argmin(O[idx])])]                     # rest: most closed
chosen.append(int(idx[np.argmax(q(PR)[idx] - q(O)[idx] * 2)]))   # lips pressed (M B P)
for want in (lambda: q(F) + q(O) * .5 - q(W), lambda: q(PK) - q(W) - abs(q(O) - .3),   # O, U
             lambda: q(O) * 2 + q(W) * .3, lambda: q(W) * 2 + q(SM) - abs(q(O) - .3) * 2):  # A, E/I
    s = want(); chosen.append(int(idx[np.argmax(s[idx])]))
while len(chosen) < 16:                                     # fill the rest by farthest-point sampling
    d = np.min(np.linalg.norm(X[idx][:, None] - X[chosen][None], axis=2), 1)
    chosen.append(int(idx[np.argmax(d)]))
chosen = list(dict.fromkeys(chosen))

# ---- patch box in canonical space: below the nose to below the chin, cheek to cheek ----
mx = can[[61, 291, 13, 14]][:, 0].mean(); my = can[[13, 14]][:, 1].mean()
fw = np.linalg.norm(can[234] - can[454]); fh = np.linalg.norm(can[10] - can[152])
bw, bh = int(fw * 0.62), int(fh * 0.50)
x0, y0 = int(mx - bw / 2), int(can[2][1] - fh * 0.02)
bh = int(max(bh, can[152][1] + fh * 0.10 - y0))
yy, xx = np.mgrid[0:bh, 0:bw]
cx, cy = mx - x0, my - y0
e = ((xx - cx) / (bw * 0.47)) ** 2 + ((yy - cy) / (bh * 0.58)) ** 2
sm = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
alpha = 1 - sm(0.35, 1.0, e)                            # wide smooth edge, opaque only around the lips
top = sm(0.0, 0.32, yy / bh)                            # long fade under the nose, no visible line
alpha = (alpha * top).astype(np.float32)

cap_b = cv2.VideoCapture(f"{SRC}/body.mp4"); _, b0 = cap_b.read()
base = cv2.resize(b0[CY:CY + 1080], (VW, VH), interpolation=cv2.INTER_AREA).astype(np.float32)
bcrop = base[y0:y0 + bh, x0:x0 + bw]
ring = (alpha > 0.05) & (alpha < 0.5)

cap = cv2.VideoCapture(f"{SRC}/talk.mp4"); shapes = []
def grab(i):
    cap.set(cv2.CAP_PROP_POS_FRAMES, i); _, f = cap.read(); return f
for n, i in enumerate(chosen):
    f = grab(i)
    M = sim(TP[i], can)               # talk frame -> canonical (crop + scale included)
    w = cv2.warpAffine(f, M, (VW, VH), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    c = w[y0:y0 + bh, x0:x0 + bw]
    gain = (bcrop[ring].mean(0) + 1) / (c[ring].mean(0) + 1)         # match the body clip's colour at the seam
    c = np.clip(c * gain, 0, 255)
    rgba = np.dstack([c[..., ::-1], alpha * 255]).astype(np.uint8)
    cv2.imwrite(f"{OUT}/m{n}.webp", cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 88])
    shapes.append({"id": f"m{n}", "frame": i, "open": round(float(q(O)[i]), 3), "width": round(float(q(W)[i]), 3),
                   "round": round(float(max(q(F)[i], q(PK)[i])), 3), "press": round(float(q(PR)[i]), 3), "smile": round(float(q(SM)[i]), 3)})

# ---- blink: both eyes from the talking video's blink frame ----
bi = int(np.argmax(np.where(q(O) < 0.3, BL, -1)))
f = grab(bi); M = sim(TP[bi], can)
w = cv2.warpAffine(f, M, (VW, VH), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
ex = can[[33, 263, 133, 362, 159, 145, 386, 374]]
ex0, ex1 = int(ex[:, 0].min() - fw * 0.10), int(ex[:, 0].max() + fw * 0.10)
ey0, ey1 = int(ex[:, 1].min() - fh * 0.10), int(ex[:, 1].max() + fh * 0.08)
eb = w[ey0:ey1, ex0:ex1]; ebase = base[ey0:ey1, ex0:ex1]
eh_, ew_ = eb.shape[:2]; yy, xx = np.mgrid[0:eh_, 0:ew_]
ea = np.zeros((eh_, ew_), np.float32)
for (a, b_) in ((33, 133), (362, 263)):                    # one soft ellipse per eye
    c2 = (can[a] + can[b_]) / 2 - [ex0, ey0]; rw = np.linalg.norm(can[a] - can[b_]) * 0.85
    e2 = ((xx - c2[0]) / rw) ** 2 + ((yy - c2[1]) / (rw * 0.75)) ** 2
    ea = np.maximum(ea, np.clip((1 - e2) / 0.4, 0, 1))
ring2 = (ea > 0.05) & (ea < 0.5)
eb = np.clip(eb * ((ebase[ring2].mean(0) + 1) / (eb[ring2].mean(0) + 1)), 0, 255)
cv2.imwrite(f"{OUT}/blink.webp", cv2.cvtColor(np.dstack([eb[..., ::-1], ea * 255]).astype(np.uint8), cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 88])

pack = {"name": "Nova", "video": {"w": VW, "h": VH, "crop_y": CY, "scale": S, "fps": 25, "frames": len(BP), "pingpong": True},
        "mouth_box": [x0, y0, bw, bh], "blink_box": [ex0, ey0, ex1 - ex0, ey1 - ey0],
        "shapes": shapes, "blink_frame": bi,
        "track": [[round(float(v), 4) for v in t.ravel()] for t in trk_s]}
json.dump(pack, open(f"{OUT}/pack.json", "w"))
print("shapes", len(shapes), "box", pack["mouth_box"], "blink", pack["blink_box"])
print(json.dumps([(s["id"], s["open"], s["width"], s["round"], s["press"]) for s in shapes]))
