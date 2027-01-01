#!/bin/bash
# The heavy part, once (about 2 minutes, 2 cores, under 2 GB): the two raw generated models -> data/hair.npz + data/hair.webp. Needs /dev/shm/f3/raw/*.glb, /dev/shm/f3/align.json (only its turn and scale, for the labels), xatlas (pip), npm meshoptimizer.
# Knobs (env): LV=34000,12000,4500 triangles per level · RES=1024 picture size · TAILK=.74 DEEP=1.32 colour · Q=90 webp quality
set -e; . /dev/shm/f3/env.sh; M=$(dirname $(readlink -f $0)); mkdir -p /dev/shm/f3/hair/{c,tmp,data}; cp $M/*.py /dev/shm/f3/hair/c/; cp $M/simp.mjs /dev/shm/f3/npm/hair_simp.mjs; cd /dev/shm/f3/hair
for s in 0_dump a_extract b_join c_levels d_bake e_pack; do  # Q=86 QN=80 were used for the pictures in data/ echo "== $s"; python3 c/$s.py; done; cp data/hair.npz data/*.webp $M/../data/
