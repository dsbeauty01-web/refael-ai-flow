# Rio's hair, run inside r5_parts.py: faded scalp + fat ringlets that grow out of the top, tips turquoise on his left side
hb=SNOW['hairbase']; hv0=hb['shapes']['neutral']; fs=hb['faces']; st=np.r_[0,np.cumsum([len(q) for q in fs])]
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
e=np.array([(q[i],q[i-1]) for q in fs for i in range(len(q))]); _,lb=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(hv0),)*2)); keep=lb==0; kf=[i for i,q in enumerate(fs) if keep[q[0]]]; used=np.where(keep)[0]; r=-np.ones(len(hv0),int); r[used]=np.arange(len(used)); sf=[tuple(r[list(fs[i])]) for i in kf]; suv=np.vstack([hb['uv'][st[i]:st[i+1]] for i in kf]); sv=warp(hv0[used]); sn=norms(sv,sf)
EZ=EYE['Left'][2]; HC=np.array([0,-.005,EZ+.024])
def hairline(p):
    """how high above the edge of the curls a scalp point is (positive = curls grow here)"""
    q=p-HC; az=np.degrees(np.arctan2(np.abs(q[:,0]),-q[:,1])); return p[:,2]-np.interp(az,[0,30,50,70,95,120,150,180],EZ+np.array([.066,.068,.076,.088,.092,.084,.070,.060]))
top=ss(-.004,.010,hairline(sv)); ed_={}
for q in sf:
    for i in range(len(q)): k=(min(q[i],q[i-1]),max(q[i],q[i-1])); ed_[k]=ed_.get(k,0)+1
rim=np.unique([i for k,n in ed_.items() if n==1 for i in k]); rd=cKDTree(sv[rim]).query(sv)[0]; sv2=sv+sn*(.006*top+.0009-.0022*(1-ss(0,.010,rd)))[:,None]
hb_=BVHTree.FromPolygons([tuple(x) for x in OUT['head']['v']],OUT['head']['f'])
for i in np.where(rd<.016)[0]:          # the edge of the scalp runs into the skin of the neck without a step
    h=hb_.find_nearest(Vc(sv2[i])); 
    if h[0] is not None and h[3]<.012: k_=(1-ss(.002,.016,rd[i])); sv2[i]=sv2[i]*(1-k_)+(np.array(h[0])+np.array(h[1])*.0004)*k_
add('scalp',sv2,sf,suv,'skin',one(len(sv2),'Head'),rp=sv.copy(),top=top); hvn_=OUT['head']['v']; hn_=norms(hvn_,OUT['head']['f']); ns=norms(sv2,sf); k_=(1-ss(.003,.022,rd))[:,None]; nb_=cKDTree(hvn_).query(sv2,k=4)[1]; hh_=unit(hn_[nb_].sum(1)); hh_*=np.sign(np.sum(hh_*ns,1))[:,None]; OUT['scalp']['nrm']=unit(ns*(1-k_)+hh_*k_)
tr=[]; 
for q in sf:
    for i in range(1,len(q)-1): tr.append((q[0],q[i],q[i+1]))
tr=np.array(tr); hvn=OUT['head']['v']; hf_=OUT['head']['f']; tr2=np.array([(q[0],q[i],q[i+1]) for q in hf_ for i in range(1,len(q)-1)])
SV=np.vstack([sv,hvn]); TR=np.vstack([tr,tr2+len(sv)]); a_=SV[TR[:,1]]-SV[TR[:,0]]; b_=SV[TR[:,2]]-SV[TR[:,0]]; cr=np.cross(a_,b_); ar=np.linalg.norm(cr,axis=1)/2; cen=SV[TR].mean(1); ok=(hairline(cen)>.001)&(np.abs(cen[:,0])<.2)&(np.sum(cr*(cen-HC),1)>0); ar=np.where(ok,ar,0); hr=np.random.default_rng(21)
def sample(n,mind,tries=6000):
    P=[];N=[]
    for t in hr.choice(len(TR),tries,p=ar/ar.sum()):
        u_,v_=hr.random(2); 
        if u_+v_>1: u_,v_=1-u_,1-v_
        p=SV[TR[t]]@np.array([1-u_-v_,u_,v_])*1. if False else SV[TR[t,0]]*(1-u_-v_)+SV[TR[t,1]]*u_+SV[TR[t,2]]*v_
        if hairline(p[None])[0]<.002 or any(np.sum((p-x)**2)<mind**2 for x in P): continue
        P.append(p); N.append(unit(cr[t])); 
        if len(P)>=n: break
    return np.array(P),np.array(N)
