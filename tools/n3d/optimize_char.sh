#!/bin/bash
# Shrink a baked TalkingHead character for phones: rig fix -> sparse morphs -> prune -> webp textures.
# usage: optimize_char.sh in.glb out.glb [face_tex=1024] [body_tex=512]
set -e
D=$(cd "$(dirname "$0")" && pwd); IN=$1; OUT=$2; G="npx -y @gltf-transform/cli@4"
TMP=$(mktemp -d)
python3 "$D/nova_rig_fix.py" "$IN" "$D/../../public/n3d/nova-test.glb" "$TMP/a.glb" >/dev/null
$G dedup "$TMP/a.glb" "$TMP/b.glb" >/dev/null
$G sparse "$TMP/b.glb" "$TMP/c.glb" >/dev/null
$G resize "$TMP/c.glb" "$TMP/d.glb" --width ${3:-1024} --height ${3:-1024} >/dev/null
$G webp "$TMP/d.glb" "$TMP/e.glb" --quality 82 >/dev/null
$G prune "$TMP/e.glb" "$OUT" --keep-attributes false --keep-leaves true >/dev/null
rm -rf "$TMP"; ls -la "$OUT"
