#!/bin/bash
# one blind round:  judge.sh OUTDIR NEWLETTER(X|Y) ["&nnl=..." for the new one]   the same robot, the same seconds, both looks; letters only
cd "$(dirname "$0")/../../.."; O=$1; NL=$2; EX=$3; OL=$([ $NL = X ] && echo Y || echo X); rm -rf $O; mkdir -p $O/t; S=tools/n3d/look
for k in new today; do L=$([ $k = new ] && echo $NL || echo $OL); E="&look=$k"; [ $k = new ] && E="$E$EX"
 (node $S/shots.cjs $O/t/$L-wave nn-wave "$E" 6,16,40 384x693 1; node $S/shots.cjs $O/t/$L-up nn-up "$E" 5,14,30 384x693 1; node $S/shots.cjs $O/t/$L-wide nn-freeze "$E" 20 1366x768) &
 (node $S/shots.cjs $O/t/$L-freeze nn-freeze "$E" 3.5,20,24 384x693 1; node $S/shots.cjs $O/t/$L-energy nn-energy "$E" 8,22,34 384x693 1; node $S/film.cjs $O/t/$L-talk.mp4 nn-freeze "$E" 0 6 384x693 12; node $S/film.cjs $O/t/$L-dance.mp4 nn-freeze "$E" 17 23 384x693 12) & wait; done 2>&1 | grep -v "errors \[\] \[\]$"
for L in X Y; do for g in wave freeze up energy; do montage $O/t/$L-$g/??.jpg -tile x1 -geometry 300x+3+3 $O/$L-$g.jpg; montage $O/t/$L-$g/??z.jpg -tile x1 -geometry 380x+3+3 $O/$L-$g-close.jpg; done; cp $O/t/$L-wide/01.jpg $O/$L-laptop.jpg
 for f in talk dance; do ffmpeg -v error -y -i $O/t/$L-$f.mp4 -vf "fps=4,crop=384:415:0:0,scale=240:-2,tile=8x3" -frames:v 1 -q:v 3 $O/$L-film-$f.jpg; done; done; cp ${W:-/dev/shm/w/}target.png $O/approved-face.png; cp ${W:-/dev/shm/w/}out/t_body.jpg $O/approved-body.jpg; rm -rf $O/t; echo "new=$NL" > $O.key; ls $O
