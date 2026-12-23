export PYTHONPATH=/dev/shm/bl; cd /dev/shm/dl
for a in "w dance" "c idle"; do python3 crea.py $a 99999 > "q_cr_${a// /_}.log" 2>&1; done
python3 floors.py > q_floors.log 2>&1
for k in 1 2; do for c in listen talk hello dance1 cheer dance2; do python3 cr.py $c 999999 >> q_$c.log 2>&1; done; done; echo ALLDONE > q_done
