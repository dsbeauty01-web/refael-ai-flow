"""Rio's curls from new: about 100 open C and S locks, thick at the root, thin at the tip, laid from the crown outward by rules read off the target; a dark cap under them; loose hairs. python3 hair.py OUT.pkl
Colour: r ambient shade (filled by ao.py), g teal, b own number, a how loose it swings. Rings of SIDE+1 points, SEG+1 rings a lock (riostar.js makes the coarser levels from that)."""
import sys,pickle,numpy as np
SEG,SIDE=16,6; rng=np.random.default_rng(int(sys.argv[2]) if len(sys.argv)>2 else 5); nm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
C0=np.array([.008,1.662,.012]); AX=np.array([.143,.120,.145]); CROWN=np.array([-.035,1.76,-.045]); shell=lambda d,k=1.:C0+d*AX*k
def low(p): # how far down the hair goes, by side: his left and the front of it hang lower
    x,z=p[0],p[2]; a=1.630-.040*ss(.03,.12,x)*ss(-.10,.03,z)-.030*ss(-.02,-.10,z)+.010*ss(.09,.13,z)*(1-ss(.0,.06,x)); return a
def ring(sp,axd,w,ka,kb,SIDE=SIDE):
    tg=nm(np.gradient(sp,axis=0)); V=[];N=[];Ta=[]; q=np.arange(SIDE+1)/SIDE*2*np.pi
    for i in range(len(sp)): a=nm(axd-tg[i]*np.dot(axd,tg[i])); b=np.cross(tg[i],a); V.append(sp[i]+np.outer(np.cos(q)*w[i]*ka,a)+np.outer(np.sin(q)*w[i]*kb,b)); N.append(nm(np.outer(np.cos(q)/ka,a)+np.outer(np.sin(q)/kb,b))); Ta.append(np.tile(tg[i],(SIDE+1,1)))
    return np.vstack(V),np.vstack(N),np.vstack(Ta)
IDX=np.array([[p,p+1,p+SIDE+1] if k else [p+1,p+SIDE+2,p+SIDE+1] for i in range(SEG) for j in range(SIDE) for p in[i*(SIDE+1)+j] for k in(1,0)])
L=[]; CUR=[]; RAW=[]
def lock(p,n,f,R,W,deg,drift,teal,stem,loose,ka=1.12,kb=.88,shrink=.50,lay=0.):
    """stem out of the head, then the roll: heading n, turning to f, over and under"""
    n=nm(n); f=nm(f-n*np.dot(f,n)); N0=n.copy()
    if lay: s_=rng.choice([-1,1]); g_=nm(np.cross(n,f)*s_+f*rng.normal(0,.35)); n,f=nm(n*(1-lay)*1.1+f*lay*-.55+n*.15),g_; f=nm(f-n*np.dot(f,n))
    ax=np.cross(n,f); T=np.radians(deg); la=stem; lb=R*T*.80; s=np.linspace(0,1,SEG+1); u=s*(la+lb); sp=[]; P0=p-n*R
    ths=np.linspace(0,T,160); rr=R*(1-shrink*(ths/T)**1.4); hd=np.stack([np.cos(ths),np.sin(ths)],1); arc=np.vstack([[0,0],np.cumsum((hd[:-1]+hd[1:])/2*(rr[:-1]*np.diff(ths))[:,None],axis=0)]); al=np.r_[0,np.cumsum(rr[:-1]*np.diff(ths))]
    s2=np.concatenate([np.linspace(0,.18,4)[:-1],np.linspace(.18,1,SEG+1-3)]); q=np.where(s2<.18,(s2/.18-1)*la,(s2-.18)/.82*al[-1]); 
    for a in q: sp.append(P0+n*a if a<0 else P0+n*np.interp(a,al,arc[:,0])+f*np.interp(a,al,arc[:,1])+ax*drift*np.sin(np.clip(a/al[-1],0,1)*np.pi*.5)*R)
    sp=np.array(sp)
    if lay: sp=sp+(p-N0*R*.45-sp[4:].mean(0))
    w=W*np.where(s2<.28,.62+.38*np.sin(s2/.28*np.pi/2),1.)*np.clip(1-.90*np.clip((s2-.28)/.72,0,1)**1.25,0,1); V,N,Ta=ring(sp,ax,w,ka,kb); id_=rng.random(); r=np.repeat(s2,SIDE+1); g=teal*ss(.16,.52,r) if teal else 0*r
    L.append(dict(V=V,N=N,T=Ta,U=np.stack([np.tile(np.arange(SIDE+1)/SIDE,SEG+1)+np.floor(id_*64),np.repeat(np.r_[0,np.cumsum(np.linalg.norm(np.diff(sp,axis=0),axis=1))],SIDE+1)*60],1),C=np.stack([np.ones(len(V)),g,np.full(len(V),id_),np.clip(loose*ss(.0,1.,r),0,1)],1))); CUR.append((sp,w)); RAW.append((sp,w,ax,ka,kb,s2,teal,id_,loose))
