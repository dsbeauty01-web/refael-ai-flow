"""soft solid shapes made from numbers (signed distance), turned into meshes"""
import numpy as np
from skimage.measure import marching_cubes
from rio_layout import *
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def body(P,tab,grow=0,gy=None):
    a,b,cy=lerp(tab,P[:,2]); a=a+grow; b=b+(grow if gy is None else gy)
    q=np.sqrt((P[:,0]/a)**2+((P[:,1]-cy)/b)**2)+1e-9
    g=np.sqrt((P[:,0]/a**2)**2+((P[:,1]-cy)/b**2)**2)+1e-6
    d=q*(q-1)/g                      # good distance near the surface
    z0,z1=tab[0][0],tab[-1][0]; return np.maximum(d,np.maximum(z0-P[:,2],P[:,2]-z1))
def chain(P,pts,rad,clip=None):
    """limb: polyline with radius table over 0..1 of the length"""
    pts=np.array(pts); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; best=np.full(len(P),1e9)
    for i in range(len(pts)-1):
        a,b=pts[i],pts[i+1]; t=np.clip(((P-a)@(b-a))/((b-a)@(b-a)),0,1); d=np.linalg.norm(P-a-t[:,None]*(b-a),axis=1)
        r=lerp(rad,(L[i]+t*(L[i+1]-L[i]))/L[-1])[0]; best=np.minimum(best,d-r)
    return best
def mesh(f,lo,hi,h):
    ax=[np.arange(l,u+h,h) for l,u in zip(lo,hi)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); s=G.shape[:3]
    P=G.reshape(-1,3); v=np.concatenate([f(P[i:i+400000]) for i in range(0,len(P),400000)]).reshape(s)
    p,fc,_,_=marching_cubes(v,0,spacing=(h,)*3); return p+np.array(lo),fc
def mx(p): return p*np.array([-1,1,1])
