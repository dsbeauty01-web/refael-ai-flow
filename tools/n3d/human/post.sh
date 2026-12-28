#!/bin/bash
# raw GLB -> phone GLB: alpha cut-out for hair, meshopt, webp. usage: post.sh <dir> <out.glb>
set -e; D=$1; G="npx -y @gltf-transform/cli@4"
python3 - "$D/nova_h_raw.glb" "$D/a.glb" <<'P'
import json, struct, sys
b = open(sys.argv[1], 'rb').read(); l = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + l]); rest = b[20 + l:]
for m in j['materials']:
    m['doubleSided'] = m['name'] != 'hn_body'
    if m['name'] == 'hn_hairs': m['alphaMode'] = 'MASK'; m['alphaCutoff'] = .3
    else: m.pop('alphaMode', None)
j['asset']['copyright'] = 'Human Nova test model. Made with MPFB/MakeHuman assets (CC0) and a hoodie by Elvaerwyn (CC-BY). See CREDITS.md'
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + len(rest)) + struct.pack('<II', len(js), 0x4E4F534A) + js + rest)
P
$G webp "$D/a.glb" "$D/b.glb" --quality 86 > /dev/null
$G meshopt "$D/b.glb" "$2" --level medium > /dev/null
ls -la "$2"
