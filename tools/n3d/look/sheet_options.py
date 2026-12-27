# LOOK-options.jpg: same room, camera and pose. python3 sheet_options.py
from PIL import Image, ImageDraw, ImageFont
R='/dev/shm/out/look/raw/'; F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; f=lambda s: ImageFont.truetype(F,s)
T=[('A','OLD NOVA today','C','page: mocap / uppulse'),('B','OLD NOVA improved','D','page: nova1b  (hips, legs, light)'),('C','NEW NOVA, face fixed','B2','page: nova3  (eyes, head, colours)')]
CW=533; W=CW*3; FH=760; S=Image.new('RGB',(W,120+FH+CW+150),(36,26,66)); d=ImageDraw.Draw(S)
d.text((24,26),'NOVA: which look?  (27 Dec 2026)',font=f(54),fill=(255,255,255))
for i,(t,n,fl,pg) in enumerate(T):
    x=i*CW; im=Image.open(R+fl+'_full.jpg'); k=im.size[0]/900
    S.paste(im.crop((int(110*k),int(330*k),int(790*k),int(1300*k))).resize((CW-8,FH)),(x+4,120))
    S.paste(Image.open(R+fl+'_face.jpg').resize((CW-8,CW-8)),(x+4,120+FH+8))
    d.rectangle((x+4,120,x+84,196),fill=(255,210,63)); d.text((x+22,124),t,font=f(58),fill=(52,32,95))
    y=120+FH+CW+12; d.text((x+12,y),n,font=f(36),fill=(255,255,255)); d.text((x+12,y+50),pg,font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',25),fill=(225,215,250))
S.save('/dev/shm/out/look/LOOK-options.jpg',quality=89); print(S.size)
