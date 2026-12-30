#!/bin/bash
# contact sheet: sheet.sh film.mp4 out.jpg from to step [cols]
ffmpeg -y -v error -ss $3 -to $4 -i "$1" -vf "fps=1/$5,scale=230:-1,tile=${6:-9}x$(( ( $(python3 -c "print(int(($4-$3)/$5))") + ${6:-9} - 1 ) / ${6:-9} ))" -frames:v 1 -q:v 4 "$2"
