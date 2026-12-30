"""pictures: python3 s7_shot.py out.png view[,view] [pose] [face] [samples]"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from stage import *
from PIL import Image
out,views=sys.argv[1],sys.argv[2].split(','); ps=(sys.argv[3] if len(sys.argv)>3 else 'hero').split(','); fc=(sys.argv[4] if len(sys.argv)>4 else 'hero').split(','); sm=int(sys.argv[5]) if len(sys.argv)>5 else 24; sc=float(sys.argv[6]) if len(sys.argv)>6 else 1
A=load(); studio()
VW=dict(hero=((-.05,-6.6,.98),(-.045,0,.855),130,640,960),full=((0,-7,1),(0,0,.85),100,480,900),q=((0,-7,1),(0,0,.85),100,480,900),q2=((0,-7,1),(0,0,.85),100,480,900),side=((0,-7,1),(0,0,.85),100,480,900),back=((0,-7,1),(0,0,.85),100,520,900),backq=((0,-7,1),(0,0,.85),100,520,900),wideb=((0,-7,1),(0,0,.88),85,760,900),wide=((0,-7,1),(0,0,.88),85,760,900),wideq=((0,-7,1),(0,0,.88),85,760,900),
 bend=((0,-7,1),(0,0,.93),100,620,880),bendq=((0,-7,1),(0,0,.93),100,620,880),
 head=((-.15,-3,1.50),(.035,0,1.485),145,820,860),headq=((0,-3,1.55),(.05,0,1.50),135,760,860),heads=((0,-3,1.55),(.05,0,1.50),135,760,860),headb=((0,-3,1.6),(-.05,0,1.5),125,760,860),face=((0,-3,1.50),(0,0,1.475),230,620,700),torso=((-.3,-3,1.2),(-.03,0,1.16),120,860,860),legs=((-.5,-3.5,.55),(0,0,.36),95,700,900),feet=((-.9,-2.2,.65),(-.02,0,.09),125,860,560),hip=((-.4,-3,.95),(0,0,.93),150,700,700))
I=[]; RZ=dict(bendq=-40,q=-38,q2=38,side=-90,back=180,backq=140,headb=150,headq=-38,heads=-90,wideq=-35,wideb=180)
for i,v in enumerate(views):
    A.rotation_euler[2]=0; pose(A,POSES[ps[min(i,len(ps)-1)]]); A.rotation_euler[2]=math.radians(RZ.get(v,0)); face(FACES[fc[min(i,len(fc)-1)]]); l,t,f,w,h=VW[v]; cam(l,t,f); render('/dev/shm/newnova/tmp/s.png',int(w*sc),int(h*sc),sm,V_); I.append(Image.open('/dev/shm/newnova/tmp/s.png').convert('RGB'))
H=max(i.height for i in I); o=Image.new('RGB',(sum(i.width for i in I),H),(168,146,216)); x=0
for i in I: o.paste(i,(x,0)); x+=i.width
o.save(out)
