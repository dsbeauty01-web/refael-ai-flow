# real eyebrow hairs and eyelashes: thin tapered blades that follow the face in every expression
from scipy.spatial import cKDTree
rf=np.random.default_rng(21)
def blade(P,w,nrm):
    """flat pointed hair: 2 points a step, one tip"""
    P=np.asarray(P); T_=unit(np.gradient(P,axis=0)); B_=unit(np.cross(T_,nrm)); n=len(P); v=[];f=[]
    for i in range(n-1): v+=[P[i]-B_[i]*w[i],P[i]+B_[i]*w[i]]
    v.append(P[-1]); 
    for i in range(n-2): f.append((2*i,2*i+1,2*i+3,2*i+2))
    f.append((2*n-4,2*n-3,2*n-2)); return np.array(v),f
def bjoin(L):
    v=[];f=[];o=0
    for a,b in L: v.append(a); f+=[tuple(np.array(q)+o) for q in b]; o+=len(a)
    return np.vstack(v),f
hdv,hdf=OUT['head']['v'],OUT['head']['f']; HT=BVHTree.FromPolygons([tuple(x) for x in hdv],hdf); from mathutils import Vector as Vc
def onskin(p,off):
    h=HT.ray_cast(Vc((p[0],-.3,p[2])),Vc((0,1,0))); n=np.array(h[1]); n=n if n[1]<0 else -n; return np.array(h[0])+n*off,n
# ---- eyebrows
bv,bsh=shapes('brows',np.arange(len(D['brows']['w']))); L=[]
for sg in(1,-1):
    q=bv[bv[:,0]*sg>0]; ax=np.abs(q[:,0]); xs=np.linspace(ax.min()+.001,ax.max()-.0008,14); lo=[];hi=[]
    for x_ in xs: k=np.abs(ax-x_)<max(.0052,np.sort(np.abs(ax-x_))[3]+1e-6); lo.append(q[k,2].min()); hi.append(q[k,2].max())
    lo=np.convolve(np.pad(lo,1,'edge'),[.25,.5,.25],'valid'); hi=np.convolve(np.pad(hi,1,'edge'),[.25,.5,.25],'valid'); tt_=np.linspace(0,1,14); mid=(lo+hi)/2+np.interp(tt_,[0,.2,.55,.8,1],[.0012,.0022,.0036,.0024,.0002]); mid=np.polyval(np.polyfit(tt_,mid,3),tt_); hw_=np.interp(tt_,[0,.10,.40,.75,1],[.0025,.0033,.0031,.0019,.0005])
    BROWC=(xs.copy(),mid.copy(),hw_.copy())
    N_=130
    for i in range(N_):
        t=(i+rf.random())/N_; e=rf.uniform(-1,.72); x0=np.interp(t,[0,1],[xs[0],xs[-1]]); z0=np.interp(x0,xs,mid)+e*np.interp(x0,xs,hw_)*.95
        # inner hairs stand up, outer hairs lie along the brow; upper ones lean down, lower ones up
        sl=(np.interp(x0+.004,xs,mid)-np.interp(x0-.004,xs,mid))/.008; an=np.arctan(sl)+np.interp(t,[0,.10,.30,1],[.55,.26,.06,.0])-e*np.interp(t,[0,.2,1],[.10,.20,.14])+rf.normal()*.03
        ln=np.interp(t,[0,.15,.6,1],[.0052,.0080,.0082,.0058])*rf.uniform(.85,1.1); P=[]
        for s in np.linspace(0,1,3):
            a2=an-.12*s*np.sign(e if abs(e)>.2 else 1); p,n_=onskin([sg*(x0+np.cos(a2)*ln*s),0,z0+np.sin(a2)*ln*s],.0004+.0011*np.sin(np.pi*min(1,s*.8+.1))); P.append(p)
        L.append(blade(P,np.array([.00050,.00050,0]),n_))
v,f=bjoin(L)
def carry(v,base,sh,k=6):
    d,i=cKDTree(base).query(v,k=k); w=1/(d+.0006)**2; w/=w.sum(1,keepdims=True); return {n:(e[i]*w[...,None]).sum(1) for n,e in sh.items()}
hsh=OUT['head']['sh']; fk=(hdv[:,1]<-.06)&(hdv[:,2]>1.49)
add('brows',v,f,np.tile([.5,.5],(sum(map(len,f)),1)),'brow',one(len(v),'Head'),sh=carry(v,hdv[fk],{k:e[fk] for k,e in hsh.items()}),curve=BROWC)