def scatter(n,rmin,k,ok,tries=60000):
    P=[]
    for _ in range(tries):
        d=nm(rng.normal(size=3)); p=shell(d,k)
        if p[1]>low(p)+(1-k)*.0 and ok(p) and all(np.linalg.norm(p-q)>rmin for q in P): P.append(p)
        if len(P)>=n: break
    return P
def norm_at(p): return nm((p-C0)/AX**2)
def flow(p,n,j): v=nm((p-CROWN)*[1,.6,1]+np.array([.05,-.02,.03])*ss(-.10,.04,p[0])); v=v-n*np.dot(v,n); a=rng.normal(0,j); v=nm(v+1e-6); return v*np.cos(a)+np.cross(n,v)*np.sin(a)
tealp=lambda p:(.14+.74*ss(-.02,.055,p[0]))*ss(-.10,-.01,p[2])*ss(-.10,-.05,p[0])
# the outer layer
for p in scatter(106,.0232,1.,lambda p:True):
    n=norm_at(p); edge=ss(1.70,1.64,p[1]); R=rng.uniform(.0112,.0148)*(1-.20*edge); open_=rng.random()<.42; te=rng.random()<tealp(p); k=rng.uniform(-.004,.008)
    lock(p+n*k,n,flow(p,n,.55),R*(1.12 if open_ else 1),rng.uniform(.0084,.0104)*(1-.16*edge)*(.86 if open_ else 1.06),rng.uniform(190,235) if open_ else rng.uniform(265,330),rng.uniform(-.8,.8),rng.uniform(.75,1.) if te else 0,.024,rng.uniform(.6,1.),lay=rng.uniform(.55,.85) if rng.random()<.62 else 0)
for _ in range(30): # where a hole is left, one more
    ce=np.array([c[0][3:].mean(0) for c in CUR]); g=np.array([shell(d,.93) for d in nm(rng.normal(size=(1500,3)))]); g=np.array([q for q in g if q[1]>low(q)+.012]); dd=np.sqrt(((g[:,None]-ce[None])**2).sum(-1)).min(1); w_=dd*(1+.35*(g[:,2]>.0)); i=w_.argmax()
    if dd[i]<.0190: break
    p=C0+(g[i]-C0)/.93; n=norm_at(p); R=rng.uniform(.0110,.0140); lock(p,n,flow(p,n,.6),R,rng.uniform(.0084,.0102),rng.uniform(225,300),rng.uniform(-.7,.7),rng.uniform(.75,1.) if rng.random()<tealp(p) else 0,.024,.8,lay=rng.uniform(.5,.8) if rng.random()<.6 else 0)
