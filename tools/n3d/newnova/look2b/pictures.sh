. /dev/shm/newnova/env.sh; s=${1:-32}
python3 $S/s7_shot.py out/hero.png hero hero hero $s 1.6 >/dev/null 2>&1
python3 $S/s7_shot.py out/turn4.png full,q,side,back stand smile,hero,smile,smile $s >/dev/null 2>&1
python3 $S/s7_shot.py out/faces.png face,face,face,face stand hero,talk_a,talk_o,blink $s >/dev/null 2>&1
python3 $S/s7_shot.py out/bend.png bend,bend,bend,bendq,bend wave,armsup,squat,legup,twist hero $s >/dev/null 2>&1
