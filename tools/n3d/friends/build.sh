#!/usr/bin/env bash
# FRIENDS lane (n61, 1 Jan 2027): one painted model in, the living phone version out. build.sh NAME raw.glb   (the raw file is the owner's paid asset: it stays outside the repo)
# red.mjs: fewer triangles -> rig.py / rig_NAME.py: bones, soft weights, face places, skin colours -> pack.mjs: three levels in public/n3d/live/friends. Tools: npm gltf-transform, meshoptimizer, sharp ($DEPS) and numpy, scipy, pillow.
set -euo pipefail; H="$(cd "$(dirname "$0")" && pwd)"; D="${WORLD_DEPS:-/dev/shm/world-deps}"; T="${TMPDIR:-/tmp}/friends"; mkdir -p "$T"; cp "$H/red.mjs" "$H/pack.mjs" "$D/"
node "$D/red.mjs" "$2" "$T/$1.red.glb" "${3:-13800}"; (cd "$H" && python3 rig.py "$1" "$T/$1.red.glb" "$T/$1.rig.glb"); node "$D/pack.mjs" "$T/$1.rig.glb" "$H/../../../public/n3d/live/friends" "$1"
