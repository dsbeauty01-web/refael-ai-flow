"""Bobo's proportions: a small furry dance buddy, 1.27 m without the tuft. Metres, he faces -Y, his left is +X. Same joint names as Nova and Rio."""
import numpy as np
V=lambda *a: np.array(a,float)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
J={'Hips':V(0,.010,.440),'Spine':V(0,.010,.500),'Spine1':V(0,.010,.580),'Spine2':V(0,.012,.670),'Neck':V(0,.012,.800),'Head':V(0,.006,.870),'HeadTop_End':V(0,0,1.240),
 'LeftShoulder':V(.030,.012,.785),'LeftArm':V(.116,.012,.765),'LeftUpLeg':V(.090,.010,.405),'LeftLeg':V(.106,.000,.245),'LeftFoot':V(.118,.020,.085),'LeftToeBase':V(.126,-.080,.030),'LeftToe_End':V(.130,-.170,.024)}
ad=V(.846,0,-.533); J['LeftForeArm']=J['LeftArm']+ad*.130
fd=V(.872,-.098,-.479); fd/=np.linalg.norm(fd); J['LeftHand']=J['LeftForeArm']+fd*.118
FING=('Thumb','Index','Middle','Ring','Pinky')
up_=np.cross(fd,[0,-1.,0]); up_/=np.linalg.norm(up_); up_*=np.sign(up_[2]); fy=np.cross(up_,fd); fy*=np.sign(fy[1])     # across the palm: +fy = back
_d=lambda a:(lambda q:q/np.linalg.norm(q))(fd*np.cos(a)+fy*np.sin(a))
FJ={}
for F,o,a,l in(('Index',-.031,-.46,.066),('Middle',.001,.02,.073),('Ring',.033,.50,.064),('Pinky',.036,.58,.060),('Thumb',-.030,-1.05,.056)):
    b=J['LeftHand']+fd*(.052 if F!='Thumb' else .018)+fy*o; d=_d(a)
    for i in(1,2,3): FJ[f'LeftHand{F}{i}']=(b+d*l*(i-1)/3,b+d*l*i/3)
PAR={'Spine':'Hips','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck','LeftShoulder':'Spine2','LeftArm':'LeftShoulder','LeftForeArm':'LeftArm','LeftHand':'LeftForeArm','LeftUpLeg':'Hips','LeftLeg':'LeftUpLeg','LeftFoot':'LeftLeg','LeftToeBase':'LeftFoot'}
EAR=np.array([(.085,.012,1.150),(.150,.014,1.225),(.232,.016,1.222),(.300,.012,1.130),(.332,.004,1.010),(.345,-.006,.900)])
EYEC=V(.086,-.112,1.040); EYER=.067
ARM_DOWN=np.degrees(np.arctan2(.533,.846))
def lerp(tab,z): t=np.array(tab,float); return [np.interp(z,t[:,0],t[:,i]) for i in range(1,t.shape[1])]
mx=lambda p:np.asarray(p)*np.array([-1,1,1])
#      z   half-width depth centre-y
BODY=[(.365,.050,.050,.012),(.395,.112,.106,.010),(.43,.144,.132,.006),(.49,.160,.146,.000),(.56,.158,.144,.000),(.63,.146,.132,.004),(.70,.130,.116,.008),(.76,.114,.100,.010),(.81,.094,.086,.010),(.86,.080,.076,.008),(.90,.070,.068,.006)]
LEG=[(0,.074),(.35,.074),(.55,.068),(.8,.060),(1,.056)]
ARM=[(0,.050),(.3,.052),(.55,.048),(.8,.045),(1,.042)]
