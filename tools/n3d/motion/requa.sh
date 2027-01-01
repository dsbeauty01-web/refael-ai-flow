#!/bin/bash
# requa.sh TAG CHAR "clips": the numbers again from tracking that is already there (after a change of qa.py), no filming
QA=${QA:-/dev/shm/m/qa}; SRC=${SRC:-/dev/shm/m/w/src}; D=$(dirname "$0")
for n in $3; do REUSE=1 python3 $D/qa.py $SRC/$n.mp4 $QA/$1/$2-$n.c.mp4 $QA/$1/$2-$n.bones.json $QA/$1/$2-$n "$n $2 $1" 2>&1 | grep "SCORE" | cut -c1-330; done
python3 $D/sum.py $QA/$1 $2