print('filled up to',len(L)); no=len(L)
# the layer under it: fills, mostly dark
for p in scatter(14,.042,.86,lambda p:p[1]>1.63): n=norm_at(p); lock(p,n,flow(p,n,.9),rng.uniform(.012,.015),rng.uniform(.0100,.0120),rng.uniform(240,300),rng.uniform(-.6,.6),.7 if rng.random()<tealp(p)*.35 else 0,.022,.35)
# the fringe on his left: hooks that hang over the forehead, tips to the side (read off the picture)
for x,y,z,fx,fy,R,te in((-.030,1.672,.126,.2,-1,.0125,0),(-.006,1.664,.134,.5,-1,.013,0),(.020,1.655,.137,.7,-1,.0125,.0),(.030,1.640,.139,-.5,-1,.0120,1.),(.052,1.650,.134,.5,-1,.0135,0),(.066,1.626,.133,-.7,-1,.0135,1.),(.082,1.646,.121,.8,-1,.0135,.9),(.098,1.620,.112,.6,-1,.0125,1.),(-.056,1.676,.117,-.3,-1,.0125,0),(-.080,1.668,.100,-.6,-1,.0120,0),(.112,1.596,.090,.7,-1,.0115,1.),(.125,1.622,.074,.9,-1,.0125,.9),(.128,1.590,.058,.8,-1,.0110,.8)):
    p=np.array([x,y,z]); n=nm(norm_at(p)*[1,.4,.8]+[0,.85,0]); lock(p,n,np.array([fx*.8,fy*.6,.75]),R*1.02,.0078,rng.uniform(215,262),rng.uniform(-.5,.5),te,.022,.9)
# the edge over the forehead and the temple of the dark side: round locks that hide the hair line
for x,y,z,fx in((-.108,1.634,.066,-.8),(-.092,1.634,.092,-.5),(-.068,1.635,.115,-.2),(-.044,1.633,.130,.1),(-.018,1.629,.139,.3),(.008,1.630,.143,.3),(.034,1.630,.141,.3),(-.114,1.652,.045,-.9),(-.122,1.650,.015,-.8),(-.120,1.646,-.018,-.7),(-.112,1.640,-.052,-.6)): p=np.array([x,y+rng.uniform(-.004,.010),z]); n=nm(norm_at(p)+[0,.75*(z>.05)+.2,0]); lock(p,n,nm(np.array([fx+rng.normal(0,.5),-.6,.8*(z>.05)])),rng.uniform(.0102,.0135),rng.uniform(.0076,.0096),rng.uniform(225,300),rng.uniform(-.8,.8),0,.022,.7,lay=rng.uniform(.45,.8) if rng.random()<.55 else 0)
# two locks with a teal turn in the front of the dark side, like the picture
for x,y,z in((-.030,1.712,.131),(-.045,1.775,.055),(-.005,1.781,.060)): p=np.array([x,y,z]); n=norm_at(p); lock(p+n*.004,n,np.array([.9,-.5,.2]),.0150,.0088,222,.9,.95,.022,.9)
V=np.vstack([l['V'] for l in L]); N=np.vstack([l['N'] for l in L]); U=np.vstack([l['U'] for l in L]); T=np.vstack([l['T'] for l in L]); C=np.vstack([l['C'] for l in L]); I=np.vstack([IDX+i*(SEG+1)*(SIDE+1) for i in range(len(L))])
fn=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]); flip=(fn*N[I].mean(1)).sum(1).mean()<0; I=I[:,::-1] if flip else I
# the dark cap: no skin or sky between the locks
nu,nv=30,9; cv=[];cn=[];cf=[]
for j in range(nv+1):
    for i in range(nu+1):
        a=i/nu*2*np.pi; e=np.pi/2*(1-j/nv*1.02); d=np.array([np.cos(e)*np.cos(a),np.sin(e),np.cos(e)*np.sin(a)]); p=shell(d,.82); lo=low(p)-.002; p[1]=max(p[1],lo) if d[1]<.4 else p[1]; cv.append(p); cn.append(norm_at(p))
for j in range(nv):
    for i in range(nu): q=j*(nu+1)+i; cf+=[[q,q+1,q+nu+1],[q+1,q+nu+2,q+nu+1]]
