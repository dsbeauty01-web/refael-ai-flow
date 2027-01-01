#!/bin/bash
# one change at a time, blind:  pairs.sh OUTDIR    the new look with and without ONE thing; which letter has it is in OUTDIR.key
cd "$(dirname "$0")/../../.."; O=$1; rm -rf $O; mkdir -p $O; S=tools/n3d/look; T=$O.t; rm -rf $T; : > $O.key
q(){ python3 -c "import urllib.parse,sys;print('&look=new&nnl='+urllib.parse.quote(sys.argv[1]))" "$1"; }
go(){ node $S/shots.cjs $T/$1 nn-freeze "$(q "$2")" ${3:-6,9,20} 384x693 1 | grep -v "errors \[\] \[\]$"; montage $T/$1/??z.jpg -tile x1 -geometry 400x+3+3 $O/$1-close.jpg; montage $T/$1/??.jpg -tile x1 -geometry 300x+3+3 $O/$1-phone.jpg; }
go iris-P '{"iris":1,"pupil":1,"green":1}' & go iris-Q '{}' & wait; echo "iris: Q has the change" >> $O.key
go rest-P '{}' 12,13,14,15 & go rest-Q '{"rest":0}' 12,13,14,15 & wait; echo "rest mouth: P has the change" >> $O.key
go head-P '{"head":1.07}' & go head-Q '{"head":1.15}' & wait; go head-R '{"head":1.24}'; echo "head: P 1.07 (today) Q 1.15 R 1.24" >> $O.key
for p in P:0 Q:1; do node $S/film.cjs $T/talk-${p%:*}.mp4 nn-wave "$(q "{\"talk\":${p#*:}}")" 1 8 384x693 12 && ffmpeg -v error -y -i $T/talk-${p%:*}.mp4 -vf "fps=4,crop=384:415:0:0,scale=240:-2,tile=9x3" -frames:v 1 -q:v 3 $O/talk-${p%:*}.jpg & done; wait; echo "talk: Q has the change" >> $O.key; ls $O
