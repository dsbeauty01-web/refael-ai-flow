#!/bin/bash
# round.sh TAG CHAR "clip clip .."  : film the character playing each packed clip and score it against its film. Results in $QA/TAG/. Films in $SRC/NAME.mp4 (outside the repo).
QA=${QA:-/dev/shm/m/qa}; SRC=${SRC:-/dev/shm/m/w/src}; T=$1; C=$2; D=$(dirname "$0"); mkdir -p $QA/$T
for n in $3; do node $D/qa.cjs motion-$C $n $QA/$T/$C-$n.c.mp4 $QA/$T/$C-$n.bones.json | grep -v "^$" | cut -c1-200 && python3 $D/qa.py $SRC/$n.mp4 $QA/$T/$C-$n.c.mp4 $QA/$T/$C-$n.bones.json $QA/$T/$C-$n "$n $C $T" 2>&1 | grep "SCORE\|Error\|error" | cut -c1-600; done
python3 - <<P
import json,glob,os
R={os.path.basename(f)[:-5].split('-',1)[1]:json.load(open(f)) for f in sorted(glob.glob('$QA/$T/$C-*.json')) if 'bones' not in f}
if R:
    print('$T $C mean score', round(sum(r['score'] for r in R.values())/len(R),1), {k:r['score'] for k,r in R.items()}, 'worst timing', max(r['timing']['worst'] for r in R.values()))
    ks=list(next(iter(R.values()))['parts']); print('points lost, mean:', {k: round(sum(({'position':15,'angle':15,'timing':12,'hits':15,'isolation':8,'waves':5,'slide':8,'contact':7,'through':5,'shake':5,'hands':5}[k]-r['parts'][k]) for r in R.values() if r['parts'][k] is not None)/max(1,sum(r['parts'][k] is not None for r in R.values())),1) for k in ks})
P
