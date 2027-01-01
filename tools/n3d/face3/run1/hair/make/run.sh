#!/bin/bash
# once, about 2 minutes: the raw approved head (not in the repo) -> ../data/hair.npz + hair.webp
set -e; . /dev/shm/nw/env.sh; M=$NW/hair/make; mkdir -p /dev/shm/nw/hair/{c,tmp,data}; cp $M/*.py /dev/shm/nw/hair/c/; cp $M/simp.mjs /dev/shm/nw/npm/hair_simp.mjs; cd /dev/shm/nw/hair
for s in ${STEPS:-a_extract b_join c_levels c2_front d_bake e_pack}; do echo "== $s"; python3 c/$s.py; done; mkdir -p $M/../data; cp data/hair.npz data/hair.webp $M/../data/
