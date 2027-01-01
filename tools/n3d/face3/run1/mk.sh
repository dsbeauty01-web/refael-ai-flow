. /dev/shm/nw/env.sh; cd $NW; B=$R/public/n3d/puppet
python3 head/apply.py $B/nova-film.glb /dev/shm/nw/stage1.glb
python3 hair/apply.py /dev/shm/nw/stage1.glb $B/nova-face3.glb | grep -v "^ *$"
