"""Rio's proportions, about 5.8 heads tall with hair. Metres, he faces -Y, his left is +X. Same joint names as Nova look 2."""
import numpy as np
V=lambda *a: np.array(a,float)
g=lambda d,s: np.exp(-(d/s)**2)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
EX,EYZ=.0425,1.6215                       # Snow's eye centre
CHIN_S,CHIN=1.4835,1.402                   # chin height: Snow -> Rio
HS=.965                                 # head scale
def warp(c):
    """Snow's face -> a boy of 16: bigger wide-set eyes, small nose, round cheeks, narrow chin, slim neck. Smooth, so every face shape survives it."""
    c=np.asarray(c,float).copy(); x,y,z=c.T; front=sm(-.02,-.09,y); a=np.abs(x); s=np.sign(x)
    # eyes
    for sg in(1,-1):
        dx,dz=x-sg*EX,z-EYZ; k=g(np.hypot(dx/1.15,dz),.034)*front; x=x+dx*.27*k+sg*.0030*k; z=z+dz*.12*k-.0015*k+.0016*k*(np.abs(x)-EX)/.02
    a=np.abs(x)
    # nose: smaller, shorter, turned up
    kn=g(np.sqrt((x/1.1)**2+((z-1.572)/1.1)**2),.031)*sm(-.10,-.135,y); x=x*(1-.33*kn); y=y+(-.142-y)*.30*kn; z=z+.0055*kn+(1.572-z)*.10*kn
    # thinner lips
    kl=np.exp(-np.clip(np.abs(z-1.5335)-.013,0,1)**2/.006**2)*g(x,.040)*sm(-.11,-.14,y); z=z+(1.5335-z)*.34*kl; y=y+.0060*g(x,.045)*g(z-1.537,.026)*sm(-.10,-.14,y)
    # jaw and chin
    j=1-sm(1.485,1.575,z); hd=sm(1.455,1.480,z); x=x*(1-.115*j*hd*sm(.02,-.05,y)); ch=g((z-1.572),.030)*sm(.03,.09,a)*front; x=x*(1+.055*ch); y=y-.004*ch
    low=(1-sm(1.475,1.53,z)); z=z+.010*low*sm(1.45,1.47,z)*front                      # shorter chin
    y=y-.004*g(z-1.488,.016)*sm(-.07,-.12,y)+.004*g(z-1.535,.016)*sm(-.11,-.15,y)*g(x,.05)
    # a little more skull, less brow bone
    y=y+.0045*g(z-1.655,.014)*sm(-.12,-.15,y); up=sm(1.66,1.76,z); x=x*(1+.05*up)
    # neck
    n=1-sm(1.440,1.485,z+.35*np.minimum(0,y+.02)); nn=n*sm(1.36,1.42,z); x=x*(1-.21*nn); y=(y+.012)*(1-.14*nn)-.012
    c=np.stack([x,y,z],1); c[:,0]*=HS*1.035; c[:,1]=(c[:,1]+.03)*HS-.018; c[:,2]=CHIN+(c[:,2]-CHIN_S)*HS; return c
J={'Hips':V(0,.004,.900),'Spine':V(0,.006,.985),'Spine1':V(0,.010,1.080),'Spine2':V(0,.014,1.180),'Neck':V(0,.012,1.340),'Head':V(0,-.002,1.420),'HeadTop_End':V(0,0,1.70),
 'LeftShoulder':V(.028,.012,1.302),'LeftArm':V(.146,.014,1.278),
 'LeftUpLeg':V(.084,.006,.868),'LeftLeg':V(.100,-.004,.480),'LeftFoot':V(.112,.022,.108),'LeftToeBase':V(.118,-.090,.030),'LeftToe_End':V(.122,-.150,.024)}
ad=V(.846,0,-.533); J['LeftForeArm']=J['LeftArm']+ad*.262
fd=V(.872,-.098,-.479); fd/=np.linalg.norm(fd); J['LeftHand']=J['LeftForeArm']+fd*.232
FING=('Thumb','Index','Middle','Ring','Pinky')
PAR={'Spine':'Hips','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck','LeftShoulder':'Spine2','LeftArm':'LeftShoulder','LeftForeArm':'LeftArm','LeftHand':'LeftForeArm','LeftUpLeg':'Hips','LeftLeg':'LeftUpLeg','LeftFoot':'LeftLeg','LeftToeBase':'LeftFoot'}
def lerp(tab,z): t=np.array(tab,float); return [np.interp(z,t[:,0],t[:,i]) for i in range(1,t.shape[1])]
#      z    half-width depth centre-y
BODY=[(.80,.122,.088,.012),(.86,.127,.092,.014),(.90,.127,.090,.013),(.95,.124,.086,.010),(1.02,.116,.080,.008),(1.10,.120,.082,.008),(1.18,.130,.088,.008),(1.24,.134,.088,.010),(1.28,.124,.078,.013),(1.31,.090,.060,.014),(1.33,.058,.050,.014),(1.35,.044,.044,.012),(1.45,.042,.042,.006)]
LEG=[(0,.068),(.12,.073),(.35,.066),(.52,.050),(.60,.050),(.70,.050),(.85,.038),(1,.033)]
ARM=[(0,.040),(.25,.037),(.53,.031),(.65,.031),(1,.023)]
