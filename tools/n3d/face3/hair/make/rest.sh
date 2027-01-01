#!/bin/bash
# rest.sh NAME [env...] : build with env, view the rest shape as clay from 4 sides -> tmp/rest_NAME.jpg
. /dev/shm/nw/env.sh; cd /dev/shm/nw/hair; n=$1; shift; env "$@" python3 $NW/hair/apply.py $R/public/n3d/puppet/nova-film-wrap.glb tmp/rest_$n.glb | grep "tail:\|strands"; rm -rf chk; mkdir chk; (cd /dev/shm/nw/npm; node wh_unpack.mjs /dev/shm/nw/hair/tmp/rest_$n.glb /dev/shm/nw/hair/chk >/dev/null); python3 c/ex5.py /dev/shm/nw/hair/chk tmp/rest_$n.fit.glb
echo "[{\"glb\":\"/dev/shm/nw/hair/tmp/rest_$n.fit.glb\",\"out\":\"/dev/shm/nw/hair/tmp/rest_$n.jpg\",\"size\":[440,440],\"cols\":4,\"flat\":0,\"views\":[{\"yaw\":0},{\"yaw\":-90},{\"yaw\":180},{\"yaw\":140,\"pitch\":25}]}]" > tmp/vr.json; node $NW/view.cjs tmp/vr.json
