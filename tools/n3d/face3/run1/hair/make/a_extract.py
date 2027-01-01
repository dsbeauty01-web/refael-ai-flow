"""stage A: cut the whole hair (cap with braid and loose strands, scrunchie, complete ponytail) out of the ONE approved head. Head model's own space. -> tmp/A.npz"""
import sys,os; sys.path.insert(0,'/dev/shm/nw/hair/c'); from tl import *
import trimesh
s=trimesh.load('/dev/shm/nw/raw/nova-face3-tripo.glb',process=False); g=list(s.geometry.values())[0]; np.savez(T+'face.npz',V=np.asarray(g.vertices),F=np.asarray(g.faces),UV=np.asarray(g.visual.uv),N=np.asarray(g.vertex_normals)); g.visual.material.baseColorTexture.convert('RGB').save(T+'face_col.png')
V,F,UV,N,img=load('face'); idx,inv=weld(V); Fw=inv[F]; fc=samp(img,UV[F].mean(1)); h,sa,v=hsv(fc); hs=(h+180)%360-180; hm=(hs>-62)&(hs<-2)&(sa>.45); ym=(hs>20)&(hs<62)&(sa>.45)
def facecomps(mask):
    nc,lab=comps(Fw[mask],len(idx)); fl=np.full(len(Fw),-1); fl[mask]=lab[Fw[mask][:,0]]; return fl
def fill(keep,maxn,block=None):
    fl=facecomps(~keep if block is None else ~keep&~block); cnt=np.bincount(fl[fl>=0]); small=np.flatnonzero(cnt<maxn); add=np.isin(fl,small); kv=np.zeros(len(idx),bool); kv[Fw[keep].ravel()]=True; touch=kv[Fw].any(1)&add; ok=np.zeros(len(cnt),bool); ok[np.unique(fl[touch])]=True; return keep|(add&ok[fl.clip(0)])
fl=facecomps(hm); o=np.argsort(-np.bincount(fl[fl>=0])); a,b=fl==o[0],fl==o[1]; ca,cb=V[F[a]].mean((0,1)),V[F[b]].mean((0,1)); tail,cap=(a,b) if ca[0]<cb[0] else (b,a)     # the face looks along +x: the tail is the one behind
yl=facecomps(ym); cn=np.bincount(yl[yl>=0]); band=np.zeros(len(F),bool)
for k in np.argsort(-cn)[:4]:
    m=yl==k
    if V[F[m]].mean((0,1))[1]>.2: band|=m; break
# the cut line follows painted colours and is ragged: the label is spread over the mesh and cut again at the half, so the edge runs smoothly
from scipy.sparse import coo_matrix,diags
e=np.r_[Fw[:,[0,1]],Fw[:,[1,2]],Fw[:,[2,0]]]; Ad=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(len(idx),)*2).tocsr(); Ad.data[:]=1; Ad=diags(1/np.maximum(np.asarray(Ad.sum(1)).ravel(),1))@Ad; front=V[idx][:,0]>.06
def smooth(mask,it=int(os.environ.get('CUTSM','14')),th=.5):
    a=np.zeros(len(idx)); n=np.zeros(len(idx)); [np.add.at(a,Fw[:,k],mask*1.) for k in range(3)]; [np.add.at(n,Fw[:,k],1) for k in range(3)]; h=a/np.maximum(n,1)
    for _ in range(it): h=.35*h+.65*(Ad@h)
    r=h[Fw].mean(1)>th; fr=front[Fw].all(1); r=np.where(fr,r,mask); l=facecomps(r); c_=np.bincount(l[l>=0]); return r&(l==c_.argmax())
cap=smooth(cap); cap=fill(cap,int(os.environ.get('HOLES','3500'))); tail=fill(tail,500)&~cap; band=fill(band,400)&~cap&~tail; rest=~cap&~tail&~band
# brown-black places between cap, band and tail (deep shade) belong to the hair
for it in range(6):
    kv=np.zeros(len(idx),int); kv[Fw[cap].ravel()]=1; kv[Fw[tail].ravel()]=2; kv[Fw[band].ravel()]=3; dark=(fc.max(1)<.22)&~cap&~tail&~band&(V[F].mean(1)[:,1]>.02); n=kv[Fw].max(1); cap|=dark&(n==1); tail|=dark&(n==2); band|=dark&(n==3)
print('cap with braid and strands',cap.sum(),'tail',tail.sum(),'scrunchie',band.sum(),'triangles')
def sub(mask): f=F[mask]; u,iv=np.unique(f,return_inverse=True); return V[u],iv.reshape(-1,3),UV[u],N[u]
hV,hF,hUV,hN=sub(cap); tV,tF,tUV,tN=sub(tail); bV,bF,bUV,bN=sub(band)
np.savez(T+'A.npz',hV=hV,hF=hF,hUV=hUV,hN=hN,tV=tV,tF=tF,tUV=tUV,tN=tN,bV=bV,bF=bF,bUV=bUV,bN=bN,gV=hV[:3],gF=hF[:1],gUV=hUV[:3],headAll=V[idx])
