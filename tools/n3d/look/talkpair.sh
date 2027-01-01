#!/bin/bash
# the body talk alone, blind:  talkpair.sh OUTDIR   (wave hello, seconds 0.5 to 6.5). Q = without, P = with
cd "$(dirname "$0")/../../.."; O=$1; rm -rf $O; mkdir -p $O; S=tools/n3d/look
for p in P:1 Q:0; do node $S/film.cjs $O/talk-${p%:*}.mp4 nn-wave "&look=new&nnl=%7B%22talk%22%3A$([ ${p#*:} = 1 ] && echo 1.9 || echo 0)%7D" 0.5 6.5 384x693 12; ffmpeg -v error -y -i $O/talk-${p%:*}.mp4 -vf "fps=6,crop=384:415:0:0,scale=240:-2,tile=9x4" -frames:v 1 -q:v 3 $O/talk-${p%:*}.jpg; rm $O/talk-${p%:*}.mp4; done
