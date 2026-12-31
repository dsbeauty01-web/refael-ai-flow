#!/bin/bash
# One judging round: films and sheets of the page as it is (NEW) and of the state before the lane (OLD), beside the Kling films, same seconds. bash round.sh N LETTER_FOR_NEW(X|Y)   needs srv.cjs running, W work folder with src/ (the films, never in the repo)
# Out: W/out/rN/: X_*.mp4, Y_*.mp4, sheets *.jpg for a judge who must not know which letter is new, sbs_*.mp4 for the owner, numbers.md
set -e; N=$1; NEWL=${2:-Y}; OLDL=$([ $NEWL = X ] && echo Y || echo X); W=${W:-/dev/shm/w}; H="$(cd "$(dirname "$0")" && pwd)"; O=$W/out/r$N; S=${SRC:-/home/claude/w/src}; mkdir -p $O; cd $W
rec(){ node $H/rec.cjs "$@" 2>&1 | grep -E "PAGE|ERR" || true; }
for V in new old; do L=$([ $V = new ] && echo $NEWL || echo $OLDL); C=$([ $V = new ] && echo nova-star || echo nova-star-old); export EXTRA="&seed=5"
  rec $C "" 30 $O/${L}_rest.mp4; rec $C "talk@0.2" 9 $O/${L}_talk.mp4; rec $C "dance@0.2" 9 $O/${L}_dance.mp4; EXTRA="&seed=5" PX=2 STILLS="2.5" rec $C "" 2.6 $O/${L}_sharp.jpg
  [ $V = new ] && { rec $C "film:listen@0.1,react:joy@6" 9 $O/${L}_listen.mp4; } || { rec $C "hello@4" 9 $O/${L}_listen.mp4; }
  rec $C "" 2.5 $O/${L}_slow.mp4 384x692 96 ; done
pad="scale=384:692:force_original_aspect_ratio=decrease,pad=384:692:(ow-iw)/2:(oh-ih)/2,setsar=1"
ffmpeg -v error -y -i $S/idle_sway.mp4 -i $S/idle-walkalong.mp4 -filter_complex "[0:v]${pad},fps=24[a];[1:v]${pad},fps=24[b];[a][b]concat=n=2[v]" -map "[v]" -an $O/K_rest.mp4
ffmpeg -v error -y -ss 44.15 -t 9 -i $S/nova-joined-small.mp4 -vf "$pad,fps=24" -an $O/K_talk.mp4; ffmpeg -v error -y -ss 0.8 -t 9 -i $S/dance-hype.mp4 -vf "$pad,fps=24" -an $O/K_dance.mp4
for k in rest talk dance; do ffmpeg -v error -y -i $O/K_$k.mp4 -i $O/X_$k.mp4 -i $O/Y_$k.mp4 -filter_complex "[0:v][1:v][2:v]hstack=3,trim=0:9,fps=$([ $k = dance ] && echo 6 || echo 4),scale=576:-2,tile=6x$([ $k = dance ] && echo 9 || echo 6)" -frames:v 1 -q:v 3 $O/sheet_$k.jpg
  ffmpeg -v error -y -i $O/K_$k.mp4 -i $O/${NEWL}_$k.mp4 -filter_complex "[0:v][1:v]hstack=2,trim=0:9" -c:v libx264 -crf 20 -pix_fmt yuv420p $O/sbs_$k.mp4; done
for L in X Y; do ffmpeg -v error -y -i $O/${L}_rest.mp4 -vf "fps=2,scale=192:-2,tile=15x4" -frames:v 1 -q:v 3 $O/stare_$L.jpg; ffmpeg -v error -y -i $O/${L}_listen.mp4 -vf "fps=4,scale=192:-2,tile=12x3" -frames:v 1 -q:v 3 $O/listen_$L.jpg
  ffmpeg -v error -y -i $O/${L}_slow.mp4 -vf "select='not(mod(n\,6))',crop=384:400:0:150,scale=240:-2,tile=10x4" -frames:v 1 -q:v 3 $O/slow_$L.jpg
  ffmpeg -v error -y -i $O/${L}_rest.mp4 -vf "fps=1/4,crop=260:520:62:150,scale=130:-2,tile=8x1" -frames:v 1 $W/tmp/sil.png; done
cd /home/claude/w && TASK=${TASK:-/home/claude/wbig/models/heavy.task} python3 $H/measure.py "Kling sway=src/sway.mp4" "Kling walk=src/walk.mp4" "Kling wC=src/wC.mp4" "$OLDL rest=$O/${OLDL}_rest.mp4" "$NEWL rest=$O/${NEWL}_rest.mp4" "Kling talk jC=src/jC.mp4" "$OLDL talk=$O/${OLDL}_talk.mp4" "$NEWL talk=$O/${NEWL}_talk.mp4" 2>/dev/null > $O/numbers.md; echo ROUND $N DONE new=$NEWL
