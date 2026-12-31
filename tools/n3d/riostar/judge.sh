# the picture for the judge: bash judge.sh OUT.jpg   (A = before, B = now)
cd "$(dirname "$0")"; W=${WORK:-/dev/shm/w/t}; export NODE_PATH=${NODE_PATH:-/opt/npm-tools/node_modules}
python3 - $W <<'P'
import json,sys
W=sys.argv[1]; t=dict(yaw=-23,pitch=-6,roll=23.2,dist=.93,x=.047,y=1.125,z=.0115,fov=24.557); f=lambda **k:dict(dict(dist=1.3,y=1.125,fov=17.5),**k); s=lambda w,h,c,face={},**k:dict(w=w,h=h,px=2,cam=c,face=face,**k)
json.dump([[s(700,741,t,dict(smirk=1))]],open(W+'/q_t.json','w'))
v=[(0,.8),(-42,.8),(-90,.5)]; json.dump([[s(520,560,f(yaw=a),dict(smirk=b)) for a,b in v]],open(W+'/q_v.json','w'))
c=dict(dist=1.3,y=1.09,fov=12.5); json.dump([[s(420,480,c,dict(smile=.12,smileOpen=.9,cheekSquintLeft=.6,cheekSquintRight=.7,eyeSquintLeft=.36,eyeSquintRight=.36,browInnerUp=.25,browOuterUpRight=.52,browOuterUpLeft=.26)),s(420,480,c,dict(eyeWideLeft=.7,eyeWideRight=.7,browInnerUp=.7,browOuterUpLeft=.7,browOuterUpRight=.8,viseme_O=.85,jawOpen=.12)),s(420,480,c,dict(eyeBlinkLeft=.5,eyeBlinkRight=.5,smirk=.7)),s(420,480,c,dict(eyeBlinkLeft=1,eyeBlinkRight=1,smirk=.7)),s(420,480,c,dict(viseme_aa=.6,jawOpen=.15,smirk=.3,browOuterUpRight=.4))]],open(W+'/q_e.json','w'))
P
for k in t v e; do node look.cjs $W/n_$k.png.jpg $W/q_$k.json 2>&1 | grep -v stall; [ -f $W/o_$k.png.jpg ] || node look.cjs $W/o_$k.png.jpg $W/q_$k.json old 2>&1 | grep -v stall; done
node page.cjs $W/nb 420x760 2 "body:3" >/dev/null; [ -f $W/ob_0.jpg ] || cp $W/nb_0.jpg $W/ob_0.jpg
python3 - $W $1 <<'P'
import sys; from PIL import Image,ImageDraw,ImageFont
W,O=sys.argv[1:]; o=lambda n:Image.open(f'{W}/{n}').convert('RGB'); F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30); C=Image.new('RGB',(2100,741+560*2+480+0),'white'); d=ImageDraw.Draw(C)
C.paste(o('T2.png').resize((700,741)),(0,0)); C.paste(o('o_t.png.jpg'),(700,0)); C.paste(o('n_t.png.jpg'),(1400,0))
C.paste(o('o_v.png.jpg'),(0,741)); C.paste(o('n_v.png.jpg'),(0,1301)); C.paste(o('n_e.png.jpg'),(0,1861))
b=o('B.png'); b=b.resize((int(b.width*1120/b.height*.93),int(1120*.93))); n=o('nb_0.jpg'); n=n.crop((0,40,840,1130)).resize((540,700)); C.paste(b.crop((60,0,600,1041)).resize((270,520)),(1560,741)); C.paste(n.crop((60,0,480,700)).resize((312,520)),(1788,741)) if False else None
C.paste(b.resize((373,560)),(1560,741)); q=o('nb_0.jpg').crop((90,60,810,1130)).resize((377,560)); C.paste(q,(1560,1301))
for t,x,y in(('TARGET',10,10),('A',710,10),('B',1410,10),('A',10,750),('B',10,1310),('TARGET',1570,750),('B',1570,1310),('B: smile',10,1870),('B: surprise',430,1870),('B: half blink',850,1870),('B: closed',1270,1870),('B: talking',1690,1870)): d.text((x,y),t,font=F,fill='white',stroke_width=3,stroke_fill='#222')
C.save(O,quality=92)
P
