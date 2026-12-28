#!/bin/bash
# raw GLB -> phone-size GLB: 1024 pictures, webp, meshopt
set -e; export TMPDIR=/dev/shm/w/tmp; G=/dev/shm/w/gt/node_modules/.bin/gltf-transform; IN=$1; OUT=$2; T=/dev/shm/w/tmp/pk; mkdir -p $T
$G resize $IN $T/a.glb --width ${3:-1024} --height ${3:-1024} > /dev/null
$G webp $T/a.glb $T/b.glb --quality 82 > /dev/null
$G meshopt $T/b.glb $OUT --level medium > /dev/null
ls -la $OUT
