# sheets.sh film.mp4 outdir [pictures a second] : big contact sheets with the second on every picture, for somebody who judges the film from pictures
mkdir -p "$2"; rm -f "$2"/*.jpg; ffmpeg -y -v error -i "$1" -vf "fps=${3:-1},drawtext=text='%{pts\:flt}':x=6:y=h-24:fontsize=22:fontcolor=white:box=1:boxcolor=black,scale=290:-1,tile=6x2" -q:v 3 "$2/s%02d.jpg"; ls "$2" | wc -l
