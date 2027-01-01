"""NOVA-WRAP body (run B), step 2: put HER into the pose of the generated statue (not the other way: her bones and weights are known, the statue has none).
NF=<unpacked her> python3 fitpose.py T/tl.npz OUT.npz   -> x (turns and length factors of rig.py), sim (s, R, t: statue -> her room), and the error in mm.
Points pull only on points with the same name (skin, upper clothes, trousers, shoes), both ways, far pairs are cut off."""
import numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from rig import *; from herlab import herlabels; from lab import NAMES
from scipy.spatial import cKDTree; from scipy.optimize import least_squares
Z=np.load(sys.argv[1]); TV=Z['V']; TL=Z['L']; rng=np.random.default_rng(3)
CO=np.array([0,1,2,2,2,3,4,9]); TLc=CO[TL]                   # coarse names: 0 skin 1 hair 2 upper 3 trousers 4 shoes
HL=herlabels(); SK=[]; HC=[]
for m in ('Jacket','Trousers','Hands','Neck'):
    n=len(HL[m]); idx=rng.choice(n,min(n,2600 if m in('Jacket','Trousers') else 700),replace=False); SK.append(Skin(m,idx)); HC.append(CO[HL[m][idx]])
fs=Skin('Face'); fi=rng.choice(len(fs.P),500,replace=False); SK.append(Skin('Face',fi)); HC.append(np.zeros(500,int)); HC=np.concatenate(HC)
# the statue's head skin also holds eyes, mouth; her Neck mesh holds neck and ankles. fine for a pose.
def her(x):
    W=pose(x); return np.concatenate([s(W) for s in SK])
# statue -> her room: start by height of the shoulders-to-floor (scarf top) and the floor
h0=her(np.zeros(NP)); ht=TV[TLc==2][:,1].max()-TV[:,1].min(); hh=h0[HC==2][:,1].max()-h0[:,1].min(); s0=hh/ht; T=TV*s0; T[:,1]-=T[:,1].min()-h0[:,1].min(); T[:,0]-=np.median(T[TLc==3][T[TLc==3][:,1]>np.percentile(T[TLc==3][:,1],85)][:,0]); T[:,2]-=np.median(T[TLc==2][:,2])-np.median(h0[HC==2][:,2])
print('start scale',round(s0,4)); keep=rng.choice(len(T),30000,replace=False); Ts=T[keep]; Tc=TLc[keep]; trees={c:cKDTree(Ts[Tc==c]) for c in range(5) if (Tc==c).any()}; Tpts={c:Ts[Tc==c] for c in trees}
x=np.zeros(NP+7); i=lambda n:3*FREE.index(n)
# a start by hand, read from the picture: her right arm out, forearm up, hand flat outward; left arm down; right leg out
x[i('LeftArm')+2]=-1.25; x[i('RightForeArm')+2]=-1.5; x[i('RightHand')+2]=1.3; x[i('RightUpLeg')+2]=-.42; x[i('LeftUpLeg')+2]=.12; x[i('RightArm')+2]=.15
def full(x):
    p=her(x[:NP]); g=x[NP:]; Rg=rodrigues(g[:3]); c=np.array([0,.8,0]); return (p-c)@Rg.T*np.exp(g[6])+c+g[3:6]
def pairs(x,cut):
    p=full(x); A=[];Bt=[];Wg=[]
    for c,tr in trees.items():
        k=np.flatnonzero(HC==c)
        if not len(k): continue
        d,j=tr.query(p[k]); ok=d<cut; A.append(k[ok]); Bt.append(Tpts[c][j[ok]]); Wg.append(np.ones(ok.sum()))
        # the other way: statue points pull the nearest of her points
        th=cKDTree(p[k]); d2,j2=th.query(Tpts[c][::6]); ok=d2<cut; A.append(k[j2[ok]]); Bt.append(Tpts[c][::6][ok]); Wg.append(np.ones(ok.sum())*1.0)
    return np.concatenate(A),np.concatenate(Bt),np.concatenate(Wg)
reg=np.r_[np.concatenate([np.full(3,.25 if n in('Spine','Spine1','Spine2','Neck','Head','LeftShoulder','RightShoulder') else .03) for n in FREE]),np.full(len(CH),.5),np.zeros(7)]; reg[len(FREE)*3+2]=1.5      # the trunk and the head turn little and as one; the spine keeps its length unless the data insist
for it,cut in enumerate([.30,.25,.20,.16,.12,.10,.08,.07,.06,.05,.05,.04,.04]):
    A,Bt,Wg=pairs(x,cut)
    def res(x): return np.r_[((full(x)[A]-Bt)*Wg[:,None]).ravel(),reg*x*np.sqrt(len(A))*.05]
    r=least_squares(res,x,method='trf',loss='soft_l1',f_scale=.02,max_nfev=12,diff_step=1e-4); x=r.x; e=np.linalg.norm(full(x)[A]-Bt,axis=1); print(it,'cut',cut,'pairs',len(A),'rms mm',round(float(np.sqrt((e**2).mean())*1000),1),'median',round(float(np.median(e)*1000),1),flush=True)
print('lengths',{k:round(float(np.exp(x[len(FREE)*3+n])),3) for n,k in enumerate(CH)},'global scale',round(float(np.exp(x[NP+6])),3))
for n in FREE: print(n,np.degrees(x[i(n):i(n)+3]).round(0))
np.savez(sys.argv[2],x=x,T=T,s0=s0)
