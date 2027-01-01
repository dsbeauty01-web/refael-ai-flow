#!/bin/bash
# rt.sh [IN.glb] : apply + put on the test page
. /dev/shm/nw/env.sh; H=$NW/hair; cp /dev/shm/nw/hair/data/hair.npz /dev/shm/nw/hair/data/hair.webp $H/data/
python3 $H/apply.py ${1:-$R/public/n3d/puppet/nova-film.glb} /dev/shm/nw/hair/out/nova-wraphair.glb && cp /dev/shm/nw/hair/out/nova-wraphair.glb $R/public/n3d/puppet/nova-film-wraphair.glb
