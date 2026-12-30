"""puts the pictures together"""
import sys; from PIL import Image,ImageDraw,ImageFont
W='/dev/shm/newnova/out/'; o=lambda n:Image.open(W+n).convert('RGB'); BG=(238,232,248); INK=(70,44,110)
def font(s):
    import glob; f=[x for x in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in x and 'Sans' in x and 'Oblique' not in x and 'Italic' not in x]; return ImageFont.truetype(sorted(f)[0],s) if f else ImageFont.load_default(s)
def lab(d,x,y,t,s=30): d.text((x,y),t,fill=INK,font=font(s),anchor='mm')
c=Image.open('/dev/shm/newnova/src/concept.png').convert('RGB').resize((1000,1500)); h=o('hero.png').resize((1000,1500)); s=Image.new('RGB',(2060,1600),BG); s.paste(c,(20,80)); s.paste(h,(1040,80)); d=ImageDraw.Draw(s); lab(d,520,42,'The picture',38); lab(d,1540,42,'The 3D model',38); s.save(W+'NOVA-look2-side-by-side.jpg',quality=93)
t=o('turn4.png'); ws=[480,480,480,520]; f=o('faces.png'); b=o('bend.png'); cw=500; X=[20+k*(cw+13) for k in range(4)]; TW=2080
rows=[]; sh=Image.new('RGB',(TW,2730),BG); d=ImageDraw.Draw(sh); x=0
for k,(w,n) in enumerate(zip(ws,('Front','Turned','Side','Back'))): q=t.crop((x+(w-440)//2,90,x+(w-440)//2+440,800)); x+=w; q=q.resize((cw,int(710*cw/440))); sh.paste(q,(X[k],70)); lab(d,X[k]+cw//2,38,n)
y=70+806+70; fw=f.width//4
for k,n in enumerate(('Smiling','Talking: "ah"','Talking: "oh"','Eyes closed')): q=f.crop((k*fw,0,(k+1)*fw,f.height)).resize((cw,int(f.height*cw/fw))); sh.paste(q,(X[k],y)); lab(d,X[k]+cw//2,y-32,n)
y+=int(f.height*cw/fw)+70; bw=b.width//5; w5=402; hh=int(b.height*w5/bw)
for k,n in enumerate(('Arm wave','Arms up','Deep knee bend','One leg up','Twist')): q=b.crop((k*bw,0,(k+1)*bw,b.height)).resize((w5,hh)); xx=20+k*(w5+7); sh.paste(q,(xx,y)); lab(d,xx+w5//2,y-32,n)
sh=sh.crop((0,0,TW,y+hh+20)); sh.save(W+'NOVA-look2-sheet.jpg',quality=92); print(s.size,sh.size)
