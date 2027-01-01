# bash build.sh [from step d|e|f|g|p]
. /dev/shm/w/env.sh; cd /dev/shm/w/repo/tools/n3d/realhead; s=${1:-d}; set -e; case $s in d) python3 d_fill.py;;& d|e) python3 e_mesh.py;;& d|e|f) python3 f_paint.py /dev/shm/w/src/target.png;;& d|e|f|g) python3 g_shapes.py;;& *) cp pack.mjs /dev/shm/w/npm/; cd /dev/shm/w/npm; node pack.mjs ../rh/base.glb ../rh/out ../rh/skin.png ../repo/public/n3d/puppet/nova-real-head-film.glb;; esac 2>&1 | grep -v -i warn
python3 - <<'P'
import json
f='/dev/shm/w/repo/public/n3d/live/nova-real-head.json';j=json.load(open(f));j['realhead']={'rest':.40,'open':.9,'dimple':[round(v,6) for v in json.load(open('/dev/shm/w/rh/dimple.json'))]};json.dump(j,open(f,'w'),indent=1)
P
