#!/usr/bin/env python3
"""rio_pack.py FRAMES -> public/n3d/live/jam/rio.webp, rio.json, ladder.webp. Two pictures of each pose (over black, over white) give colour and soft edge; the ladder is cut from the treehouse's own near layer."""
import sys, json, os, numpy as np; from PIL import Image
D = sys.argv[1]; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/'); J = json.load(open(D + '/rio.json')); w, h, cols = 220, 278, 9; n = len(J['hands']); rows = -(-n // cols); S = Image.new('RGBA', (cols*w, rows*h))
for i in range(n):
    a, b = [np.asarray(Image.open(f'{D}/{i:03d}-{k}.png').convert('RGB')).astype(float)/255 for k in (0, 1)]; al = np.clip(1-(b-a).mean(2), 0, 1); al[al < .02] = 0; c = np.clip(a/np.maximum(al, .02)[..., None], 0, 1)
    # shrink with the colour weighted by the edge, so no dark rim appears
    q = np.dstack([a, al]); im = [Image.fromarray(q[..., k].astype(np.float32), 'F').resize((w, h), Image.LANCZOS) for k in range(4)]; q = np.clip(np.dstack([np.asarray(x) for x in im]), 0, 1); c = np.clip(q[..., :3]/np.maximum(q[..., 3:], .02), 0, 1)
    S.paste(Image.fromarray((np.dstack([c, q[..., 3]])*255).round().astype(np.uint8)), ((i % cols)*w, (i//cols)*h))
S.save(O + 'jam/rio.webp', quality=80, alpha_quality=80, method=6); L = Image.open(O + 'treehouse/wide-near.webp').convert('RGBA').crop((878, 0, 970, 506)); A = np.asarray(L).copy(); yy, xx = np.mgrid[0:506, 0:92]
r = A[..., :3].astype(int); leaf = (r[..., 1] > r[..., 0]*.98); A[leaf & ((xx < 8) | (xx > 84)), 3] = 0; Image.fromarray(A).save(O + 'jam/ladder.webp', quality=82, method=6)
H = [[x[0], x[1]] for x in J['hands']]; hd = np.mean([x[2:] for x in J['hands']], 0); json.dump({'w': w, 'h': h, 'W': cols*w, 'H': rows*h, 'cols': cols, 'acts': J['acts'], 'hands': H, 'head': [round(float(v), 3) for v in hd], 'hit': .30, 'ladder': {'x': .335, 'y': .14, 'w': .20, 'a': 5.5}}, open(O + 'jam/rio.json', 'w'), separators=(',', ':')); print(n, S.size, os.path.getsize(O + 'jam/rio.webp'), os.path.getsize(O + 'jam/ladder.webp'), hd)
