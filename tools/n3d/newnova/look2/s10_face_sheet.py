"""before / after picture of the face, and a sheet of expressions"""
from PIL import Image,ImageDraw; import sys,runpy
W='/dev/shm/newnova/'; src=open(__file__.replace('s10_face_sheet','s9_sheet')).read(); i=src.index('def font'); j=src.index('c=Image.open'); 
from PIL import ImageFont; INK=(70,44,110); BG=(238,232,248); exec(src[i:j])
b=Image.open(W+'tmp/f0.png').convert('RGB'); b=b.crop((0,0,b.width//2,b.height)); a=Image.open(W+'out/fa.png').convert('RGB'); cw=930; ch=int(a.height*cw/a.width); s=Image.new('RGB',(cw*2+60,ch+90+640),BG); d=ImageDraw.Draw(s)
for k,(im,n) in enumerate(((b,'Before'),(a,'Now'))): s.paste(im.resize((cw,ch)),(20+k*(cw+20),70)); lab(d,20+k*(cw+20)+cw//2,38,n,36)
f=Image.open(W+'out/face4.png').convert('RGB'); fw=f.width//4; w4=460; h4=int(f.height*w4/fw)
for k,n in enumerate(('Smile','"ah"','"oh"','Eyes closed')): x=20+k*(w4+13); lab(d,x+w4//2,ch+100,n,28); s.paste(f.crop((k*fw,0,(k+1)*fw,f.height)).resize((w4,h4)),(x,ch+125))
s=s.crop((0,0,s.width,ch+125+h4+20)); s.save(W+'out/NOVA-new-face.jpg',quality=93); print(s.size)
