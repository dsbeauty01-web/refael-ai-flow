#!/bin/sh
# One film per character for the owner (lane n48 INTRO): a slow load with entrance 1, a quick load with entrance 2, a return visit with entrance 3. 384x693, with sound.
#   sh tools/n3d/intro/films.sh /dev/shm/w/out/round1 [nn|nova|rio ...]      needs NODE_PATH (playwright), ffmpeg, three.js unpacked (THREE_DIR)
O=${1:-/dev/shm/w/out/films}; shift; WHO=${*:-nn nova rio}; mkdir -p $O; cd "$(dirname "$0")/../../.."; export NODE_PATH=${NODE_PATH:-/opt/npm-tools/node_modules}
FONT=$(fc-match -f '%{file}' 'DejaVu Sans:bold' 2>/dev/null)
for w in $WHO; do case $w in nn) pg=magic-demo-nn;; rio) pg=magic-demo-rio;; *) pg=magic-demo;; esac
  timeout 300 node tools/n3d/intro/film.cjs $pg out=$O/$w-1 video=1 glbkbps=${SLOWKBPS:-1500} extra="&in=1&simple=0&pair=${P1:-0}" taps=3:-1,3.8:-1,5:-2,6.2:-2,7:-1,8.4:-1,9.2:-2 after=3 | cut -c1-400
  timeout 300 node tools/n3d/intro/film.cjs $pg out=$O/$w-2 video=1 extra="&in=2&simple=0&pair=${P2:-2}" taps=2.4:-1,3:-2 after=3 | cut -c1-400
  timeout 300 node tools/n3d/intro/film.cjs $pg out=$O/$w-3 video=1 extra="&in=3&simple=0&pair=${P3:-1}&visit=back" taps=2.4:-2,3:-1 after=4 | cut -c1-400
  cap() { echo "drawbox=x=0:y=648:w=384:h=45:color=black@0.55:t=fill:enable='lt(t,3)',drawtext=fontfile=$FONT:text='$1':fontcolor=white:fontsize=17:x=(w-text_w)/2:y=662:enable='lt(t,3)'"; }
  d() { ffprobe -v error -show_entries format=duration -of csv=p=0 $O/$w-$1.mp4 | awk '{print $1-1.1}'; }   # the last second of a take is a still (the recorder stopping)
  ffmpeg -y -v error -t $(d 1) -i $O/$w-1.mp4 -t $(d 2) -i $O/$w-2.mp4 -t $(d 3) -i $O/$w-3.mp4 -filter_complex "[0:v]$(cap 'Slow internet · entrance 1')[v0];[1:v]$(cap 'Quick load · entrance 2')[v1];[2:v]$(cap 'Second visit · entrance 3')[v2];[v0][0:a][v1][1:a][v2][2:a]concat=n=3:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -pix_fmt yuv420p -crf 22 -r 25 -c:a aac -b:a 128k -movflags +faststart $O/intro-$w.mp4
  echo "$O/intro-$w.mp4 $(ffprobe -v error -show_entries format=duration -of csv=p=0 $O/intro-$w.mp4) s"
done
