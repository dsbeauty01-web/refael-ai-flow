. /dev/shm/nw/env.sh; cd $NW; [ -z "$SKIPREST" ] && python3 head/rest.py | tail -6; bash /dev/shm/nw/mk.sh | grep "gap\|MB\|Err\|STOP\|REF"
