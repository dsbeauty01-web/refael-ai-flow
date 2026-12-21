"""Paste each mouth (and the blink) onto body frames with the face track, the same way the page will. Writes a contact sheet."""
import sys, json, cv2, numpy as np
P = sys.argv[1]; pack = json.load(open(f"{P}/pack.json"))
cap = cv2.VideoCapture(f"{P}/body.mp4"); frames = []
while True:
    ok, f = cap.read()
    if not ok: break
    frames.append(f)
n = pack["video"]["frames"]
def put(img, patch_path, box, j):
    p = cv2.imread(patch_path, cv2.IMREAD_UNCHANGED).astype(np.float32)
    x0, y0, w, h = box
    big = np.zeros((img.shape[0], img.shape[1], 4), np.float32); big[y0:y0 + h, x0:x0 + w] = p
    M = np.array(pack["track"][j]).reshape(2, 3)
    wb = cv2.warpAffine(big, M, (img.shape[1], img.shape[0]), flags=cv2.INTER_LINEAR)
    a = wb[..., 3:4] / 255.0
    return (img * (1 - a) + wb[..., :3] * a).astype(np.uint8)
tiles = []
js = [0, 100, 200, 300]
for k, s in enumerate(pack["shapes"]):
    j = js[k % len(js)]
    im = put(frames[j].astype(np.float32), f"{P}/{s['id']}.webp", pack["mouth_box"], j)
    x0, y0, w, h = pack["mouth_box"]; c = im[y0 - 60:y0 + h + 30, x0 - 50:x0 + w + 50]
    c = cv2.resize(c, (240, int(240 * c.shape[0] / c.shape[1])))
    cv2.putText(c, f"{s['id']} f{j}", (4, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 2); tiles.append(c)
im = put(frames[150].astype(np.float32), f"{P}/blink.webp", pack["blink_box"], 150)
x0, y0, w, h = pack["blink_box"]; c = im[y0 - 40:y0 + h + 140, x0 - 30:x0 + w + 30]
tiles.append(cv2.resize(c, (240, int(240 * c.shape[0] / c.shape[1]))))
H = max(t.shape[0] for t in tiles); tiles = [cv2.copyMakeBorder(t, 0, H - t.shape[0], 0, 0, cv2.BORDER_CONSTANT) for t in tiles]
while len(tiles) % 6: tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite(sys.argv[2], np.vstack([np.hstack(tiles[i:i + 6]) for i in range(0, len(tiles), 6)]))
# full frame with mouth m4 (widest open) for context
full = put(frames[100].astype(np.float32), f"{P}/m4.webp", pack["mouth_box"], 100)
cv2.imwrite(sys.argv[2].replace(".jpg", "_full.jpg"), cv2.resize(full, (360, 360)))
print("ok", len(frames), "frames")