CV=[];CF=[];CU=[];CC=[];off=0
DARK=np.array([.200,.128,.100]); BLUE=np.array([.07,.60,.70])
def ribbon(P,N,wd,camber,uo):
    """a soft band of hair, three points wide, rounded across"""
    T=unit(np.gradient(P,axis=0)); N=unit(N-np.sum(N*T,1)[:,None]*T); B=np.cross(T,N); n=len(P); V_=np.stack([P-B*wd[:,None]-N*camber[:,None],P+N*0,P+B*wd[:,None]-N*camber[:,None]],1).reshape(-1,3); F_=[];U_=[]; tt=np.linspace(0.02,.98,n); off=uo
    for i in range(n-1):
        for j in(0,1): F_.append((3*i+j,3*i+j+1,3*i+j+4,3*i+j+3)); U_+=[(off+j*.125,1-tt[i]),(off+(j+1)*.125,1-tt[i]),(off+(j+1)*.125,1-tt[i+1]),(off+j*.125,1-tt[i+1])]
    return V_,F_,np.array(U_)
def curl(p,n,lift,R,rad,turns,pitch,tq,npt=13,dark=1.):
    """one ringlet: rises from the scalp, rolls over outwards and curls back in"""
    global off
    out=unit(n*[1,1,.25]+[0,-.05,0]); up=unit(n*.75+np.array([0,0,.34])+out*.38); al=hr.uniform(-1,1)*1.3; ax=np.cross(up,out) if np.linalg.norm(np.cross(up,out))>.2 else np.array([1.,0,0]); ax=unit(ax); ax=unit(np.cos(al)*ax+np.sin(al)*unit(np.cross(up,ax))+.35*up*hr.uniform(-1,1)); e1=unit(up-(up@ax)*ax); e2=np.cross(ax,e1); s_=1 if (e2@out)>0 else -1
    t=np.linspace(0,1,npt); ph=-1.35+turns*2*np.pi*t; r_=R*(1-.42*t**1.4); c=p+up*(lift+R*.35); P=c+(np.sin(ph)*r_)[:,None]*e1+(s_*-np.cos(ph)*r_)[:,None]*e2+ax*(pitch*(t-.3))[:,None]; P[0]=p-n*.002+(P[0]-c)*.25
    N_=unit(np.sin(ph)[:,None]*e1+(s_*-np.cos(ph))[:,None]*e2); wd=rad*np.interp(t,[0,.12,.35,.75,1],[.75,1.05,1.2,1.05,.75]); v,f,u=ribbon(P,N_,wd,wd*.55,hr.integers(0,4)*.25); k=np.repeat(t,3); g_=(.50+.65*np.clip(np.sum((v-(p+up*(lift-.004)))*up,1)/(1.8*R),0,1))*dark; col=DARK*(.80+.55*hr.random()); C_=np.tile(col,(len(v),1))*g_[:,None]
    if tq>0: m_=ss(.34-.30*tq,.55-.30*tq,k)[:,None]; C_=C_*(1-m_)+m_*BLUE*(.80+.35*hr.random())*np.clip(g_,.70,1.1)[:,None]
    n_=norms(v,f)
    if np.sum(n_[1::3]*N_)<0: f=[q[::-1] for q in f]; u=u.reshape(-1,4,2)[:,::-1].reshape(-1,2)
    CV.append(v); CF.extend(tuple(np.array(q)+off for q in q_) for q_ in f); CU.append(u); CC.append(C_); off+=len(v)
