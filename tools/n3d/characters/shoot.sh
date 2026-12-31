#!/bin/bash
# bash shoot.sh r1 "10,430" [more film.cjs options] : browser stills of the present page
cd "$(dirname "$0")"; F=/dev/shm/friends; cp duo/* $F/duo/; mkdir -p $F/work/$1; node lips/film.cjs $F/duo $F/work/$1 $2 --ratio 2 "${@:3}" && python3 lips/pair.py $F/work/$1.jpg $(for i in ${2//,/ }; do printf "$F/work/$1/%04d.png " $i; done)
