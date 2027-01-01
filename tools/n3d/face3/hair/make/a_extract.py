"""stage A: cut the hair out of both models, fit the body's head onto the head model, bring the tail over. All in the head model's own space. -> tmp/A.npz"""
import sys; sys.path.insert(0,'/dev/shm/nw/hair/c'); from tl import *
from scipy.spatial import cKDTree
def hairmask(V,F,UV,img,inv):
    fc=samp(img,UV[F].mean(1)); h,s,v=hsv(fc); hs=(h+180)%360-180; return (hs>-62)&(hs<9)&(s>.33),(hs>20)&(hs<62)&(s>.45),fc
def facecomps(Fw,mask,n):
    Fh=Fw[mask]; nc,lab=comps(Fh,n); fl=np.full(len(Fw),-1); fl[mask]=lab[Fh[:,0]]; return fl
def fill(Fw,keep,n,maxn):
    """small islands of other colour inside the kept part become part of it"""
    fl=facecomps(Fw,~keep,n); cnt=np.bincount(fl[fl>=0]); small=np.flatnonzero(cnt<maxn); add=np.isin(fl,small)
    # only islands whose every border vertex touches kept faces
    kv=np.zeros(n,bool); kv[Fw[keep].ravel()]=True; touch=kv[Fw].any(1)&add; ok=np.zeros(len(cnt),bool); ok[np.unique(fl[touch])]=True; add&=ok[fl.clip(0)]; return keep|add
# ---- head model
V,F,UV,N,img=load('face'); idx,inv=weld(V); Fw=inv[F]; hm,ym,fc=hairmask(V,F,UV,img,inv); fl=facecomps(Fw,hm,len(idx)); big=np.argmax(np.bincount(fl[fl>=0])); keepH=fl==big; n0=keepH.sum(); keepH=fill(Fw,keepH,len(idx),400); print('head hair faces',n0,'after filling islands',keepH.sum())
HV,HF,HUV,HN=V,F[keepH],UV,N; headAll=V[idx]
# ---- body model
V,F,UV,N,img=load('body'); idx,inv=weld(V); Fw=inv[F]; hm,ym,fc=hairmask(V,F,UV,img,inv); fl=facecomps(Fw,hm,len(idx)); cnt=np.bincount(fl[fl>=0]); o=np.argsort(-cnt)[:2]; cen=[V[F[fl==k]].mean((0,1)) for k in o]
ih,it=(o[0],o[1]) if cen[0][2]>cen[1][2] or True else (o[1],o[0])
# the tail is the one further from the face: the face is where skin is; decide by distance to the yellow band later. Simple: the tail has the larger extent
ext=[np.ptp(V[F[fl==k]].reshape(-1,3),0).max() for k in o]; it=o[int(np.argmax(ext))]; ih=o[1-int(np.argmax(ext))]; print('body: head hair',cnt[ih],'tail',cnt[it])
tail=fill(Fw,fl==it,len(idx),400); bh=fill(Fw,fl==ih,len(idx),400)
# the band: yellow faces near the top of the head (the scarf is yellow too: lower)
tc=V[F[tail]].reshape(-1,3); hc=V[F[bh]].reshape(-1,3); yfl=facecomps(Fw,ym,len(idx)); ycnt=np.bincount(yfl[yfl>=0]); tv=np.zeros(len(idx),bool); tv[Fw[tail].ravel()]=True
band=np.zeros(len(F),bool)
for k in np.argsort(-ycnt)[:6]:
    m=yfl==k; c=V[F[m]].mean((0,1)); print('  yellow part',ycnt[k],c.round(3),'touches tail',tv[Fw[m]].any())
    if tv[Fw[m]].any() and c[1]>hc[:,1].mean(): band|=m
