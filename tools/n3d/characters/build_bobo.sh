#!/bin/bash
# Bobo from nothing to the browser file: bash build_bobo.sh  -> /dev/shm/friends/duo/bobo.wasm
set -e; cd "$(dirname "$0")"; F=/dev/shm/friends; export WHO=bobo; B="env PYTHONPATH=$F/bl python3"
$B b1_model.py | grep -E "TOTAL|cards|Error" | cut -c1-300; python3 b2_tex.py; $B r7_assemble.py --glb | grep -E "triangles|GLB"; $B live/live_export.py $F/build/bobo_live_raw.glb | grep -E "HEIGHT|Error"
$F/web/node_modules/.bin/gltf-transform meshopt $F/build/bobo_live_raw.glb $F/build/bobo-live.glb --level medium | tail -1
mkdir -p $F/duo; cp duo/* $F/duo/; cp out/rio-live.glb $F/duo/rio.wasm; cp $F/build/bobo-live.glb $F/duo/bobo.wasm; cp out/room.webp $F/duo/room.wasm; ls -l $F/duo/bobo.wasm | cut -d' ' -f5
