# tune.sh: "up" on the count, read back from the page (2 turns)
. /dev/shm/g/env.sh; cd /dev/shm/g; G=/home/claude/refael-ai-flow/tools/n3d/groove
for k in 1 2; do venv/bin/python mkbeats.py >/dev/null; venv/bin/python $G/pack.py w/ellie up beats.json | tail -1; timeout 90 node $G/jam.cjs copy > jam.txt; sed -n 2,4p jam.txt
venv/bin/python -c "
import json;a=json.load(open('adj.json'));h=[float(x) for x in open('jam.txt').read().split('pictures: ')[1].split('\n')[0].split()]
json.dump([a[0]]+[round(a[i+1]+h[i],2) for i in range(18)],open('adj.json','w'))"; done; venv/bin/python mkbeats.py >/dev/null; venv/bin/python $G/pack.py w/ellie up beats.json|tail -1; cp adj.json $G/
