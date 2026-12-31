#!/bin/bash
# contact sheets for a judge: sheets.sh <films dir> <out dir>
for g in wave freeze up energy; do [ -f $1/$g.mp4 ] || continue; mkdir -p $2/$g; ffmpeg -y -v error -i $1/$g.mp4 -vf "fps=1/2,scale=330:-1,tile=6x2" -q:v 3 $2/$g/s%02d.jpg; case $g in wave) T="21 50";; freeze) T="36 62";; up) T="16 50";; energy) T="30 74";; esac; for t in $T; do ffmpeg -y -v error -ss $t -t 4 -i $1/$g.mp4 -vf "fps=4,scale=330:-1,tile=8x2" -frames:v 1 -q:v 3 $2/$g/motion$t.jpg; done; done
