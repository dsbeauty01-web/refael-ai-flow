"""Nova's proportions: about 6.2 heads tall. All numbers in metres, she faces -Y, her left is +X. No Blender needed."""
import numpy as np
V=lambda *a: np.array(a,float)
HS=.825; TOP=1.665; ZS=1.0          # head scale, total height with hair, a little longer face
def head_xf(c,warp=True):
    c=np.asarray(c,float).copy()
    c[:,2]=TOP-(1.41-c[:,2])*HS*ZS; c[:,0]*=HS; c[:,1]=c[:,1]*HS+.004
    # a little older: slimmer cheeks and jaw
    return face_warp(c) if warp else c
FZ0,FK=1.478,.775                    # under this height the face gets shorter, by this factor (picture: chin 1.22 eye distances under the eyes)
def face_warp(c):
    d=np.maximum(FZ0-c[:,2],0); w=.014; g=d-(1-FK)*(d-w*(1-np.exp(-d/w))); low=np.where(c[:,2]<FZ0,FZ0-g,c[:,2]); c[:,2]=low
    z=c[:,2]; fr=np.clip((-.005-c[:,1])/.06,0,1); fr=fr*fr*(3-2*fr); ax=np.abs(c[:,0]); G=lambda v,m,s:np.exp(-((v-m)/s)**2)
    c[:,0]*=1+fr*(.022*G(z,1.455,.018)-.055*G(z,1.418,.014)-.14*G(z,1.394,.015))            # round cheeks, small chin
    c[:,1]-=fr*.0035*G(ax,.050,.020)*G(z,1.448,.016)
    c[:,1]+=.004*G(z,1.398,.014)*fr*G(ax,0,.03)
    n=G(ax,0,.017)*G(z,1.4585,.013)*np.clip((-.100-c[:,1])/.012,0,1); c[:,1]+=.0030*n; c[:,0]*=1-.13*n      # small soft nose
    return c
J={ 'Hips':V(0,.004,.90),'Spine':V(0,.006,.985),'Spine1':V(0,.010,1.075),'Spine2':V(0,.014,1.165),'Neck':V(0,.016,1.300),'Head':V(0,.004,1.412),'HeadTop_End':V(0,.0,1.66),
 'LeftShoulder':V(.025,.012,1.264),'LeftArm':V(.126,.014,1.240),
 'LeftUpLeg':V(.082,.006,.868),'LeftLeg':V(.098,-.004,.480),'LeftFoot':V(.110,.022,.108),'LeftToeBase':V(.116,-.090,.030),'LeftToe_End':V(.120,-.150,.024)}
ad=V(.846,0,-.533); J['LeftForeArm']=J['LeftArm']+ad*.255
fd=V(.872,-.098,-.479); fd/=np.linalg.norm(fd); J['LeftHand']=J['LeftForeArm']+fd*.232
SW=V(.389,0,.815); SE=V(.256,.015,.888)       # Spring's wrist and elbow
def hand_xf(c,s=.98):
    """Spring's arm (her left) moved to the new wrist; the forearm part gets longer"""
    c=np.asarray(c,float); sd=(SW-SE)/np.linalg.norm(SW-SE); t=(c-SW)@sd
    k=.232/np.linalg.norm(SW-SE)/s
    ax=np.where(t<0,t*(k-1),0)[:,None]*sd
    return J['LeftHand']+(c-SW+ax)*s
FING={'Thumb':'thumb','Index':'ind','Middle':'mid','Ring':'ring','Pinky':'lit'}
def finger_joints(bones):
    out={}
    for F,k in FING.items():
        ids=(1,2,3) if k=='thumb' else (2,3,4)
        for n,i in enumerate(ids,1):
            h,t=bones[f'fing_{k}_{i}_def_L']; h,t=map(np.array,(h,t))
            if k=='thumb' and i==1: h,t=t,h
            out[f'LeftHand{F}{n}']=(hand_xf(h[None])[0],hand_xf(t[None])[0])
    return out
PAR={'Spine':'Hips','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck','LeftShoulder':'Spine2','LeftArm':'LeftShoulder','LeftForeArm':'LeftArm','LeftHand':'LeftForeArm',
 'LeftUpLeg':'Hips','LeftLeg':'LeftUpLeg','LeftFoot':'LeftLeg','LeftToeBase':'LeftFoot'}
def lerp(tab,z):
    t=np.array(tab,float); return [np.interp(z,t[:,0],t[:,i]) for i in range(1,t.shape[1])]
#          z     half-width  depth  centre-y
BODY=[(.80,.120,.085,.012),(.86,.124,.090,.014),(.90,.124,.089,.013),(.95,.122,.084,.010),(1.02,.101,.073,.008),(1.08,.103,.074,.008),(1.14,.110,.080,.008),(1.20,.115,.082,.010),(1.24,.112,.074,.013),(1.27,.085,.058,.014),(1.29,.055,.046,.015),(1.31,.040,.038,.012),(1.42,.037,.037,.008)]
LEG=[(0,.066),(.12,.072),(.35,.068),(.52,.050),(.60,.049),(.70,.050),(.85,.038),(1,.032)]       # along hip to ankle, radius
ARM=[(0,.040),(.25,.036),(.53,.030),(.65,.031),(1,.022)]
