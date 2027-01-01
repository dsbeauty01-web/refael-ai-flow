"""stage B: one cleaned joined high source in the head model's space with labels. -> tmp/B.npz
labels per welded point: kind 0 cap and braid, 1 loose strand, 2 tail, 3 band; tip 0..1 (how far out on a loose strand / along the tail); tpar = way along the tail 0..1"""
import sys,json,os; sys.path.insert(0,'/dev/shm/nw/hair/c'); from tl import *
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import dijkstra
from scipy.sparse import coo_matrix
A=np.load(T+'A.npz'); AL='/dev/shm/nw/align.json'
if os.path.exists(AL): a=json.load(open(AL)); RH=np.array(a['R'],float).reshape(3,3); SC=float(a['s'])
else: RH=np.array([[0,0,-1],[0,1,0],[1,0,0]],float); SC=.215
MM=1/(SC*1000)          # one millimetre of her, in head model units
print('frame from',AL if os.path.exists(AL) else 'a first guess','scale',SC)
imgF=np.asarray(Image.open(T+'face_col.png').convert('RGB')).astype(np.float32)/255; imgB=np.asarray(Image.open(T+'body_col.png').convert('RGB')).astype(np.float32)/255
def welded(V,F,tol=2e-5):
    idx,inv=weld(V,tol); return V[idx],inv[F],idx,inv
# head hair
hV,hF,hidx,hinv=welded(A['hV'],A['hF']); 
# loose strands: hair that has skin between itself and the middle of the skull
allV=A['headAll']; th=cKDTree(hV); d,_=th.query(allV); skin=allV[d>1e-4]; up=RH[1]; fw=RH[2]
cap=hV[(hV-hV.mean(0))@up>0]; C=cap.mean(0)-up*20*MM; print('skull middle',C.round(3),'skin points',len(skin))
def sph(p):
    q=(p-C)@RH.T; r=np.linalg.norm(q,axis=1); return np.arctan2(q[:,0],q[:,2]),np.arcsin(np.clip(q[:,1]/r,-1,1)),r
W_,H_=360,180; lo,la,r=sph(skin); gx=((lo+np.pi)/(2*np.pi)*W_).astype(int)%W_; gy=((la+np.pi/2)/np.pi*H_).astype(int).clip(0,H_-1); depth=np.full((H_,W_),np.inf); np.minimum.at(depth,(gy,gx),r)
from scipy.ndimage import minimum_filter; depth=minimum_filter(depth,size=3,mode='wrap')
lo,la,r=sph(hV); gx=((lo+np.pi)/(2*np.pi)*W_).astype(int)%W_; gy=((la+np.pi/2)/np.pi*H_).astype(int).clip(0,H_-1); over=r>depth[gy,gx]+1.0*MM
# graph on the head hair
def graph(V,F):
    e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; w=np.linalg.norm(V[e[:,0]]-V[e[:,1]],axis=1); n=len(V); return coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr()
G=graph(hV,hF)
def geo(G,src):
    n=G.shape[0]; G2=coo_matrix(G); rows=np.r_[G2.row,np.full(len(src),n)]; cols=np.r_[G2.col,src]; dat=np.r_[G2.data,np.full(len(src),1e-9)]; g=coo_matrix((dat,(rows,cols)),shape=(n+1,n+1)).tocsr(); return dijkstra(g,directed=False,indices=n)[:n]
# clean the flag: a strand point must be at least 4 mm (along the hair) away from hair that has no skin under it... and the other way round
core=np.flatnonzero(~over); dcore=geo(G,core); strand=dcore>3*MM; dst=geo(G,np.flatnonzero(strand)); strand=dst<3*MM     # open then close
dcore=geo(G,np.flatnonzero(~strand)); tip=np.clip(dcore/(70*MM),0,1); print('loose strand points',strand.sum(),'of',len(hV),'longest way out on a strand',(dcore.max()/MM).round(0),'mm')
# tail + band, welded together
tbV=np.r_[A['tV'],A['bV']]; tbF=np.r_[A['tF'],A['bF']+len(A['tV'])]; tbUV=np.r_[A['tUV'],A['bUV']]; isb0=np.r_[np.zeros(len(A['tV']),bool),np.ones(len(A['bV']),bool)]
tV,tF,tidx,tinv=welded(tbV,tbF); isb=np.zeros(len(tV),bool); fb=np.r_[np.zeros(len(A['tF']),bool),np.ones(len(A['bF']),bool)]; isb[tF[fb].ravel()]=True; tailonly=np.zeros(len(tV),bool); tailonly[tF[~fb].ravel()]=True; isb&=~tailonly
Gt=graph(tV,tF); dt_=geo(Gt,np.flatnonzero(isb)); dt_[isb]=0; fin=np.isfinite(dt_); print('tail points not reached from the band',(~fin).sum()); dt_[~fin]=0; tlen=np.quantile(dt_,.995); tpar=np.clip(dt_/tlen,0,1); print('tail length along the hair',(tlen/MM).round(0),'mm')
bandc=tV[isb].mean(0); dh,_=th.query(tV[isb]); print('band: middle',bandc.round(3),'gap from band to the head hair: min',(dh.min()/MM).round(1),'median',(np.median(dh)/MM).round(1),'mm')
# colours: the body's hair colours are brought to the head model's (same hair, painted twice): gain per channel from the body's head hair against the head model's hair
cH=samp(imgF,A['hUV']); cG=samp(imgB,A['gUV']); gain=np.median(cH,0)/np.median(cG,0); print('colour gain body -> head',gain.round(3),'head hair median',np.median(cH,0).round(3),'body head hair',np.median(cG,0).round(3),'tail',np.median(samp(imgB,A['tUV']),0).round(3))
np.savez(T+'B.npz',hV=hV,hF=hF,strand=strand,tip=tip,tV=tV,tF=tF,isb=isb,tpar=tpar,C=C,RH=RH,MM=MM,gain=gain,bandc=bandc,
  hV0=A['hV'],hF0=A['hF'],hUV0=A['hUV'],tV0=tbV,tF0=tbF,tUV0=tbUV,tfb=fb,tinv=tinv,hinv=hinv)
import trimesh
col=np.c_[.3+.7*tip,np.where(strand,.8,.2),np.full(len(hV),.5),np.ones(len(hV))]; m1=trimesh.Trimesh(hV,hF,vertex_colors=(col*255).astype(np.uint8),process=False)
col=np.c_[tpar,np.where(isb,1,.4),1-tpar,np.ones(len(tV))]; m2=trimesh.Trimesh(tV,tF,vertex_colors=(col*255).astype(np.uint8),process=False); trimesh.util.concatenate([m1,m2]).export(T+'B.glb')
