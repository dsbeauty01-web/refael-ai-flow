#!/usr/bin/env python3
"""Cue lab sheets: python3 -I sheet.py <run folder> <out folder> [player ...]
One sheet per player: for every moment the crop of Nova and the You box (as the game drew it, 240x320) side by side, with the measured light-to-body distances.
Also table.md: the worst distance per player and part."""
import sys, json, os, glob
from PIL import Image, ImageDraw, ImageFont
run, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
names = sys.argv[3:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(run + '/*.json') if not os.path.basename(f).startswith('fall_'))
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
except Exception: F = ImageFont.load_default()
PARTS = ['knees', 'hips', 'ribs', 'shoulders', 'head']
def cell(d, name, m, mm):
    H = 320; im = Image.open(f'{run}/{name}_{m}.jpg').convert('RGB'); n = mm['nova']
    h = max(40, n['feet'][1] - n['top'][1]); cx = (n['top'][0] + n['feet'][0]) / 2
    box = [int(cx - .36 * h), int(n['top'][1] - .10 * h), int(cx + .36 * h), int(n['feet'][1] + .06 * h)]
    nv = im.crop(box); nv = nv.resize((int(nv.width * H / nv.height), H), Image.LANCZOS)
    you = Image.open(f'{run}/{name}_{m}.you.png').convert('RGB')
    c = Image.new('RGB', (nv.width + you.width + 6, H + 52), '#1b1238'); c.paste(nv, (0, 0)); c.paste(you, (nv.width + 6, 0)); g = ImageDraw.Draw(c)
    t = mm.get('task'); lab = f"{m} {'+'.join(t['parts']) if t and isinstance(t['parts'], list) else (t['parts'] if t else '-')} {t['mode'] if t else ''} act:{mm['you'].get('act','')}"
    g.text((4, H + 2), lab[:60], font=F, fill='#ffd23f')
    yl = ' '.join(f"{p[:2]}{v['pct']:.0f}" + ('' if v['lightInBox'] else '!out') for p, v in mm['you']['lights'].items() if v['on'] or True)
    nl = ' '.join(f"{p[:2]}{v['pct']:.0f}" for p, v in mm['nova']['lights'].items() if v['on'])
    g.text((4, H + 18), f"you% {yl}"[:62], font=F, fill='#fff'); g.text((4, H + 34), f"nova% {nl} sign:{mm['you'].get('sign','')[:24]}"[:62], font=F, fill='#9fdcff')
    return c
rows = []
for name in names:
    d = json.load(open(f'{run}/{name}.json')); cells = [cell(d, name, m, mm) for m, mm in d['moments'].items() if mm]
    worst = {}
    for m, mm in d['moments'].items():
        if not mm: continue
        for side in ('you', 'nova'):
            for p, v in mm[side]['lights'].items():
                if side == 'nova' and not v['on']: continue
                k = (side, p); worst[k] = max(worst.get(k, 0), v['pct'])
        for p in PARTS:
            v = mm['you']['lights'].get(p)
            if v and not v['lightInBox']: worst[('out', p)] = 1
    rows.append((name, d, worst))
    PER = 4; cw = max(c.width for c in cells) + 8; ch = cells[0].height + 6; R = (len(cells) + PER - 1) // PER
    S = Image.new('RGB', (cw * PER, ch * R + 20), '#000')
    ImageDraw.Draw(S).text((4, 2), f"{name}: {d['note']}  screen {d['view'][0]}x{d['view'][1]} camera {d['cam'][0]}x{d['cam'][1]}", font=F, fill='#fff')
    for i, c in enumerate(cells): S.paste(c, ((i % PER) * cw, 20 + (i // PER) * ch))
    S.save(f'{out}/sheet_{name}.jpg', quality=85)
with open(f'{out}/table.md', 'w') as f:
    f.write('| Player | You box: worst light-to-part distance, % of the body height in the box (knees, hips, ribs, shoulders, head) | lights outside the box | Nova: worst % (lit parts) | body height in the box, screen px | counted lifts, end |\n|---|---|---|---|---|---|\n')
    for name, d, w in rows:
        y = ', '.join(f"{w.get(('you', p), float('nan')):.1f}" if ('you', p) in w else '-' for p in PARTS); o = ' '.join(p for p in PARTS if ('out', p) in w) or 'none'
        n = ', '.join(f"{w.get(('nova', p)):.1f}" if ('nova', p) in w else '-' for p in PARTS)
        bp = [mm['you'].get('bodyPx') for mm in d['moments'].values() if mm and mm['you'].get('bodyPx')]
        up = d.get('UP') or {}
        f.write(f"| {name}: {d['note']} | {y} | {o} | {n} | {min(bp) if bp else '-'} to {max(bp) if bp else '-'} | {up.get('lifts','-')} lifts, {up.get('parts','-')} parts, {d.get('end')} s |\n")
print(open(f'{out}/table.md').read())
