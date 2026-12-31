"""New Nova's hair, STAR (lane n36): ponytail, fringe, side curls and flying hairs from new. Drawn after her picture: the lines below are places in her picture (big head cut, 1640 x 1720), put back into the frame of her head.
Many thin tapered locks that run together in eight streams and part at the ends; loose hairs are ribbons that the page keeps at least a pixel wide and makes see-through instead of thinner, so they do not flicker."""
from g import *
import hair2
from hair2 import cat,tube,un
from face import ss
from scipy.interpolate import CubicSpline
rng=np.random.default_rng(11)
def shell(P,wx,wy,N,seg,u0,us,vs,crest,op=1.95):
    """a lock without its hidden back: an arc across, from edge to edge"""
    P=np.asarray(P); n=len(P); T=un(np.gradient(P,axis=0)); N=un(N-(N*T).sum(1,keepdims=True)*T); B=np.cross(T,N); a=np.linspace(-op,op,seg+1); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; cs,sn=np.cos(a),np.sin(a); V=P[:,None]+N[:,None]*(cs*(1+crest*(cs>0)))[None,:,None]*wy[:,None,None]+B[:,None]*sn[None,:,None]*wx[:,None,None]; uv=np.stack(np.broadcast_arrays(u0+us*(a[None]+op)/(2*op),L[:,None]*vs),-1); sh=np.broadcast_to(.10+.90*ss(-.55,.80,cs)[None],(n,seg+1)); m=seg+1; f=[]
    for i in range(n-1):
        for j in range(seg): q=i*m+j; f+=[(q,q+1,q+m+1),(q,q+m+1,q+m)]
    f=np.array(f); V=V.reshape(-1,3); c=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]); out=V[f].mean(1)-np.repeat((P[:-1]+P[1:])/2,seg*2,0)
    if (c*out).sum()<0: f=f[:,::-1]
    return V,f,uv.reshape(-1,2),np.repeat(T,m,0),sh.reshape(-1).copy()
from scipy.ndimage import gaussian_filter1d
def gfl(x,s=2.0):
    y=gaussian_filter1d(x,s,mode='nearest'); k=np.minimum(np.arange(len(x)),np.arange(len(x))[::-1])/6.; k=np.clip(k,0,1); return x*(1-k)+y*k
