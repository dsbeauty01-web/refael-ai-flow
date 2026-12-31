#!/bin/bash
# a whole visit as one film, made in two halves side by side: film.sh <kid> <out.mp4> [fps] [middle second] [size] [more options]
K=$1; O=$2; F=${3:-6}; M=${4:-66}; S=${5:-390x844}; if [ $# -gt 5 ]; then shift 5; else set --; fi; H=$(dirname "$0"); B=${O%.mp4}
node $H/play.cjs $K $S --film $B-a.mp4 --fps $F --from 0 --to $M "$@" > $B-a.txt 2>&1 & node $H/play.cjs $K $S --film $B-b.mp4 --fps $F --from $M "$@" > $B-b.txt 2>&1 & wait
printf "file '%s'\nfile '%s'\n" $B-a.mp4 $B-b.mp4 > $B.lst; ffmpeg -y -v error -f concat -safe 0 -i $B.lst -c copy $O && rm -f $B-a.mp4 $B-b.mp4 $B.lst; cp $B-b.txt $B.txt; rm -f $B-a.txt $B-b.txt; ls -la $O
