#!/bin/bash
# round.sh TAG CHAR "clip clip .."  : film the character playing each packed clip and score it against its film. Results in $QA/TAG/. Films in $SRC/NAME.mp4 (outside the repo).
QA=${QA:-/dev/shm/m/qa}; SRC=${SRC:-/dev/shm/m/w/src}; T=$1; C=$2; D=$(dirname "$0"); mkdir -p $QA/$T
export CAMS=${CAMS:-/dev/shm/m/w1/cams.json}
for n in $3; do node $D/qa.cjs motion-$C $n $QA/$T/$C-$n.c.mp4 $QA/$T/$C-$n.bones.json | grep -v "^$" | cut -c1-200 && python3 $D/qa.py $SRC/$n.mp4 $QA/$T/$C-$n.c.mp4 $QA/$T/$C-$n.bones.json $QA/$T/$C-$n "$n $C $T" 2>&1 | grep "SCORE\|Error\|error" | cut -c1-600; done
python3 $D/sum.py $QA/$T $C