def flatcurl(p,n,lift,R,rad,turns,tq,npt=14,dark=1.):
    """a ringlet that lies on the hair like the letter C, its round side to the viewer"""
    global off
    n=unit(n+np.array([0,-.10,.12])); e1=unit(np.cross(n,hr.normal(size=3))); e2=np.cross(n,e1); s_=hr.choice([-1,1]); t=np.linspace(0,1,npt); ph=turns*2*np.pi*t; r_=R*(1.05-.50*t**1.3); rd=np.cos(ph)[:,None]*e1+s_*np.sin(ph)[:,None]*e2; P=p+n*(lift+R*.75*np.sin(np.pi*np.clip(t*1.05,0,1)**.8)-.004*t)[:,None]+rd*r_[:,None]-e1*R*.5; N_=unit(n*1.0+rd*.55)
    wd=rad*np.interp(t,[0,.10,.35,.75,1],[.55,.95,1.15,1.0,.65]); v,f,u=ribbon(P,N_,wd,wd*.62,hr.integers(0,4)*.25); k=np.repeat(t,3); hgt=np.clip(np.sum((v-(p+n*lift))*n,1)/(R*.8),0,1); g_=(.62+.52*hgt)*dark; C_=np.tile(DARK*(.80+.55*hr.random()),(len(v),1))*g_[:,None]
    if tq>0: m_=ss(.30-.30*tq,.50-.30*tq,k)[:,None]; C_=C_*(1-m_)+m_*BLUE*(.80+.35*hr.random())*np.clip(g_,.70,1.1)[:,None]
    n_=norms(v,f)
    if np.sum(n_[1::3]*N_)<0: f=[q[::-1] for q in f]; u=u.reshape(-1,4,2)[:,::-1].reshape(-1,2)
    CV.append(v); CF.extend(tuple(np.array(q)+off for q in q_) for q_ in f); CU.append(u); CC.append(C_); off+=len(v)
def side(p): return np.clip((p[0]+.02)/.09,0,1)*.65+np.clip((-.02-p[1])/.09,0,1)*.35     # his left and the front: taller and bluer
# dark mass under the ringlets, so nothing shows through
mf=[q for q in sf if min(top[i] for i in q)>.5]; mu=np.unique(np.concatenate([list(q) for q in mf])); r_=-np.ones(len(sv),int); r_[mu]=np.arange(len(mu)); sd_=np.array([side(p) for p in sv[mu]]); hh=ss(0,.030,hairline(sv[mu])); mv=sv[mu]+sn[mu]*(.008+(.012+.026*sd_)*hh)[:,None]
add('mass',mv,[tuple(r_[list(q)]) for q in mf],np.tile([.0,.0],(sum(map(len,mf)),1)),'hairdark',one(len(mv),'Head'))
P,N=sample(105,.0165)
for p,n in zip(P,N): s_=side(p); curl(p,n,.006+.010*s_+.008*hr.random(),hr.uniform(.0150,.0190),hr.uniform(.0095,.0120),hr.uniform(.85,1.1),hr.uniform(-.014,.014),(hr.random()<.08+.40*s_)*hr.uniform(.3,1),dark=.85)
print('ringlets',len(P)); P,N=sample(120,.0150)
for p,n in zip(P,N):
    s_=side(p); h_=ss(0,.030,hairline(p[None])[0]); flatcurl(p,n,.010+(.012+.024*s_)*h_+.008*hr.random(),hr.uniform(.0145,.0200),hr.uniform(.0088,.0112),hr.uniform(.72,1.0),(hr.random()<.08+.80*s_)*hr.uniform(.4,1))
print('ringlets',len(P)); P,N=sample(70,.0190)
for p,n in zip(P,N):
    s_=side(p); h_=ss(0,.030,hairline(p[None])[0]); (flatcurl if hr.random()<.55 else lambda a,b,c,d,e,f,g:curl(a,b,c,d,e,f,hr.uniform(-.012,.012),g))(p,n,.024+(.012+.036*s_)*h_+.010*hr.random(),hr.uniform(.0140,.0195),hr.uniform(.0080,.0105),hr.uniform(.8,1.1),(hr.random()<.12+.85*s_)*hr.uniform(.4,1))
print('ringlets',len(P))
v=np.vstack(CV); add('curls',v,CF,np.vstack(CU),'hair',one(len(v),'Head'),col=np.clip(np.vstack(CC),0,1))
