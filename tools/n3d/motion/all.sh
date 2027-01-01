#!/bin/bash
# all.sh TAG CHAR "clip:Label .." : fit + retarget (kept when there, REDO=fit|ret forces), pack, the film's camera for the QA (mkcams.py), film and score (round.sh). Tracking must be there ($W/trk, see clip.sh).
# PACKONLY=1 stops before filming. Films in $W/src (never in the repo).
set -e; T=$1; C=$2; L=$3; W=${W:-/dev/shm/m/w}; D=$(cd $(dirname "$0") && pwd); mkdir -p $W/$C/mo; N=""
for a in $L; do n=${a%%:*}; N="$N $n"; for e in npz w.npz hand.npz face.npz; do ln -sf $W/trk/$n.$e $W/$C/mo/$n.$e; done
  cd $W/$C
  if [ "$REDO" = fit ] || [ ! -f mo/$n.fit.npz ]; then CHAR=$C PYTHONPATH=$D python3 $D/fit.py $n 2>&1 | grep "miss in cm\|camera" | cut -c1-260; rm -f mo/$n.her.npz; fi
  if [ -n "$REDO" ] || [ ! -f mo/$n.her.npz ]; then CHAR=$C PYTHONPATH=$D python3 $D/retarget.py $n 2>&1 | grep "inside head" | cut -c1-330; fi
done
python3 $D/pack.py $C $W/$C $L; python3 $D/mkcams.py $W ${CAMS:-$W/cams.json} $C $N | cut -c1-200
[ -n "$PACKONLY" ] || SRC=$W/src CAMS=${CAMS:-$W/cams.json} $D/round.sh $T $C "$N"
