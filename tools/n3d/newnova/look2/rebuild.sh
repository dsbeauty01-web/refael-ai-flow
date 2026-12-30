. /dev/shm/newnova/env.sh; set -e; from=${1:-2}
[ $from -le 2 ] && python3 $S/s2_forms.py 2>&1 | grep -iE "error|Trace" || true
[ $from -le 3 ] && NUMBA_CACHE_DIR=$PWD/tmp PYTHONPATH= RJ=30 RK=30 python3 $S/s3_sim.py
[ $from -le 4 ] && { python3 $S/s4_parts.py > tmp/s4.txt 2>&1 || { tail -5 tmp/s4.txt; exit 1; }; tail -1 tmp/s4.txt; }
[ $from -le 5 ] && NUMBA_CACHE_DIR=$PWD/tmp PYTHONPATH= python3 $S/s5_tex.py > tmp/s5.txt 2>&1 || { tail -5 tmp/s5.txt; [ $from -le 5 ] && exit 1; }
python3 $S/s6_assemble.py > tmp/s6.txt 2>&1 || { tail -8 tmp/s6.txt; exit 1; }; grep -E "triangles|GLB" tmp/s6.txt
