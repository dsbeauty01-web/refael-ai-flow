. /dev/shm/nw/env.sh; cd /dev/shm/nw; D='nova-face3|{"eyeBlinkLeft":1,"eyeBlinkRight":1}|0|.30|-.02'; python3 quick.py out/_a.jpg 'nova-face3|{}|0|.30|-.02' 'nova-face3|{}|32|.34|-.01' "${1:-$D}"
convert raw/target.png -crop 583x660+194+125 +repage -resize 600x680! out/_t.png; convert tmp/q0.png out/_t.png tmp/q1.png tmp/q2.png +append -quality 90 out/cmp.jpg
