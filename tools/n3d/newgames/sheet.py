import sys, glob
from PIL import Image
# sheet.py out.jpg cols height files...
o, c, h = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); I = [Image.open(f).convert('RGB') for f in sys.argv[4:]]; I = [i.resize((round(i.width*h/i.height), h), Image.LANCZOS) for i in I]; w = max(i.width for i in I); r = (len(I)+c-1)//c
S = Image.new('RGB', (c*w+(c-1)*4, r*h+(r-1)*4), 'white')
for k, i in enumerate(I): S.paste(i, (k % c*(w+4), k//c*(h+4)))
S.save(o, quality=88)
