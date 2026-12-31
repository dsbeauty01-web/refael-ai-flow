# head at phone size: before | now | target, 2x enlarged nearest-ish
cd /home/claude/w; python3 - $1 $2 <<'P'
import sys; from PIL import Image
b=Image.open('out/before.jpg').crop((390,250,740,620)); n=Image.open(sys.argv[1]).crop((390,250,740,620)); t=Image.open('out/target_body.png'); k=.36*1.0
t=Image.open('l2/tools/n3d/newnova/look2b/pictures/NOVA-look2b-side-by-side.jpg').crop((370,85,840,560)); s=.70; t=t.resize((int(t.width*s),int(t.height*s)),3)
W=Image.new('RGB',(1070,370),(185,166,220)); W.paste(b,(0,0)); W.paste(n,(360,0)); W.paste(t,(720,10)); W.resize((2140,740),3).save(sys.argv[2],quality=92)
P
