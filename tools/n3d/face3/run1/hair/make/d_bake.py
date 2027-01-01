"""stage D: the hair picture. Every dot of the new layout looks up the nearest place on the two high models and takes its painted colour. -> tmp/hair.png, tmp/D.npz (strand direction, shade per point)"""
import sys,os,cv2; sys.path.insert(0,'/dev/shm/nw/hair/c'); from tl import *
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
# TAILK: the generated tail is painted much lighter than the head's hair, this pulls it back. DEEP: the generated paint is flatter and lighter than her picture (measured on the page: middle 179,61,102 against 131,39,62). GRADE, SAT: left at 1.
B=np.load(T+'B.npz'); C=np.load(T+'C.npz'); MM=float(B['MM']); RES=int(os.environ.get('RES','1024')); TAILK=float(os.environ.get('TAILK','1')); SAT=float(os.environ.get('SAT','1.0')); DEEP=float(os.environ.get('DEEP','1.0')); LIFT=float(os.environ.get('LIFT','1.0')); GRADE=np.array([float(x) for x in os.environ.get('GRADE','1,1,1').split(',')],np.float32)       # the generated tail is painted much lighter than the head's hair: TAILK pulls it back; GRADE lifts all hair towards the pink of her picture
imgF=np.asarray(Image.open(T+'face_col.png').convert('RGB')).astype(np.float32)/255; imgB=imgF
V,F,UV=C['V'],C['F'],C['UV']
# high source: triangles with their own uv and which picture
sV=np.r_[B['hV0'],B['tV0']]; n0=len(B['hV0']); sF=np.r_[B['hF0'],B['tF0']+n0]; sUV=np.r_[B['hUV0'],B['tUV0']]; src=np.r_[np.zeros(len(B['hF0']),int),np.where(B['tfb'],2,1)]
cen=sV[sF].mean(1); tree=cKDTree(cen)
# dots of the layout -> triangle and place in it
tri=np.full((RES,RES),-1,np.int32); px=np.c_[UV[:,0]*RES-.5,(1-UV[:,1])*RES-.5]
for i,f in enumerate(F): cv2.fillConvexPoly(tri,np.round(px[f]).astype(np.int32),int(i))
# one ring more round every chart so edges are covered
ys,xs=np.nonzero(tri>=0); ti=tri[ys,xs]; a,b,c=px[F[ti,0]],px[F[ti,1]],px[F[ti,2]]; p=np.c_[xs,ys].astype(float)
v0,v1,v2=b-a,c-a,p-a; d00=(v0*v0).sum(1); d01=(v0*v1).sum(1); d11=(v1*v1).sum(1); d20=(v2*v0).sum(1); d21=(v2*v1).sum(1); den=d00*d11-d01*d01; den[np.abs(den)<1e-12]=1e-12; w1=(d11*d20-d01*d21)/den; w2=(d00*d21-d01*d20)/den; w0=1-w1-w2
bc=np.clip(np.c_[w0,w1,w2],0,1); bc/=bc.sum(1,keepdims=True); P=(V[F[ti]]*bc[:,:,None]).sum(1); print('dots used',len(P),'of',RES*RES,round(len(P)/RES/RES,3))
col=np.zeros((len(P),3),np.float32); K=8
for s in range(0,len(P),200000):
    q=P[s:s+200000]; d,j=tree.query(q,k=K); best=np.full(len(q),1e9); out=np.zeros((len(q),3),np.float32)
    for k in range(K):
        f=sF[j[:,k]]; A_,B_,C_=sV[f[:,0]],sV[f[:,1]],sV[f[:,2]]; e0,e1,e2=B_-A_,C_-A_,q-A_; a00=(e0*e0).sum(1); a01=(e0*e1).sum(1); a11=(e1*e1).sum(1); b0=(e2*e0).sum(1); b1=(e2*e1).sum(1); dn=a00*a11-a01*a01; dn[np.abs(dn)<1e-20]=1e-20; u=(a11*b0-a01*b1)/dn; v=(a00*b1-a01*b0)/dn; w=np.clip(np.c_[1-u-v,u,v],0,1); w/=w.sum(1,keepdims=True)
        cp=A_*w[:,[0]]+B_*w[:,[1]]+C_*w[:,[2]]; dd=np.linalg.norm(cp-q,axis=1); uv=sUV[f[:,0]]*w[:,[0]]+sUV[f[:,1]]*w[:,[1]]+sUV[f[:,2]]*w[:,[2]]; sr=src[j[:,k]]; c=np.where((sr==0)[:,None],samp(imgF,uv),samp(imgB,uv)); c=np.where((sr==1)[:,None],c*B['gain']*TAILK*GRADE,np.where((sr==0)[:,None],c*GRADE,c))
        m=dd<best; best[m]=dd[m]; out[m]=c[m]
    col[s:s+200000]=out
