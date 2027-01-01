#!/bin/bash
# rt.sh : apply on the lead's current model and put it on my test page c=nova-wh (files outside the repo, served by srv.cjs from W)
. /dev/shm/nw/env.sh; H=$NW/hair; cp /dev/shm/nw/hair/data/hair.npz /dev/shm/nw/hair/data/*.webp $H/data/
python3 $H/apply.py ${1:-$R/public/n3d/puppet/nova-film-wrap.glb} /dev/shm/nw/hair/out/nova-film-wh.glb && cp /dev/shm/nw/hair/out/nova-film-wh.glb /dev/shm/nw/puppet/nova-film-wh.glb
