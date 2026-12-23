import numpy as np
from bv import *
J,D,dt=load('18_15.bvh'); D=D[1:]; G,P=fk(J,D); N=[j['n'] for j in J]; t=np.arange(len(P))*dt-2.75
d=np.linalg.norm(P[:,N.index('LeftHand')]-P[:,N.index('RightHand')],axis=1); el=(P[:,N.index('LeftForeArm'),1]+P[:,N.index('RightForeArm'),1])/2; hip=P[:,0,0]
def mins(x,lo,hi,sep=.22):
    o=[]
    for i in range(3,len(x)-3):
        if lo<=t[i]<=hi and x[i]==x[max(0,i-int(.1/dt)):i+int(.1/dt)+1].min() and (not o or t[i]-o[-1]>sep): o.append(round(float(t[i]),2))
    return o
print('claps1',mins(d,1.9,3.5)); print('claps2',mins(d,8.6,10.1)); print('wings up',mins(-el,4.7,6.4)); print('hip L',mins(hip,0,2.1),mins(hip,6.3,8.7)); print('hip R',mins(-hip,0,2.1),mins(-hip,6.3,8.7)); print('len',t[-1])
