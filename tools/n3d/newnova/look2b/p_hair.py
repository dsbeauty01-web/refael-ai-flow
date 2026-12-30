# hair: scalp piece, front braid, fringe, loose strands, scrunchie and the big wavy ponytail
rng=np.random.default_rng(11)
cap=head_xf(D['hairmain']['shapes']['neutral']); cv,cf=subdiv(cap,D['hairmain']['faces'],None,1)
hv=OUT['head']['v']; hf=OUT['head']['f']
CEN=np.array([0,.012,1.500]); T0=BVHTree.FromPolygons([tuple(x) for x in hv],[tuple(q) for q in hf])
for i,p in enumerate(cv):            # hair at the nape lies close to the neck
    if p[1]>-.005 and p[2]<1.545:
        d=(p-CEN)/np.linalg.norm(p-CEN); h=T0.ray_cast(Vc(CEN+d*.35),Vc(-d))
        if h[0] is not None: k=.12+.88*ss(1.425,1.545,p[2]); s_=np.array(h[0]); cv[i]=s_+(p-s_)*k if (p-s_)@d>0 else p
TB=BVHTree.FromPolygons([tuple(x) for x in np.vstack([cv,hv])],[tuple(q) for q in cf]+[tuple(np.array(q)+len(cv)) for q in hf])
def surf(d,off=0.):
    d=np.asarray(d,float); d=d/np.linalg.norm(d); p=CEN+d*.35; h=TB.ray_cast(Vc(p),Vc(-d)); q=np.array(h[0]); return q+d*off
PB=np.array([.020,.042,1.640]); PA=unit(np.array([.20,.34,.90])); PONY=[]           # pony base and its direction
sph=lambda az,el:np.array([np.sin(np.radians(az))*np.cos(np.radians(el)),-np.cos(np.radians(az))*np.cos(np.radians(el)),np.sin(np.radians(el))])
# scalp: strands run to the scrunchie
bd=unit(surf(PB-CEN)-CEN); e1=unit(np.cross(bd,[1,0,0])); e2=np.cross(bd,e1)
def rad(p):
    q=unit(p-CEN); return np.arctan2(q@e2,q@e1)/(2*np.pi),np.arccos(np.clip(q@bd,-1,1))*.13
cu,cd_=rad(cv); q=unit(cv-CEN); k=cu*2*np.pi; ridge=np.abs(np.sin(k*13+.8*np.sin(cd_*30)))**.6
nearb=ss(.0,.03,cd_); cv2=cv+q*(ridge*.0035*nearb-.001)[:,None]; cv2+=q*(.012*np.exp(-(cd_/.05)**2))[:,None]
uv=[]
for f_ in cf:
    u=cu[list(f_)].copy(); 
    if u.max()-u.min()>.5: u[u<0]+=1
    uv+= [(a*4,b*3.2) for a,b in zip(u,cd_[list(f_)])]
kp=[]; st=0; un=[]
for f_ in cf:                       # the underside of the scalp piece only makes a dark hole at the nape
    c=cv[list(f_)]; n_=np.cross(c[2]-c[0],c[3]-c[1]); n_=n_/np.linalg.norm(n_); m_=c.mean(0); n_=n_ if n_@(m_-CEN)>0 else -n_
    if not((n_[2]<-.40 and m_[2]<1.47)): kp.append(f_); un+=uv[st:st+len(f_)]
    st+=len(f_)
print('cap faces',len(cf),'->',len(kp)); add('cap',cv2,kp,un,'hair',one(len(cv2),'Head'),hue=np.zeros(len(cv2)))
TH_=BVHTree.FromPolygons([tuple(x) for x in hv],[tuple(q) for q in hf])
def skin_(d,off=0.):
    d=np.asarray(d,float); d=d/np.linalg.norm(d); p=CEN+d*.35; h=TH_.ray_cast(Vc(p),Vc(-d)); return (np.array(h[0]) if h[0] is not None else surf(d))+d*off
LOCK=[]; SHD={}
def lock(P,r,flat=.5,seg=8,n=20,N=None,prof=None,uo=None,taper=(.25,.0),us=1.):
    P=catmull(P,n) if len(P)<n else np.asarray(P); t=np.linspace(0,1,n); pr=prof(t) if prof else np.minimum(1,(taper[0]+(1-taper[0])*ss(0,.22,t)))*(1-ss(.55,1.02,t)*.97)
    LOCK.append(tube(P,r*pr*flat if N is not None else r*pr,r*pr if N is not None else r*pr*flat,seg,N=N,vs=3.2,us=us,uo=rng.uniform(0,3) if uo is None else uo)); a=np.arange(seg)/seg*2*np.pi
    SHD[len(LOCK)-1]=np.r_[np.tile(.50+.50*ss(-.45,.55,np.cos(a)),n),.6,1.] if N is not None else None
