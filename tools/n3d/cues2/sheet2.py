# One sheet from stills: python3 -I sheet2.py <out.jpg> <cols> <cell width> <still> [<still> ...]   (a missing still = an empty cell)
import sys, os
from PIL import Image, ImageDraw
out, cols, cw = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sys.argv[4:]
ims = [Image.open(f).convert('RGB') if os.path.exists(f) else None for f in fs]; a = next(i for i in ims if i); ch = round(cw * a.height / a.width); rows = -(-len(fs) // cols)
W = Image.new('RGB', (cols * cw, rows * (ch + 16)), '#1b1238'); d = ImageDraw.Draw(W)
for i, im in enumerate(ims):
    x, y = (i % cols) * cw, (i // cols) * (ch + 16)
    if im: W.paste(im.resize((cw, ch)), (x, y + 16))
    d.text((x + 4, y + 2), os.path.basename(fs[i]).replace('.jpg', '') + ('' if im else '  (missing)'), fill='#fff')
W.save(out, quality=86)
