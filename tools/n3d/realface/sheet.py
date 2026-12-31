from PIL import Image, ImageDraw, ImageFont
f=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
W=Image.new('RGB',(2160,2000),(238,232,248)); d=ImageDraw.Draw(W)
b=Image.open('out/before.jpg').crop((180,180,900,1440)); n=Image.open('out/p_hi.jpg').crop((180,180,900,1440)); t=Image.open('out/target_body.png')
def fit(i,w,h): s=max(w/i.width,h/i.height); i=i.resize((int(i.width*s),int(i.height*s)),3); x=(i.width-w)//2; y=(i.height-h)//2; return i.crop((x,y,x+w,y+h))
for k,(i,l) in enumerate(((b,'Before'),(n,'Now'),(t,'The picture'))): W.paste(fit(i,690,1120),(20+k*710,80)); d.text((20+k*710+345,42),l,font=f(38),fill=(60,30,110),anchor='mm')
c=[Image.open('out/before_close.jpg'),Image.open('out/now_close.jpg'),Image.open('l2/tools/n3d/newnova/look2b/pictures/NOVA-look2b-face-before-now.jpg').crop((165,190,470,515))]
for k,i in enumerate(c): W.paste(fit(i,690,740),(20+k*710,1230))
W.save('out/NOVA-face-before-now-picture.jpg',quality=93)
