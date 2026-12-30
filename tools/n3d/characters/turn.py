"""8 second turntable with a small dance move: WHO=rio python3 turn.py outdir first last [w h samples]. Frames as PNG, 24 per second."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from stage import *
from mathutils import Quaternion
out,f0,f1=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); w,h,sm=[int(x) for x in sys.argv[4:7]] if len(sys.argv)>6 else (480,720,10)
os.makedirs(out,exist_ok=True); A=load(); studio(); N=192; LEN=dict(rio=1.72,bobo=1.36)[WHO]; REST_DOWN=np.degrees(np.arctan2(.533,.846)) if WHO=='rio' else ARM_DOWN
def wavearms(c,amp=60.):
    """a wave that travels from his right hand (c=0) through the shoulders to the left hand (c=7)"""
    ch=['RightHand','RightForeArm','RightArm','RightShoulder','LeftShoulder','LeftArm','LeftForeArm','LeftHand']; xs=np.arange(8); base=8.
    g=lambda x:-(x-c)/1.1*np.exp(-((x-c)/1.35)**2)*amp*1.35; ph=g(xs); o=[]
    # his right side (seen from the shoulder outwards), then his left side
    lift=REST_DOWN+2; prev=0
    for k,i in enumerate((3,2,1,0)): a=ph[i]*(1.0 if i<3 else .30); o.append((ch[i],Y,(lift if k==1 else 0)-(a-prev)*1.)); prev=a
    prev=0
    for k,i in enumerate((4,5,6,7)): a=ph[i]*(1.0 if i>4 else .30); o.append((ch[i],Y,-(lift if k==1 else 0)-(a-prev))); prev=a
    return o
ST=POSES['stand']; groove=lambda k:[('Hips',Y,3*k),('Spine1',Y,-4*k),('Head',Y,-3*k),('Head',Z,5*k)]
KEYS=[(0,ST+groove(-1)),(14,ST+groove(1)),(28,ST+groove(-1)),(38,wavearms(-1.6))]+[(38+4*i,wavearms(-1.6+10.2*i/10)) for i in range(1,11)]+[(84,wavearms(8.6))]+[(84+4*i,wavearms(8.6-10.2*i/8)) for i in range(1,9)]+[(124,POSES['pop']),(130,POSES['pop']),(136,HERO),(146,HERO),(152,POSES['pop']),(158,POSES['pop']),(166,POSES['armsup']),(174,POSES['armsup']),(184,ST+groove(1)),(192,ST+groove(-1))]
def quats(P):
    clear(A)
    for q in P:
        if q[0]!='move': rot(A,*q)
    return {b.name:b.matrix_basis.to_quaternion() for b in A.pose.bones}
Q=[(f,quats(P)) for f,P in KEYS]
FK=[(0,FACES['smile']),(20,FACES['smile']),(30,FACES['hero']),(80,FACES['hero']),(90,FACES['talk_a']),(97,FACES['talk_e']),(104,FACES['talk_o']),(112,FACES['smile']),(124,FACES['hero']),(176,FACES['hero']),(192,FACES['smile'])]
def at(f):
    i=max(k for k in range(len(Q)-1) if Q[k][0]<=f); a,b=Q[i],Q[i+1]; t=(f-a[0])/(b[0]-a[0]); t=t if 38<=f<116 else t*t*(3-2*t)
    for pb in A.pose.bones: pb.location=(0,0,0); pb.rotation_mode='QUATERNION'; pb.scale=(1,1,1); pb.rotation_quaternion=a[1][pb.name].slerp(b[1][pb.name],t)
    # soft knees on the beat
    k=.5-.5*math.cos(f/12*2*math.pi)
    for s in('Left','Right'):
        for n,d in(('UpLeg',-13),('Leg',24),('Foot',-11)):
            p=A.pose.bones[s+n]; R=p.bone.matrix_local.to_3x3(); q=(R.inverted()@Matrix.Rotation(math.radians(d*(k if f<120 or f>160 else .4)),3,'X')@R).to_quaternion(); p.rotation_quaternion=q@p.rotation_quaternion
    j=max(k for k in range(len(FK)-1) if FK[k][0]<=f); u=(f-FK[j][0])/(FK[j+1][0]-FK[j][0]); v={}
    for d,m in((FK[j][1],1-u),(FK[j+1][1],u)):
        for n,x in d.items(): v[n]=v.get(n,0)+x*m
    bl=max(0,1-abs(f%62-24)/3.); v['eyeBlinkLeft']=v['eyeBlinkRight']=max(bl,v.get('eyeBlinkLeft',0)); face(v); flatfeet(A); ground(A)
cam((0,-6.8,LEN*.56),(0,0,LEN*.53),98 if WHO=='rio' else 108)
for f in range(f0,f1):
    p=f'{out}/{f:04d}.png'
    if os.path.exists(p): continue
    at(f); u_=np.clip((f-84)/102,0,1); A.rotation_euler=(0,0,(u_*u_*(3-2*u_))*2*math.pi+.22*math.sin(f/84*math.pi*2)*(f<84)); bpy.context.view_layer.update(); render(p,w,h,sm,V_)
