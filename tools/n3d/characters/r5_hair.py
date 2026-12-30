# Rio's hair, run inside r5_parts.py: faded scalp + fat ringlets that grow out of the top, tips turquoise on his left side
hb=SNOW['hairbase']; hv0=hb['shapes']['neutral']; fs=hb['faces']; st=np.r_[0,np.cumsum([len(q) for q in fs])]
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
e=np.array([(q[i],q[i-1]) for q in fs for i in range(len(q))]); _,lb=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(hv0),)*2)); keep=lb==0; kf=[i for i,q in enumerate(fs) if keep[q[0]]]; used=np.where(keep)[0]; r=-np.ones(len(hv0),int); r[used]=np.arange(len(used)); sf=[tuple(r[list(fs[i])]) for i in kf]; suv=np.vstack([hb['uv'][st[i]:st[i+1]] for i in kf]); sv=warp(hv0[used]); sn=norms(sv,sf)
HC=np.array([0,-.005,1.590])
def hairline(p):
    """how high above the edge of the curls a scalp point is (positive = curls grow here)"""
    q=p-HC; az=np.degrees(np.arctan2(np.abs(q[:,0]),-q[:,1])); return p[:,2]-np.interp(az,[0,35,55,80,110,140,180],[1.650,1.655,1.672,1.682,1.680,1.664,1.655])
top=ss(-.004,.010,hairline(sv)); sv2=sv+sn*(.006*top+.0006)[:,None]
add('scalp',sv2,sf,suv,'skin',one(len(sv2),'Head'),rp=sv.copy(),top=top)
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
DARK=np.array([.115,.070,.058]); BLUE=np.array([.055,.52,.62])
def curl(p,n,lift,R,rad,turns,pitch,tq,seg=6,npt=13):
    """one ringlet: rises from the scalp, rolls over outwards and curls back in, a flat soft band of hair"""
    global off
    out=unit(n*[1,1,.25]+[0,-.05,0]); up=unit(n*.75+np.array([0,0,.45])+out*.25); al=hr.uniform(-1,1)*1.1; ax=np.cross(up,out) if np.linalg.norm(np.cross(up,out))>.2 else np.array([1.,0,0]); ax=unit(ax); ax=unit(np.cos(al)*ax+np.sin(al)*unit(np.cross(up,ax))+.30*up*hr.uniform(-1,1)); e1=unit(up-(up@ax)*ax); e2=np.cross(ax,e1); s_=1 if (e2@out)>0 else -1
    t=np.linspace(0,1,npt); ph=-1.35+turns*2*np.pi*t; r_=R*(1-.38*t**1.4); c=p+up*(lift+R*.35); P=c+(np.sin(ph)*r_)[:,None]*e1+(s_*-np.cos(ph)*r_)[:,None]*e2+ax*(pitch*(t-.3))[:,None]; P[0]=p-n*.002+(P[0]-c)*.25
    N_=unit(np.sin(ph)[:,None]*e1+(s_*-np.cos(ph))[:,None]*e2); wd=rad*np.interp(t,[0,.12,.35,.7,.88,1],[.7,1.0,1.2,1.0,.62,.10]); v,f,u=tube(P,wd*.66,wd,seg,N=N_,cap=False,vs=5.5,us=1,uo=hr.uniform(0,3)); k=np.repeat(t,seg); g_=.55+.60*np.clip(np.sum((v-(p+up*(lift-.004)))*up,1)/(1.8*R),0,1); col=DARK*(.85+.45*hr.random()); C_=np.tile(col,(len(v),1))*g_[:,None]
    if tq>0: m_=ss(.34-.30*tq,.55-.30*tq,k)[:,None]; C_=C_*(1-m_)+m_*BLUE*(.80+.35*hr.random())*np.clip(g_,.72,1.1)[:,None]
    n_=norms(v,f)
    if np.sum((v-np.repeat(P,seg,0))*n_)<0: f=[q[::-1] for q in f]; u=u.reshape(-1,4,2)[:,::-1].reshape(-1,2)
    CV.append(v); CF.extend(tuple(np.array(q)+off for q in q_) for q_ in f); CU.append(u); CC.append(C_); off+=len(v)
def side(p): return np.clip((p[0]+.02)/.09,0,1)*.65+np.clip((-.02-p[1])/.09,0,1)*.35     # his left and the front: taller and bluer
P,N=sample(54,.0210)
for p,n in zip(P,N):
    s_=side(p); curl(p,n,.006+.016*s_+.008*hr.random(),hr.uniform(.0155,.0195),hr.uniform(.0098,.0120),hr.uniform(.85,1.1),hr.uniform(-.012,.012),(hr.random()<.10+.40*s_)*hr.uniform(.3,1))
P,N=sample(60,.0205)
for p,n in zip(P,N):
    s_=side(p); curl(p,n,.024+.040*s_+.016*hr.random(),hr.uniform(.0155,.0210),hr.uniform(.0088,.0110),hr.uniform(.9,1.2),hr.uniform(-.014,.014),(hr.random()<.10+.80*s_)*hr.uniform(.4,1))
v=np.vstack(CV); add('curls',v,CF,np.vstack(CU),'hair',one(len(v),'Head'),col=np.clip(np.vstack(CC),0,1))
