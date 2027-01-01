"""NOVA-WRAP body (run B): her skeleton as a function. pose(theta) -> joint matrices; turns are given in ROOM axes as at rest (so 'round z' means the same for every joint), children follow.
Also bone length factors for a few chains, used only to FIT her to the generated statue (which has other proportions), never written to the model."""
import numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from g import *
LREST=np.array([np.linalg.inv(WREST[PAR[j]])@WREST[j] if PAR[j]>=0 else WREST[j] for j in range(len(J))])
assert all(PAR[j]<j for j in range(len(J))), 'joint order'
RR=WREST[:,:3,:3].copy(); SC=np.linalg.norm(RR,axis=1).mean(1); RR=RR/SC[:,None,None]      # rest turn of each joint (its size taken out)
def rodrigues(r):
    a=np.linalg.norm(r)
    if a<1e-12: return np.eye(3)
    return rot(r/a,a)
FREE=['Hips','Spine','Spine1','Spine2','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot']
CH={'leg':['LeftLeg','LeftFoot','RightLeg','RightFoot'],'arm':['LeftForeArm','LeftHand','RightForeArm','RightHand'],'spine':['Spine1','Spine2','Neck'],'neck':['Head'],'sh':['LeftArm','RightArm'],'hip':['LeftUpLeg','RightUpLeg']}
NP=len(FREE)*3+len(CH)
def pose(x):
    """x = turns (3 each, in FREE order) then log length factors in CH order -> joint -> room matrices"""
    tw={n:x[3*i:3*i+3] for i,n in enumerate(FREE)}; ln={}
    for i,(k,v) in enumerate(CH.items()):
        for n in v: ln[n]=np.exp(x[len(FREE)*3+i])
    W=np.zeros_like(WREST)
    for j,n in enumerate(J):
        L=LREST[j].copy()
        if n in ln: L[:3,3]*=ln[n]
        if n in tw:
            D=np.eye(4); D[:3,:3]=RR[j].T@rodrigues(tw[n])@RR[j]; L=L@D
        W[j]=L if PAR[j]<0 else W[PAR[j]]@L
    return W
class Skin:
    def __init__(s,mesh,idx=None):
        s.P=arr(mesh,'POSITION').astype(np.float64); s.Jn=arr(mesh,'JOINTS_0').astype(int); s.Wt=arr(mesh,'WEIGHTS_0').astype(np.float64); s.Wt/=s.Wt.sum(1,keepdims=True); s.B=arr(mesh,'IBM')
        if idx is not None: s.P,s.Jn,s.Wt=s.P[idx],s.Jn[idx],s.Wt[idx]
    def mats(s,W):
        S=np.einsum('jab,jbc->jac',W,s.B); return np.einsum('vk,vkab->vab',s.Wt,S[s.Jn])
    def __call__(s,W):
        Mv=s.mats(W); return np.einsum('vab,vb->va',Mv[:,:3,:3],s.P)+Mv[:,:3,3]
