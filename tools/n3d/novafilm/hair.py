"""New Nova's ponytail, rebuilt (lane n43). python3 hair.py   (NF = folder of unpack.mjs) -> NF/new_Hair_*.bin (her hair without the old tail), NF/new_Tail{,Mid,Far}_*.bin
The owner: "the ponytail is still ribbons with hooked ends". Two outside judges: the SHAPE of that tail (the sweep, the streams, the curls drawn after her picture by lane n36) is good, a tail of our own design was worse.
So the drawn shape stays and the build changes: every one of the 89 ribbons (a half open shell) becomes a closed, round, tapered lock along the same middle line; the hooked ends are opened into a soft curve and thinned to a point;
a few thick locks inside give the tail a body and a dark inside. Fine strands are not geometry: the paint draws them along each lock and pushes them into the normals (live/novafilmlook.js).
Three levels of detail (sides x rings): near 5 x 22, middle 3 x 12, far 3 x 8 with every second lock.
Point colours as the hair paint of live/novastar.js reads them: r = how open (dark on the side that looks into the tail), g = 0 at the band to 1 at the tip, b = .3 tail lock, a = a number of its own for every lock."""
import numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from g import *
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; from scipy.ndimage import gaussian_filter1d as gf
un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); rng=np.random.default_rng(43)
P=skin('Hair'); A={k:arr('Hair',k) for k in M['meshes']['Hair']['attr']}; I=arr('Hair','I'); C=A['COLOR_0']; U=A['TEXCOORD_0']; JN=A['JOINTS_0'].astype(int); WT=A['WEIGHTS_0']
PONY=[JI['Pony%d'%k] for k in (1,2,3,4)]; pw=(np.isin(JN,PONY)*WT).sum(1); N=len(P); g_=coo_matrix((np.ones(len(I)*3),(np.r_[I[:,0],I[:,1],I[:,2]],np.r_[I[:,1],I[:,2],I[:,0]])),shape=(N,N)); nc,lab=connected_components(g_,directed=False)
def dense(v):       # joint weights of a point as one row over all joints
    o=np.zeros(len(J)); np.add.at(o,JN[v],WT[v]); return o
LOCKS=[]
for i in np.unique(lab[(pw>.05)&(C[:,2]<.5)]):
    k=np.flatnonzero(lab==i); uy=np.unique(U[k,1].round(4))
    if len(uy)<5: continue
    R=[k[np.abs(U[k,1]-y)<6e-5] for y in uy]; c=np.array([P[r].mean(0) for r in R]); w=np.array([np.linalg.norm(P[r]-P[r].mean(0),axis=1).max() for r in R]); W=np.array([np.mean([dense(v) for v in r],0) for r in R]); tip=np.array([C[r,1].mean() for r in R])
    LOCKS.append(dict(c=c,w=w,W=W,tip=tip,id=float(C[k,3].mean()),v=uy,sh=float(C[k,0].max())))
print('old ribbons read:',len(LOCKS))
def soft(lk):
    """open the hook at the end: the nearer to the tip, the more the line is the smoothed line; then the very end is cut and thinned to a point"""
    c=lk['c']; n=len(c); u=np.linspace(0,1,n); sm=np.stack([gf(c[:,a],max(1.5,n*.075),mode='nearest') for a in range(3)],1); k=ss(.60,.96,u)[:,None]; c=c*(1-k)+sm*k
    T=un(np.gradient(c,axis=0)); turn=np.degrees(np.arccos(np.clip((T[1:]*T[:-1]).sum(1),-1,1))); tail=turn[int(n*.8):].sum(); keep=n-(2 if tail>70 else 1 if tail>40 else 0); return c[:keep],lk['w'][:keep],lk['W'][:keep],lk['tip'][:keep],lk['v'][:keep],tail
for lk in LOCKS: lk['c'],lk['w'],lk['W'],lk['tip'],lk['v'],lk['hook']=soft(lk)
allc=np.concatenate([l['c'] for l in LOCKS]); allu=np.concatenate([np.linspace(0,1,len(l['c'])) for l in LOCKS]); MID=np.array([allc[np.abs(allu-x)<.06].mean(0) for x in np.linspace(0,1,21)])       # the middle of the whole tail along its length
print('hooks opened (turn of the last fifth after smoothing, degrees): over 70:',sum(l['hook']>70 for l in LOCKS),'40 to 70:',sum(40<l['hook']<=70 for l in LOCKS))
def res(a,n):
    t=np.linspace(0,len(a)-1,n); i=np.floor(t).astype(int).clip(0,len(a)-2); f=(t-i)[:,None] if a.ndim>1 else t-i; return a[i]*(1-f)+a[i+1]*f
