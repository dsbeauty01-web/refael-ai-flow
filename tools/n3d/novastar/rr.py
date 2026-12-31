"""small picture maker for measuring: orthographic view of head meshes with face shapes on, plus which point of which triangle every pixel is"""
import numpy as np
from numba import njit
@njit
def zr(P,I,W,H):
    Z=-1e9*np.ones((H,W)); T=-np.ones((H,W),np.int32); B=np.zeros((H,W,3),np.float32)
    for t in range(len(I)):
        a,b,c=P[I[t,0]],P[I[t,1]],P[I[t,2]]; d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(d)<1e-9: continue
        for y in range(max(0,int(min(a[1],b[1],c[1]))),min(H,int(max(a[1],b[1],c[1]))+2)):
            for x in range(max(0,int(min(a[0],b[0],c[0]))),min(W,int(max(a[0],b[0],c[0]))+2)):
                w0=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/d; w1=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/d; w2=1-w0-w1
                if min(w0,w1,w2)<-1e-4: continue
                z=w0*a[2]+w1*b[2]+w2*c[2]
                if z>Z[y,x]: Z[y,x]=z;T[y,x]=t;B[y,x]=(w0,w1,w2)
    return Z,T,B
def posed(o,face): 
    P=o['POSITION'].astype(float).copy()
    for k,v in face.items():
        if k in o['T']: P+=v*o['T'][k]
    return P
def rot(yaw,pitch,roll):
    c,s=np.cos,np.sin; Y=np.array([[c(yaw),0,s(yaw)],[0,1,0],[-s(yaw),0,c(yaw)]]); X=np.array([[1,0,0],[0,c(pitch),-s(pitch)],[0,s(pitch),c(pitch)]]); Z=np.array([[c(roll),-s(roll),0],[s(roll),c(roll),0],[0,0,1]]); return Z@X@Y
def view(ms,R,C,k,W,H,ctr):
    """ms: list of (P,I,colour per point); R turn, C pivot, k pixels a metre, ctr picture place of the pivot -> image, tri map"""
    out=np.full((H,W,3),(.73,.65,.86)); Zb=-1e9*np.ones((H,W)); ids=[]
    from g import normals
    for P,I,col in ms:
        Q=(P-C)@R.T; S=np.stack([ctr[0]+Q[:,0]*k,ctr[1]-Q[:,1]*k,Q[:,2]*k],1); Z,T,B=zr(S,I,W,H); N=normals(Q,I); m=(T>=0)&(Z>Zb); t=I[T[m]]; b=B[m][:,:,None]; n=(N[t]*b).sum(1); c=(col[t]*b).sum(1); l=np.clip(n@np.array([-.45,.5,.74]),0,1)*.75+.35; out[m]=np.clip(c*l[:,None],0,1); Zb[m]=Z[m]; ids.append((T,B,m))
    return out,ids
