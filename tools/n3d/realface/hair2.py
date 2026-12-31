"""New ponytail (lane n32): broad soft locks that swing in one wave and end in big curls; few triangles, no thin loose ribbons (they turned into dots on a phone)"""
from g import *
from face import ss
un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def cat(P,n):
    from scipy.interpolate import CubicSpline; P=np.asarray(P,float); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1)**.5)]; return CubicSpline(L/L[-1],P)(np.linspace(0,1,n))
def tube(P,wx,wy,N,seg=8,u0=0,us=1.,vs=4.,crest=.0):
    """wx = half width across, wy = half thickness along N; returns verts, faces, uv, tangent, shade"""
    P=np.asarray(P); n=len(P); T=un(np.gradient(P,axis=0)); N=un(N-(N*T).sum(1,keepdims=True)*T); B=np.cross(T,N); a=np.arange(seg+1)/seg*2*np.pi; L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    cs,sn=np.cos(a),np.sin(a); V=P[:,None]+N[:,None]*(cs*(1+crest*(cs>0)))[None,:,None]*wy[:,None,None]+B[:,None]*sn[None,:,None]*wx[:,None,None]; uv=np.stack(np.broadcast_arrays(u0+us*a[None]/2/np.pi,L[:,None]*vs),-1); sh=np.broadcast_to(.20+.80*ss(-.60,.80,cs)[None],(n,seg+1)); m=seg+1; f=[]
    for i in range(n-1):
        for j in range(seg): q=i*m+j; f+=[(q,q+1,q+m+1),(q,q+m+1,q+m)]
    f=np.array(f); V=V.reshape(-1,3); c=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]); out=V[f].mean(1)-np.repeat((P[:-1]+P[1:])/2,seg*2,0)
    if (c*out).sum()<0: f=f[:,::-1]
    return V,f,uv.reshape(-1,2),np.repeat(T,m,0),sh.reshape(-1).copy()
def join(L):
    o=0;F=[]
    for q in L: F.append(q[1]+o); o+=len(q[0])
    return [np.vstack([q[0] for q in L]),np.vstack(F)]+[np.concatenate([q[k] for q in L]) for k in(2,3,4)]
