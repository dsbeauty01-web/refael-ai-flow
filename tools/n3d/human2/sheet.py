# joins the stills of shapes.cjs into one labelled sheet: python3 sheet.py <dir> <out.jpg> [cols] [crop: x0,y0,x1,y1 in parts of the picture]
import sys, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 7; crop = [float(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else [0, 0, 1, 1]
names = ['sil', 'PP', 'FF', 'TH', 'DD', 'kk', 'CH', 'SS', 'nn', 'RR', 'aa', 'E', 'I', 'O', 'U', 'blink', 'smile', 'grin', 'brows', 'jaw', 'look']; names = [n for n in names if os.path.exists(f'{d}/{n}.jpg')]
ims = []
for n in names:
    im = Image.open(f'{d}/{n}.jpg'); w, h = im.size; ims.append(im.crop((int(crop[0] * w), int(crop[1] * h), int(crop[2] * w), int(crop[3] * h))))
w, h = ims[0].size; rows = (len(ims) + cols - 1) // cols; sh = Image.new('RGB', (cols * w, rows * (h + 22)), 'white'); dr = ImageDraw.Draw(sh)
for i, (n, im) in enumerate(zip(names, ims)): x, y = (i % cols) * w, (i // cols) * (h + 22); sh.paste(im, (x, y)); dr.text((x + 6, y + h + 4), n, fill='black')
sh.save(out, quality=88); print(out, sh.size)
