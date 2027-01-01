"""NOVA-WRAP body (run B), step 3: her clothes, posed like the statue (fitpose.py), are laid onto the statue's clothes part by part (jacket on jacket, top on top, scarf on scarf, trousers on trousers, shoes on shoes).
Each round: every point looks for the nearest statue point of the same name that faces the same way; the moves are then made smooth over her mesh (one sparse solve), stiff first, soft later. So folds are NOT copied here (they go into the pictures), only the form.
NF=.. python3 fit.py T/tb.npz T/tl.npz POSE.npz OUT.npz  -> per mesh: P0 (posed), Q (fitted), L (names), and the statue in her room (TV, TN)."""
import numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from rig import *; from herlab import herlabels
from scipy.spatial import cKDTree; import scipy.sparse as sp; from scipy.sparse.linalg import splu
Zb=np.load(sys.argv[1]); Zl=np.load(sys.argv[2]); Zp=np.load(sys.argv[3]); x=Zp['x']; TV=Zp['T']; TL=Zl['L']; TF=Zb['F']; W=pose(x[:NP]); g=x[NP:]; Rg=rodrigues(g[:3]); c0=np.array([0,.8,0]); sg=np.exp(g[6])
full=lambda p:(p-c0)@Rg.T*sg+c0+g[3:6]
def vnorm(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); o=np.zeros_like(V)
    for k in range(3): np.add.at(o,F[:,k],n)
    return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-20)
TN=vnorm(TV,TF); HL=herlabels(); out=dict(TV=TV,TN=TN)
for m in ('Jacket','Trousers'):
    F=arr(m,'I').astype(np.int64); P0=full(Skin(m)(W)); rest=skin(m); L=HL[m]; n=len(P0)
    key=np.round(rest/2e-5).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); nw=inv.max()+1           # welded points (picture seams double them)
    Fw=inv[F]; e=np.r_[Fw[:,[0,1]],Fw[:,[1,2]],Fw[:,[2,0]]]; rw=np.zeros((nw,3)); rw[inv]=rest; _,nb=cKDTree(rw).query(rw,7); e=np.r_[e,np.c_[np.repeat(np.arange(nw),6),nb[:,1:].ravel()]]      # mesh edges and near neighbours at rest: loose pieces (cords, hems) ride along
    A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(nw,nw)); A=((A+A.T)>0).astype(float); Lap=sp.diags(np.asarray(A.sum(1)).ravel())-A
    Lw=np.zeros(nw,int); Lw[inv]=L; Q=np.zeros((nw,3)); Q[inv]=P0; Q0=Q.copy(); Fu=Fw[(Fw[:,0]!=Fw[:,1])&(Fw[:,1]!=Fw[:,2])&(Fw[:,0]!=Fw[:,2])]
    trees={l:(cKDTree(TV[TL==l]),np.flatnonzero(TL==l)) for l in np.unique(Lw) if (TL==l).sum()>50}
    for it,(lam,cut) in enumerate([(300,.06),(150,.05),(80,.045),(40,.04),(20,.035),(12,.03),(8,.03),(6,.025),(5,.025),(4,.02)]):
        Nq=vnorm(Q,Fu); d=np.zeros((nw,3)); w=np.zeros(nw)
        for l,(tr,ids) in trees.items():
            k=np.flatnonzero(Lw==l); dd,j=tr.query(Q[k]); t=TV[ids[j]]; tn=TN[ids[j]]; v=t-Q[k]; pl=(v*tn).sum(1,keepdims=True)*tn; ok=(dd<cut)&((Nq[k]*tn).sum(1)>.1); d[k]=.5*v+.5*pl; w[k]=ok*1.
        S=splu((sp.diags(w)+lam*Lap+1e-6*sp.eye(nw)).tocsc()); Q=Q+np.stack([S.solve(w*d[:,a]) for a in range(3)],1)
        print(m,it,'pairs',int(w.sum()),'of',nw,'left mm',round(float(np.median(np.linalg.norm(d[w>0],axis=1))*1000),1),flush=True)
    mv=np.linalg.norm(Q-Q0,axis=1); print(m,'moved: middle',round(float(np.median(mv)*1000),1),'mm, 95%',round(float(np.percentile(mv,95)*1000),1),'mm, most',round(float(mv.max()*1000),1))
    out[m+'_P0']=P0; out[m+'_Q']=Q[inv]; out[m+'_L']=L
np.savez(sys.argv[4],**out)
if len(sys.argv)>5:
    import trimesh; Vs=[];Fs=[];Cs=[];b=0
    for m,cl in (('Jacket',[200,60,220]),('Trousers',[40,80,230])):
        Vs.append(out[m+'_Q']); Fs.append(arr(m,'I').astype(np.int64)+b); b+=len(Vs[-1]); Cs.append(np.tile(cl+[255],(len(Vs[-1]),1)))
    if os.environ.get('WITH'): Vs.append(TV); Fs.append(TF+b); Cs.append(np.tile([150,150,150,255],(len(TV),1)))
    trimesh.Trimesh(np.concatenate(Vs),np.concatenate(Fs),vertex_colors=np.concatenate(Cs).astype(np.uint8),process=False).export(sys.argv[5])
