"""NOVA-WRAP body (run B), step 5: the statue's FOLDS as normal pictures for her jacket and trousers (her UVs, her mesh: no point moves, so nothing can tear in the dance).
NF=.. python3 normals.py T/tl.npz FIT.npz OUTDIR  -> OUTDIR/tex_A_normal.png, tex_B_normal.png (+ look_*.jpg)
Every pixel of her normal picture knows its place and its own frame (along u, along v, outward) on her fitted clothes. It reads which way the statue's cloth faces there, in that frame.
The slow part of that (the form, and what the fit left over) is taken away by a wide blur, the folds stay. Her own fine relief (rib, stitching: her picture minus its own small blur) is laid on top; her own painted middle-size bumps go.
Env: NS (strength of the statue folds, default 1), WIDE (blur in pixels that separates form from folds, default 44), FINE (her fine relief kept, default 1), SIZE (default 1024)."""
import numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from g import *; from rast import rast
from PIL import Image; from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
Zl=np.load(sys.argv[1]); Zf=np.load(sys.argv[2]); OUT=sys.argv[3]; os.makedirs(OUT,exist_ok=True); TV=Zf['TV']; TN=Zf['TN']; TL=Zl['L']
NS=float(os.environ.get('NS','1')); WIDE=float(os.environ.get('WIDE','44')); FINE=float(os.environ.get('FINE','1')); SZ=int(os.environ.get('SIZE','1024')); un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-20)
for mesh,tex,labs in (('Jacket','A_normal',(2,)),('Trousers','B_normal',(5,))):
    A0=Image.open(D+f'tex_{tex}.webp').convert('RGB'); A=np.asarray(A0.resize((SZ,SZ),Image.LANCZOS) if A0.size!=(SZ,SZ) else A0,np.float64)/127.5-1; uv=arr(mesh,'TEXCOORD_0').astype(np.float64); F=arr(mesh,'I').astype(np.int64); Q=Zf[mesh+'_Q']; L=Zf[mesh+'_L']
    P=skin(mesh); key=np.round(P/2e-5).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); Fw=inv[F]; n=inv.max()+1; g=coo_matrix((np.ones(len(F)*3),(np.r_[Fw[:,0],Fw[:,1],Fw[:,2]],np.r_[Fw[:,1],Fw[:,2],Fw[:,0]])),shape=(n,n)); nc,lab=connected_components(g,directed=False); big=(np.bincount(lab)>=200)[lab[inv]]
    fn=np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]]); vn=np.zeros((n,3)); [np.add.at(vn,Fw[:,k],fn) for k in range(3)]; vn=un(vn)[inv]
    # frame of every triangle: along u, along v (down the picture)
    e1=Q[F[:,1]]-Q[F[:,0]]; e2=Q[F[:,2]]-Q[F[:,0]]; d1=uv[F[:,1]]-uv[F[:,0]]; d2=uv[F[:,2]]-uv[F[:,0]]; det=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1]; det=np.where(np.abs(det)<1e-14,1e-14,det); Tt=(e1*d2[:,1:2]-e2*d1[:,1:2])/det[:,None]; Bt=(e2*d1[:,0:1]-e1*d2[:,0:1])/det[:,None]
    fid,bar,_=rast(np.c_[uv[:,0]*SZ-.5,uv[:,1]*SZ-.5],np.zeros(len(uv)),F,SZ,SZ); ok=fid>=0; fi=fid[ok]; f=F[fi]; b=bar[ok]; pos=(Q[f]*b[:,:,None]).sum(1); N=un((vn[f]*b[:,:,None]).sum(1)); T=un(Tt[fi]-N*(Tt[fi]*N).sum(1,keepdims=True)); Bv=un(Bt[fi]-N*(Bt[fi]*N).sum(1,keepdims=True)-T*(Bt[fi]*T).sum(1,keepdims=True))
    lt=L[f[np.arange(len(f)),b.argmax(1)]]; use=np.isin(lt,labs)&big[f[:,0]]; tm=np.isin(TL,labs); tr=cKDTree(TV[tm]); d,j=tr.query(pos,6); wgt=1/(d+1.5e-3)**2; ns=un((TN[tm][j]*wgt[:,:,None]).sum(1)); nz=(ns*N).sum(1); good=use&(d[:,0]<.02)&(nz>.25)
    X=np.zeros((SZ,SZ)); Y=np.zeros((SZ,SZ)); M=np.zeros((SZ,SZ)); X[ok]=np.where(good,(ns*T).sum(1)/np.maximum(nz,.25),0); Y[ok]=np.where(good,-(ns*Bv).sum(1)/np.maximum(nz,.25),0); M[ok]=good
    X=np.clip(X,-1.5,1.5); Y=np.clip(Y,-1.5,1.5); den=np.maximum(gf(M,WIDE),1e-4); Xh=(X-gf(X*M,WIDE)/den)*M; Yh=(Y-gf(Y*M,WIDE)/den)*M; den2=np.maximum(gf(M,1.2),1e-4); Xh=gf(Xh,1.2)/den2*M; Yh=gf(Yh,1.2)/den2*M      # folds only, a little smoothed (the statue has one point every 3 mm)
    soft=np.clip(gf(M,3)*2-1,0,1)*M      # fade out towards the border of what the statue covers
    hx=A[...,0]/np.maximum(A[...,2],.2); hy=A[...,1]/np.maximum(A[...,2],.2); fx=hx-gf(hx,3); fy=hy-gf(hy,3)      # her fine relief
    ox=hx*(1-soft)+(Xh*NS+fx*FINE)*soft; oy=hy*(1-soft)+(Yh*NS+fy*FINE)*soft; o=un(np.stack([ox,oy,np.ones_like(ox)],-1)); img=((o*.5+.5)*255+.5).astype(np.uint8)
    Image.fromarray(img).save(f'{OUT}/tex_{tex}.png'); Image.fromarray(np.concatenate([((A*.5+.5)*255).astype(np.uint8),img],1)).resize((1024,512)).save(f'{OUT}/look_{tex}.jpg',quality=85)
    print(mesh,'pixels',int(ok.sum()),'with statue folds',int(good.sum()),'fold slope rms',round(float(np.sqrt((Xh[M>0]**2+Yh[M>0]**2).mean())),3),'her old slope rms',round(float(np.sqrt((hx[M>0]**2+hy[M>0]**2).mean())),3))
