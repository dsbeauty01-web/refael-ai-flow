"""stage E (round 2): the finished hair as data for apply.py: data/hair.npz (points in the head model's space: fine + middle level share points, the far level has its own, appended; layout, index lists, labels, strand direction) + the four pictures as webp"""
import sys,os; sys.path.insert(0,'/dev/shm/f3/hair/c'); from tl import *
B=np.load(T+'B.npz'); C=np.load(T+'C.npz'); MM=float(B['MM']); OUT=os.environ.get('OUT','/dev/shm/f3/hair/data/'); os.makedirs(OUT,exist_ok=True); un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-20)
def one(V,F,UV,kind,tpar,isk,vm):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); o=np.zeros((vm.max()+1,3))
    for k in range(3): np.add.at(o,vm[F[:,k]],n)
    N=un(o)[vm]
    e1=V[F[:,1]]-V[F[:,0]]; e2=V[F[:,2]]-V[F[:,0]]; d1=tpar[F[:,1]]-tpar[F[:,0]]; d2=tpar[F[:,2]]-tpar[F[:,0]]; a=(e1*e1).sum(1); b=(e1*e2).sum(1); c=(e2*e2).sum(1); den=a*c-b*b; den[den<1e-20]=1e-20; g=((c*d1-b*d2)/den)[:,None]*e1+((a*d2-b*d1)/den)[:,None]*e2; gt=np.zeros((vm.max()+1,3))
    for k in range(3): np.add.at(gt,vm[F[:,k]],g*np.sqrt(den)[:,None])
    gt=gt[vm]; d=B['bandc']-V; tc=un(d-(d*N).sum(1,keepdims=True)*N); tan=un(np.where((kind==2)[:,None],-gt,tc)); bad=~np.isfinite(tan).all(1)|(np.linalg.norm(tan,axis=1)<.5); tan[bad]=tc[bad]
    sf=F[isk[F].any(1)]; par=np.zeros(vm.max()+1,bool); par[vm[sf[~isk[sf]]]]=True; r2=np.zeros(vm.max()+1,bool); e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; r2[vm[e[:,0]][par[vm[e[:,1]]]]]=True; r2[vm[e[:,1]][par[vm[e[:,0]]]]]=True
    shade=np.where(isk,.45,np.where(par[vm],.62,np.where(r2[vm],.84,1.)))
    return N,tan,shade
V=np.r_[C['V'],C['Vf']]; n0=len(C['V']); kind=np.r_[C['kind'],C['kindf']]; tpar=np.r_[C['tpar'],C['tparf']]; UV=np.r_[C['UV'],C['UVf']]
a=one(C['V'],C['F'],C['UV'],C['kind'],C['tpar'],C['isk'],C['vm']); b=one(C['Vf'],C['Ff'],C['UVf'],C['kindf'],C['tparf'],C['iskf'],C['vmf']); N,tan,shade=[np.r_[x,y] for x,y in zip(a,b)]
# tail: way along its middle line (0 at the band, 1 at the tip) instead of the way along the surface
tl=(kind==2); tm=tl.copy(); tm[n0:]=False; bins=np.linspace(0,1,25); cl=np.array([V[tm&(tpar>=x)&(tpar<=y+1e-9)].mean(0) for x,y in zip(bins[:-1],bins[1:])]); arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(cl,axis=0),axis=1))]; u=np.interp(tpar,(bins[:-1]+bins[1:])/2,arc/arc[-1]); print('tail middle line length',(arc[-1]/MM).round(0),'mm')
rnd=.5+.5*np.sin(V@np.array([3.3,1.9,2.8]))
np.savez_compressed(OUT+'hair.npz',V=V.astype(np.float32),N=N.astype(np.float16),UV=UV.astype(np.float32),T=tan.astype(np.float16),kind=kind.astype(np.uint8),u=np.where(tl,u,0).astype(np.float16),shade=shade.astype(np.float16),rnd=rnd.astype(np.float16),F0=C['F'].astype(np.uint32),F1=C['Fmid'].astype(np.uint32),F2=(C['Ff']+n0).astype(np.uint32),n0=n0,cl=cl.astype(np.float32),bandc=B['bandc'],C=B['C'],strip=float(C['strip'])/float(C['RES']))
Q=int(os.environ.get('Q','90')); QN=int(os.environ.get('QN','88'))
for f,q in (('hair',Q),('hair_n',QN),('hairfar',Q),('hairfar_n',QN)): Image.open(T+f+'.png').save(OUT+f+'.webp',quality=q,method=6)
print('hair.npz',os.path.getsize(OUT+'hair.npz')//1024,'KB; pictures KB:',{f:os.path.getsize(OUT+f+'.webp')//1024 for f in ('hair','hair_n','hairfar','hairfar_n')},' levels',len(C['F']),len(C['Fmid']),len(C['Ff']),'points',n0,len(V)-n0)
