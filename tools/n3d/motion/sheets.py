"""Stills for the outside judge: per clip one sheet of 12 moments over the clip and one of 10 pictures in a row round the film's biggest stop (film on top, character under it).
python3 sheets.py QA/TAG CHAR OUTDIR"""
import sys, json, glob, os, cv2, numpy as np
d, c, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
for f in sorted(glob.glob(f'{d}/{c}-*.json')):
    if 'bones' in f: continue
    R = json.load(open(f)); n = os.path.basename(f)[:-5].split('-', 1)[1]; v = cv2.VideoCapture(f[:-5] + '.mp4'); F = []
    while True:
        ok, im = v.read()
        if not ok: break
        F.append(im)
    w = F[0].shape[1] // 3; H = R['hits']['list']; t0 = max(H, key=lambda h: h[2])[1] if H else len(F) // 2
    def sheet(idx, name, sc):
        top = np.hstack([cv2.resize(F[i][:, :w], None, fx=sc, fy=sc) for i in idx]); bot = np.hstack([cv2.resize(F[i][:, w:2 * w], None, fx=sc, fy=sc) for i in idx])
        for k, i in enumerate(idx): cv2.putText(top, str(i), (int(k * w * sc) + 6, 18), cv2.FONT_HERSHEY_SIMPLEX, .5, (255, 255, 255), 1, cv2.LINE_AA)
        cv2.imwrite(f'{out}/{c}-{n}-{name}.jpg', np.vstack([top, bot]), [cv2.IMWRITE_JPEG_QUALITY, 82])
    sheet([int(x) for x in np.linspace(4, len(F) - 5, 12)], 'over', .45); a = int(np.clip(t0 - 5, 0, len(F) - 10)); sheet(list(range(a, a + 10)), 'stop', .55)
print('sheets in', out)
