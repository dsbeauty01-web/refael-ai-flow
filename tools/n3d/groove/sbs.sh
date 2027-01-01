#!/bin/bash
# sbs.sh char.mp4 out.mp4 [speed]   film | Nova, with the film's music
S=${3:-1}
ffmpeg -v error -y -i w/src/up.mp4 -i $1 -i /home/claude/dance-project/pre-upgroove.mp4 -filter_complex "[0:v]fps=30,scale=-2:960,crop=540:960[a];[1:v]fps=30,scale=540:960:flags=lanczos[b];[a][b]hstack,drawtext=text='his Kling film':x=16:y=16:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.4:boxborderw=6,drawtext=text='${LAB:-original Nova, live page}':x=556:y=16:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.4:boxborderw=6,setpts=PTS/$S[v]" -map "[v]" $( [ "$S" = 1 ] && echo "-map 2:a -c:a aac -b:a 128k" ) -shortest -c:v libx264 -crf 21 -preset veryfast -pix_fmt yuv420p -movflags +faststart $2