CP=np.array([[15,1293,-32],[29,1326,-46],[68,1352,-70],[112,1338,-84],[143,1286,-88],[141,1222,-85],[122,1158,-82],[134,1098,-79],[180,1062,-76],[226,1068,-74]])/1000.
def pony():
    rng=np.random.default_rng(5); nC=80; C=cat(CP,nC); tC=np.linspace(0,1,nC); T=un(np.gradient(C,axis=0)); Z=np.array([0,0,1.]); S=un(np.cross(T,Z)); F=np.cross(S,T)      # S: in the picture plane, across the tail; F: to the viewer
    R=np.interp(tC,[0,.05,.14,.28,.45,.62,.8,1],[.017,.024,.038,.048,.046,.038,.034,.030]); at=lambda A,t:np.stack([np.interp(t,tC,A[:,i]) for i in range(3)],1); L=[]
    def path(t,a,rho,ph,amp=1.,tw=.9):
        an=a+tw*t; r=np.interp(t,tC,R)*rho; o=np.cos(an)[:,None]*at(F,t)+np.sin(an)[:,None]*at(S,t); w=np.sin(2*np.pi*1.55*t+ph)*ss(.18,.55,t)*.030*amp; return at(C,t)+o*r[:,None]*np.array([1,1,.92])+at(S,t)*w[:,None],un(o)
    t=np.linspace(0,.93,32); L.append(tube(at(C,t)+at(S,t)*(np.sin(2*np.pi*1.55*t+.2)*ss(.18,.55,t)*.021)[:,None],np.interp(t,tC,R)*.86*(1-ss(.70,.95,t)*.85),np.interp(t,tC,R)*.80*(1-ss(.70,.95,t)*.85),at(F,t),8,0,3)); L[-1]=(*L[-1][:4],L[-1][4]*.0+.52)
    def curl(P,sz,turn,ax,n=11):
        d=un(P[-1]-P[-2]); s=un(np.cross(ax,d)); a=np.linspace(0,turn,n+1)[1:]; r=sz*(1-.42*a/turn); return np.vstack([P,P[-1]+d*(np.sin(a)*r)[:,None]+s*((1-np.cos(a))*r)[:,None]+np.asarray(ax)*(.004*a)[:,None]])
    n=9
    for i in range(n):
        a=2*np.pi*i/n+rng.normal()*.07; big=i%2==0; end=rng.uniform(.90,1.0) if big else rng.uniform(.80,.95); t=np.linspace(.0,end,32); P,o=path(t,a,.84+.12*(i%2),.25+rng.uniform(-.6,.6)+.9*np.sin(a)); P=P+o*(ss(.62,1.,t)*rng.uniform(-.004,.036))[:,None]; m=len(P)
        if big: P=curl(P,rng.uniform(.018,.032),rng.uniform(2.6,4.4),np.array([0,0,1.]) if i%4==0 else np.array([0,0,-1.]))
        o=np.vstack([o,np.repeat(o[-1:],len(P)-m,0)]); k=np.linspace(0,1,len(P)); pr=np.interp(k,[0,.08,.30,.58,.82,1],[.45,.72,1.,.86,.50,.03]); w=(.0245 if big else .0205)
        L.append(tube(P,w*pr,w*.56*pr,o,10,rng.uniform(0,9),1.0,crest=.15))
    # big free curls, as in the picture: they leave the tail and turn up
    for t0,a,dx,dy,sz,sg in((.52,1.35,.060,-.070,.024,1),(.66,1.2,.070,-.052,.022,1),(.80,.9,.060,-.020,.021,1),(.72,2.4,.045,-.078,.020,1),(.90,2.0,.030,-.045,.018,1),(.70,-1.4,-.018,-.060,.017,-1)):
        t=np.linspace(t0-.36,t0,12); P,o=path(t,a,1.0,.3); d=un(P[-1]-P[-2]); e=P[-1]; Q=cat([P[-3],P[-1],e+d*.022+[dx*.25,dy*.2,.002],e+[dx*.62,dy*.75,.006],e+[dx,dy,.008]],16)[4:]; P=np.vstack([P[:-1],Q]); m=len(P); P=curl(P,sz*1.15,2.3,np.array([0,0,1.*sg]),12); o=np.vstack([o,np.repeat(o[-1:],len(P)-len(o),0)]); k=np.linspace(0,1,len(P))
        L.append(tube(P,.0118*np.interp(k,[0,.15,.42,.7,1],[.15,.8,1.,.62,.04]),.0066*np.interp(k,[0,.15,.42,.7,1],[.15,.8,1.,.62,.04]),o,7,rng.uniform(0,9),.8,crest=.1))
    # a few slim locks on top: enough to look like hair, thick enough for a phone
    for i in range(9):
        a=rng.uniform(-1.5,1.9); s=rng.uniform(.04,.30); e=s+rng.uniform(.38,.6); t=np.linspace(s,min(.98,e),18); P,o=path(t,a,1.05,.3+.5*np.sin(a)+rng.normal()*.2); k=np.linspace(0,1,18); P+=o*(.003*np.sin(np.pi*k))[:,None]; L.append(tube(P,.0046*np.interp(k,[0,.25,.6,1],[.1,1,.8,.08]),.0024*np.interp(k,[0,.25,.6,1],[.1,1,.8,.08]),o,5,rng.uniform(0,9),.45))
    # a few fine ends that leave the outline: never thinner than a pixel of his phone
    for i in range(9):
        a=rng.choice([1.3,1.7,-1.5,.9,2.1])+rng.normal()*.2; s=rng.uniform(.45,.68); t=np.linspace(s,min(.99,s+rng.uniform(.22,.36)),14); P,o=path(t,a,1.04,.3+.6*np.sin(a)); k=np.linspace(0,1,14); P+=o*(rng.uniform(.004,.010)*k**2)[:,None]; P=curl(P,rng.uniform(.010,.018),rng.uniform(1.2,3.),np.array([0,0,rng.choice([-1.,1.])]),7); o=np.vstack([o,np.repeat(o[-1:],7,0)]); k=np.linspace(0,1,21); L.append(tube(P,.0013*np.interp(k,[0,.2,.7,1],[.5,1,.8,.35]),.0012*np.interp(k,[0,.2,.7,1],[.5,1,.9,.45]),o,4,rng.uniform(0,9),.2)); L[-1]=(*L[-1][:4],L[-1][4]*0+.9)
    # [n34] fine locks that lie ON the broad ones and follow their wave: the tail reads as hair, not as clay. Width 2 to 5 pixels on his phone
    for i in range(38):
        a=rng.uniform(-1.9,2.3); s=rng.choice([rng.uniform(.03,.16),rng.uniform(.16,.50)]); e=min(.985,s+rng.uniform(.34,.60)); t=np.linspace(s,e,17); P,o=path(t,a,1.0,.25+.9*np.sin(a)+rng.normal()*.22); k=np.linspace(0,1,17); P+=o*(np.interp(t,[0,.2,.7,1],[.004,.0125,.0115,.008])*np.interp(k,[0,.16,.8,1],[.45,1,1,1.2]))[:,None]; w=rng.uniform(.0030,.0056); L.append(tube(P,w*np.interp(k,[0,.25,.6,1],[.12,1,.8,.06]),w*.5*np.interp(k,[0,.25,.6,1],[.12,1,.8,.06]),o,5,rng.uniform(0,9),.45,crest=.12)); L[-1]=(*L[-1][:4],np.clip(L[-1][4]*rng.uniform(.86,1.12),0,1))
    # [n34] single hairs that leave the outline, more of them near the ends
    for i in range(26):
        a=rng.choice([1.2,1.6,-1.5,.8,2.0,-1.2])+rng.normal()*.25; s=rng.uniform(.12,.74); t=np.linspace(s,min(.99,s+rng.uniform(.18,.32)),12); P,o=path(t,a,1.0,.3+.7*np.sin(a)); k=np.linspace(0,1,12); P+=o*(.011+rng.uniform(.006,.016)*k**2)[:,None]; P=curl(P,rng.uniform(.009,.020),rng.uniform(.7,2.2),np.array([0,0,rng.choice([-1.,1.])]),6); o=np.vstack([o,np.repeat(o[-1:],6,0)]); k=np.linspace(0,1,18); L.append(tube(P,.00115*np.interp(k,[0,.2,.7,1],[.5,1,.8,.35]),.00105*np.interp(k,[0,.2,.7,1],[.5,1,.9,.45]),o,3,rng.uniform(0,9),.2)); L[-1]=(*L[-1][:4],L[-1][4]*0+.95)
    V,f,uv,tn,sh=join(L)
    from scipy.spatial import cKDTree; t=tC[cKDTree(C).query(V)[1]]; W=np.zeros((len(V),5)); rest=np.ones(len(V)); b=[.05,.26,.50,.72]
    for i in range(5):
        up=ss(b[i]-.10,b[i]+.10,t) if i<4 else 0*t; W[:,i]=rest*(1-up); rest=rest*up
    sh=sh*np.interp(t,[0,.06,.2,.6,1],[.50,.66,.90,.86,.92]); return V,f,uv,tn,sh,W,t