# ---- the picture itself on everything of the hair that the front view sees (stage C2); the rest of the paint is led to the picture's colours
import json
al=json.load(open('/dev/shm/nw/align.json')); RA,tA,sA=np.array(al['R']),np.array(al['t']),al['s']; fr=np.load(T+'front.npz'); S_,sc_=fr['view'][:2]; c0_=fr['view'][2:5]; XH=sA*P@RA.T+tA; fnn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])@RA.T; acc=np.zeros((C['vm'].max()+1,3))
for k in range(3): np.add.at(acc,C['vm'][F[:,k]],fnn)
acc/=np.linalg.norm(acc,axis=1,keepdims=True)+1e-12; nz=(acc[C['vm'][F[ti]]]*bc[:,:,None]).sum(1)[:,2]; qx=((XH[:,0]-c0_[0])*sc_+S_/2).astype(np.float32); qy=(-(XH[:,1]-c0_[1])*sc_+S_/2).astype(np.float32)
from scipy.ndimage import map_coordinates as mc, maximum_filter as mf
Wp=fr['W'].astype(np.float32)/255; pcol=np.stack([mc(Wp[...,k],[qy,qx],order=1,mode='nearest') for k in range(3)],1); tr=mc(fr['tr'].astype(np.float32),[qy,qx],order=1,mode='constant'); zz=mc(mf(fr['zb'],3),[qy,qx],order=0,mode='constant',cval=-9); ssx=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); wf=ssx(.18,.50,nz)*ssx(.4,.9,tr)*ssx(.007,.003,zz-XH[:,2]); kd=C['kind'][F[ti,0]]
for kk in ((0,1),(2,),(3,)):
    m_=np.isin(kd,kk); g_=m_&(wf>.9); 
    if g_.sum()<500: continue
    la,lb=np.log(np.maximum(col[g_],.01)),np.log(np.maximum(pcol[g_],.01)); mu,su=la.mean(0),la.mean(1).std(); mv_,sv=lb.mean(0),lb.mean(1).std(); con=min(1.9,sv/su); print('hair part',kk,'from the picture',round(float((wf[m_]>.5).mean()),2),'paint -> picture: middle',np.exp(mu).round(3),np.exp(mv_).round(3),'contrast',round(float(con),2)); l=np.log(np.maximum(col[m_],.01)); lm_=l.mean(1,keepdims=True)-mu.mean(); col[m_]=np.exp(mv_+(l-mu-lm_)*1.+np.where(lm_>0,lm_*con*.62,lm_*con)).clip(0,1)
col=col*(1-wf[:,None])+pcol*wf[:,None]
wi=C['wisp'][F[ti,0]]; col[wi]=np.array([.54,.14,.27],np.float32)
# dots that took skin colour at the cut edge, and the skirt, get the nearest hair colour, a bit darker (the root of the hair)
h,sa,va=hsv(col); hs=(h+180)%360-180; good=((hs>-62)&(hs<-2)&(sa>.42))|((hs>20)&(hs<62)&(sa>.40)&(C['kind'][F[ti,0]]==3)); dk=(col.max(1)<.17)&(C['kind'][F[ti,0]]!=3); col[dk]=np.maximum(col[dk],np.array([.17,.035,.075],np.float32)); good|=dk; good&=~C['isk'][F[ti]].any(1); print('dots repainted (skin colour at the cut, skirt):',int((~good).sum()))
hk=(C['kind'][F[ti,0]]!=3)[:,None]; lum=(col*np.array([.3,.59,.11],np.float32)).sum(1,keepdims=True); col=np.where(hk,np.clip(lum+(col-lum)*SAT,0,1)**DEEP*LIFT,col)       # deeper colour for the hair, the band stays
g1=good&(C['kind'][F[ti,0]]!=3)&~wi; sub=np.flatnonzero(g1)[::3]; bad=np.flatnonzero(~good); near_=cKDTree(P[sub]).query(P[bad],workers=2)[1]; col[bad]=col[sub[near_]]*.88      # by place on her, not by place in the picture (that brought scrunchie yellow to the hairline)
img=np.zeros((RES,RES,3),np.float32); img[ys,xs]=col
mask=tri>=0; _,(iy,ix)=distance_transform_edt(~mask,return_indices=True); img=img[iy,ix]
Image.fromarray((np.clip(img,0,1)*255+.5).astype(np.uint8)).save(T+'hair.png'); print('picture',RES,'mean colour',col.mean(0).round(3))