def flush(name,w,mat='hair'):
    global LOCK
    v,f,u=join(LOCK); sh=np.concatenate([np.ones(len(q[0])) if SHD.get(i) is None else SHD[i] for i,q in enumerate(LOCK)]); LOCK=[]; SHD.clear(); add(name,v,f,u,mat,w(v),shade=sh)
headw=lambda v:one(len(v),'Head')
# thick braid over the front of the head, ear to ear
guide=[]
for a in np.linspace(-108,108,60):
    el=48*np.cos(np.radians(a*.83))**1.0-4; guide.append(surf(sph(a,el),.004))
guide=np.array(guide); from scipy.ndimage import gaussian_filter1d as gf; guide=gf(guide,2.2,axis=0,mode='nearest'); nB=150; G=catmull(guide[::4],nB)
gn=unit(G-CEN); gt=unit(np.gradient(G,axis=0)); gs_=np.cross(gt,gn); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(G,axis=0),axis=1))]; ph=L/.074*2*np.pi; amp=np.interp(np.linspace(0,1,nB),[0,.12,.5,.88,1],[.0055,.0110,.0150,.0110,.0055])
for i in range(3):
    p=ph+i*2*np.pi/3; P=G+gs_*(amp*np.sin(p))[:,None]+gn*(amp*.62*np.sin(2*p)+amp*.55)[:,None]
    T_=unit(np.gradient(P,axis=0)); LOCK.append(tube(P[::2],(amp*.62)[::2],(amp*.88)[::2],9,N=gn[::2],vs=5,us=1.5,uo=i*.37))
flush('braid',headw)
# fringe swept from the parting to both sides, tucked under the braid
def onhead(az,el,off): return surf(sph(az,el),off)
part=-6
for sg in(-1,1):
    for i in range(7):
        a0=part+sg*(1+3.0*i); e0=43-1.2*i
        pts=[onhead(a0,e0+5,.000),onhead(a0+sg*(9+2*i),e0-3-1.2*i,.0055+.001*(i%2)),onhead(a0+sg*(24+3*i),e0-13-2.0*i,.0055),onhead(a0+sg*(40+3.5*i),e0-24-2.2*i,.0045),onhead(np.clip(a0+sg*(56+4*i),-98,98),e0-34-1.5*i,.002)]
        P=catmull(pts,16); lock(P,.0135-.0006*i,.42,8,16,N=unit(P-CEN),taper=(.5,0))
for a0,pts in((0,[(-8,44,.006),(-15,34,.0105),(-24,25,.0115),(-33,17,.0095),(-38,11,.007)]),(1,[(8,43,.005),(21,34,.0095),(35,22,.0105),(46,11,.0095),(54,2,.006)]),(2,[(-14,44,.003),(-30,34,.006),(-45,20,.007),(-56,6,.006),(-62,-4,.004)])):
    P=catmull([onhead(*p) for p in pts],14); lock(P,.0056,.5,6,14,N=unit(P-CEN),taper=(.5,0))
# back and sides under the braid: soft locks pulled up to the scrunchie
for i,a in enumerate(np.linspace(60,300,19)):
    st=-29-11*np.exp(-((a-180)/62)**4)+7*np.cos(np.radians(a-180))**8*0+2*np.sin(i*2.1)+9*(1-np.sin(np.radians((a-60)*.75))); st=st if 106<a<254 else 15.; pts=[]
    tgt=bd; s0=sph(a,max(st,-42)); 
    for k in np.linspace(0,1,7):
        d=unit(s0*(1-k)+tgt*k*1.02); pts.append(skin_(d,.0012) if k<.01 else .65*skin_(d,.004)+.35*surf(d,.003) if k<.2 else .25*skin_(d,.004)+.75*surf(d,.004) if k<.35 else surf(d,.0035+.003*np.sin(np.pi*k)))
    P=catmull(pts,14); lock(P,.0150,.36,7,14,N=unit(P-CEN),prof=lambda t:np.interp(t,[0,.10,.3,.7,1],[.02,.45,1.,.95,.55]))
flush('locks',headw)
# loose wavy strands in front of the ears
def curl(p0,L_,amp_,turns,dirx,n=26,out=.0):
    t=np.linspace(0,1,n); P=np.stack([p0[0]+dirx*(.010*t+amp_*np.sin(turns*2*np.pi*t)*(.35+.65*t)),p0[1]-.006*np.sin(np.pi*t)+.004*np.cos(turns*2*np.pi*t)-.012*t,p0[2]-L_*(t-.03*np.sin(turns*4*np.pi*t))],1); return P