BRAID=None
def braid():
    """one clear thick rope, ear to ear, on the line of the old braid"""
    from scipy.ndimage import gaussian_filter1d as gf; n=132; G=cat(gf(BRAID,1.6,axis=0,mode='nearest')[::3],n); N=un(G-np.array([0,1.2,-.01])); T=un(np.gradient(G,axis=0)); S=np.cross(T,N); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(G,axis=0),axis=1))]; q=np.linspace(0,1,n); amp=np.interp(q,[0,.12,.5,.88,1],[.0045,.0095,.0125,.0095,.0045]); L=[]
    for i in range(3):
        p=l/.084*2*np.pi+i*2*np.pi/3; P=G+S*(amp*np.sin(p))[:,None]+N*(amp*.60*np.sin(2*p)+amp*.35)[:,None]; L.append(tube(P,amp*.98,amp*.72,N,9,i*.37,1.1,crest=.1)); e=np.repeat(np.sin(2*p),10); L[-1]=(*L[-1][:4],L[-1][4]*(.62+.38*ss(-.9,.5,e)))
    return join(L)
def fringe(face):
    """soft side-swept locks over the corners of the forehead and a few free ends, lying on the new forehead"""
    from scipy.spatial import cKDTree; Q=face['POSITION']; k=Q[:,2]>.0; tr=cKDTree(Q[k][:,:2]); QZ=Q[k][:,2]; L=[]; rng=np.random.default_rng(4)
    def on(x,y,o): d,i=tr.query([x/1000,y/1000],k=6); w=1/(d+.002); return np.array([x/1000,y/1000,(QZ[i]*w).sum()/w.sum()+o/1000])
    S=[([(-5,1268,7),(-22,1259,9),(-42,1242,10),(-58,1218,9),(-69,1190,6),(-75,1166,5)],.0088),([(-3,1267,8),(-15,1256,11),(-31,1241,12),(-46,1226,10),(-57,1212,6)],.0050),([(-6,1267,6),(-26,1262,8),(-50,1248,9),(-67,1225,8),(-77,1196,6),(-80,1172,5)],.0100),
       ([(1,1268,7),(20,1260,10),(41,1243,11),(58,1219,9),(69,1191,6),(75,1168,5)],.0090),([(0,1267,8),(17,1254,12),(37,1238,12),(54,1222,9),(63,1206,6)],.0052),([(3,1267,6),(27,1262,8),(51,1248,9),(68,1225,8),(77,1197,6),(80,1174,5)],.0100),([(-2,1266,9),(-10,1254,11),(-20,1244,10),(-27,1238,7)],.0030)]
    for p,w in S:
        P=cat([on(*q) for q in p],20); k=np.linspace(0,1,20); N=un(P-np.array([0,1.19,-.01])); pr=np.interp(k,[0,.15,.5,.8,1],[.45,.9,1.,.65,.05]); L.append(tube(P,w*pr,w*.36*pr,N,7,rng.uniform(0,9),.9,crest=.1))
    V,f,uv,tn,sh=join(L); return V,f,uv,tn,np.clip(sh*1.02,0,1)
