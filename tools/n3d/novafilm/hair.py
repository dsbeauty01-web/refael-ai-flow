"""New Nova's ponytail, new (lane n43): soft flowing tapered locks instead of ribbons with hooked ends. python3 hair.py [seed]   (NF = folder of unpack.mjs) -> NF/new_Hair_*.bin (her hair without the old tail) and NF/new_Tail{,Mid,Far}_*.bin, NF/new_Wisps_*.bin
Shape: the tail follows her four tail bones. About 36 locks in three layers (thick core, middle, thin outer) are round tubes that swell after the band, wave softly, part toward the end, finish in one open curl and thin out to a point.
Every lock is a little different in length, wave and curl (no twins). Fine strands are NOT geometry: the paint program draws them along each lock and pushes them into the normals (live/novafilmlook.js).
Three levels of detail (sides x rings): near 8 x 30, middle 5 x 15, far 4 x 9 with fewer locks. Flying hairs are ribbons the paint keeps a pixel wide and fades (the trick of lane n36).
Point colours as the hair paint of live/novastar.js reads them: r = how open (dark inside the bundle), g = 0 at the band to 1 at the tip, b = .3 tail lock / .95 flying hair, a = a number of its own for every lock."""
import numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from g import *
from scipy.interpolate import CubicSpline
rng=np.random.default_rng(int(sys.argv[1]) if len(sys.argv)>1 else 43); un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
RP={n:np.array(M['rest'][n]['p']) for n in J}; PN=['Pony1','Pony2','Pony3','Pony4']; C=[RP[n] for n in PN]; C.append(C[3]+un(C[3]-C[2])*.125); C=np.array(C); BONE=C.copy(); B_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(BONE,axis=0),axis=1))]
P1=C[0]; C=np.array([P1,P1+[.040,.040,-.022],P1+[.092,.030,-.040],P1+[.126,-.030,-.046],P1+[.138,-.105,-.044],P1+[.136,-.175,-.036],P1+[.128,-.222,-.028]])      # the tail falls: it does not stream to the side
# the middle line of the tail: through the bones, a little longer and with a softer fall than the bones alone
seglen=np.linalg.norm(np.diff(C,axis=0),axis=1); T_=np.r_[0,np.cumsum(seglen)]; LEN=T_[-1]; mid=CubicSpline(T_,C,bc_type='natural')
def frames(P):
    T=un(np.gradient(P,axis=0)); N=np.zeros_like(P); n=un(np.cross(T[0],[0,0,1.]));
    for i in range(len(P)):
        n=un(n-(n*T[i]).sum()*T[i]); N[i]=n
    return T,N,np.cross(T,N)
SS=np.linspace(0,1,61); MP=mid(SS*LEN); MT,MN,MB=frames(MP)
def bundle(s):      # how wide the whole tail is along its length (s = 0 at the band, 1 at the end)
    return .011+.034*ss(0,.25,s)-.010*ss(.6,1.,s)
def lock(layer,i,n):
    """one lock: its middle line (K points), width along it, id"""
    K=41; send=rng.uniform(.80,1.06) if layer<2 else rng.uniform(.74,1.02); s=np.linspace(0,send,K); u=s/send
    rho=[rng.uniform(.05,.40),rng.uniform(.50,.80),rng.uniform(.82,.98)][layer]; phi=2*np.pi*(i+rng.uniform(-.3,.3))/n+layer*.7; tw=rng.uniform(.6,1.5)*(1 if layer!=1 else -1)
    sc=np.clip(s,0,1.0); P0=mid(np.clip(s,0,1)*LEN)+np.where(s[:,None]>1,(s[:,None]-1)*LEN*un(MP[-1]-MP[-3]),0); Tn=np.array([np.interp(sc,SS,MT[:,k]) for k in range(3)]).T; Nn=np.array([np.interp(sc,SS,MN[:,k]) for k in range(3)]).T; Bn=np.array([np.interp(sc,SS,MB[:,k]) for k in range(3)]).T
    ang=phi+tw*s*1.6; R=bundle(sc)*(rho+.10*ss(.5,1,u)*(1+layer*.6)); wav=rng.uniform(.017,.024)*(1+layer*.12)*ss(.10,.45,u); f=WF*rng.uniform(.92,1.08); ph=WP+rng.uniform(-.5,.5)+phi*.35
    off=R*np.cos(ang)+wav*np.sin(2*np.pi*f*s+ph), R*np.sin(ang)+wav*np.cos(2*np.pi*f*s*.8+ph*1.3)
    # one open curl at the end: a wide spiral that opens, never a hook
    cu=np.clip((u-rng.uniform(.60,.70))/.36,0,None); cr=rng.uniform(.024,.036)*cu**1.4; ca=CD*2*np.pi*rng.uniform(.55,.75)*cu+WP+phi*.25
    P=P0+Nn*(off[0]+cr*np.cos(ca))[:,None]+Bn*(off[1]+cr*np.sin(ca))[:,None]
    P+=np.array([0,-1.,0])*(.010*ss(.5,1.1,s)*rho)[:,None]         # outer locks hang a little more
    w0=[rng.uniform(.021,.027),rng.uniform(.016,.021),rng.uniform(.011,.014)][layer]; w=w0*(.50+.50*ss(0,.14,u))*(1-.45*np.clip((u-.55)/.37,0,1)**1.6)*(1-.72*np.clip((u-.92)/.08,0,1)**1.5)*(1+.07*np.sin(7*u+ph))      # a soft blunt end: the lock keeps over a third of its width, the paint fades the last bit
    return dict(P=P,w=w,s=s,u=u,layer=layer,rho=rho,id=rng.uniform(),out=un(P-P0+1e-6*Nn),send=send)
