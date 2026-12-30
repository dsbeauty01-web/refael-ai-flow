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
    for x_ in xs: k=np.abs(ax-x_)<.0052; lo.append(q[k,2].min()); hi.append(q[k,2].max())
    lo=np.convolve(np.pad(lo,1,'edge'),[.25,.5,.25],'valid'); hi=np.convolve(np.pad(hi,1,'edge'),[.25,.5,.25],'valid'); tt_=np.linspace(0,1,14); mid=(lo+hi)/2+np.interp(tt_,[0,.2,.55,.8,1],[.0016,.0018,.0026,.0018,.0002]); mid=np.polyval(np.polyfit(tt_,mid,3),tt_); hw_=np.interp(tt_,[0,.10,.40,.75,1],[.0036,.0045,.0041,.0026,.0006])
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
# ---- eyelashes: roots on the painted lid line of Spring's lash piece
lv,lsh=OUT['lashes']['v'],OUT['lashes']['sh']; V_=[];F_=[];S_={k:[] for k in lsh}; o_=0
for sg,side in((1,'Left'),(-1,'Right')):
    m_=np.where(lv[:,0]*sg>0)[0]; q=lv[m_]; ax=np.abs(q[:,0]); C_=EYEC[side]
    for up,cnt,ln0 in((1,26,.0074),(0,13,.0032)):
        xs=np.linspace(.026 if up else .034,.0755 if up else .071,cnt)
        for i,x_ in enumerate(xs):
            t=i/(cnt-1); x1=x_+rf.normal()*.0008; zc=1.4775+.0095*(x1-.019)/.06; k=(np.abs(ax-x1)<.0045)&((q[:,2]>zc) if up else (q[:,2]<zc))
            if k.sum()<2: continue
            j=m_[k]; r=lv[j]; b=j[np.argmin(r[:,1])]; root=lv[b].copy(); root[0]=sg*x1
            ln=ln0*np.interp(t,[0,.35,.8,1],[.42,.75,1.30,1.25] if up else [.7,.9,1.1,.9])*rf.uniform(.85,1.12); out=np.interp(t,[0,.5,1],[.05,.45,1.25])+rf.normal()*.10
            d0=unit(np.array([sg*out*.75,-.9+.35*t,.62 if up else -.35])); d1=unit(np.array([sg*out,-.25,1.0 if up else -.9])); P=[root]
            for s in np.linspace(0,1,5)[1:]: d=unit(d0*(1-s)+d1*s); P.append(P[-1]+d*ln/4)
            P=np.array(P); a,g=blade(P,np.array([.00060,.00054,.00040,.00022,0])*(1 if up else .6),np.array([sg*.3,-1,0.])); 
            # second blade crosswise, so that they show from every side
            for nr in((None,1) if up and i%2 else (None,)):
                if nr: a,g=blade(P,np.array([.00050,.00046,.00034,.00020,0])*(1 if up else .7),np.array([0,-.2,1.]))
                V_.append(a); F_+=[tuple(np.array(z_)+o_) for z_ in g]; o_+=len(a)
                for key,e in lsh.items():
                    dr=e[b]; r0=root-C_; r1=r0+dr; ang=np.arctan2(r1[2],-r1[1])-np.arctan2(r0[2],-r0[1]); ang*=(1.9 if key.startswith('eyeBlink') else 1.15) if up else .6; c_,s_=np.cos(ang),np.sin(ang); rel=a-root; ny=rel[:,1]*c_+rel[:,2]*s_; nz=-rel[:,1]*s_+rel[:,2]*c_; S_[key].append(np.stack([rel[:,0],ny,nz],1)+root+dr-a)
v=np.vstack(V_); add('lash2',v,F_,np.tile([.5,.5],(sum(map(len,F_)),1)),'dark',one(len(v),'Head'),sh={k:np.vstack(e) for k,e in S_.items()})
