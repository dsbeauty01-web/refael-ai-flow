# CHARACTERS.jpg: our own renders of characters we may load (free licences), in Nova's room, same dance pose + face; paid ones as text only.
# python3 sheet_chars.py  (reads /dev/shm/out/look/raw, writes /dev/shm/out/look/CHARACTERS.jpg)
from PIL import Image, ImageDraw, ImageFont
R='/dev/shm/out/look/raw/'; F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; Fr='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
f=lambda s,b=True: ImageFont.truetype(F if b else Fr,s)
T=[ # tag, name, files, maker/price, faces, licence, how, colour of the licence line
 ('1','OLD NOVA  (girl)','C','Blender Studio "Ellie" · free','Face shapes: YES','Licence: OK (CC-BY, credit line)','We have her. Working pick now.',(120,255,170)),
 ('2','NEW NOVA, face fixed (girl)','B2','Refael\'s MetaPerson girl · free','Face shapes: YES','Licence: OK (his MetaPerson export)','New eyes, bigger head, by code today.',(120,255,170)),
 ('3','VIVI  (little girl)','K_vivi','pixiv VRoid sample · free','Face shapes: YES','Licence: OK (CC0, written in her file)','Loaded today from the sample set.',(120,255,170)),
 ('4','SHINO  (girl)','K_shino','pixiv VRoid sample · free','Face shapes: YES','Licence: OK (CC0)','In our repo, already pink + purple.',(120,255,170)),
 ('5','FUMIRIYA  (BOY)','K_fumi','pixiv VRoid sample · free','Face shapes: YES','Licence: OK (CC0)','Loaded today. Teen, school look.',(120,255,170)),
 ('6','SAMPLE C  (BOY)','K_sc','pixiv VRoid sample · free','Face shapes: YES','Licence: paid use allowed, pixiv terms','Loaded today. Street clothes.',(255,220,110)),
 ('7','SAMPLE A  (girl)','K_sa','pixiv VRoid sample · free','Face shapes: YES','Licence: paid use allowed, pixiv terms','Loaded today. Hoodie look.',(255,220,110)),
 ('8','VGIRL  (girl)','K_vgirl','pixiv three-vrm sample · free','Face shapes: YES','Licence: OK (VRoid Hub terms)','In our repo, already pink + purple.',(120,255,170)),
 ('9','RAIN  (girl)','K_rain','Blender Studio · free','Face shapes: YES','Licence: OK (CC-BY, credit line)','In our repo. Skin and clothes unfinished.',(120,255,170)),
]
P=[ # paid or web-only: no pictures (not ours to copy), links in LOOK.md
 ('A','Modular Cartoon Girl','Kilutica3D, Superhive','$49.99','52 face shapes: YES','Royalty free, read terms','Buy, we convert .blend to GLB'),
 ('B','Cute Stylized Cartoon BOY','yigitugurtr, CGTrader','$149','54 face shapes: YES','Royalty free, read terms','Buy, we convert and shrink'),
 ('C','Your own girl AND boy','VRoid Studio app (pixiv)','free','Face shapes: YES','Commercial use allowed','Refael designs them, we convert'),
 ('D','Custom kid-show character','Fiverr artist','gigs start $10-60; a full job costs more','ARKit shapes on request','Ask for full rights in writing','Brief + his approved picture'),
]
CW,TH,IH=533,1040,749; W=CW*3; HEAD=150; PH=110+len(P)*118+70
S=Image.new('RGB',(W,HEAD+TH*3+PH),(36,26,66)); d=ImageDraw.Draw(S)
d.text((24,16),'CHARACTERS we can use  (27 Dec 2026)',font=f(50),fill=(255,255,255))
d.text((24,84),'Top: OUR OWN pictures, each one loaded and dancing in Nova\'s room today. All free.',font=f(28,False),fill=(225,215,250))
for i,(tag,name,fl,mk,fa,li,how,col) in enumerate(T):
    x=(i%3)*CW; y=HEAD+(i//3)*TH
    im=Image.open(R+fl+'_full.jpg'); w,h=im.size; k=w/900  # she stands in the middle; cut the same window for all
    c=im.crop((int(110*k),int(330*k),int(790*k),int(1300*k))).resize((CW-8,IH)); S.paste(c,(x+4,y))
    fc=Image.open(R+fl+'_face.jpg').resize((200,200)); S.paste(fc,(x+CW-208,y+4)); d.rectangle((x+CW-208,y+4,x+CW-8,y+204),outline=(255,255,255),width=3)
    d.rectangle((x+4,y,x+70,y+62),fill=(255,210,63)); d.text((x+20,y+4),tag,font=f(46),fill=(52,32,95))
    yy=y+IH+10; d.text((x+12,yy),name,font=f(33),fill=(255,255,255)); yy+=46
    for t,cl,b in [(mk,(225,215,250),False),(fa,(225,215,250),False),(li,col,True),(how,(225,215,250),False)]:
        d.text((x+12,yy),t,font=f(25,b),fill=cl); yy+=36
y=HEAD+TH*3+14; d.rectangle((0,y-6,W,y-2),fill=(255,210,63))
d.text((24,y+6),'PAID or make-your-own (kids-show style). Text only: their pictures are not ours to copy.',font=f(27),fill=(255,255,255)); y+=62
for tag,name,mk,pr,fa,li,how in P:
    d.rounded_rectangle((16,y,W-16,y+108),14,fill=(58,44,100)); d.rectangle((16,y,82,y+108),fill=(255,210,63)); d.text((32,y+26),tag,font=f(46),fill=(52,32,95))
    d.text((100,y+8),name+'   ·   '+pr,font=f(31),fill=(255,255,255)); d.text((100,y+50),mk+'   ·   '+fa,font=f(24,False),fill=(225,215,250)); d.text((100,y+78),li+'   ·   '+how,font=f(24,False),fill=(225,215,250)); y+=118
d.text((24,y+6),'Honest: 3 to 8 are anime teens, not a kids-show look. 1, 2 and 9 are the closest free ones. Links: LOOK.md',font=f(24,False),fill=(255,220,110))
S.save('/dev/shm/out/look/CHARACTERS.jpg',quality=88); print(S.size)
