#!/bin/bash
# everything from the raw approved head (about 6 minutes). Only the last two lines are needed when wrap.npz, skin.webp and hair/data are there (10 seconds).
set -e; . /dev/shm/nw/env.sh; cd $NW; cp align.json /dev/shm/nw/align.json
python3 head/raw.py $R/public/n3d/puppet/nova-film.glb; python3 head/prep.py; python3 head/fit.py; python3 head/rest.py; python3 head/bake.py
RES=2048 Q=80 bash hair/make/run.sh
cp hair/build.mjs /dev/shm/nw/npm/wh_build.mjs; python3 head/apply.py $R/public/n3d/puppet/nova-film.glb /dev/shm/nw/stage1.glb; python3 hair/apply.py /dev/shm/nw/stage1.glb $R/public/n3d/puppet/nova-face3.glb
