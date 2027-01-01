#!/usr/bin/env python3
"""TREEHOUSE (lane n72): cuts the two approved empty rooms (our own generated pictures, Google Drive ids in README) into layers for live/mods/treehouse.js. Numbers only, nothing generated.
   python3 plate.py <folder with tall.png, wide.png> <out folder>
   <k>-room.webp  the room without what hangs near us (filled in behind it)    <k>-near.webp  lanterns, plants, ladder, with a soft edge (RGBA)
   <k>-far.webp   the view in the window, a little larger than the hole        <k>-mask.webp  R window hole, G things that glow, B sky (in the hole) or leaves that can rustle (in the room)"""
import sys, cv2, numpy as np
src, out = sys.argv[1:3]
K = {
 'tall': dict(size=(720, 1280), win=[(243,380),(243,340),(250,290),(262,250),(283,208),(310,178),(340,155),(360,143),(400,122),(440,109),(480,102),(520,101),(560,106),(600,120),(640,143),(660,160),(680,185),(700,215),(715,245),(730,290),(735,350),(730,410),(710,470),(690,500),(670,524),(650,545),(620,562),(600,572),(560,590),(520,600),(480,604),(440,603),(400,596),(360,577),(330,558),(300,533),(280,508),(262,475),(252,440),(245,410)],
  lan=[(2,40,37,43),(2,237,48,47),(211,124,49,43),(631,26,49,50)], bulb=[(156,62),(298,74),(38,124),(3,141),(404,66),(493,40)],
  pots=[[(36,142),(120,142),(106,201),(50,201)], [(38,60),(80,42),(122,60),(122,145),(36,145)], [(178,50),(250,45),(252,85),(180,85)]],
  cord=[[(58,0),(38,150)],[(73,0),(60,90),(58,140)],[(88,0),(82,150)],[(100,0),(112,90),(120,160)],[(192,0),(175,95)],[(212,0),(209,82)],[(243,0),(256,50)],[(24,140),(34,205)],[(112,100),(96,145)]],
  leaf=[(28,0,150,392),(172,0,300,232),(194,222,286,540),(221,540,288,706),(540,0,652,226),(668,0,690,82)], dark=[(585,105,655,232)],
  rope=[([(656,0),(660,300),(664,500),(669,805)],17)] + [([(654,a),(740,b)],16) for a,b in [(90,76),(158,146),(225,212),(296,284),(368,356),(439,430),(512,506),(585,580),(654,650),(725,722),(800,801)]],
  green=[(0,400,225,760),(225,595,450,790),(590,550,720,720)], sky=[(440,110,735,420)], seed=None),
 'wide': dict(size=(1280, 720), win=None, ell=(667,233,183.5,165),
  lan=[(216,20,42,44),(345,160,34,31),(440,108,39,35),(808,25,37,38),(1123,-10,57,56),(1202,166,42,34)], bulb=[(240,136),(364,49),(527,55),(595,49),(671,33),(842,80),(974,40),(1016,11),(1271,176)],
  pots=[[(255,73),(314,73),(306,115),(262,115)],[(256,40),(310,30),(322,75),(252,75)],[(418,40),(470,35),(480,72),(420,72)],[(974,160),(1012,160),(1006,190),(981,190)],[(1052,118),(1110,118),(1106,172),(1056,172)],[(1034,75),(1120,75),(1120,120),(1034,120)],[(1202,42),(1277,42),(1268,110),(1210,110)],[(1185,0),(1280,0),(1280,45),(1190,45)],[(970,125),(1016,125),(1016,162),(970,162)]],
  cord=[[(348,25),(348,62),(330,132)],[(348,62),(368,132)],[(266,0),(253,80)],[(278,0),(262,70)],[(290,0),(288,60)],[(303,0),(315,80)],[(428,0),(416,80)],[(442,0),(440,70)],[(456,0),(470,60)],[(992,30),(992,85),(976,140)],[(992,85),(1005,135)],[(992,85),(996,150)],[(1068,0),(1048,90)],[(1070,0),(1076,115)],[(1076,10),(1104,85)],[(1186,110),(1178,140)],[(1198,105),(1206,120)]],
  leaf=[(110,0,178,95),(246,0,334,206),(408,0,512,192),(426,185,474,302),(712,0,892,168),(960,95,1022,306),(1014,50,1078,314),(1078,50,1146,278),(1130,0,1280,246)], dark=[(746,70,782,166)],
  rope=[([(889,0),(892,300),(893,497)],13),([(953,0),(957,300),(958,497)],13)] + [([(886,a),(960,b)],13) for a,b in [(102,90),(147,137),(192,181),(236,227),(281,274),(324,319),(368,366),(411,410),(455,454),(486,486)]],
  green=[(0,190,110,420),(270,280,480,480),(480,380,560,450),(780,350,880,440),(920,300,1180,480),(200,210,290,340)], sky=[(620,120,850,290)], seed=None)}
S = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
for k, c in K.items():
    im = cv2.imread(f'{src}/{k}.png'); h, w = im.shape[:2]
    # crisper boards (the picture is shown a little larger than it is), and the shine on the window frame warm, not greenish
    fl = np.clip((np.arange(h) - (776 if k == 'tall' else 490)) / 30, 0, 1)[:, None, None]; q = im.astype(np.float32); q = q + (q - cv2.GaussianBlur(q, (0, 0), 1.3)) * (.45 + .75 * fl) + (q - cv2.GaussianBlur(q, (0, 0), 5)) * .22 * fl; im = np.clip(q, 0, 255).astype(np.uint8)
    hs = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); rm = np.zeros((h, w), np.uint8)
    if k == 'tall': cv2.polylines(rm, [np.array(c['win'], np.int32)], True, 255, 34)
    else: x_, y_, a_, e_ = c['ell']; cv2.ellipse(rm, ((x_, y_), (2 * a_ + 16, 2 * e_ + 16), 0), 255, 34)
    g_ = ((rm > 0) & (hs[..., 2] > 205) & (hs[..., 0] > 17) & (hs[..., 0] < 42)).astype(np.float32); inside = np.zeros((h, w), np.uint8)
    if k == 'tall': cv2.fillPoly(inside, [np.array(c['win'], np.int32)], 255)
    else: cv2.ellipse(inside, ((x_, y_), (2 * a_, 2 * e_), 0), 255, -1)
    g_[inside > 0] = 0; g_ = cv2.GaussianBlur(g_, (0, 0), 1.2)[..., None]; im = np.clip(im * (1 - g_ * (1 - np.array([.80, .87, 1.0]))), 0, 255).astype(np.uint8)
    f = im.astype(np.float32) / 255; b, g, r = f[..., 0], f[..., 1], f[..., 2]; lum = .114 * b + .587 * g + .3 * r
    z = lambda: np.zeros((h, w), np.uint8)
    win = z()
    if c['win']: cv2.fillPoly(win, [np.array(c['win'], np.int32)], 255)
    else: x, y, a, e = c['ell']; cv2.ellipse(win, ((x, y), (2 * a, 2 * e), 0), 255, -1)
    near = z()
    for x, y, a, e in c['lan']: cv2.ellipse(near, ((float(x), float(y)), (2. * a, 2. * e), 0), 255, -1)
    for p in c['pots']: cv2.fillPoly(near, [np.array(p, np.int32)], 255)
    for p in c['cord']: cv2.polylines(near, [np.array(p, np.int32)], False, 255, 4, cv2.LINE_AA)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); H, Sa, Va = hsv[..., 0], hsv[..., 1], hsv[..., 2]; leaf = ((H >= 20) & (H <= 75) & (Sa > 105) & (Va > 25) & ~((Va > 225) & (Sa < 150))).astype(np.uint8) * 255; lm = z()
    for x0, y0, x1, y1 in c['leaf']: lm[y0:y1, x0:x1] = leaf[y0:y1, x0:x1]
    lm[win > 0] = 0
    for x0, y0, x1, y1 in c['dark']: q = ((lum < .60) & (g > .8 * r) & (b < .8 * g)).astype(np.uint8) * 255; lm[y0:y1, x0:x1] |= cv2.morphologyEx(q, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))[y0:y1, x0:x1]
    if k == 'tall': lm[222:706, 240:286] |= (leaf[222:706, 240:286] * (Sa[222:706, 240:286] > 165) & cv2.dilate(255 - win, np.ones((9, 9), np.uint8))[222:706, 240:286])
    lm = cv2.morphologyEx(lm, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(lm)
    for i in range(1, n):
        if st[i, 4] < 22: lm[lab == i] = 0
    near |= cv2.dilate(lm, np.ones((3, 3), np.uint8))
    for p, t in c['rope']: cv2.polylines(near, [np.array(p, np.int32)], False, 255, t, cv2.LINE_AA)
    a = cv2.GaussianBlur(near, (0, 0), .9); hole = cv2.dilate(near, np.ones((5, 5), np.uint8))
    for x0, y0, x1, y1 in c['dark']: hole[y0:y1, x0:x1] = np.maximum(hole[y0:y1, x0:x1], cv2.dilate(near, np.ones((13, 13), np.uint8))[y0:y1, x0:x1])   # leaves in front of the bright sky: no pale ghost stays behind them
    clean = cv2.inpaint(im, hole, 6, cv2.INPAINT_TELEA); soft = cv2.GaussianBlur(clean, (0, 0), 2.2); m = cv2.GaussianBlur(hole, (0, 0), 2)[..., None] / 255.; clean = (clean * (1 - m) + soft * m).astype(np.uint8)
    # the view: what is in the hole, carried on a little past its edge
    inn = cv2.erode(win, np.ones((7, 7), np.uint8)); ys, xs = np.where(win); P = 20; x0, x1, y0, y1 = max(0, xs.min() - P), min(w, xs.max() + P), max(0, ys.min() - P), min(h, ys.max() + P)
    far = clean.copy(); idx = cv2.distanceTransformWithLabels(255 - inn, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)[1]; yy, xx = np.where(inn > 0); lut = np.zeros((idx.max() + 1, 2), int); lut[idx[yy, xx]] = np.stack([yy, xx], 1); q = lut[idx]; far = far[q[..., 0], q[..., 1]]; fb = cv2.GaussianBlur(far, (0, 0), 3); mm = (inn[..., None] > 0); far = np.where(mm, clean, fb)[y0:y1, x0:x1]
    glow = np.zeros((h, w), np.float32)
    for x, y, A, e in c['lan']:
        Y, X = np.mgrid[0:h, 0:w]; d = ((X - x) / A) ** 2 + ((Y - y) / e) ** 2; glow = np.maximum(glow, np.where(d < 1, 1 - .45 * d, .55 * np.exp(-(np.sqrt(d) - 1) * 2.4)))
    for x, y in c['bulb']: Y, X = np.mgrid[0:h, 0:w]; d = np.hypot(X - x, Y - y); glow = np.maximum(glow, np.exp(-(d / 11) ** 1.3))
    sky = np.zeros((h, w), np.float32); 
    for X0, Y0, X1, Y1 in c['sky']: sky[Y0:Y1, X0:X1] = (((lum > .62) & (r > .7) & (b > .35)) & (win > 0))[Y0:Y1, X0:X1]
    sky = cv2.GaussianBlur(cv2.erode(sky, np.ones((3, 3))), (0, 0), 2.5)
    gr = np.zeros((h, w), np.float32)
    for X0, Y0, X1, Y1 in c['green']: gr[Y0:Y1, X0:X1] = (leaf > 0)[Y0:Y1, X0:X1]
    gr = cv2.GaussianBlur(gr, (0, 0), 6); W = cv2.GaussianBlur(win, (0, 0), 1.0).astype(np.float32) / 255
    mask = np.dstack([np.where(win > 0, sky, gr), glow, W]); mask = cv2.resize((np.clip(mask, 0, 1) * 255).astype(np.uint8), (w * 3 // 4, h * 3 // 4), interpolation=cv2.INTER_AREA)
    wp = lambda q: [cv2.IMWRITE_WEBP_QUALITY, q]
    cv2.imwrite(f'{out}/{k}-room.webp', clean, wp(86)); cv2.imwrite(f'{out}/{k}-far.webp', far, wp(86)); cv2.imwrite(f'{out}/{k}-mask.webp', mask, wp(80)); 
    nf = np.dstack([im, a]); nc = cv2.boundingRect(near); fill = cv2.inpaint(im, ((a < 120) & (a > 0)).astype(np.uint8) * 255, 3, cv2.INPAINT_TELEA); nf = np.dstack([np.where(a[..., None] > 0, fill, 0), a]); H_ = int(nc[1] + nc[3] + 4) ; nf = nf[:min(h, H_)]; cv2.imwrite(f'{out}/{k}-near.webp', nf, wp(84))
    print(k, 'far box', (x0, y0, x1, y1), 'near h', nf.shape[0]); dbg = (nf.astype(np.float32)[..., :3] * (nf[..., 3:] / 255.) + 255 * np.array([1, 0, 1]) * (1 - nf[..., 3:] / 255.)).astype(np.uint8); cv2.imwrite(f'/dev/shm/t/{k}-dbg.png', np.hstack([dbg, clean[:nf.shape[0]]])); cv2.imwrite(f'/dev/shm/t/{k}-mdbg.png', mask); cv2.imwrite(f'/dev/shm/t/{k}-far.png', far)
