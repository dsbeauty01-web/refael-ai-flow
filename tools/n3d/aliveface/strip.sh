#!/bin/bash
# a strip of close faces, two a second: strip.sh <page> <from> <seconds> <out.jpg> [fps] [extra]
H=$(dirname "$0"); KEEP=1 node $H/film.cjs $1 $2 $3 $4.mp4 ${5:-2} "$6" face > $4.log 2>&1; montage $4.mp4-d/f*.jpg -tile 10x -geometry 190x190+2+2 $4; rm -rf $4.mp4*; tail -2 $4.log
