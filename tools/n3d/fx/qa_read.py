# Reads the stills of qa.cjs (same moment with and without the light effects) and measures:
#   face: how much the add-on changes the picture inside her face box (mean change 0-255, and the share of face points that got much brighter)
#   wash: share of the whole picture that is nearly white (all of R, G, B over 235), with and without
# and builds contact sheets (on | off | face crop x3).   python3 qa_read.py /dev/shm/out/ready t-up
import json, sys
from PIL import Image, ImageChops, ImageStat, ImageDraw
out, page = sys.argv[1], sys.argv[2]
d = json.load(open(f'{out}/fxqa_stills_{page}.json')); rows = []
def white(im): r, g, b = im.split(); m = ImageChops.darker(ImageChops.darker(r, g), b).point(lambda v: 255 if v > 235 else 0); return ImageStat.Stat(m).mean[0] / 255
tiles = []
for r in d['res']:
    on = Image.open(f"{out}/fx/{r['name']}_on.jpg").convert('RGB'); off = Image.open(f"{out}/fx/{r['name']}_off.jpg").convert('RGB')
    x, y, w, h = r['face']; box = (max(0, x), max(0, y), min(390, x + w), min(844, y + h)); fo, ff = on.crop(box), off.crop(box)
    diff = ImageChops.difference(fo, ff).convert('L'); lum = ImageChops.subtract(fo.convert('L'), ff.convert('L'))
    row = dict(name=r['name'].replace(page + '_', ''), late=r.get('secAfterEvent'), sprites=r['fx'], gold=r['gold'], face_change=round(ImageStat.Stat(diff).mean[0], 1), face_brighter_pct=round(100 * ImageStat.Stat(lum.point(lambda v: 255 if v > 40 else 0)).mean[0] / 255, 1),
               face_lum_off=round(ImageStat.Stat(ff.convert('L')).mean[0]), face_lum_on=round(ImageStat.Stat(fo.convert('L')).mean[0]), white_off_pct=round(100 * white(off), 1), white_on_pct=round(100 * white(on), 1), lum_off=round(ImageStat.Stat(off.convert('L')).mean[0]), lum_on=round(ImageStat.Stat(on.convert('L')).mean[0]))
    rows.append(row); print(row)
    t = Image.new('RGB', (390 * 2 + 300, 844), (20, 20, 30)); t.paste(on, (0, 0)); t.paste(off, (390, 0)); t.paste(fo.resize((300, int(300 * fo.height / max(1, fo.width)))), (780, 30)); t.paste(ff.resize((300, int(300 * ff.height / max(1, ff.width)))), (780, 430))
    g = ImageDraw.Draw(t); g.rectangle(box, outline=(0, 255, 0)); g.text((784, 6), row['name'] + '  WITH (left, top) / WITHOUT', fill=(255, 255, 255)); g.text((784, 800), f"face change {row['face_change']}  white {row['white_off_pct']}->{row['white_on_pct']}%", fill=(255, 255, 255)); tiles.append(t)
for i in range(0, len(tiles), 3):
    s = Image.new('RGB', (1080 * 3, 844)); [s.paste(t, (j * 1080, 0)) for j, t in enumerate(tiles[i:i + 3])]; s = s.resize((1944, 506)); s.save(f'{out}/fx/sheet_{page}_{i // 3 + 1}.jpg', quality=88)
json.dump(rows, open(f'{out}/fxqa_read_{page}.json', 'w'), indent=1)
