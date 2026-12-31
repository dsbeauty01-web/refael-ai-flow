"""the overview sheet: WHO=rio python3 sheet.py outdir -> single tiles; then python3 sheet.py outdir join (normal python also works)"""
import sys,os
out=sys.argv[1]; WHO=os.environ.get('WHO','rio'); os.makedirs(out,exist_ok=True)
R=WHO=='rio'; H=1.72 if R else 1.36; Z=.87 if R else .69; F=1.545 if R else 1.02
#  name   yaw pose face  camera height, target z, lens, w, h
T=[('front',0,'stand','smile',1.0,Z,'b'),('side',-90,'stand','smile',1.0,Z,'b'),('back',180,'stand','smile',1.0,Z,'b'),('three',38,'stand','hero',1.1,Z,'b'),
 ('f_smile',0,'stand','hero',F,F,'f'),('f_a',0,'stand','talk_a',F,F,'f'),('f_o',18,'stand','talk_o',F,F,'f'),('f_blink',0,'stand','blink',F,F,'f'),
 ('b_wave',0,'wave','smile',1.0,Z,'w'),('b_pop',0,'pop','hero',1.0,Z,'w'),('b_up',0,'armsup','hero',1.0,Z,'w'),('b_squat',28,'squat','smile',1.0,Z,'w'),('b_twist',0,'twist','smile',1.0,Z,'w')]
SZ=dict(b=(400,640),f=(400,460),w=(400,460))
if len(sys.argv)>2 and sys.argv[2]=='join':
    from PIL import Image
    I={t[0]:Image.open(f'{out}/{t[0]}.png').convert('RGB') for t in T}; o=Image.new('RGB',(1600,640+460+368),(235,225,215)); 
    for i,n in enumerate(('front','side','back','three')): o.paste(I[n],(400*i,0))
    for i,n in enumerate(('f_smile','f_a','f_o','f_blink')): o.paste(I[n],(400*i,640))
    for i,n in enumerate(('b_wave','b_pop','b_up','b_squat','b_twist')): o.paste(I[n].resize((320,368),Image.LANCZOS),(320*i,1100))
    o.save(f'{out}/{WHO}_sheet.jpg',quality=90); sys.exit()
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from stage import *
A=load(); studio(); ONLY=os.environ.get('ONLY')
for n,yaw,p,f,ch,tz,k in T:
    if ONLY and n not in ONLY.split(','): continue
    if not ONLY and os.path.exists(f'{out}/{n}.png'): continue
    A.rotation_euler=(0,0,0); pose(A,POSES[p]); face(FACES[f]); A.rotation_euler=(0,0,math.radians(yaw)); bpy.context.view_layer.update(); w,h=SZ[k]
    if k=='f': cam((0,-3,ch-.02),(0,0,tz+(.03 if R else .02)),(182 if R else 112))
    elif k=='b': cam((0,-7,ch),(0,0,tz),(120 if R else 150))
    else: cam((0,-7,ch),(0,0,(.98 if R else .74)),(98 if R else 120))
    render(f'{out}/{n}.png',w,h,16,V_)