def build(g,face=None):
    o=g.get('Hair'); P=o['POSITION'];I=o['I']; isl=islands(P,I); jn=[g.j['nodes'][k]['name'] for k in g.j['skins'][0]['joints']]; W=np.zeros((len(P),len(jn))); np.add.at(W,(np.arange(len(P))[:,None],o['JOINTS_0'].astype(int)),o['WEIGHTS_0']); pw=W[:,[i for i,n in enumerate(jn) if 'Pony' in n]].sum(1); drop=np.zeros(len(P),bool)
    for i in np.unique(isl):
        k=isl==i; t=I[k[I[:,0]]]; A=.5*np.linalg.norm(np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]),axis=1).sum(); th=A/np.linalg.norm(np.ptp(P[k],axis=0))
        if pw[k].max()>.3 or k.sum()<=14 or (k.sum()<=20 and th<.0021) or (k.sum()==48 and th<.0024): drop|=k
    # thicker braid: every point moves away from the middle line of the braid
    big=[i for i in np.unique(isl) if (isl==i).sum()>300 and pw[isl==i].max()<.3 and P[isl==i][:,2].max()>.07 and np.ptp(P[isl==i][:,0])>.12]; k=np.isin(isl,big); isbraid=k.copy(); print('braid parts',len(big),k.sum()); az=np.arctan2(P[k][:,0],P[k][:,2]+.0); bins=np.linspace(az.min(),az.max(),40); mid=np.array([P[k][np.abs(az-b)<.07].mean(0) if (np.abs(az-b)<.07).any() else [np.nan]*3 for b in bins]); ok=~np.isnan(mid[:,0]); m=np.stack([np.interp(az,bins[ok],mid[ok,i]) for i in range(3)],1); drop|=k; GU=mid[ok]; global BRAID; BRAID=GU
    keep=~drop[I].any(1); used=np.unique(I[keep]); re=np.full(len(P),-1); re[used]=np.arange(len(used)); uv=o['TEXCOORD_0'].astype(float); e1=P[I[:,1]]-P[I[:,0]]; e2=P[I[:,2]]-P[I[:,0]]; d1=uv[I[:,1]]-uv[I[:,0]]; d2=uv[I[:,2]]-uv[I[:,0]]; det=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1]; t=(e2*d1[:,:1]-e1*d2[:,:1])*np.sign(det)[:,None]; T=np.zeros_like(P)
    for k in range(3): np.add.at(T,I[:,k],t)
    T=un(T); V,f,uv2,tn,sh,w5,tip=pony(); npony=len(V); q=[np.concatenate([a,b+(len(A[0]) if j==1 else 0)]) for A,B in [(fringe(face),braid())] for j,(a,b) in enumerate(zip(A,B))]; w0=np.zeros((len(q[0]),5)); w0[:,0]=1; f=np.vstack([f,q[1]+len(V)]); V=np.vstack([V,q[0]]); uv2=np.vstack([uv2,q[2]]); tn=np.vstack([tn,q[3]]); sh=np.r_[sh,q[4]]; w5=np.vstack([w5,w0]); idx=[jn.index(n) for n in('Head','Pony1','Pony2','Pony3','Pony4')]; q=np.argsort(-w5,1)[:,:4]; w=np.take_along_axis(w5,q,1); w/=w.sum(1,keepdims=True); n0=len(used); col=o['COLOR_0'][:,:1]*np.where((P[:,1]>1.22)&~isbraid,.78,1.)[:,None]
    # [n34] COLOR_0 green = how far down the tail: the page makes the ends lighter
    r=dict(POSITION=np.vstack([P[used],V]),I=np.vstack([re[I[keep]],f+n0]),TEXCOORD_0=np.vstack([uv[used],uv2]),JOINTS_0=np.vstack([o['JOINTS_0'][used],np.array(idx)[q]]),WEIGHTS_0=np.vstack([o['WEIGHTS_0'][used],w]),_TAN=np.vstack([T[used],tn]),COLOR_0=np.repeat(np.r_[col[used,0],sh][:,None],4,1),T={},mat=o['mat']); r['COLOR_0'][:,3]=1; r['COLOR_0'][:,1]=0; r['COLOR_0'][n0:n0+npony,1]=tip; r['COLOR_0'][:,2]=0; r['NORMAL']=np.vstack([o['NORMAL'][used],normals(V,f)]); print('hair',len(I),'->',len(r['I']),'triangles'); return r
