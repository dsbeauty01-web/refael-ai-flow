#!/bin/bash
# MOTION, the one command: film in, checked clip out.
#   ./clip.sh CHAR "NAME[:Label] NAME2.." [TAG]      CHAR = nova | rio. Films: $W/src/NAME.mp4 (never in the repo). Work folder $W (default /dev/shm/m/w).
# Steps: track (once per film) -> fit -> retarget -> pack ALL clips named -> film the character on its page and score it against the film (round.sh).
# Needs: python with mediapipe, onnxruntime, jax, opencv, scipy; models in $MODELS (see track.py); node with playwright; three@0.188 in $NPM; $W/CHAR/m/rest.json (node rest.cjs nova-star|rio-star).
set -e; C=$1; L=$2; TAG=${3:-check}; W=${W:-/dev/shm/m/w}; D=$(cd $(dirname "$0") && pwd); mkdir -p $W/trk $W/$C/mo $W/$C/m
[ -f $W/$C/m/rest.json ] || node $D/rest.cjs $([ $C = rio ] && echo rio-star || echo nova-star) $W/$C/m/rest.json
N=""; for a in $L; do n=${a%%:*}; N="$N $n"
  [ -f $W/trk/$n.face.npz ] || python3 $D/track.py all $W/src/$n.mp4 $W/trk/$n 2>&1 | grep -v "^W0\|^I0\|INFO\|WARNING"
  for e in npz w.npz hand.npz face.npz; do ln -sf $W/trk/$n.$e $W/$C/mo/$n.$e; done
  (cd $W/$C && CHAR=$C PYTHONPATH=$D python3 $D/fit.py $n 2>&1 | grep "miss in cm" | cut -c1-300 && CHAR=$C PYTHONPATH=$D python3 $D/retarget.py $n 2>&1 | grep "inside head" | cut -c1-200); done
python3 $D/pack.py $C $W/$C $L && SRC=$W/src $D/round.sh $TAG $C "$N"