def build(g,face,D,U=None):
    import star; U=lambda x,y,z:star.unproj(((x-260)*2,(y-400)*2),z)
    h=hair2.build(g,None if False else face); P=h['POSITION']; I=h['I']; J=[g.j['nodes'][k]['name'] for k in g.j['skins'][0]['joints']]; pn=[J.index('Pony%d'%k) for k in(1,2,3,4)]; hd=J.index('Head')
    # keep only the scalp and the braid of the old hair
    isl=islands(P,I); npw=(np.isin(h['JOINTS_0'],pn)*h['WEIGHTS_0']).sum(1); keep=np.ones(len(P),bool); n_old=len(P)
    sz=np.bincount(isl); BIG=set(np.argsort(-sz)[:5]); print('islands',np.sort(sz)[::-1][:16])
    for i in np.unique(isl):
        k=isl==i; p=P[k]
        if npw[k].max()>.05: keep[k]=False
        elif p[:,1].min()<1.150 and np.ptp(p[:,1])>.03 and np.ptp(p[:,0])<.05: keep[k]=False      # old side strands
        elif k.sum()<=200 and p[:,2].mean()>.045 and p[:,1].max()<1.285 and p[:,1].min()<1.247: keep[k]=False      # old fringe
        elif k.sum()<700 and p[:,1].max()>1.262 and p[:,1].max()-p[:,1].min()>.02 and i not in BIG: keep[k]=False
        elif p[:,1].min()>1.262 and np.abs(p[:,0]).max()<.05 and k.sum()<60 and p[:,1].max()>1.30: keep[k]=False
    f=I[keep[I].all(1)]; us=np.unique(f); re=np.full(n_old,-1); re[us]=np.arange(len(us)); O={a:(re[f] if a=='I' else {} if a=='T' else h[a] if a=='mat' else h[a][us]) for a in h}; O['POSITION']=D(O['POSITION']); O['COLOR_0'][:,2]=0; O['COLOR_0'][:,3]=.5; print('old hair kept',len(f))
    L=[]; W=[]; C=[]                                                                     # tubes: verts, faces, uv, tangent ; weights ; colour
    
    # ---------- the middle line of the tail and its width
    Zt=[-.036,-.046,-.056,-.066,-.074,-.078,-.080,-.080,-.078,-.076,-.074]; line=[(842,176),(880,112),(955,82),(1040,140),(1092,262),(1108,400),(1120,530),(1172,650),(1236,748),(1268,850),(1284,950)]; wd=[48,78,104,122,128,122,118,112,92,66,34]; px=1/3155.
    CP=np.array([U(x,y,z) for (x,y),z in zip(line,Zt)]); CP[0]=[.0155,1.297,-.036]; nC=120; Cc=cat(CP,nC); tC=np.linspace(0,1,nC); ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(CP,axis=0),axis=1)**.5)]; Rr=np.interp(tC,ln/ln[-1],np.array(wd)*px*1.10); T=un(np.gradient(Cc,axis=0)); Z=np.array([0,0,1.]); S=un(np.cross(T,Z)); F=np.cross(S,T); at=lambda A,t:np.stack([np.interp(t,tC,A[:,i]) for i in range(3)],1)
    from scipy.spatial import cKDTree; bt=np.array([.02,.24,.47,.70]); star.movebones(g,{'Pony%d'%(i+1):Cc[int(round(b*(nC-1)))] for i,b in enumerate(bt)}); bt=bt+.02
    def tw(t): 
        w=np.zeros((len(t),5)); rest=np.ones(len(t))
        for i in range(5): up=ss(bt[i]-.11,bt[i]+.11,t) if i<4 else 0*t; w[:,i]=rest*(1-up); rest=rest*up
        return w
    def put(V,t,shade,tip,tint,fine=0,head=False):
        m=len(V[0]); L.append(V); w=np.zeros((m,5)); w[:,0]=1
        if not head: w=tw(t)
        W.append(w); C.append(np.stack([np.broadcast_to(shade,(m,)),np.broadcast_to(tip,(m,)),np.full(m,(.75 if head else 1.) if fine else (0. if head else .3)),np.full(m,tint)],1))
    def lock(P,o,w,th,t,sh,tint,seg=4,head=False,tip=None,prof=None,us=1.):
        k=np.linspace(0,1,len(P)); pr=np.interp(k,[0,.10,.30,.62,.85,1],[.35,.75,1.,.86,.46,.02]) if prof is None else prof(k); V=shell(P,w*pr,th*pr,o,seg,rng.uniform(0,9),us*w/.006,4.,.18); m=seg+1; s=np.repeat(np.broadcast_to(np.clip(sh,0,1),(len(P),)),m)*(.62+.38*V[4]); put(V[:4],np.repeat(t,m),s,np.repeat(np.broadcast_to(k if tip is None else tip,(len(P),)),m),tint,0,head)
    def hair(P,w,t,sh,tint,head=False):
        """a single hair: a ribbon with no thickness; the page turns it to the eye"""
        P=np.asarray(P); n=len(P); T_=un(np.gradient(P,axis=0)); V=np.repeat(P,2,0); f=[]; k=np.linspace(0,1,n)
        for i in range(n-1): a=2*i; f+=[(a,a+1,a+3),(a,a+3,a+2)]
        uv=np.stack([np.tile([0.,1.],n),np.repeat(w*np.interp(k,[0,.2,.7,1],[.5,1,.8,.15])*1000,2)],1); put((V,np.array(f),uv,np.repeat(T_,2,0)),np.repeat(t,2),sh,np.repeat(k,2),tint,1,head)
    # ---------- streams: each goes its own way inside the tail and ends in its own curl
    def swing(t,ph,amp): return np.sin(2*np.pi*1.35*t+ph)*ss(.22,.6,t)*amp
    ENDS=[ # where a stream leaves the tail (t) and the rest of its way in the picture, depth
      (.74,[(1262,628),(1340,655),(1405,640),(1428,585),(1405,535),(1362,532),(1345,556)],-.070), (.80,[(1290,700),(1362,742),(1400,800),(1382,858),(1322,888),(1292,880)],-.064), (.88,[(1238,890),(1262,965),(1312,1012),(1352,985),(1352,945),(1326,934)],-.066),
      (.84,[(1205,850),(1192,930),(1210,990),(1262,1022),(1300,1012)],-.080), (.86,[(1290,822),(1340,870),(1330,930),(1290,965)],-.088), (.70,[(1020,690),(1085,765),(1170,800),(1240,850),(1262,905)],-.070), (.90,[(1250,905),(1290,968),(1330,975)],-.074), (.78,[(1150,800),(1150,872),(1172,918),(1156,952)],-.090)]
    nS=len(ENDS)
    for s in range(nS):
        te,pts,zz=ENDS[s]; a0=2*np.pi*s/nS+.35; rho=.54; t=np.linspace(.0,te-.10,26); r=np.interp(t,tC,Rr); an=a0+.75*t; o=np.cos(an)[:,None]*at(F,t)+np.sin(an)[:,None]*at(S,t); A=at(Cc,t)+o*(r*rho)[:,None]*np.array([1,1,.98])+at(S,t)*swing(t,.5+.10*s,.021)[:,None]
        E=np.array([U(x,y,zz+.006*np.sin(i)) for i,(x,y) in enumerate(pts)]); nE=34; full=cat(np.vstack([A[::3],E]),26+nE); tt=np.r_[np.linspace(0,te-.05,26),np.linspace(te-.05,1,nE+1)[1:]]; from_=26//3; full=np.stack([gfl(gfl(full[:,c],3.2),2.4) for c in range(3)],1); o_=un(np.vstack([o,np.repeat(o[-1:],nE,0)])); o_=un(np.stack([gfl(o_[:,c]) for c in range(3)],1)); Tn=un(np.gradient(full,axis=0)); o_=un(o_-(o_*Tn).sum(1,keepdims=True)*Tn); b_=np.cross(Tn,o_); kk=np.linspace(0,1,len(full)); cr=np.interp(kk,[0,.10,.32,.60,.80,.93,1],[.0075,.0165,.0250,.0250,.0185,.0095,.0024]); front=np.cos(a0)
        m=12 if front>-.3 else 6
        for j in range(m):
            q=2*np.pi*j/m*1.0+rng.normal()*.3; rr=rng.uniform(.45,1.0) if j%3 else .25; e=rng.uniform(.80,1.0) if j%4 else 1.; i0=int(rng.uniform(0,.05)*len(full)); i1=int(e*(len(full)-1)); ix=i0+(i1-i0)*np.linspace(0,1,30)**.72; f=lambda M:np.stack([np.interp(ix,np.arange(len(full)),M[:,c]) for c in range(3)],1); wv=.0022*np.sin(ix*.33+rng.uniform(0,6))*np.interp(ix/len(full),[0,.3,1],[.2,1,.7]); cc=np.interp(ix,np.arange(len(full)),cr); qq=q+.9*ix/len(full)
            Pp=f(full)+f(o_)*(np.cos(qq)*cc*rr+wv)[:,None]+f(b_)*(np.sin(qq)*cc*rr)[:,None]; oo=un(np.cos(qq)[:,None]*f(o_)+np.sin(qq)[:,None]*f(b_)+f(o_)*.35); t_=np.interp(ix,np.arange(len(full)),tt); sh=(.62+.38*ss(-.7,.6,np.cos(qq)*rr))*(.70+.30*ss(-.8,.5,front))*rng.uniform(.88,1.06)*np.interp(t_,[0,.05,.16,1],[.45,.62,1,1]); broad=j%3!=1; w=rng.uniform(.0100,.0142) if broad else rng.uniform(.0034,.0052); rf=.32 if broad else .48; lock(Pp-(oo*.0022 if broad else 0),oo,w,w*rf,t_,sh,rng.random(),seg=4 if broad else 3,tip=np.interp(ix/len(full),[0,.35,1],[0,.25,1]))
    # dark inside, so no light shines through the middle
    t=np.linspace(0,.86,26); k=np.linspace(0,1,26); V=tube(at(Cc,t),np.interp(t,tC,Rr)*.84*np.interp(k,[0,.8,1],[1,1,.1]),np.interp(t,tC,Rr)*.66*np.interp(k,[0,.8,1],[1,1,.1]),at(F,t),8,0,3); put(V[:4],np.repeat(t,9),.34,.1,.3)
    # thin locks on the surface, crossing a little
    for i in range(16):
        a=rng.uniform(-1.6,1.9); s=rng.uniform(.02,.45); e=min(.93,s+rng.uniform(.28,.52)); t=np.linspace(s,e,15); r=np.interp(t,tC,Rr); an=a+rng.normal()*.5*(t-s)+.6*t; o=np.cos(an)[:,None]*at(F,t)+np.sin(an)[:,None]*at(S,t); k=np.linspace(0,1,15); P_=at(Cc,t)+o*(r*(.80+.08*np.sin(np.pi*k)))[:,None]*np.array([1,1,.84])+at(S,t)*swing(t,.4+.6*np.sin(a),.019)[:,None]; w=rng.uniform(.0018,.0032); lock(P_,un(o),w,w*.5,t,(.62+.38*np.cos(a*.6))*np.interp(t,[0,.1],[.7,1]),rng.random(),seg=3,tip=.15+.5*t)
    # loose hairs round the outline
    for i in range(12):
        side=rng.choice([1,1,-1]); a=side*np.pi/2+rng.normal()*.45; s=rng.uniform(.20,.80); e=min(.99,s+rng.uniform(.16,.34)); t=np.linspace(s,e,13); r=np.interp(t,tC,Rr); an=a+.5*t; o=np.cos(an)[:,None]*at(F,t)+np.sin(an)[:,None]*at(S,t); k=np.linspace(0,1,13); go=rng.uniform(.003,.013); P_=at(Cc,t)+o*(r*.96+go*np.sin(np.pi*k*rng.uniform(.55,.95))**1.3)[:,None]+at(S,t)*swing(t,.6,.008)[:,None]; hair(P_,rng.uniform(.00022,.00040),t,.95,rng.random())
    for te,pts,zz in ENDS[:2]:
        E=np.array([U(x,y,zz) for x,y in pts]); G=cat(E,22); 
        for j in range(2): d=rng.normal(size=3)*.0040; k=np.linspace(0,1,22)[:,None]; hair(G+d*(.3+1.6*k)+np.array([0,0,.002]),.0003,np.linspace(te,1,22),.95,rng.random())
    # ---------- scalp: locks combed from the hairline up into the band, over the old stepped shell
    HP=O['POSITION']; sk=(HP[:,1]>1.12)&(np.abs(HP[:,0])<.11); c0=np.array([0,1.200,-.022]); dirs=un(HP[sk]-c0); rad=np.linalg.norm(HP[sk]-c0,axis=1); td=cKDTree(dirs); root=np.array([.0155,1.297,-.036])
    def skull(d):
        d=un(d); q_=td.query(d,k=14)[1]; return c0+d*np.percentile(rad[q_],60)
    d1=un(root-c0)
    for i in range(56):
        a=2*np.pi*(i+rng.uniform(-.3,.3))/56; ex=un(np.cross(d1,[0,0,1.])); ey=np.cross(d1,ex); s_=np.cos(a)*ex+np.sin(a)*ey; back=s_[2]<0; far=np.radians(rng.uniform(96,118) if s_[2]<.35 else rng.uniform(44,54)); th=np.linspace(far,np.radians(11),15); P_=np.array([skull(np.cos(x_)*d1+np.sin(x_)*s_)+un(np.cos(x_)*d1+np.sin(x_)*s_)*(.0018+.0014*(i%3)) for x_ in th]); P_=np.stack([gaussian_filter1d(P_[:,c],1.6,mode='nearest') for c in range(3)],1); N_=un(P_-c0); w=rng.uniform(.0052,.0082); k=np.linspace(0,1,15); lock(P_,N_,w,w*.30,k*0,np.interp(k,[0,.2,.8,1],[.55,.85,.9,.5]),rng.random(),seg=3,head=True,tip=.0,prof=lambda q:np.interp(q,[0,.12,.5,1],[.10,.7,1,.55]))
    # ---------- on the head: fringe from the parting to both sides, side curls, short loose hairs. They sit on the new face
    Q=face['POSITION']; kq=(Q[:,2]>.0)&(Q[:,1]>1.13); tr=cKDTree(Q[kq][:,:2]); QZ=Q[kq][:,2]
    def on(x,y,o,z=.06): p=U(x,y,z); d,i=tr.query(p[:2],k=6); w=1/(d+.002); zf=(QZ[i]*w).sum()/w.sum(); p=U(x,y,zf+o/1000); return p
    FR=[([(742,322,9),(690,318,10),(620,332,11),(548,372,11),(490,425,9),(452,480,8),(425,540,8)],.0072,5),([(738,326,10),(672,328,12),(600,352,13),(540,392,12),(500,420,11)],.0046,3),([(745,318,7),(650,300,8),(560,322,9),(480,385,9),(425,455,8),(398,520,7)],.0078,5),([(748,330,10),(788,352,11),(822,410,11),(842,480,10),(850,560,8),(842,640,7)],.0070,5),([(752,322,8),(806,340,9),(850,400,9),(872,470,8),(872,560,7),(858,640,6)],.0074,5),([(744,330,11),(768,368,12),(796,425,12),(815,490,10)],.0034,2),([(640,334,13),(596,352,14),(568,382,14),(552,408,13)],.0024,2),([(760,316,6),(830,350,7),(880,430,7),(888,520,6),(872,610,5),(852,680,5)],.0090,5),([(560,316,6),(470,372,7),(420,440,7),(394,510,6),(384,580,5)],.0086,5),([(748,334,12),(800,400,13),(832,470,12),(838,540,10),(826,600,8)],.0044,3)]
    for pts,w,m in FR:
        P0=cat([on(*p) for p in pts],19); N0=un(P0-np.array([0,1.19,-.01])); T0=un(np.gradient(P0,axis=0)); B0=np.cross(T0,N0); k=np.linspace(0,1,19)
        for j in range(m):
            c=(j-(m-1)/2)/max(1,m-1)*2; fan=np.interp(k,[0,.4,1],[.55,1,.75+.5*rng.random()]); e=int(19*rng.uniform(.84,1.)); P_=P0+B0*(c*w*.72*fan)[:,None]+N0*(.0012*(1-c*c)-.0002*j+.0008*np.sin(k*5+j))[:,None]; w2=w*(.62 if m>2 else .55)*rng.uniform(.85,1.1); lock(P_[:e],N0[:e],w2,w2*.34,k[:e]*0,np.interp(k[:e],[0,.12,.4,1],[.62,.86,1,1])*(1-.10*abs(c)),rng.random(),seg=3,head=True,tip=.05+.55*k[:e],prof=lambda q:np.interp(q,[0,.12,.45,.8,1],[.55,.9,1,.62,.02]))
    SIDE=[([(395,470),(352,520),(300,556),(272,604),(280,660),(292,690)],.052,.0022),([(388,520),(380,590),(372,660),(330,712),(300,760),(318,820),(345,862),(348,905)],.056,.0034),([(392,540),(372,600),(330,640),(318,700),(345,742),(356,790)],.050,.0014),
          ([(842,560),(822,640),(818,715),(848,775),(888,830),(884,890),(846,948),(850,1000),(880,1040)],.056,.0034),([(850,600),(838,680),(846,740),(872,790),(866,850)],.050,.0015),([(838,520),(818,590),(806,670),(820,740)],.060,.0013)]
    for pts,z,w in SIDE:
        P0=cat([U(x,y,z-.0011*max(0,i-3)*8*.6) for i,(x,y) in enumerate(pts)],27); N0=un(np.array([0,0,1.])-0*P0); k=np.linspace(0,1,27)
        for j in range(3 if w>.002 else 1): 
            c=j-1 if w>.002 else 0; d=np.stack([c*w*.62*np.cos(k*7+j),c*w*.3*np.sin(k*6),np.abs(c)*-.0008+0*k],1); lock(P0+d*np.interp(k,[0,.3,.8,1],[.6,1,.9,.2])[:,None],N0,w*(.85 if w>.002 else 1),w*.5,k*0,.80+.2*k*0+.1*(c==0),rng.random(),seg=3,head=True,tip=.2+.7*k,prof=lambda q:np.interp(q,[0,.15,.5,.8,1],[.5,.9,1,.6,.03]))
        for j in range(3): d=rng.normal(size=3)*.004; hair(P0+d*np.sin(np.pi*k*.9)[:,None],.0003,k*0,.95,rng.random(),True)
    # short hairs that stand off the braid and the parting
    for i in range(26):
        a=rng.uniform(-1.35,1.35); R0=.093; p=np.array([np.sin(a)*R0*.92,1.196+np.cos(a)*R0*1.0,rng.uniform(-.01,.035)]); d=un(np.array([np.sin(a)*.8+rng.normal()*.5,np.cos(a)*.9+rng.normal()*.3,rng.normal()*.25])); s_=un(np.cross(d,[0,0,1.])+rng.normal(size=3)*.2)*rng.choice([-1,1]); k=np.linspace(0,1,9); l=rng.uniform(.012,.034); hair(p+d*(k*l*.55)[:,None]+s_*(l*.75*k**1.7)[:,None],.00024,k*0,.92,rng.random(),True)
    V,f,uv,tn=[],[],[],[]; o=0
    for q in L: V.append(q[0]); f.append(q[1]+o); uv.append(q[2]); tn.append(q[3]); o+=len(q[0])
    V=np.vstack(V); f=np.vstack(f); w5=np.vstack(W); col=np.vstack(C); idx=np.array([hd]+pn); q=np.argsort(-w5,1)[:,:4]; w=np.take_along_axis(w5,q,1); w/=w.sum(1,keepdims=True); n0=len(O['POSITION']); fine=col[:,2]>.5; nn=normals(V,f,False); nn[fine]=un(np.cross(np.vstack(tn),np.cross([0,0,1.],np.vstack(tn))))[fine]
    r=dict(POSITION=np.vstack([O['POSITION'],V]),I=np.vstack([O['I'],f+n0]),TEXCOORD_0=np.vstack([O['TEXCOORD_0'],np.vstack(uv)]),JOINTS_0=np.vstack([O['JOINTS_0'],idx[q]]),WEIGHTS_0=np.vstack([O['WEIGHTS_0'],w]),_TAN=np.vstack([O['_TAN'],np.vstack(tn)]),COLOR_0=np.vstack([O['COLOR_0'],col]),T={},mat=O['mat']); r['NORMAL']=np.vstack([normals(O['POSITION'],O['I'],False),nn]); print('scalp') ; print('hair triangles',len(r['I']),'new',len(f)); return r