for sg in(-1,1):
    p=onhead(sg*66,6,.004)
    P=curl(p,.200,.0125,1.75,sg); P[:2]=[onhead(sg*62,18,.003),onhead(sg*65,10,.005)]; lock(gf(P,1,axis=0,mode='nearest'),.0062,.6,6,26,taper=(.5,0))
    P=curl(onhead(sg*72,4,.004)+[sg*.002,.004,0],.135,.010,1.35,sg,20); lock(P,.0036,.6,5,20,taper=(.5,0))
flush('strands',headw)
# scrunchie: gathered cloth ring
sc=PB+PA*.012; f1=unit(np.cross(PA,[1,0,0])); f2=np.cross(PA,f1); nu,nv=44,9; rows=[]
for j in range(nv):
    b=2*np.pi*j/nv; r=[]
    for i in range(nu):
        a=2*np.pi*i/nu; pu=1+.20*np.sin(a*11)+.10*np.sin(a*7+1); R=.034; rr=.0175*pu; r.append(sc+(f1*np.cos(a)+f2*np.sin(a))*(R+rr*np.cos(b))+PA*(rr*1.15*np.sin(b)+.002*np.sin(a*5)))
    rows.append(r)
rows.append(rows[0]); R_=np.array(rows); v,f,u=strip(R_[:nv],True); f=list(f); uu=list(u)
for i in range(nu): i2=(i+1)%nu; f.append(((nv-1)*nu+i,(nv-1)*nu+i2,i2,i)); uu+= [(i/nu,.9),((i+1)/nu,.9),((i+1)/nu,1),(i/nu,1)]
if np.cross(v[f[0][1]]-v[f[0][0]],v[f[0][2]]-v[f[0][0]])@(v[f[0][0]]-sc-unit(v[f[0][0]]-sc)*.03)<0: f=[q[::-1] for q in f]; uu=[x for i in range(0,len(uu),4) for x in uu[i:i+4][::-1]]
add('scrunchie',v,f,uu,'scrunchie',one(len(v),'Head'))
# ponytail
CP=[PB+PA*.0,PB+PA*.040+[.004,0,.004],[.074,.088,1.734],[.142,.106,1.716],[.194,.114,1.648],[.200,.114,1.565],[.184,.110,1.488],[.202,.106,1.414],[.262,.102,1.366],[.322,.098,1.356]]
nC=60; Cc=catmull(CP,nC); Tt,Nn,Bb=frames(Cc,[1,0,0]); tC=np.linspace(0,1,nC); PONY=[Cc[int(k*(nC-1))] for k in(0,.25,.5,.75,1)]
Rr=np.interp(tC,[0,.06,.16,.3,.5,.7,.85,1],[.019,.027,.054,.070,.071,.065,.056,.042])
def along(t,a,rho,tw): # point inside the tail
    c=np.stack([np.interp(t,tC,Cc[:,i]) for i in range(3)],1); N_=np.stack([np.interp(t,tC,Nn[:,i]) for i in range(3)],1); B_=np.stack([np.interp(t,tC,Bb[:,i]) for i in range(3)],1); r=np.interp(t,tC,Rr)*rho; an=a+tw*t; o=np.cos(an)[:,None]*N_+np.sin(an)[:,None]*B_; return c+o*r[:,None],o
# inner body so nothing shines through
t=np.linspace(0,.93,22); c,o=along(t,0,0,0); LOCK.append(tube(c,np.interp(t,tC,Rr)*.88*(1-ss(.72,.95,t)*.9),np.interp(t,tC,Rr)*.88*(1-ss(.72,.95,t)*.9),10,N=np.stack([np.interp(t,tC,Nn[:,i]) for i in range(3)],1),vs=3.2,us=3))
def curlend(P,sz,turn,axis,n=12):
    """adds a small hook at the end of a lock"""
    d=unit(P[-1]-P[-3]); s=unit(np.cross(axis,d)); a=np.linspace(0,turn,n+1)[1:]; r=sz*(1-.45*a/turn); return np.vstack([P,P[-1]+d*(np.sin(a)*r)[:,None]+s*((1-np.cos(a))*r)[:,None]])
