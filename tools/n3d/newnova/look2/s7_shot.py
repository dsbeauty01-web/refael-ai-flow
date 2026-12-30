"""pictures: python3 s7_shot.py out.png view[,view] [pose] [face] [samples]"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from stage import *
from PIL import Image
out,views=sys.argv[1],sys.argv[2].split(','); ps=(sys.argv[3] if len(sys.argv)>3 else 'hero').split(','); fc=(sys.argv[4] if len(sys.argv)>4 else 'hero').split(','); sm=int(sys.argv[5]) if len(sys.argv)>5 else 24; sc=float(sys.argv[6]) if len(sys.argv)>6 else 1
A=load(); studio()
VW=dict(hero=((-.05,-6.6,.98),(-.035,0,.855),124,640,960),full=((0,-7,1),(0,0,.85),100,480,900),q=((4.2,-5.6,1.2),(0,0,.85),100,480,900),side=((7,-.3,1.),(0,0,.85),100,480,900),back=((-1.5,6.8,1.2),(0,0,.85),100,520,900),wide=((0,-7,1),(0,0,.88),85,760,900),wideq=((3.6,-6,1.2),(0,0,.88),85,760,900),
 head=((-.15,-3,1.50),(.035,0,1.485),145,820,860),headq=((1.9,-2.3,1.55),(.03,0,1.50),145,760,860),headb=((-1.6,2.5,1.7),(.05,.06,1.5),130,760,860),face=((0,-3,1.50),(0,0,1.475),230,620,700),torso=((-.3,-3,1.2),(-.03,0,1.16),120,860,860),legs=((-.5,-3.5,.55),(0,0,.36),95,700,900),feet=((-.9,-2.2,.65),(-.02,0,.09),125,860,560),hip=((-.4,-3,.95),(0,0,.93),150,700,700))
I=[]
for i,v in enumerate(views):
    pose(A,POSES[ps[min(i,len(ps)-1)]]); face(FACES[fc[min(i,len(fc)-1)]]); l,t,f,w,h=VW[v]; cam(l,t,f); render('/dev/shm/newnova/tmp/s.png',int(w*sc),int(h*sc),sm,V_); I.append(Image.open('/dev/shm/newnova/tmp/s.png').convert('RGB'))
H=max(i.height for i in I); o=Image.new('RGB',(sum(i.width for i in I),H),(168,146,216)); x=0
for i in I: o.paste(i,(x,0)); x+=i.width
o.save(out)
