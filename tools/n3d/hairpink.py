"""Recolor a VRoid character's hair textures to Nova pink, keeping the painted shading.
usage: python3 hairpink.py in.glb out.glb glbio_dir 'Hair,HairBack'"""
import sys, io, numpy as np
sys.path.insert(0, sys.argv[3])
from glbio import load, save
from PIL import Image
j, b = load(sys.argv[1]); mats = sys.argv[4].split(',')
PINK_HI = np.array([255, 196, 222], np.float32); PINK_LO = np.array([176, 78, 128], np.float32)
done = set()
for m in j['materials']:
    if m['name'] not in mats: continue
    m['pbrMetallicRoughness']['baseColorFactor'] = [1, 1, 1, 1]
    ti = m['pbrMetallicRoughness']['baseColorTexture']['index']; ii = j['textures'][ti]['source']
    if ii in done: continue
    done.add(ii); im = j['images'][ii]; bv = j['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0)
    img = Image.open(io.BytesIO(bytes(b[o:o + bv['byteLength']]))).convert('RGBA')
    a = np.array(img).astype(np.float32); lum = a[..., :3].mean(-1)
    lo, hi = np.percentile(lum[a[..., 3] > 10], [2, 98]); t = np.clip((lum - lo) / max(hi - lo, 1), 0, 1)[..., None] ** 0.8
    a[..., :3] = PINK_LO * (1 - t) + PINK_HI * t
    buf = io.BytesIO(); Image.fromarray(a.astype(np.uint8), 'RGBA').save(buf, 'PNG', optimize=True); data = buf.getvalue()
    while len(b) % 4: b.append(0)
    off = len(b); b.extend(data); j['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': len(data)})
    im['bufferView'] = len(j['bufferViews']) - 1; im['mimeType'] = 'image/png'
    print('recolored image', ii, img.size)
for m in j['materials']:
    if m['name'] == 'FaceBrow': m['pbrMetallicRoughness']['baseColorFactor'] = [0.85, 0.5, 0.62, 1]
j['buffers'][0]['byteLength'] = len(b); save(sys.argv[2], j, b); print('ok')
