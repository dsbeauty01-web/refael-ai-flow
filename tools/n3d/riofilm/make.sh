# rio-star.glb -> rio-film.glb (the same boy; dark places baked in Cycles, cloth without white outlines, new curls). W = work folder with rio/ (node_modules) and py/bpy.  HAIR=0 keeps the hair of the last run, AO=0 the bake
set -e; W=${W:-/dev/shm/w}; H="$(cd "$(dirname "$0")" && pwd)"; P=$H/../../../public/n3d/puppet; S=${STAR:-$P/rio-star.glb}; export HOME=$W/home TMPDIR=$W/tmp PYTHONPATH=$W/py/bpy; for f in unpack build tex; do cp $H/$f.mjs $W/rio/rf_$f.mjs; done; cd $W/rio
node rf_unpack.mjs $S $W/tmp/star_raw.glb; [ "$HAIR" = 0 ] || python3 $H/curls.py $W/tmp/star_raw.glb $W/tmp $SEED
python3 - $W/tmp <<'P'
import sys,numpy as np; D=sys.argv[1]
for n in('Hair','HairMid','HairFar','Wisps'):
    z=np.load(f'{D}/hair_{n}.npz')
    for k in 'PNTUCI': z[k].tofile(f'{D}/h_{n}_{k}.bin')
P
[ "$AO" = 0 ] || python3 $H/bake.py $W/tmp/star_raw.glb $W/tmp/ao.npz ${SMP:-256} 2>&1 | grep "ao mean"; node rf_tex.mjs $S $W/tmp; python3 $H/paint.py $W/tmp; node rf_build.mjs $W/tmp/star_raw.glb $W/tmp $P/rio-film.glb
