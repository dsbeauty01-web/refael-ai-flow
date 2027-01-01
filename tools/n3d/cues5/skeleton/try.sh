#!/bin/bash
# n53: a test page c=cues-lab WITHOUT touching public/: a copy of the site gets live/cues-lab.json (= nn-wave + the add-on "cueslab") and live/mods/cueslab.js, then lab.cjs plays it.
#   bash tools/n3d/cues5/skeleton/try.sh [seconds=20] [out.jpg] [base page=nn-wave | nn-freeze | ...]      needs THREE_DIR, NODE_PATH (see HOWTO-test.md)
cd "$(dirname "$0")/../../../.."; D=${SITE_LAB:-/dev/shm/cues/site-lab}; S=$PWD/public/n3d; H=tools/n3d/cues5
rm -rf $D; mkdir -p $D; for f in $S/*; do [ "$(basename $f)" = live ] || ln -s $f $D/; done; cp -r $S/live $D/live; cp $H/skeleton/cueslab.js $D/live/mods/
python3 - $S/live/${3:-nn-wave}.json $D/live/cues-lab.json <<'PY'
import json, sys
c = json.load(open(sys.argv[1])); c['title'] = 'Cues lab'; c['mods+'] = c.get('mods+', []) + ['cueslab']   # "as" is followed ONE step only (engine.js line 13), so the lab page names the game page itself (t-wave3), as nn-wave does
json.dump(c, open(sys.argv[2], 'w'))
PY
SITE_DIR=$D node $H/lab.cjs cues-lab --fps 5 --worker --sec ${1:-20} --shot ${2:-$H/audit/proof-cues-lab.jpg} --eval 'JSON.stringify({ mods: __n.CFG.mods, lab: window.CUESLAB && { n: CUESLAB.n, want: CUESLAB.want, her: CUESLAB.her && CUESLAB.her.map(Math.round), his: CUESLAB.his && CUESLAB.his.map(Math.round), close: +CUESLAB.close.toFixed(2), hz: +CUESLAB.hz.toFixed(1) } })'
