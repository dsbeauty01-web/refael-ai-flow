"""B2: make Nova's 'mouthless' skin patch (lips inpainted away) + lip colours + lip geometry, in mouth-box space."""
import sys, json, numpy as np, cv2
SRC, BODY0, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
P = json.load(open(f"{OUT}/pack.json"))
x0, y0, bw, bh = P["mouth_box"]
B = np.load(f"{SRC}/body_lm.npz")["pts"]; S = 2/3; CY = 60
can = (B[0] - [0, CY]) * S - [x0, y0]
OUTER = [61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146]
INNER = [78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95]
img = cv2.imread(BODY0)[y0:y0+bh, x0:x0+bw].copy()
ou = can[OUTER].astype(np.float32); inn = can[INNER].astype(np.float32)
# lip mask (outer lips, grown) -> inpaint
m = np.zeros((bh, bw), np.uint8); cv2.fillPoly(m, [np.round(ou*4).astype(np.int32)], 255, shift=2)
m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
skin = cv2.inpaint(img, m, 7, cv2.INPAINT_TELEA)
# soften the inpainted area a little so no streaks, keep grain elsewhere
bl = cv2.GaussianBlur(skin, (0, 0), 2.2)
mf = cv2.GaussianBlur(m, (0, 0), 3).astype(np.float32)[..., None] / 255
skin = (bl * mf + skin * (1 - mf)).astype(np.uint8)
# add back a touch of grain sampled from the cheek
rng = np.random.default_rng(1); grain = rng.normal(0, 2.2, skin.shape)
skin = np.clip(skin + grain * mf, 0, 255).astype(np.uint8)
# alpha: feathered ellipse around the mouth, reaching to the chin top
cxm, cym = ou[:, 0].mean(), ou[:, 1].mean()
a = np.zeros((bh, bw), np.float32)
cv2.ellipse(a, (int(cxm), int(cym + 4)), (int((ou[:,0].max()-ou[:,0].min())/2 + 12), 26), 0, 0, 360, 1.0, -1)
a = cv2.GaussianBlur(a, (0, 0), 5)
rgba = np.dstack([skin, (a * 255).astype(np.uint8)])
cv2.imwrite(f"{OUT}/skin.png", rgba)
# lip colours (BGR -> rgb hex): upper lip band = outer top vs inner top; lower = inner bottom vs outer bottom
up = np.zeros((bh, bw), np.uint8); lo = np.zeros((bh, bw), np.uint8)
cv2.fillPoly(up, [np.round(np.vstack([ou[0:11], inn[10::-1]])).astype(np.int32)], 255)
cv2.fillPoly(lo, [np.round(np.vstack([ou[10:], ou[:1], inn[:1], inn[:9:-1] if False else inn[10:][::-1]])).astype(np.int32)], 255)
def col(mask):
    c = img[mask > 0].reshape(-1, 3).astype(float)
    if not len(c): return "#c86f6f"
    b, g, r = np.median(c, 0); return "#%02x%02x%02x" % (int(r), int(g), int(b))
geo = {"outer": ou.round(1).tolist(), "inner": inn.round(1).tolist(),
       "upper": col(up), "lower": col(lo)}
json.dump(geo, open(f"{OUT}/lips.json", "w"))
print(geo["upper"], geo["lower"], "center", round(cxm,1), round(cym,1))
