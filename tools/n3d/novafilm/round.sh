#!/bin/bash
# One judging round: films and sheets of the page as it is (NEW) and of the state before the lane (OLD), beside the Kling films, same seconds. bash round.sh N LETTER_FOR_NEW(X|Y)   needs srv.cjs running, W work folder with src/ (the films, never in the repo)
# Out: W/out/rN/: X_*.mp4, Y_*.mp4, sheets *.jpg for a judge who must not know which letter is new, sbs_*.mp4 for the owner, numbers.md
set -e; N=$1; NEWL=${2:-Y}; OLDL=$([ $NEWL = X ] && echo Y || echo X); W=${W:-/dev/shm/w}; H="$(cd "$(dirname "$0")" && pwd)"; O=$W/out/r$N; S=${SRC:-/home/claude/w/src}; mkdir -p $O; cd $W
rec(){ node $H/rec.cjs "$@" 2>&1 | grep -E "PAGE|ERR" || true; }
for V in new old; do L=$([ $V = new ] && echo $NEWL || echo $OLDL); C=$([ $V = new ] && echo nova-star || echo nova-star-old); export EXTRA="&seed=5"
  rec $C "" 30 $O/${L}_rest.mp4; rec $C "talk@0.2" 9 $O/${L}_talk.mp4; rec $C "dance@0.2" 9 $O/${L}_dance.mp4; EXTRA="&seed=5" PX=2 STILLS="3.4" rec $C "" 3.5 $O/${L}_sharp.jpg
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
python3 - $O $NEWL $OLDL <<'P'
import json,sys
O,N,Ol=sys.argv[1:4]; J=[]
for L,cfg,ex in ((N,'nova-star','&seed=5&hair=0'),(Ol,'nova-star-old','')):
    V=[('hairA',[.08,1.2,0],.62,0,[460,480]),('hairB',[.08,1.2,0],.62,50,[460,480]),('hairC',[.08,1.2,0],.62,130,[460,480]),('hairD',[0,1.2,0],.62,-110,[460,480]),('bodyA',[0,.66,0],1.45,0,[420,720]),('bodyB',[0,.66,0],1.45,140,[420,720]),('upper',[0,.95,0],.72,-25,[460,480]),('legs',[0,.35,0],.75,20,[460,480])]
    for i,(n,at,h,yaw,size) in enumerate(V): J.append(dict(out=f'{O}/c_{L}_{n}.jpg',cfg=cfg,extra=ex,size=size,cam=dict(at=at,h=h,fov=20,yaw=yaw),stills=[1.0],pre=2 if i==0 else 0))
json.dump(J,open(O+'/close.json','w'))
P
node $H/../novastar/take.cjs $O/close.json 2>&1 | grep -E "PAGE|error" || true; cd $O
for L in X Y; do convert c_${L}_hairA.jpg c_${L}_hairB.jpg c_${L}_hairC.jpg c_${L}_hairD.jpg +append close_hair_$L.jpg; convert c_${L}_bodyA.jpg c_${L}_bodyB.jpg +append \( c_${L}_upper.jpg c_${L}_legs.jpg -append -resize x720 \) +append close_body_$L.jpg
  ffmpeg -v error -y -i ${L}_rest.mp4 -vf "fps=1.5,crop=250:600:67:60,tile=12x2" -frames:v 1 -q:v 3 rest_big_$L.jpg; ffmpeg -v error -y -i ${L}_talk.mp4 -vf "fps=2.5,crop=250:600:67:60,tile=11x2" -frames:v 1 -q:v 3 talk_big_$L.jpg; ffmpeg -v error -y -i ${L}_dance.mp4 -vf "fps=5,crop=300:600:42:60,tile=11x4" -frames:v 1 -q:v 3 dance_big_$L.jpg; ffmpeg -v error -y -i ${L}_slow.mp4 -vf "select='not(mod(n\,6))',crop=300:330:42:70,tile=10x4" -frames:v 1 -q:v 3 slow_$L.jpg; done
ffmpeg -v error -y -i K_rest.mp4 -vf "fps=1.5,scale=230:-2,tile=12x1" -frames:v 1 -q:v 3 rest_big_K.jpg; ffmpeg -v error -y -i K_talk.mp4 -vf "fps=2.5,scale=230:-2,tile=11x2" -frames:v 1 -q:v 3 talk_big_K.jpg; ffmpeg -v error -y -i K_dance.mp4 -vf "fps=5,scale=230:-2,tile=11x4" -frames:v 1 -q:v 3 dance_big_K.jpg; rm -f c_*.jpg close.json
cd /home/claude/w && TASK=${TASK:-/home/claude/wbig/models/heavy.task} python3 $H/measure.py "Kling sway=src/sway.mp4" "Kling walk=src/walk.mp4" "Kling wC=src/wC.mp4" "$OLDL rest=$O/${OLDL}_rest.mp4" "$NEWL rest=$O/${NEWL}_rest.mp4" "Kling talk jC=src/jC.mp4" "$OLDL talk=$O/${OLDL}_talk.mp4" "$NEWL talk=$O/${NEWL}_talk.mp4" 2>/dev/null > $O/numbers.md; echo ROUND $N DONE new=$NEWL
