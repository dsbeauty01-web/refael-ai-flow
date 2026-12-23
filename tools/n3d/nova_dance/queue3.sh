export PYTHONPATH=/dev/shm/bl; cd /dev/shm/dl
while pgrep -f "cr.py dance1" >/dev/null; do sleep 3; done
python3 cr.py dance1 999999 >> q_dance1.log 2>&1
python3 crea2.py > q_party.log 2>&1
for k in 1 2; do for c in dance2 cheer; do python3 cr.py $c 999999 >> q_$c.log 2>&1; done; done; echo ALLDONE > q_done