cv,cn,cf=np.array(cv),np.array(cn),np.array(cf); f0=np.cross(cv[cf[:,1]]-cv[cf[:,0]],cv[cf[:,2]]-cv[cf[:,0]]); cf=cf[:,::-1] if (f0*cn[cf].mean(1)).sum(1).mean()<0 else cf; ct=nm(np.cross(cn,[.3,1,.2]))
cap=dict(V=cv,N=cn,T=ct,U=np.stack([np.tile(np.linspace(0,9,nu+1),nv+1),np.repeat(np.linspace(0,3,nv+1),nu+1)],1),C=np.tile([1.,0,.5,.0],(len(cv),1)),I=cf)
# loose hairs: thin bent lines out of the locks, widened by the page to one dot at least
W=[]; m=400; P=[];Tn=[];UV=[];Cc=[];F=[]
for k in range(m):
    sp,w=CUR[rng.integers(no)]; a=rng.integers(4,12); p=sp[a]; n=norm_at(p); t=nm(sp[a+1]-sp[a]); d=nm(n*rng.uniform(.5,1.2)+t*rng.normal(0,.6)+rng.normal(size=3)*.35); L_=rng.uniform(.010,.024); bend=nm(rng.normal(size=3)+t*1.2)*rng.uniform(.8,2.2); q=[p+n*w[a]*.6]; st=5
    for i in range(st): d=nm(d+bend/st*1.6); q.append(q[-1]+d*L_/st)
    q=np.array(q); tg=nm(np.gradient(q,axis=0)); b=len(P); te=float(rng.random()<tealp(p)*.8)
    for i in range(st+1):
        for s in(-1,1): P.append(q[i]); Tn.append(tg[i]); UV.append([s,i/st]); Cc.append([1.,te,rng.random(),.9])
    for i in range(st): r=b+2*i; F+=[[r,r+1,r+2],[r+1,r+3,r+2]]
wisp=dict(V=np.array(P),T=np.array(Tn),U=np.array(UV),C=np.array(Cc),I=np.array(F),N=np.tile([0,0,1.],(len(P),1)))
def coarse(seg,side):
    o=[[],[],[],[],[]]; F_=[]; n=0; k=np.round(np.linspace(0,SEG,seg+1)).astype(int); ix=np.array([[p,p+1,p+side+1] if q else [p+1,p+side+2,p+side+1] for i in range(seg) for j in range(side) for p in[i*(side+1)+j] for q in(1,0)]); ix=ix[:,::-1] if flip else ix
    for sp,w,ax,ka,kb,s2,teal,id_,loose in RAW:
        v,nn,t=ring(sp[k],ax,w[k]*1.04,ka,kb,side); r=np.repeat(s2[k],side+1); g=teal*ss(.16,.52,r) if teal else 0*r; al=np.r_[0,np.cumsum(np.linalg.norm(np.diff(sp,axis=0),axis=1))][k]
        for a,b in zip(o,(v,nn,t,np.stack([np.tile(np.arange(side+1)/side,seg+1)+np.floor(id_*64),np.repeat(al,side+1)*60],1),np.stack([0*r+1,g,0*r+id_,np.clip(loose*ss(0,1,r),0,1)],1))): a.append(b)
        F_.append(ix+n); n+=len(v)
    a,b,c,d,e=[np.vstack(q) for q in o]; return dict(V=a,N=b,T=c,U=d,C=e,I=np.vstack(F_))
mid,far=coarse(9,4),coarse(5,3); print('middle',len(mid['I']),'far',len(far['I']))
print('locks',len(L),'triangles',len(I),'cap',len(cf),'loose hairs',m,len(F),'box',V.min(0).round(3),V.max(0).round(3)); pickle.dump(dict(V=V,N=N,U=U,T=T,C=C,I=I,cap=cap,mid=mid,far=far,wisp=wisp,nl=len(L),SEG=SEG,SIDE=SIDE,CUR=CUR),open(sys.argv[1],'wb'))