nl=26
for i in range(nl):
    a=2*np.pi*i/nl+rng.normal()*.10; end=rng.uniform(.86,1.0); t=np.linspace(.0,end,34); rho=.80+.13*(i%2)+.04*rng.normal(); P,o=along(t,a,rho,1.5)
    P=P+o*(ss(.6,1.,t)*rng.uniform(-.006,.026))[:,None]; wv=.0250*np.sin(t*2*np.pi*2.5+a*.8+rng.uniform(-.55,.55))*ss(.12,.45,t); P=P+o*wv[:,None]+np.cross(o,np.gradient(P,axis=0)/np.linalg.norm(np.gradient(P,axis=0),axis=1)[:,None])*(.0130*np.sin(t*15+a*.6+rng.uniform(-.4,.4)))[:,None]*ss(.15,.5,t)[:,None]
    n0=len(P)
    if i%2==0:
        P=curlend(P,rng.uniform(.024,.044),rng.uniform(3.0,5.2),(np.array([0,-1,0]) if rng.random()<.6 else np.array([0,1,0]))+rng.normal(size=3)*.25)
    N_=np.vstack([o,np.repeat(o[-1:],len(P)-n0,0)]); n=len(P); r=.0230 if i%2 else .0190
    lock(P,r,.42,6,n,N=N_,prof=lambda t:np.interp(t,[0,.10,.35,.62,.85,1],[.36,.70,1.0,.82,.42,.03]),us=1.25)
# big single curls that break away from the tail, as in the picture
for t0_,a_,out_,dn_,sz_,sg_ in((.44,.2,.075,.080,.040,1),(.58,.6,.095,.045,.036,1),(.70,-.3,.075,.085,.040,1),(.66,3.0,-.030,.105,.026,-1),(.80,.9,.055,.050,.024,1)):
    t=np.linspace(t0_-.30,t0_,9); P,o=along(t,a_,.95,1.5); e=P[-1]; d_=unit(P[-1]-P[-2]); T_=[e+d_*.02+[out_*.25,0,-dn_*.2],e+[out_*.55,-.006,-dn_*.75],e+[out_*.85,-.008,-dn_*.95],e+[out_,-.008,-dn_*.80]]; P=catmull(np.vstack([P,T_]),24); n0=len(P); P=curlend(P,sz_*.95,4.2,np.array([0,-1. if sg_>0 else 1.,0]),12); N_=np.vstack([np.repeat(o[-1:],len(P),0)]); lock(P,.0165,.55,7,len(P),N=N_,prof=lambda t:np.interp(t,[0,.12,.4,.7,1],[.2,.7,1.,.62,.03]),us=1.1)
# thinner locks on top for the broken-up film look, and flyaways
for i in range(13):
    a=rng.uniform(0,2*np.pi); s=rng.uniform(.03,.25); end=rng.uniform(.62,1.0); t=np.linspace(s,end,20); P,o=along(t,a,1.02+.08*rng.random(),1.5); P=P+o*(.018*np.sin(t*2*np.pi*2.6+a*.8+.4))[:,None]*ss(.1,.4,t)[:,None]; n0=len(P)
    P=curlend(P,rng.uniform(.012,.026),rng.uniform(2.,4.6),np.array([0,-1 if i%3 else 1,0])+rng.normal(size=3)*.3,7); lock(P,rng.uniform(.0055,.0095),.6,6,len(P),N=np.vstack([o,np.repeat(o[-1:],len(P)-n0,0)]),prof=lambda t:np.interp(t,[0,.25,.5,.8,1],[.03,.8,1.,.6,.03]))
def pw(v):
    # five bones along the tail
    d=np.stack([np.linalg.norm(v-p,axis=1) for p in Cc],1); t=tC[d.argmin(1)]; b=np.array([.06,.28,.50,.72]); w={}; rest=np.ones(len(v)); names=['Head','Pony1','Pony2','Pony3','Pony4']
    for i,n in enumerate(names):
        up=ss(b[i]-.10,b[i]+.10,t) if i<4 else 0*t; w[n]=rest*(1-up); rest=rest*up
    return w
flush('pony',pw)
# flat ribbons of hair over the locks: they break the clay look for few triangles
def ribbon(P,w,N,uo=None,us=.22):
    P=np.asarray(P); T_=unit(np.gradient(P,axis=0)); B_=unit(np.cross(T_,N)); n=len(P); w=np.broadcast_to(w,n); v=np.stack([P-B_*w[:,None],P+B_*w[:,None]],1).reshape(-1,3); uo=rng.uniform(0,3) if uo is None else uo; L_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]*3.2; f=[];u=[]
    for i in range(n-1): f.append((2*i,2*i+1,2*i+3,2*i+2)); u+=[(uo,L_[i]),(uo+us,L_[i]),(uo+us,L_[i+1]),(uo,L_[i+1])]
    c=np.cross(v[1]-v[0],v[2]-v[0]); 
    if c@N[0]<0: f=[q[::-1] for q in f]; u=[x for i in range(0,len(u),4) for x in u[i:i+4][::-1]]
    RIB.append((v,f,np.array(u)))
