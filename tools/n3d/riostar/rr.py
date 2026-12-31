"""Small software renderer for fitting: rast(P2 (x,y pixels, z depth), I, W, H) -> triangle index and barycentric per pixel. shade(), wire()."""
import numpy as np
from numba import njit
@njit(cache=False)
def rast(P,I,W,H,cull):
    idx=-np.ones((H,W),np.int32); bar=np.zeros((H,W,3),np.float32); zb=np.full((H,W),1e9)
    for t in range(len(I)):
        a=P[I[t,0]];b=P[I[t,1]];c=P[I[t,2]]; d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(d)<1e-12: continue
        if cull and d>0: continue
        x0=max(0,int(min(a[0],b[0],c[0])-.5)); x1=min(W-1,int(max(a[0],b[0],c[0])+.5)); y0=max(0,int(min(a[1],b[1],c[1])-.5)); y1=min(H-1,int(max(a[1],b[1],c[1])+.5))
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                px=x+.5;py=y+.5; w0=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/d; w1=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/d; w2=1-w0-w1
                if w0<-1e-6 or w1<-1e-6 or w2<-1e-6: continue
                z=w0*a[2]+w1*b[2]+w2*c[2]
                if z<zb[y,x]: zb[y,x]=z; idx[y,x]=t; bar[y,x,0]=w0; bar[y,x,1]=w1; bar[y,x,2]=w2
    return idx,bar,zb
def interp(A,I,idx,bar): ok=idx>=0; o=np.zeros(idx.shape+A.shape[1:]); o[ok]=(A[I[idx[ok]]]*bar[ok].reshape(-1,3,*[1]*(A.ndim-1))).sum(1); return o,ok
class Cam:
    """perspective camera: x right, y up, looks along -z at R,t. px = f*x/-z + cx"""
    def __init__(s,R,t,f,W,H): s.R,s.t,s.f,s.W,s.H=R,np.array(t,float),f,W,H
    def view(s,P): return P@s.R.T+s.t
    def proj(s,P): v=s.view(P); z=-v[:,2]; return np.stack([s.W/2+s.f*v[:,0]/z,s.H/2-s.f*v[:,1]/z,z],1)
def rot(rx,ry,rz):
    c,s=np.cos,np.sin; X=np.array([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]]); Y=np.array([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]]); Z=np.array([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]]); return Z@X@Y
def front(center,span,W,H,yaw=0,pitch=0,roll=0,f=6.):
    R=rot(np.radians(pitch),np.radians(yaw),np.radians(roll)); D=f*span; return Cam(R,-R@np.array(center,float)+[0,0,-D],f*H,W,H)
def shade(cam,parts,bg=(.86,.68,.55)):
    """parts: list of (P,I,N,color array or rgb)"""
    from numpy import clip
    im=np.ones((cam.H,cam.W,3))*bg; Z=np.full((cam.H,cam.W),1e9); L=np.array([-.45,.5,.74]); L/=np.linalg.norm(L)
    for P,I,N,c in parts:
        idx,bar,zb=rast(cam.proj(P),I,cam.W,cam.H,False); m=(idx>=0)&(zb<Z); n,_=interp(N@cam.R.T,I,idx,bar); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
        c=np.asarray(c,float); col=c if c.ndim==1 else interp(c,I,idx,bar)[0]; l=.42+.62*clip(n@L*.7+.3,0,1); q=col*l[...,None]; im[m]=q[m]; Z[m]=zb[m]
    return clip(im,0,1)
def save(im,fn):
    from PIL import Image; Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8)).save(fn,quality=92)
