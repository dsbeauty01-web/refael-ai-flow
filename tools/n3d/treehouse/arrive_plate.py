#!/usr/bin/env python3
"""The room as ONE small picture in the engine's 1707 x 1500 frame, for the seconds before the 3D stands (arrive/boot.js, play.html): python3 arrive_plate.py <folder with tall.png wide.png> <out>. Same places as PIC in live/mods/treehouse.js."""
import sys, cv2, numpy as np
src, out = sys.argv[1:3]
for n, f, s, x, y in [('p', 'tall', 1.05, 430, 100), ('w', 'wide', 1.45, 0, 120)]:
    im = cv2.imread(f'{src}/{f}.png'); K = .6; W, H = round(1707 * K), round(1500 * K); X, Y = np.meshgrid(((np.arange(W) + .5) / K - x) / s, ((np.arange(H) + .5) / K - y) / s)
    o = cv2.remap(im, X.astype(np.float32), Y.astype(np.float32), cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT); cv2.imwrite(f'{out}/plate-{n}.webp', o, [cv2.IMWRITE_WEBP_QUALITY, 74])
