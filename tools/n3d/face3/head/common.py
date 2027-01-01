"""Shared by the fit steps (prep, fit, rest, bake, measure): her dumped arrays ($W/head/m/nova, made by raw.py) and the Tripo head as plain arrays ($W/head/tripo.npz, made by raw.py; never in the repo)."""
import sys,numpy as np; sys.path.insert(0,'/home/claude/refael-ai-flow/tools/n3d/novawrap/head'); from rast import *; from her import *; import cv2
from PIL import Image
P=A('Face','pos.f32',3);F=I('Face');uv=A('Face','uv.f32',2);E=A('Eyes','pos.f32',3);EF=I('Eyes')
himg=np.asarray(Image.open('/dev/shm/nw/head/m/nova/tex_skin_color.webp').convert('RGB'),np.float32)/255
ec=np.array([[.0357,1.178,.0502],[-.0357,1.178,.0502]])
def eyecol(E):
    c=np.ones((len(E),3))*.92
    for e in ec:
        d=E-e; n=d/np.linalg.norm(d,axis=1)[:,None]; r=np.hypot(n[:,0],n[:,1]); near=np.linalg.norm(d,axis=1)<.03
        c[near&(r<.46)&(n[:,2]>0)]=[.2,.45,.15]; c[near&(r<.25)&(n[:,2]>0)]=[.02,.02,.02]
    return c
PA=np.concatenate([P,E]);FA=np.concatenate([F,EF+len(P)]);colA=np.concatenate([tex(himg,uv)[:,:3],eyecol(E)])
T=np.load('/dev/shm/nw/head/tripo.npz');TP,TF,Tuv=T['P'],T['F'],T['uv'];timg=np.asarray(Image.open('/dev/shm/nw/head/tripo_col.png'),np.float32)/255
def umeyama(X,Y,w=None):
    """s,R,t with Y ~ s R X + t"""
    w=np.ones(len(X)) if w is None else w; w=w/w.sum(); mx=(w[:,None]*X).sum(0); my=(w[:,None]*Y).sum(0); Xc=X-mx; Yc=Y-my; C=(Yc*w[:,None]).T@Xc; U,S,Vt=np.linalg.svd(C); d=np.sign(np.linalg.det(U@Vt)); D=np.diag([1,1,d]); R=U@D@Vt; s=(S*[1,1,d]).sum()/(w*(Xc**2).sum(1)).sum(); return s,R,my-s*R@mx
