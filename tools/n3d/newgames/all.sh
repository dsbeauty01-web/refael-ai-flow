#!/bin/bash
# every old test with New Nova in the place of today's: all.sh <out dir>. About 25 minutes on two cores
cd "$(dirname "$0")/../../.."; O=${1:-/dev/shm/n34/out/tests}; mkdir -p $O; export SITE_DIR=${SITE_DIR:-/dev/shm/n34/site}; python3 tools/n3d/newgames/as-her.py $SITE_DIR
(node tools/n3d/wave3/robots.cjs > $O/wave-390.txt 2>&1; node tools/n3d/wave3/robots.cjs --size 384x693 > $O/wave-384.txt 2>&1; for k in clueless good late statue never sitting two leaves gone next silent shy sway walk shaky slowphone nobody; do node tools/n3d/freeze3/play.cjs $k 384x693 --c t-freeze3 >> $O/freeze-kids.txt 2>&1; done) &
(node tools/n3d/iso/mock.cjs up > $O/up-390.txt 2>&1; node tools/n3d/test/all.cjs play t-energy > $O/energy.txt 2>&1; node tools/n3d/test/all.cjs play t-freeze > $O/freeze.txt 2>&1; node tools/n3d/iso/mock.cjs up --size 1366x768 > $O/up-1366.txt 2>&1) & wait; echo done > $O/DONE
