# WORLD lane: builds the before / after sheets of the room from stills made with shot.cjs (see README.md)
import sys
from PIL import Image, ImageDraw, ImageFont
S, O = sys.argv[1], sys.argv[2]
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
def lab(im, t):
    d = ImageDraw.Draw(im); w = d.textlength(t, font=f); d.rounded_rectangle((10, 10, 26 + w, 46), 10, fill=(28, 16, 56)); d.text((18, 15), t, fill=(255, 255, 255), font=f); return im
L = [('B-384.jpg', 'BEFORE'), ('A-384.jpg', 'AFTER'), ('D-384.jpg', 'AFTER, music on')]
o = Image.new('RGB', (384 * 3 + 16, 545), (28, 16, 56))
for i, (n, t) in enumerate(L): o.paste(lab(Image.open(S + n).crop((0, 0, 384, 545)), t), (i * 392, 0))
o.save(O + 'room_before_after_phone.jpg', quality=86)
L = [('B-1536.jpg', 'BEFORE'), ('A-1536.jpg', 'AFTER'), ('D-1536.jpg', 'AFTER, music on')]
o = Image.new('RGB', (960, 447 * 3 + 16), (28, 16, 56))
for i, (n, t) in enumerate(L): o.paste(lab(Image.open(S + n).crop((0, 0, 1536, 715)).resize((960, 447)), t), (0, i * 455))
o.save(O + 'room_before_after_wide.jpg', quality=84)
Image.open(S + 'D-384.jpg').crop((0, 0, 384, 545)).save(O + 'room_after_phone.jpg', quality=88)
