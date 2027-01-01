#!/bin/bash
# NOVA-WRAP judge sheet: today's New Nova / the new one / her target picture, whole body at phone size and close-up.  bash sheet.sh OUT.jpg [cfgA=nova-star] [cfgB=nova-wrap]   (srv.cjs on port 8970, env.sh loaded)
OUT=$1; A=${2:-nova-star}; B=${3:-nova-wrap}; T=/dev/shm/nw/tmp/sheet$$; mkdir -p $T
PIC=$R/tools/n3d/realface/NOVA-face-before-now-picture.jpg
convert $PIC -crop 690x1120+1438+80 +repage -resize 384x693^ -gravity center -extent 384x693 $T/t_body.jpg
convert $PIC -crop 690x690+1438+1230 +repage -resize 384x384 $T/t_face.jpg
J="["; for c in $A $B; do
 J+="{\"out\":\"$T/${c}_body.jpg\",\"cfg\":\"$c\",\"port\":8970,\"extra\":\"&hair=0\",\"size\":[384,693],\"cam\":{\"h\":1.95,\"y\":-0.80,\"room\":1,\"fov\":24},\"stills\":[2.0],\"do\":[[0,\"window.FILM&&FILM.state('rest')\"]]},"
 J+="{\"out\":\"$T/${c}_face.jpg\",\"cfg\":\"$c\",\"port\":8970,\"extra\":\"&hair=0\",\"size\":[384,384],\"cam\":{\"h\":0.27,\"y\":-0.015,\"face\":1},\"stills\":[0],\"face\":{\"smileOpen\":1}},"
 J+="{\"out\":\"$T/${c}_34.jpg\",\"cfg\":\"$c\",\"port\":8970,\"extra\":\"&hair=0\",\"size\":[384,384],\"cam\":{\"h\":0.30,\"y\":-0.015,\"face\":1,\"yaw\":32},\"stills\":[0],\"face\":{}},"
 J+="{\"out\":\"$T/${c}_back.jpg\",\"cfg\":\"$c\",\"port\":8970,\"extra\":\"&hair=0\",\"size\":[384,384],\"cam\":{\"h\":0.62,\"y\":-0.10,\"yaw\":140},\"stills\":[0],\"face\":{}},"
done; echo "${J%,}]" > $T/j.json; node $NW/take.cjs $T/j.json
convert $T/t_face.jpg $T/t_34.jpg 2>/dev/null; cp $T/t_face.jpg $T/t_34.jpg; convert -size 384x384 xc:'#b9a6dc' $T/t_back.jpg
for r in body face 34 back; do convert $T/${A}_$r.jpg $T/${B}_$r.jpg $T/t_$r.jpg +append $T/row_$r.jpg; done
convert -background '#2a1a4a' -fill white -pointsize 22 -size 1152x34 -gravity center caption:"today (c=$A)                         new (c=$B)                         her target picture" $T/row_body.jpg $T/row_face.jpg $T/row_34.jpg $T/row_back.jpg -append -quality 88 $OUT; rm -rf $T; echo wrote $OUT