def tube(lk,sides,rings,fat=1.0):
    c=res(lk['c'],rings); w=res(lk['w'],rings); W=res(lk['W'],rings); tip=res(lk['tip'],rings); v=res(lk['v'],rings); u=np.linspace(0,1,rings); T=un(np.gradient(c,axis=0)); m=np.stack([np.interp(u,np.linspace(0,1,21),MID[:,a]) for a in range(3)],1); O=un(c-m+1e-5); Nn=un(O-(O*T).sum(1,keepdims=True)*T); B=np.cross(T,Nn)
    w=np.maximum(w*1.12*fat,.0030)*(1-.82*ss(.86,1.,u))        # a little fuller than the ribbon was; the last bit thins to a soft point
    a=np.linspace(0,2*np.pi,sides+1); cs,sn=np.cos(a),np.sin(a); h=.58; V=c[:,None]+Nn[:,None]*(cs*h)[None,:,None]*w[:,None,None]+B[:,None]*sn[None,:,None]*w[:,None,None]; Nr=un(Nn[:,None]*(cs/h)[None,:,None]+B[:,None]*sn[None,:,None])
    uu=np.stack(np.broadcast_arrays(lk['id']*9+a[None]/(2*np.pi)*1.5,v[:,None]),-1); sh=np.clip((.20+.80*ss(.0,.9,.5+.5*cs[None]))*lk['sh']*(.6+.4*ss(0,.12,u)[:,None]),0,1); M_=sides+1; f=[]
    for i in range(rings-1):
        for j in range(sides): q=i*M_+j; f+=[(q,q+M_+1,q+1),(q,q+M_,q+M_+1)]
    f=np.array(f,np.uint32); Vf=V.reshape(-1,3); cr=np.cross(Vf[f[:,1]]-Vf[f[:,0]],Vf[f[:,2]]-Vf[f[:,0]]); o=Vf[f].mean(1)-np.repeat((c[:-1]+c[1:])/2,sides*2,0)
    if (cr*o).sum()<0: f=f[:,::-1]
    Wd=np.repeat(W,M_,0); order=np.argsort(-Wd,axis=1)[:,:4]; ww=np.take_along_axis(Wd,order,1); ww[ww<.01]=0; ww/=ww.sum(1,keepdims=True); jj=np.where(ww>0,order,0)
    col=np.stack([sh.reshape(-1),np.repeat(np.clip(tip,0,1),M_),np.full(rings*M_,.3),np.full(rings*M_,lk['id'])],1); return dict(P=Vf,N=Nr.reshape(-1,3),T=np.repeat(T,M_,0),U=uu.reshape(-1,2),C=col,J=jj.astype(np.float32),W=ww.astype(np.float32),I=f)
def core(n=7):
    """thick dark locks inside the tail: a body, and no light through the tail"""
    out=[]; big=sorted(LOCKS,key=lambda l:-len(l['c']))[:40]; R=24; u=np.linspace(0,1,R); K=int(R*.86)
    for i in range(n):
        ch=[big[j] for j in rng.choice(len(big),5,replace=False)]; c=np.mean([res(l['c'],R) for l in ch],0); mm=np.stack([np.interp(u,np.linspace(0,1,21),MID[:,a]) for a in range(3)],1); c=c*.55+mm*.45
        out.append(dict(c=c[:K],w=(.017*(.6+.4*ss(0,.2,u))*(1-.5*ss(.6,1,u)))[:K],W=np.mean([res(l['W'],R) for l in ch],0)[:K],tip=np.zeros(K),v=res(ch[0]['v'],R)[:K],id=float(rng.uniform()),sh=.38))
    return out
CORE=core()
def cat(L):
    o={k:np.concatenate([x[k] for x in L]) for k in 'PNTUCJW'}; off=np.cumsum([0]+[len(x['P']) for x in L[:-1]]); o['I']=np.concatenate([x['I']+k for x,k in zip(L,off)]); return o
Th=head_T('Hair'); S3=Th[:3,:3]
def save(name,o):
    for k,a in (('POSITION',o['P']@S3.T+Th[:3,3]),('NORMAL',un(o['N']@S3.T)),('_TAN',un(o['T']@S3.T)),('TEXCOORD_0',o['U']),('COLOR_0',o['C']),('JOINTS_0',o['J']),('WEIGHTS_0',o['W'])): np.asarray(a,np.float32).tofile(D+f'new_{name}_{k}.bin')
    np.asarray(o['I'],np.uint32).tofile(D+f'new_{name}_I.bin'); print(name,len(o['P']),'points',len(o['I']),'triangles')
save('Tail',cat([tube(l,5,22) for l in LOCKS]+[tube(l,6,20) for l in CORE])); save('TailMid',cat([tube(l,3,12,1.15) for l in LOCKS]+[tube(l,4,10) for l in CORE])); save('TailFar',cat([tube(l,3,8,1.5) for l in LOCKS[::2]]+[tube(l,3,7,1.2) for l in CORE]))
for f in os.listdir(D):
    if f.startswith('new_Wisps_'): os.remove(D+f)        # no flying hairs on the tail: at phone size they read as stray lines (outside judge, round 1)
keepv=pw<=.05; kt=keepv[I].all(1); I2=I[kt]; usedv=np.zeros(N,bool); usedv[I2.ravel()]=True; re=np.cumsum(usedv)-1
for k,a in A.items(): a[usedv].astype(np.float32).tofile(D+f'new_Hair_{k}.bin')
re[I2].astype(np.uint32).tofile(D+'new_Hair_I.bin'); print('Hair kept',int(usedv.sum()),'points',len(I2),'triangles')