band=fill(Fw,band,len(idx),300)&~tail&~bh; print('band faces',band.sum())
# ---- fit the body's head onto the head model: points of the body's head (hair without tail, and the skin of head and neck near it) onto all of the head model
hcen=hc.mean(0); hr=np.linalg.norm(hc-hcen,axis=1).max(); near=np.linalg.norm(V[idx]-hcen,axis=1)<hr*1.15; used=np.ones(len(idx),bool); used[Fw[tail|band].ravel()]=False; bv=np.zeros(len(idx),bool); bv[Fw[bh].ravel()]=True
src=V[idx][near&used]; srcH=V[idx][bv]; rng=np.random.default_rng(1); src=src[rng.choice(len(src),min(9000,len(src)),replace=False)]
tgt=headAll; tree=cKDTree(tgt)
def umeyama(A,B):
    ma,mb=A.mean(0),B.mean(0); a,b=A-ma,B-mb; U,S,Vt=np.linalg.svd(b.T@a/len(A)); d=np.sign(np.linalg.det(U@Vt)); D=np.diag([1,1,d]); R=U@D@Vt; s=(S*np.diag(D)).sum()/(a**2).sum()*len(A); return s,R,mb-s*R@ma
def icp(s,R,t,it=60,trim=.8):
    for i in range(it):
        P=s*src@R.T+t; d,j=tree.query(P); k=d<=np.quantile(d,trim); s,R,t=umeyama(src[k],tgt[j[k]])
    P=s*src@R.T+t; d,j=tree.query(P); return s,R,t,np.sort(d)[:int(len(d)*trim)].mean(),d
from scipy.spatial.transform import Rotation as Rot
s0=np.ptp(HV[HF.ravel()],0).mean()/np.ptp(hc,0).mean()*1.0; best=None
hT=HV[np.unique(HF)].mean(0)
for yaw in (-40,-20,0,20,40):
    for pit in (-25,0,25):
        for rol in (-20,0,20):
            R0=Rot.from_euler('yzx',[yaw,pit,rol],degrees=True).as_matrix(); t0=hT-s0*R0@hcen; r=icp(s0,R0,t0,it=25)
            if best is None or r[3]<best[3]: best=r; print('   start',yaw,pit,rol,'-> err',r[3].round(5),'scale',r[0].round(3))
s,R,t,e,d=icp(*best[:3],it=80,trim=.85); print('FIT body head -> head model: scale',s.round(4),'mean dist of the best 85 %',e.round(5),'(head model units; head is about .95 wide) median',np.median(d).round(5),'p90',np.quantile(d,.9).round(5)); print(R.round(3),t.round(3))
# tail + band into head space
def sub(V,F,UV,N,mask):
    f=F[mask]; u,iv=np.unique(f,return_inverse=True); return V[u],iv.reshape(-1,3),UV[u],N[u]
tV,tF,tUV,tN=sub(V,F,UV,N,tail); bV,bF,bUV,bN=sub(V,F,UV,N,band); gV,gF,gUV,gN=sub(V,F,UV,N,bh)
X=lambda p:s*p@R.T+t
hV,hF,hUV,hN=sub(HV,HF,HUV,HN,np.ones(len(HF),bool))
np.savez(T+'A.npz',hV=hV,hF=hF,hUV=hUV,hN=hN,tV=X(tV),tF=tF,tUV=tUV,tN=tN@R.T,bV=X(bV),bF=bF,bUV=bUV,bN=bN@R.T,gV=X(gV),gF=gF,gUV=gUV,s=s,R=R,t=t,headAll=headAll)
print('head hair',len(hF),'tail',len(tF),'band',len(bF),'body head hair (for checking only)',len(gF))
import trimesh
def vc(V,F,c): return trimesh.Trimesh(V,F,vertex_colors=np.tile(np.array(c+[255],np.uint8),(len(V),1)),process=False)
trimesh.util.concatenate([vc(hV,hF,[200,40,120]),vc(X(tV),tF,[240,120,180]),vc(X(bV),bF,[240,220,40]),vc(X(gV),gF,[60,200,220])]).export(T+'A.glb')
