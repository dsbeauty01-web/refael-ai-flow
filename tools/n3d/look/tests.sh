#!/bin/bash
# every New Nova game test, with her newest look (new) or as she is today (today):   tests.sh OUTDIR today|new      (like tools/n3d/newgames/all.sh). NOW also prints one line a file at the end
cd "$(dirname "$0")/../../.."; O=$1; K=$2; mkdir -p $O; rm -f $O/DONE; export SITE_DIR=${W:-/dev/shm/w/}site_$K; python3 tools/n3d/look/as-look.py $SITE_DIR $K
(node tools/n3d/wave3/robots.cjs --size 384x693 > $O/wave-384.txt 2>&1; for k in clueless good late statue never sitting two leaves gone next silent shy sway walk shaky slowphone nobody; do node tools/n3d/freeze3/play.cjs $k 384x693 --c t-freeze3 >> $O/freeze-kids.txt 2>&1; done) &
(node tools/n3d/iso/mock.cjs up > $O/up-390.txt 2>&1; node tools/n3d/test/all.cjs play t-energy > $O/energy.txt 2>&1; node tools/n3d/test/all.cjs play t-freeze > $O/freeze.txt 2>&1; node tools/n3d/iso/mock.cjs up --size 1366x768 > $O/up-1366.txt 2>&1) & wait; echo done > $O/DONE
