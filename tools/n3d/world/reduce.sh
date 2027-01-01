#!/usr/bin/env bash
# WORLD lane (n55, 1 Jan 2027). ONE COMMAND: a generated GLB in, the phone version out.
#
#   tools/n3d/world/reduce.sh model.glb [prop|friend|hair|head|main] [out folder] [triangles] [longest picture side]
#
# What it does (gltf-transform and meshoptimizer from npm, free, no account, no graphics card):
#   1. joins the parts into one mesh (only when the file has no bones), welds points that lie on each other;
#   2. cuts the triangles down to the target of its kind: prop 5,000 / friend 15,000 / hair 20,000 / head 40,000 / main 90,000;
#   3. pictures to at most 1024 (prop, friend) or 2048 (head, main) as JPEG; a see-through picture stays PNG;
#   4. packs it (meshopt, the packing our pages already unpack);
#   5. writes three levels of detail: NAME.glb (near), NAME.mid.glb (half), NAME.far.glb (a fifth), and NAME.report.json;
#   6. says FITS or TOO HEAVY against the phone budget of PLAN-WORLD.md. Exit code 1 when too heavy.
# Then look at it in the room: copy NAME.glb to public/n3d/live/world/ and open play.html?c=world-lab&glb=NAME,
# or open c=world-lab and drop the file on the page (nothing is uploaded).
#
# The tools are installed once into $WORLD_DEPS (default /dev/shm/world-deps, because the main disk may be full).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; DEPS="${WORLD_DEPS:-/dev/shm/world-deps}"
[ $# -ge 1 ] || { sed -n '2,16p' "$0"; exit 2; }
[ -f "$1" ] || { echo "no such file: $1"; exit 2; }
if [ ! -d "$DEPS/node_modules/@gltf-transform/functions" ] || [ ! -d "$DEPS/node_modules/sharp" ]; then
  mkdir -p "$DEPS"; ( cd "$DEPS" && { [ -f package.json ] || npm init -y >/dev/null; } && npm_config_cache="${npm_config_cache:-$DEPS/.npm}" npm i --silent @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer sharp )
fi
cp "$HERE/reduce.mjs" "$DEPS/reduce.mjs"   # it must stand next to its tools to find them
IN="$(realpath "$1")"; shift; OUT="${2:-}"; [ -n "$OUT" ] && { mkdir -p "$OUT"; OUT="$(realpath "$OUT")"; set -- "$1" "$OUT" "${@:3}"; }
exec node "$DEPS/reduce.mjs" "$IN" "$@"
