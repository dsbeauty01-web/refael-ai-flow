#!/bin/bash
# one film with sound of every game with New Nova, start to end: films.sh <out dir> [size] [pictures a second]
cd "$(dirname "$0")/../../.."; O=$1; S=${2:-384x693}; F=${3:-10}; mkdir -p $O; export SITE_DIR=${SITE_DIR:-/dev/shm/n34/site-film} DPR=2 SCREEN=1.5 NODE_OPTIONS="--require $PWD/tools/n3d/newgames/sharp-film.cjs"; python3 tools/n3d/newgames/as-her.py $SITE_DIR
for g in ${GAMES:-wave freeze up energy}; do case $g in
 wave) FPS=$F node tools/n3d/wave3/film.cjs cooperative $O/wave.mp4 $S;;
 freeze) node tools/n3d/freeze3/play.cjs good $S --film $O/freeze.mp4 --fps $F > $O/freeze.txt;;
 up) FPS=$F node tools/n3d/iso/film.cjs eager up -4 90 $O/up.mp4 $S;;
 energy) node tools/n3d/fe/clip.cjs t-energy $O/energy.mp4 $S $F;; esac; done