WF=1.45; WP=rng.uniform(0,6.28); CD=1
LOCKS=[lock(L,i,n) for L,n in ((0,7),(1,11),(2,8)) for i in range(n)]
JI_=[JI[n] for n in PN]; HD=JI['Head']
def weights(s):
    """which tail bone carries a point at s (0..1 along the bones; beyond 1 = last bone); soft at every joint and at the band"""
    T_=B_; t=np.clip(s,0,1.1)*B_[-1]*.85; N=len(s); Jn=np.zeros((N,4),np.float32); W=np.zeros((N,4),np.float32); acc=np.zeros((N,5))
    for k in range(4):
        a,b=T_[k],T_[k+1] if k<3 else 9; bl=.022; acc[:,k+1]=ss(a-bl,a+bl,t)*(1-ss(b-bl,b+bl,t) if k<3 else 1)
    acc[:,0]=1-ss(-.022,.022,t-.006); acc/=acc.sum(1,keepdims=True); order=np.argsort(-acc,axis=1)[:,:4]; ids=np.array([HD]+JI_)
    for c in range(4): Jn[:,c]=ids[order[:,c]]; W[:,c]=acc[np.arange(N),order[:,c]]
    W[W<.01]=0; W/=W.sum(1,keepdims=True); Jn[W==0]=0; return Jn,W
def tube(lk,sides,rings):
    idx=np.unique(np.round(np.linspace(0,len(lk['P'])-1,rings)).astype(int)); P=lk['P'][idx]; w=lk['w'][idx]; u=lk['u'][idx]; s=lk['s'][idx]; n=len(P); T=un(np.gradient(P,axis=0)); O=lk['out'][idx]; N=un(O-(O*T).sum(1,keepdims=True)*T); B=np.cross(T,N)
    a=np.linspace(0,2*np.pi,sides+1); cs,sn=np.cos(a),np.sin(a); h=.50      # flat oval: wide across, thinner toward the middle of the tail
    V=P[:,None]+N[:,None]*(cs*h)[None,:,None]*w[:,None,None]+B[:,None]*sn[None,:,None]*w[:,None,None]; Nr=un(N[:,None]*(cs/h)[None,:,None]+B[:,None]*sn[None,:,None])
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; U=np.stack(np.broadcast_arrays(lk['id']*9+a[None]/(2*np.pi)*(.55+.5*[1,.8,.55][lk['layer']]),L[:,None]*5.5),-1)
    open_=.5+.5*cs[None]; inner=[.42,.72,1.][lk['layer']]; sh=np.clip((.16+.84*ss(.05,.95,open_))*(inner+(1-inner)*ss(.35,1,u)[:,None])*(.55+.45*ss(0,.10,u)[:,None]),0,1)      # dark on the side that looks into the bundle, dark near the band
    m=sides+1; f=[]
    for i in range(n-1):
        for j in range(sides): q=i*m+j; f+=[(q,q+m+1,q+1),(q,q+m,q+m+1)]
    f=np.array(f,np.uint32); Vf=V.reshape(-1,3); c=np.cross(Vf[f[:,1]]-Vf[f[:,0]],Vf[f[:,2]]-Vf[f[:,0]]); o=Vf[f].mean(1)-np.repeat((P[:-1]+P[1:])/2,sides*2,0)
    if (c*o).sum()<0: f=f[:,::-1]
    Jn,W=weights(np.repeat(s,m)); col=np.stack([sh.reshape(-1),np.repeat(.62*u*ss(.30,1.,u)+.38*ss(.93,1.,u),m),np.full(n*m,.3),np.full(n*m,lk['id'])],1)
    return dict(P=Vf,N=Nr.reshape(-1,3),T=np.repeat(T,m,0),U=U.reshape(-1,2),C=col,J=Jn,W=W,I=f)
