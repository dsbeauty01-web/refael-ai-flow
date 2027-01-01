#!/bin/bash
# NOVA-WRAP judging round N: bash judge.sh N NEWLETTER(X|Y)   -> /dev/shm/nw/out/rN/: blind sheets (still sheet + film strips talk/rest/dance of both under letters X and Y) and films. Needs srv.cjs on 8970.
N=$1; NL=${2:-Y}; OL=$([ $NL = X ] && echo Y || echo X); O=/dev/shm/nw/out/r$N; mkdir -p $O; export PORT=8970 EXTRA="&seed=5&hair=0"
for V in new old; do L=$([ $V = new ] && echo $NL || echo $OL); C=$([ $V = new ] && echo nova-wrap || echo nova-star)
 node $NW/rec.cjs $C "talk@0.2" 10 $O/${L}_talk.mp4 2>&1 | grep -E "PAGE|ERR"; node $NW/rec.cjs $C "dance@0.2" 6 $O/${L}_dance.mp4 2>&1 | grep -E "PAGE|ERR"; node $NW/rec.cjs $C "film:rest@0.1,react:joy@5" 8 $O/${L}_rest.mp4 2>&1 | grep -E "PAGE|ERR"
 ffmpeg -v error -y -i $O/${L}_talk.mp4 -vf "fps=2,crop=300:330:42:40,tile=10x2" -frames:v 1 -q:v 3 $O/talk_$L.jpg
 ffmpeg -v error -y -i $O/${L}_dance.mp4 -vf "fps=3,crop=320:620:32:50,scale=200:-2,tile=9x2" -frames:v 1 -q:v 3 $O/dance_$L.jpg
 ffmpeg -v error -y -i $O/${L}_rest.mp4 -vf "fps=1.5,crop=320:620:32:50,scale=200:-2,tile=12x1" -frames:v 1 -q:v 3 $O/rest_$L.jpg; done
A=$([ X = $NL ] && echo nova-wrap || echo nova-star); B=$([ Y = $NL ] && echo nova-wrap || echo nova-star)
bash $NW/sheet.sh $O/stills.jpg $A $B >/dev/null; convert $O/stills.jpg -fill '#2a1a4a' -draw "rectangle 0,0 1152,34" -fill white -pointsize 22 -gravity north -annotate +0+4 "X                                                   Y                                    her target picture" $O/stills.jpg
echo "round $N new=$NL" > $O/KEY-do-not-show-judge.txt; ls $O
