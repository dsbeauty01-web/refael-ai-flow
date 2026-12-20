"""Make tops_purple.png (dark vest -> Nova purple, white shirt kept) and acc_pink.png (blue bow -> pink)
from Shino's own textures (glTF images 17 and 18). usage: python3 shino_recolor.py shino_pink.glb"""
import sys, io, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glbio import load
from PIL import Image
j, b = load(sys.argv[1])
def img(i):
    bv = j['bufferViews'][j['images'][i]['bufferView']]; o = bv.get('byteOffset', 0)
    return Image.open(io.BytesIO(bytes(b[o:o + bv['byteLength']]))).convert('RGBA')
im = img(17); a = np.array(im.convert('RGB').convert('HSV')).astype(np.float32) / 255
h, s, v = a[..., 0], a[..., 1], a[..., 2]
m = v < 0.62; w = np.clip((0.62 - v) / 0.12, 0, 1)
out = np.stack([np.where(m, 0.75, h), s * (1 - w) + np.clip(s * 0.6 + 0.45, 0, 0.75) * w, v * (1 - w) + np.clip(v * 1.9 + 0.08, 0, 0.85) * w], -1)
o = Image.fromarray((np.where(m[..., None], out, a) * 255).astype(np.uint8), 'HSV').convert('RGB')
Image.merge('RGBA', (*o.split(), im.split()[3])).save('tops_purple.png', optimize=True)
im = img(18); hsv = np.array(im.convert('RGB').convert('HSV')).astype(np.float32)
hsv[..., 0] = np.where(hsv[..., 1] > 60, 235, hsv[..., 0])
o = Image.fromarray(hsv.astype(np.uint8), 'HSV').convert('RGB'); Image.merge('RGBA', (*o.split(), im.split()[3])).save('acc_pink.png')
print('ok tops_purple.png acc_pink.png')
