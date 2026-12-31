# one round: build, stills, film, sheets.  all.sh N
cd /dev/shm/w; rm -f out/all.done; bash s/go.sh; node s/take.cjs j4.json; node s/take.cjs j6.json; convert out/f1.jpg out/f2.jpg +append out/f.jpg; python3 s/film.py out/film$1.mp4 ns2; bash s/stills.sh $1; touch out/all.done
