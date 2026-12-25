import numpy as np,json,base64,math
from bv import load,fk
JN=['Hips','LowerBack','Spine','Spine1','Neck','Head','LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand','LeftFoot','RightFoot']
LEG=.285+.273
def q_of(m):
    w=np.sqrt(np.maximum(0,1+m[:,0,0]+m[:,1,1]+m[:,2,2]))/2; x=np.sqrt(np.maximum(0,1+m[:,0,0]-m[:,1,1]-m[:,2,2]))/2; y=np.sqrt(np.maximum(0,1-m[:,0,0]+m[:,1,1]-m[:,2,2]))/2; z=np.sqrt(np.maximum(0,1-m[:,0,0]-m[:,1,1]+m[:,2,2]))/2
    A=np.stack([w,x,y,z],1); k=A.argmax(1); o=np.empty_like(A)
    R=m
    for i in range(len(m)):
        r=R[i]
        if k[i]==0: s=4*A[i,0]; o[i]=[A[i,0],(r[2,1]-r[1,2])/s,(r[0,2]-r[2,0])/s,(r[1,0]-r[0,1])/s]
        elif k[i]==1: s=4*A[i,1]; o[i]=[(r[2,1]-r[1,2])/s,A[i,1],(r[0,1]+r[1,0])/s,(r[0,2]+r[2,0])/s]
        elif k[i]==2: s=4*A[i,2]; o[i]=[(r[0,2]-r[2,0])/s,(r[0,1]+r[1,0])/s,A[i,2],(r[1,2]+r[2,1])/s]
        else: s=4*A[i,3]; o[i]=[(r[1,0]-r[0,1])/s,(r[0,2]+r[2,0])/s,(r[1,2]+r[2,1])/s,A[i,3]]
    for i in range(1,len(o)):
        if o[i]@o[i-1]<0: o[i]*=-1
    return o
def ga(a,s): r=int(3*s)+1; k=np.exp(-.5*(np.arange(-r,r+1)/s)**2); k/=k.sum(); b=np.pad(a,((r,r),)+((0,0),)*(a.ndim-1),'edge'); return np.stack([np.tensordot(k,b[i:i+2*r+1],(0,0)) for i in range(len(a))])
def clip(f,t0,dur,N,X=0,sm=1.2):
    """N frames over dur seconds of recording; X extra frames are blended into the start so the end meets the beginning"""
    J,D,dt=load(f+'.bvh'); G0,P0=fk(J,D[:1]); G,P=fk(J,D[1:]); n=[j['n'] for j in J]; I=[n.index(k) for k in JN]; t=t0+np.arange(N+X)*dur/N; k=np.clip((t/dt).round().astype(int),0,len(P)-1)
    lu,ru=n.index('LeftUpLeg'),n.index('RightUpLeg'); d=P[k,lu]-P[k,ru]; ya=math.atan2(-d[:,2].mean(),d[:,0].mean()); c,s=math.cos(-ya),math.sin(-ya); Z=np.array([[c,0,s],[0,1,0],[-s,0,c]])
    T=P0[0]; ln=np.linalg.norm(T[lu]-T[n.index('LeftLeg')])+np.linalg.norm(T[n.index('LeftLeg')]-T[n.index('LeftFoot')]); sc=LEG/ln
    Q=np.stack([ga(q_of(np.einsum('ij,njk,lk->nil',Z,G[k][:,j],G0[0,j])),2.2 if JN[a] in('Head','Neck') else sm) for a,j in enumerate(I)],1); Q/=np.linalg.norm(Q,axis=2,keepdims=True)
    lf,rf=n.index('LeftFoot'),n.index('RightFoot'); W=ga(P[k][:,[0,lf,rf]]@Z.T,sm); gr=np.percentile(W[:,1:,1],15); st=np.percentile((P[:,0,1]-P[:,[lf,rf],1].min(1)),95); o=W[:,1:].mean((0,1)); W=(W-[o[0],0,o[2]]); W[:,1:,1]-=gr; W[:,0,1]-=st+gr; W*=sc; W[:,1:,1]=np.maximum(0,W[:,1:,1]-.008)
    M=np.concatenate([Q.reshape(N+X,-1),W.reshape(N+X,-1)],1)
    if X:
        for i in range(X):
            w=i/X; w=w*w*(3-2*w); a=M[N+i].copy(); b=M[i].copy(); qa,qb=a[:56].reshape(14,4),b[:56].reshape(14,4); qa*=np.sign((qa*qb).sum(1,keepdims=True)); a[:56]=qa.ravel(); M[i]=a*(1-w)+b*w
        M=M[:N]
    q=M[:,:56].reshape(N,14,4); q/=np.linalg.norm(q,axis=2,keepdims=True); M[:,:56]=q.reshape(N,-1); print(f,t0,'feet x',W[:,1:,0].min().round(2),W[:,1:,0].max().round(2),'hip drop',W[:,0,1].min().round(3),W[:,0,1].max().round(3)); return M
O={}; B=[]; off=0
for name,a in dict(twist=('15_04',117.6,8*60/99,96,10),chick=('18_15',4.72,7.65,192,18),talk=('19_08',1.0,3.72,144,0),roll=('15_04',9.9,8*60/111,96,10)).items():
    M=clip(*a); I=np.round(np.clip(M*16000,-32767,32767)).astype(np.int16); O[name]=[off,len(I)]; off+=I.size; B.append(I.ravel())
np.concatenate(B).tofile('moves.bin'); json.dump(O,open('moves.json','w')); print(O,off*2)
