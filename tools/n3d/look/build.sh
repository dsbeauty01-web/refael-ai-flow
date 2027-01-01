#!/bin/bash
# LOOK (lane n62): the game version of New Nova's newest look.   bash tools/n3d/look/build.sh [git ref with the newest face3, default origin/lane/n57-face3]
# Takes puppet/nova-face3.glb and live/mods/face3.js of that ref (they belong together), puts the clothes stage on (tools/n3d/novawrap/body, 3 s) and writes the games' OWN copies,
# so work that goes on at c=nova-face3 never changes a game by accident:  puppet/nova-star-look.glb  and  live/mods/look3.js.   Needs W (work folder with npm/node_modules: @gltf-transform/*, meshoptimizer, sharp).
set -e; cd "$(dirname "$0")/../../.."; REF=${1:-origin/lane/n57-face3}; W=${W:-/dev/shm/w/}; export W; mkdir -p $W/tmp
git show $REF:public/n3d/puppet/nova-face3.glb > $W/tmp/in.glb
python3 tools/n3d/novawrap/body/apply.py $W/tmp/in.glb $W/tmp/mid.glb
rm -rf $W/tmp/lookcloth; python3 tools/n3d/look/cloth.py $W/tmp/lookcloth; O=$PWD; cp tools/n3d/novawrap/body/build.mjs $W/npm/look_build.mjs; (cd $W/npm && node look_build.mjs $W/tmp/mid.glb $O/public/n3d/puppet/nova-star-look.glb $W/tmp/lookcloth)
{ echo "/* MADE BY tools/n3d/look/build.sh from live/mods/face3.js of $(git rev-parse --short=8 $REF) (lane n57). Do not edit here: the games' own copy, so that it always fits puppet/nova-star-look.glb. */"; git show $REF:public/n3d/live/mods/face3.js | sed 's/API\.B\.Head\.getWorldScale(sv)\.x/sv.setFromMatrixScale(API.B.Head.matrixWorld).x/'; } > public/n3d/live/mods/look3.js
ls -l public/n3d/puppet/nova-star-look.glb
