#!/bin/bash
# rt.sh : apply on the lead's current model and put it on my test page c=nova-wh (files outside the repo, served by srv.cjs from W)
. /dev/shm/f3/env.sh; H=$NW/hair; cp /dev/shm/f3/hair/data/hair.npz /dev/shm/f3/hair/data/*.webp $H/data/
python3 $H/apply.py ${1:-$R/public/n3d/puppet/nova-film-wrap.glb} /dev/shm/f3/hair/out/nova-film-wh.glb && cp /dev/shm/f3/hair/out/nova-film-wh.glb /dev/shm/f3/puppet/nova-film-wh.glb
