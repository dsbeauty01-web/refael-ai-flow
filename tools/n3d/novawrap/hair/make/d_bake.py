"""stage D (round 2): the hair pictures. Every dot of the new layout looks up the nearest place on the two high models and takes there
 - the painted colour (x a cheap occlusion: grooves darker, ridges lighter, from the shape of the high surface),
 - the direction of the high surface with its own normal picture on top, written relative to the reduced surface (a normal picture).
The lowest STRIP rows are the loose strands' strip (painted here: strand colours of the model, fine streaks along the strand).
-> tmp/hair.png, hair_n.png (fine + middle level), hairfar.png, hairfar_n.png (far level, 256)
TAILK: the generated tail is painted much lighter than the head's hair, this pulls it back. DEEP: the generated paint is flatter and lighter than her picture (measured on the page). AO: strength of the occlusion."""
import sys,os,cv2; sys.path.insert(0,'/dev/shm/nw/hair/c'); from tl import *
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt,gaussian_filter
A=np.load(T+'A.npz'); B=np.load(T+'B.npz'); C=np.load(T+'C.npz'); MM=float(B['MM']); TAILK=float(os.environ.get('TAILK','.74')); DEEP=float(os.environ.get('DEEP','1.2')); AO=float(os.environ.get('AO','.8')); STRIP=int(C['strip']); RES0=int(C['RES'])
un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-20)
imgF=np.asarray(Image.open(T+'face_col.png').convert('RGB')).astype(np.float32)/255; imgB=np.asarray(Image.open(T+'body_col.png').convert('RGB')).astype(np.float32)/255
nrmF=np.asarray(Image.open(T+'face_nrm.png').convert('RGB')).astype(np.float32)/255*2-1; nrmB=np.asarray(Image.open(T+'body_nrm.png').convert('RGB')).astype(np.float32)/255*2-1
# ---- the high source: triangles, their own uv, which picture, normals, a frame for their normal picture, occlusion
sV=np.r_[B['hV0'],B['tV0']]; n0=len(B['hV0']); sF=np.r_[B['hF0'],B['tF0']+n0]; sUV=np.r_[B['hUV0'],B['tUV0']]; src=np.r_[np.zeros(len(B['hF0']),int),np.where(B['tfb'],2,1)]; sN=un(np.r_[A['hN'],A['tN'],A['bN']].astype(float))
e1=sV[sF[:,1]]-sV[sF[:,0]]; e2=sV[sF[:,2]]-sV[sF[:,0]]; d1=sUV[sF[:,1]]-sUV[sF[:,0]]; d2=sUV[sF[:,2]]-sUV[sF[:,0]]; det=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]; det[np.abs(det)<1e-14]=1e-14; fT=(e1*d2[:,[1]]-e2*d1[:,[1]])/det[:,None]; fB=(e2*d1[:,[0]]-e1*d2[:,[0]])/det[:,None]
tv=cKDTree(sV); occ=np.zeros(len(sV))
for k,wgt in ((20,1.5),(90,1.7)):
    dd,jj=tv.query(sV,k=k); m=sV[jj].mean(1); occ+=wgt*((m-sV)*sN).sum(1)/(dd.mean(1)+1e-12)
