#!/bin/bash
# n53: a picture sheet of one film: N pictures side by side, half size.   bash sheet5.sh film.mp4 out.jpg [cols=8] [rows=2]
C=${3:-8}; R=${4:-2}; N=$((C*R)); D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"); F=$(python3 -c "print(max(0.2,$N/$D))")
ffmpeg -y -loglevel error -i "$1" -vf "fps=$F,scale=192:-2,tile=${C}x${R}" -frames:v 1 -q:v 4 "$2"
