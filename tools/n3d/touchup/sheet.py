"""python3 sheet.py <dir with b-*/a-* pictures of shots.cjs> <out.jpg>"""
import sys, glob
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:]; F = ImageFont.truetype(next(iter(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf', recursive=True))), 34); P = 20; W, H = 560, 560
o = Image.new('RGB', (P * 5 + W * 2 + 320 * 2, 60 + (H + P) * 2), '#241543'); D = ImageDraw.Draw(o)
for r, (f, w) in enumerate([('home-3-face', 'home-20'), ('rio-12-face', 'rio-2')]):
    x = P
    for n, sz in ((f, W), (w, 320)):
        for k, t in (('b', 'BEFORE'), ('a', 'AFTER')):
            i = Image.open(f'{d}/{k}-{n}.png').convert('RGB'); i = i.resize((W, H), Image.LANCZOS) if sz == W else i.resize((320, i.height * 320 // i.width), Image.LANCZOS).crop((0, 0, 320, H)); o.paste(i, (x, 60 + r * (H + P)))
            if r == 0: D.text((x + sz // 2, 30), t, font=F, fill='#ffd23f' if k == 'a' else '#ffffff', anchor='mm')
            x += sz + P
o.save(out, quality=90)