dd,jj=tv.query(sV,k=12); occ=occ[jj].mean(1); q10,q50,q90=np.quantile(occ,[.1,.5,.9]); occ=np.clip(1-AO*.46*(occ-q50)/(q90-q10),.55,1.25); print('occlusion: darkest tenth',np.quantile(occ,.1).round(2),'middle',np.median(occ).round(2),'lightest tenth',np.quantile(occ,.9).round(2))
cen=sV[sF].mean(1); tree=cKDTree(cen)
# ONE COLOUR: the two generated models painted the same hair differently (the tail much lighter and pinker). The tail's colours are brought to the cap's: same mean and same spread per channel (in logs), before anything else
lg=lambda x:np.log(np.clip(x,.02,1)); cc_=lg(samp(imgF,B['hUV0'][~B['strand'][B['hinv']]])); nt_=len(A['tUV']); ct_=lg(samp(imgB,B['tUV0'][:nt_])); EQ=(ct_.mean(0),ct_.std(0),cc_.mean(0),cc_.std(0)); print('tail -> cap colour: tail mean',np.exp(EQ[0]).round(3),'cap mean',np.exp(EQ[2]).round(3),'spread',EQ[1].round(2),EQ[3].round(2))
def eq(c): return np.exp((lg(c)-EQ[0])/EQ[1]*EQ[3]+EQ[2])
def bake(V,F,UV,kind,isk,vm,RES,tag):
    strip=int(round(STRIP*RES/RES0)); nw=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros((vm.max()+1,3))
    for k in range(3): np.add.at(N,vm[F[:,k]],nw)
    N=un(N)[vm]
    tri=np.full((RES,RES),-1,np.int32); px=np.c_[UV[:,0]*RES-.5,(1-UV[:,1])*RES-.5]
    for i,f in enumerate(F): cv2.fillConvexPoly(tri,np.round(px[f]).astype(np.int32),int(i))
    ys,xs=np.nonzero(tri>=0); ti=tri[ys,xs]; a,b,c=px[F[ti,0]],px[F[ti,1]],px[F[ti,2]]; p=np.c_[xs,ys].astype(float); v0,v1,v2=b-a,c-a,p-a; d00=(v0*v0).sum(1); d01=(v0*v1).sum(1); d11=(v1*v1).sum(1); d20=(v2*v0).sum(1); d21=(v2*v1).sum(1); den=d00*d11-d01*d01; den[np.abs(den)<1e-12]=1e-12; w1=(d11*d20-d01*d21)/den; w2=(d00*d21-d01*d20)/den
    bc=np.clip(np.c_[1-w1-w2,w1,w2],0,1); bc/=bc.sum(1,keepdims=True); P=(V[F[ti]]*bc[:,:,None]).sum(1); Nl=un((N[F[ti]]*bc[:,:,None]).sum(1)); print(tag,'dots used',len(P),'of',RES*RES)
    # frame of the reduced surface as the paint builds it: gradient of s and of t (t = 1 - v: the picture's rows)
    E1=V[F[:,1]]-V[F[:,0]]; E2=V[F[:,2]]-V[F[:,0]]; D1=UV[F[:,1]]-UV[F[:,0]]; D2=UV[F[:,2]]-UV[F[:,0]]; D1=np.c_[D1[:,0],-D1[:,1]]; D2=np.c_[D2[:,0],-D2[:,1]]; g11=(E1*E1).sum(1); g12=(E1*E2).sum(1); g22=(E2*E2).sum(1); dg=g11*g22-g12*g12; dg[dg<1e-24]=1e-24
    def grad(x1,x2): return ((g22*x1-g12*x2)/dg)[:,None]*E1+((g11*x2-g12*x1)/dg)[:,None]*E2
    gs=grad(D1[:,0],D2[:,0]); gt=grad(D1[:,1],D2[:,1])
    col=np.zeros((len(P),3),np.float32); nh=np.zeros((len(P),3)); K=8
    for s in range(0,len(P),150000):
        q=P[s:s+150000]; d,j=tree.query(q,k=K); best=np.full(len(q),1e9); oc=np.zeros((len(q),3),np.float32); on=np.zeros((len(q),3))
        for k in range(K):
            fi=j[:,k]; f=sF[fi]; A_,B_,C_=sV[f[:,0]],sV[f[:,1]],sV[f[:,2]]; x0,x1,x2=B_-A_,C_-A_,q-A_; a00=(x0*x0).sum(1); a01=(x0*x1).sum(1); a11=(x1*x1).sum(1); b0=(x2*x0).sum(1); b1=(x2*x1).sum(1); dn=a00*a11-a01*a01; dn[np.abs(dn)<1e-20]=1e-20; u=(a11*b0-a01*b1)/dn; v=(a00*b1-a01*b0)/dn; w=np.clip(np.c_[1-u-v,u,v],0,1); w/=w.sum(1,keepdims=True)
            cp=A_*w[:,[0]]+B_*w[:,[1]]+C_*w[:,[2]]; dd=np.linalg.norm(cp-q,axis=1); uv=sUV[f[:,0]]*w[:,[0]]+sUV[f[:,1]]*w[:,[1]]+sUV[f[:,2]]*w[:,[2]]; sr=src[fi]; cc=np.where((sr==0)[:,None],samp(imgF,uv),samp(imgB,uv)); cc=np.where((sr==1)[:,None],eq(cc),cc)
            o=occ[f[:,0]]*w[:,0]+occ[f[:,1]]*w[:,1]+occ[f[:,2]]*w[:,2]; cc=np.where((sr!=2)[:,None],np.clip(cc,0,1)**DEEP,cc)*o[:,None]
            ng=un(sN[f[:,0]]*w[:,[0]]+sN[f[:,1]]*w[:,[1]]+sN[f[:,2]]*w[:,[2]]); tt=fT[fi]; tb=fB[fi]; tt=un(tt-ng*(tt*ng).sum(1,keepdims=True)); tb=un(tb-ng*(tb*ng).sum(1,keepdims=True)); nt=np.where((sr==0)[:,None],samp(nrmF,uv),samp(nrmB,uv)); nd=un(tt*nt[:,[0]]+tb*nt[:,[1]]+ng*nt[:,[2]])
            m=dd<best; best[m]=dd[m]; oc[m]=cc[m]; on[m]=nd[m]
        col[s:s+150000]=oc; nh[s:s+150000]=on
    # colour: skin coloured dots at the cut and the skirt get the nearest hair colour, darker
    h,sa,va=hsv(col); hs=(h+180)%360-180; good=((hs>-62)&(hs<9)&(sa>.33))|((hs>20)&(hs<62)&(sa>.40)&(kind[F[ti,0]]==3)); good&=~isk[F[ti]].any(1)
    img=np.zeros((RES,RES,3),np.float32); img[ys,xs]=col; gm=np.zeros((RES,RES),bool); gm[ys,xs]=good; _,(iy,ix)=distance_transform_edt(~gm,return_indices=True); fixd=(tri>=0)&~gm; img[fixd]=img[iy,ix][fixd]*.72
    mask=tri>=0; _,(iy,ix)=distance_transform_edt(~mask,return_indices=True); img=img[iy,ix]
    # dirt: the generator painted thin dark flying hairs on the smooth cap; at phone size they read as dirt. Dots much darker than their surroundings take the surrounding colour
    sg=4.*RES/1024; bl=np.stack([gaussian_filter(img[...,k],sg) for k in range(3)],2); l0=img@np.array([.3,.59,.11],np.float32); lb=bl@np.array([.3,.59,.11],np.float32); dk=np.clip((.80-l0/(lb+1e-6))/.18,0,1)[...,None]; img=img*(1-dk)+bl*dk; print(tag,'dark specks softened: dots',int((dk>.5).sum()))
    # normal picture: the high direction in the frame (gradient s, gradient t, normal) of the reduced surface
    Tn=gs[ti]; Bn=gt[ti]; Tn=Tn-Nl*(Tn*Nl).sum(1,keepdims=True); Bn=Bn-Nl*(Bn*Nl).sum(1,keepdims=True); sc=1/np.sqrt(np.maximum((Tn*Tn).sum(1),(Bn*Bn).sum(1))+1e-30); Tn*=sc[:,None]; Bn*=sc[:,None]
    M=np.stack([Tn,Bn,Nl],2); ok=np.abs(np.linalg.det(M))>1e-4; abc=np.zeros((len(P),3)); abc[:,2]=1; abc[ok]=np.linalg.solve(M[ok],nh[ok][:,:,None])[:,:,0]; far_=((nh*Nl).sum(1)<.25)|~ok|isk[F[ti]].any(1)|~np.isfinite(abc).all(1); abc[far_]=[0,0,1]; abc=un(np.clip(abc,-3,3)); print(tag,'normal picture: dots left flat (high surface turned away, skirt):',int(far_.sum()),' mean tilt',np.degrees(np.arccos(np.clip(abc[:,2],-1,1))).mean().round(1),'degrees')
    nim=np.zeros((RES,RES,3),np.float32); nim[...,2]=1; nim[ys,xs]=abc; nim=nim[iy,ix]
    nim=un(np.stack([gaussian_filter(nim[...,k],1.1*RES/1024) for k in range(3)],2))       # single wrong dots at chart edges read as dirt on the smooth cap
    # the strands' strip: colours of the generated loose strands (their middle and light tones), fine streaks along the strip, the same all round (it wraps)
    if strip>3:
        rng=np.random.default_rng(7); st=B['strand'][B['hinv']]; cs=samp(imgF,B['hUV0'][st])**DEEP; l=cs@[.3,.59,.11]; o=np.argsort(l); dark=cs[o[len(o)//5:2*len(o)//5]].mean(0); lite=cs[o[3*len(o)//5:17*len(o)//20]].mean(0); rows=strip-2
        ph=rng.uniform(0,6.28,6); yy=np.arange(rows)/rows*2*np.pi; streak=sum(np.sin(yy*k+ph[i])*a for i,(k,a) in enumerate(((1,.30),(2,.28),(3,.22),(5,.16),(7,.12),(11,.08)))); streak=(streak-streak.min())/(np.ptp(streak)+1e-9)
        xx=np.arange(RES)/RES; along=.5+.25*np.sin(xx*19+streak[:,None]*2.5)+.25*np.sin(xx*47+1.3+streak[:,None]*4); t=np.clip(.62*streak[:,None]+.38*along,0,1); band_=(dark[None,None]*(1-t[...,None])+lite[None,None]*t[...,None])*.80; img[RES-rows:RES]=band_; img[RES-strip:RES-rows]=band_[0]
        gy=np.gradient(streak)*rows/(2*np.pi)*.9; nb=np.zeros((rows,RES,3),np.float32); nb[...,1]=np.clip(gy,-.5,.5)[:,None]; nb[...,2]=1; nim[RES-rows:RES]=un(nb); nim[RES-strip:RES-rows]=[0,0,1]
    Image.fromarray((np.clip(img,0,1)*255+.5).astype(np.uint8)).save(T+tag+'.png'); Image.fromarray((np.clip(nim*.5+.5,0,1)*255+.5).astype(np.uint8)).save(T+tag+'_n.png'); print(tag,'written, mean colour',col.mean(0).round(3))
bake(C['V'],C['F'],C['UV'],C['kind'],C['isk'],C['vm'],RES0,'hair')
bake(C['Vf'],C['Ff'],C['UVf'],C['kindf'],C['iskf'],C['vmf'],int(C['RESF']),'hairfar')
