"""the judge's picture of one round: her picture | before | now. python3 round.py N"""
from PIL import Image,ImageDraw,ImageFont; import sys,os; os.chdir('/dev/shm/w'); f=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
def fit(i,w,h): s=max(w/i.width,h/i.height); i=i.resize((int(i.width*s+.5),int(i.height*s+.5)),3); return i.crop(((i.width-w)//2,(i.height-h)//2,(i.width-w)//2+w,(i.height-h)//2+h))
o=lambda n:Image.open(f'out/{n}.jpg').convert('RGB'); L2='l2/tools/n3d/newnova/look2b/pictures/NOVA-look2b-side-by-side.jpg'
W=Image.new('RGB',(2100,1500),(238,232,248)); d=ImageDraw.Draw(W)
for k,(a,b,t) in enumerate((('tf',None,'Her picture'),('B_close','B_body',sys.argv[2].split(',')[0] if len(sys.argv)>2 else 'Before'),('N_close','N_body',sys.argv[2].split(',')[1] if len(sys.argv)>2 else 'Now'))):
    x=10+k*697; d.text((x+340,26),t,font=f(32),fill=(60,30,110),anchor='mm'); W.paste(fit(o(a),686,706),(x,50)); W.paste(fit(o(b),686,730) if b and 0 else (Image.open(L2).crop((20,80,1018,1580)).resize((486,730),3) if not b else fit(o(b),486,730)),(x+100,764))
W.save((sys.argv[3]+'/stills_1.jpg') if len(sys.argv)>3 else f'out/round{sys.argv[1]}_a.jpg',quality=93)
N=['q34','side','smile','surp','half','shut','talk']; T=['3/4','side','smile','surprise','half blink','closed','talking']; W=Image.new('RGB',(7*300+10,2*340+70),(238,232,248)); d=ImageDraw.Draw(W)
for k,(n,t) in enumerate(zip(N,T)):
    d.text((k*300+155,18),t,font=f(22),fill=(60,30,110),anchor='mm')
    for r,p in enumerate('BN'): W.paste(fit(o(f'{p}_{n}'),294,330),(k*300+8,38+r*354)); d.text((k*300+16,42+r*354),(sys.argv[2].split(',') if len(sys.argv)>2 else ('before','now'))[r],font=f(16),fill=(255,255,255))
W.save((sys.argv[3]+'/stills_2.jpg') if len(sys.argv)>3 else f'out/round{sys.argv[1]}_b.jpg',quality=93)