RIB=[]
def ribflush(name,w):
    v=[];f=[];u=[];o=0
    for a,b,c in RIB: v.append(a); f+=[tuple(np.array(q)+o) for q in b]; u.append(c); o+=len(a)
    RIB.clear(); v=np.vstack(v); add(name,v,f,np.vstack(u),'hair',w(v))
for i in range(84):
    a=rng.uniform(0,2*np.pi); s=rng.uniform(.02,.45); e=min(1.,s+rng.uniform(.35,.65)); n=15; t=np.linspace(s,e,n); k=np.linspace(0,1,n); P,o=along(t,a,1.0+.07*rng.random(),1.5)
    P=P+o*(.0235*np.sin(t*2*np.pi*2.5+a*.8+rng.normal()*.5)*ss(.12,.45,t)+k**2*rng.uniform(0,.026)*(1 if i%3==0 else .4)+.003)[:,None]+np.array([.010,0,.004])*(k**3)[:,None]*rng.normal()
    if i%4==0: m=len(P); P=curlend(P,rng.uniform(.012,.028),rng.uniform(1.8,4.2),np.array([0,-1. if i%8 else 1.,0])+rng.normal(size=3)*.2,7); o=np.vstack([o,np.repeat(o[-1:],len(P)-m,0)]); k=np.linspace(0,1,len(P))
    ribbon(P,rng.uniform(.0016,.0048)*np.minimum(1,.03+k*2.6)*(1-k**2.2*.97),o)
ribflush('ribp',pw)
# hairline: fine baby hairs at forehead and temples; soft uneven wisps down the neck
for i in range(34):
    sg=-1 if i%2 else 1; az=rng.uniform(3,70)*sg; el=44-abs(az)*.50+rng.normal()*2; k=np.linspace(0,1,7); dr=sg*rng.uniform(6,20); dn_=rng.uniform(6,17)
    P=np.array([onhead(az+dr*x_,el-dn_*x_**1.2,.0055+.0035*np.sin(np.pi*x_)) for x_ in k]); ribbon(P,rng.uniform(.0007,.0017)*(1-k**1.5*.95),unit(P-CEN))
for i in range(58):
    az=rng.uniform(108,252); c_=(az-180)/72; st=-17-8*(1-c_**2)+rng.normal()*2.; k=np.linspace(0,1,7); ln=rng.uniform(24,44)*(1-.35*abs(c_)); cv_=rng.normal()*7-c_*7
    k=np.linspace(0,1,10); P=np.array([(lambda d_,m_:surf(d_,.0075)*(1-m_)+skin_(d_,.0014)*m_)(sph(az+cv_*x_**1.5,st-ln*x_),float(ss(.30,.85,x_))) for x_ in k]); P=gf(P,.8,axis=0,mode='nearest'); ribbon(P,rng.uniform(.0014,.0040)*np.minimum(1,.05+k*3)*(1-k**2*.97),unit(P-CEN))
ribflush('ribh',headw)
# single fine hairs that catch the light
FLY=len(LOCK)
def fine(P,r=.0011): P=np.asarray(P); LOCK.append(tube(P,r*np.linspace(1,.25,len(P)),r*np.linspace(1,.25,len(P)),3,vs=3.2,us=.1,uo=rng.uniform(0,3),cap=False))
for i in range(11):
    a=rng.uniform(0,2*np.pi); s=rng.uniform(.15,.65); t=np.linspace(s,min(1,s+rng.uniform(.25,.5)),9); P,o=along(t,a,1.0,1.5); k=np.linspace(0,1,9); P=P+o*(k**1.3*rng.uniform(.010,.026)+.007*np.sin(k*rng.uniform(5,10)))[:,None]+np.array([.012,0,.010])*(k**2)[:,None]*rng.normal()*.5; fine(P)
flush('flyp',pw)
for i in range(9):
    a=rng.uniform(-100,100); e=rng.uniform(38,62); P=[onhead(a+rng.uniform(-3,3)*0+k*rng.uniform(10,26)*np.sign(a+1e-6)*-1,e+k*14,.002+.017*np.sin(np.pi*min(k*.75,1))*rng.uniform(.6,1.2)) for k in np.linspace(0,1,7)]; fine(gf(catmull(P,12),1,axis=0,mode='nearest'),.0007)
flush('flyh',headw)
