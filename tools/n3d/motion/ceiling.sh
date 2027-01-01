#!/bin/bash
# ceiling.sh "clip clip .." : what the QA gives the FILM AGAINST ITSELF seen a second time (made smaller to the character film's size, moved 3 pixels, packed again).
# That is the most a faultless transfer of the same body could get from this tool: the rest up to 100 is the tracker reading the same movement twice a little differently.
# Foot slide and arms-through-body come from page bones, so a body that stands still is given (full points). Results: $QA/ceiling/.
QA=${QA:-/dev/shm/m/qa}; SRC=${SRC:-/dev/shm/m/w/src}; D=$(cd $(dirname "$0") && pwd); O=$QA/ceiling; mkdir -p $O
for n in $1; do
  ffmpeg -v error -y -i $SRC/$n.mp4 -vf "scale=606:-2,pad=iw+6:ih+6:3:3,crop=iw-6:ih-6:0:0" -c:v libx264 -crf 23 -pix_fmt yuv420p $O/film-$n.c.mp4
  python3 - "$QA" "$O/film-$n.bones.json" <<'P'
import json, sys, glob
b = json.load(open(sorted(glob.glob(sys.argv[1] + '/*/nova-*.bones.json'))[0])); b['p'] = [b['p'][0]] * len(b['p']); json.dump(b, open(sys.argv[2], 'w'))
P
  python3 $D/qa.py $SRC/$n.mp4 $O/film-$n.c.mp4 $O/film-$n.bones.json $O/film-$n "$n film ceiling" 2>&1 | grep "SCORE" | cut -c1-400
done
python3 $D/sum.py $O film
