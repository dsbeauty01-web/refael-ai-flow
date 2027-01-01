"""stage E: the finished hair as data for apply.py: data/hair.npz (points in the head model's space, layout, three levels, labels, strand direction) + data/hair.webp"""
import sys,os; sys.path.insert(0,'/dev/shm/nw/hair/c'); from tl import *
B=np.load(T+'B.npz'); C=np.load(T+'C.npz'); MM=float(B['MM']); OUT=os.environ.get('OUT','/dev/shm/nw/hair/data/'); os.makedirs(OUT,exist_ok=True)
V,F,UV,kind,tip,tpar,isk,vm=[C[k] for k in ('V','F','UV','kind','tip','tpar','isk','vm')]; un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-20)
def wnorm(F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); o=np.zeros((vm.max()+1,3))
    for k in range(3): np.add.at(o,vm[F[:,k]],n)
    return un(o)[vm]
N=wnorm(F)
# strand direction: along the tail, out along a loose strand, towards the band on the cap
def grad(f):
    e1=V[F[:,1]]-V[F[:,0]]; e2=V[F[:,2]]-V[F[:,0]]; d1=f[F[:,1]]-f[F[:,0]]; d2=f[F[:,2]]-f[F[:,0]]; a=(e1*e1).sum(1); b=(e1*e2).sum(1); c=(e2*e2).sum(1); den=a*c-b*b; den[den<1e-20]=1e-20; g=((c*d1-b*d2)/den)[:,None]*e1+((a*d2-b*d1)/den)[:,None]*e2; ar=np.sqrt(den)[:,None]; o=np.zeros((vm.max()+1,3))
    for k in range(3): np.add.at(o,vm[F[:,k]],g*ar)
    return o[vm]
d=B['bandc']-V; tc=un(d-(d*N).sum(1,keepdims=True)*N); gt=grad(tpar); gs=grad(tip); tan=np.where((kind==2)[:,None],-gt,np.where(((kind==1)&(np.linalg.norm(gs,axis=1)>1e-6))[:,None],-gs,tc)); tan=un(tan); bad=~np.isfinite(tan).all(1)|(np.linalg.norm(tan,axis=1)<.5); tan[bad]=tc[bad]
# tail: way along its middle line (0 at the band, 1 at the tip) instead of the way along the surface
tl=kind==2; bins=np.linspace(0,1,25); cl=np.array([V[tl&(tpar>=a)&(tpar<=b+1e-9)].mean(0) for a,b in zip(bins[:-1],bins[1:])]); arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(cl,axis=0),axis=1))]; u=np.interp(tpar,(bins[:-1]+bins[1:])/2,arc/arc[-1]); print('tail middle line length',(arc[-1]/MM).round(0),'mm')
shade=np.where(isk,.45,1.); sf=F[isk[F].any(1)]; par=np.zeros(vm.max()+1,bool); par[vm[sf[~isk[sf]]]]=True; r2=np.zeros(vm.max()+1,bool); e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; r2[vm[e[:,0]][par[vm[e[:,1]]]]]=True; r2[vm[e[:,1]][par[vm[e[:,0]]]]]=True
shade=np.where(isk,np.where(kind==1,.9,.55),np.where(par[vm]&(kind!=1),.80,np.where(r2[vm]&(kind!=1),.93,1.)))       # darker towards the cut edge: the root of the hair, and no bright edge line there
rnd=.5+.5*np.sin(V@np.array([3.3,1.9,2.8]))        # changes softly over the hair (one turn in about 30 cm): the hair is one skin, a value that jumps would tear it in the swing
np.savez_compressed(OUT+'hair.npz',isk=isk,V=V.astype(np.float32),N=N.astype(np.float16),UV=UV.astype(np.float32),T=tan.astype(np.float16),kind=kind.astype(np.uint8),tip=tip.astype(np.float16),u=np.where(tl,u,0).astype(np.float16),shade=shade.astype(np.float16),rnd=rnd.astype(np.float16),F0=F.astype(np.uint32),F1=C['Fmid'].astype(np.uint32),F2=C['Ffar'].astype(np.uint32),cl=cl.astype(np.float32),bandc=B['bandc'],C=B['C'])
Q=int(os.environ.get('Q','90')); Image.open(T+'hair.png').save(OUT+'hair.webp',quality=Q,method=6); print('hair.npz',os.path.getsize(OUT+'hair.npz')//1024,'KB  hair.webp',os.path.getsize(OUT+'hair.webp')//1024,'KB, quality',Q,' levels',len(F),len(C['Fmid']),len(C['Ffar']),'points',len(V))