def wisp(n=0):
    out=[]
    for i in range(n):
        lk=LOCKS[rng.integers(len(LOCKS))]; K=12; a=rng.uniform(.05,.55); b=min(1,a+rng.uniform(.3,.5)); ii=np.linspace(a,b,K)*(len(lk['P'])-1); P=np.array([np.interp(ii,np.arange(len(lk['P'])),lk['P'][:,k]) for k in range(3)]).T; s=np.interp(ii,np.arange(len(lk['P'])),lk['s']); u=np.linspace(0,1,K)
        d=un(rng.normal(size=3)+np.interp(ii,np.arange(len(lk['P'])),lk['out'][:,0])[:,None]*0); P=P+np.interp(ii,np.arange(len(lk['P'])),lk['w'])[:,None]*lk['out'][np.round(ii).astype(int)]*1.2+d*(.003+.012*u**1.5)[:,None]+np.array([0,-.008,0])*u[:,None]**2
        T=un(np.gradient(P,axis=0)); V=np.repeat(P,2,0); U=np.stack([np.tile([0.,1.],K),np.repeat(rng.uniform(.55,.95)*(1-.6*u**2),2)],1); col=np.stack([np.full(2*K,.9),np.repeat(.25+.75*u,2),np.full(2*K,.95),np.full(2*K,rng.uniform())],1); f=[]
        for k in range(K-1): q=2*k; f+=[(q,q+1,q+3),(q,q+3,q+2)]
        Jn,W=weights(np.repeat(s,2)); out.append(dict(P=V,N=np.repeat(un(P-mid(np.clip(s,0,1)*LEN)),2,0),T=np.repeat(T,2,0),U=U,C=col,J=Jn,W=W,I=np.array(f,np.uint32)))
    return out
def cat(L):
    o={k:np.concatenate([x[k] for x in L]) for k in 'PNTUCJW'}; off=np.cumsum([0]+[len(x['P']) for x in L[:-1]]); o['I']=np.concatenate([x['I']+k for x,k in zip(L,off)]); return o
Th=head_T('Hair'); S3=Th[:3,:3]
def save(name,o):
    P=o['P']@S3.T+Th[:3,3]
    for k,a in (('POSITION',P),('NORMAL',un(o['N']@S3.T)),('_TAN',un(o['T']@S3.T)),('TEXCOORD_0',o['U']),('COLOR_0',o['C']),('JOINTS_0',o['J']),('WEIGHTS_0',o['W'])): np.asarray(a,np.float32).tofile(D+f'new_{name}_{k}.bin')
    np.asarray(o['I'],np.uint32).tofile(D+f'new_{name}_I.bin'); print(name,len(o['P']),'points',len(o['I']),'triangles')
near=cat([tube(l,8,30) for l in LOCKS]); midl=cat([tube(l,5,15) for l in LOCKS]); far=cat([tube(l,4,9) for l in LOCKS if l['layer']<2 or l['id']<.4])
save('Tail',near); save('TailMid',midl); save('TailFar',far)
for f in os.listdir(D):
    if f.startswith('new_Wisps_'): os.remove(D+f)        # no flying hairs on the tail: at phone size they read as stray lines (outside judge, round 1)
# her hair without the old tail: every triangle that rides on a tail bone goes
A={k:arr('Hair',k) for k in M['meshes']['Hair']['attr']}; I=arr('Hair','I'); pw=(np.isin(A['JOINTS_0'].astype(int),JI_)*A['WEIGHTS_0']).sum(1); keepv=pw<=.05; kt=keepv[I].all(1); I=I[kt]; usedv=np.zeros(len(pw),bool); usedv[I.ravel()]=True; re=np.cumsum(usedv)-1
for k,a in A.items(): a[usedv].astype(np.float32).tofile(D+f'new_Hair_{k}.bin')
re[I].astype(np.uint32).tofile(D+'new_Hair_I.bin'); print('Hair kept',usedv.sum(),'points',len(I),'triangles; tail length m',round(LEN,3))
np.savez(D+'tail_guide.npz',mid=MP,locks=np.array([l['P'] for l in LOCKS]),w=np.array([l['w'] for l in LOCKS]))
