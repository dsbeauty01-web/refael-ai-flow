cd /home/claude/w; bash go.sh; node sh.cjs out/f2.jpg "f|0|0|.24|900x1000|mouthSmileLeft=.6,mouthSmileRight=.6;f|0|-3|.62|900x1000|smileOpen=.9;b|40|0|.62|900x1000|;b|170|0|.62|900x1000|"; bash ph.sh out/p2.jpg "${1:-}" ${2:-1.5} "&px=2.81";bash cmp.sh out/p2.jpg out/c2.jpg
bash ph.sh out/d.jpg "dance" 2,3.4,4.6 "&px=2.81"; bash ph.sh out/tk.jpg "talk" .9,1.6,2.3 "&px=2.81"; bash ph.sh out/tn.jpg "turn" 1.6,2.4,3 "&px=2.81"
for f in d tk tn; do convert out/$f.jpg -crop 3237x1300+0+200 +repage out/${f}c.jpg; done; convert out/dc.jpg out/tkc.jpg out/tnc.jpg +append -resize 3600x out/seq.jpg
bash pack.sh $3
