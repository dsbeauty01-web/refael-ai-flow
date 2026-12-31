"""Rio's curls, new (n39): round tubes rolled into C and S with round soft ends, big ones in three layers with air and dark between, a fluffy outline of small thin rolls and single hairs, wider and hanging lower on his left; teal only on part of the front and his left, with dark roots.
PYTHONPATH=bpy python3 curls.py raw.glb OUTDIR [seed]    raw.glb = unpack.mjs of rio-star.glb. Writes OUTDIR/hair_{Hair,HairMid,HairFar,Wisps}.npz -> build.mjs puts them into the model. Space: the model's own, divided by .72.
Colour of a point: r = light that reaches it (rays), g = teal, b = own number of the lock, a = how loose it swings."""
import sys,os,numpy as np; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../riohd')); from g import G
raw,OUT=sys.argv[1:3]; rng=np.random.default_rng(int(sys.argv[3]) if len(sys.argv)>3 else 11); nm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1)); PI=np.pi
C0=np.array([.016,1.664,.016]); AX=np.array([.138,.116,.144]); LEFT=nm(np.array([.80,.30,.52]))
def grow(d): return 1+.17*ss(-.1,.95,d@LEFT)-.05*ss(.2,1.,d@nm(np.array([-1.,.1,-.2])))          # his left side is fuller
def shell(d,k=1.): return C0+d*AX*k*np.asarray(grow(d))[...,None]
def nrm(p): return nm((p-C0)/AX**2)
def low(p): x,z=p[0],p[2]; return 1.640-.050*ss(.02,.12,x)*ss(-.09,.05,z)-.036*ss(-.0,-.10,z)+.006*ss(.09,.13,z)*(1-ss(.0,.06,x))
def tealp(p,k): return (.015+1.0*ss(.062,.084,p[0]+.24*p[2]-.02))*ss(-.03,.045,p[2]+.30*p[0])*(.12 if k<.95 else 1.)
RAW=[]
def lock(root,mid,ax,R,W,turns,pitch,teal,loose,small=False,s_curve=False,start=None):
    """a roll whose middle lies at `mid`, turning round `ax`; it leaves the head at `root`. turns in rounds. The tube stays thick and closes in a round end"""
    ax=nm(ax); u=mid-root; u=nm(u-ax*np.dot(ax,u)) if np.linalg.norm(u-ax*np.dot(ax,u))>1e-5 else nm(np.cross(ax,[.3,1,.2])); v=np.cross(ax,u); n=26; a0=PI+.5 if start is None else start; th=np.linspace(0,turns*2*PI,n); dr=rng.choice([-1,1]); rr=R*(1-.50*(th/(2*PI))**1.25); 
    P=np.stack([mid+(u*np.cos(a0+dr*t)+v*np.sin(a0+dr*t))*r+ax*pitch*R*(t/(2*PI)-.35) for t,r in zip(th,rr)])
    if s_curve:                                       # the second half turns the other way: an S
        h=n//2; c=P[h]*2-mid; tn=nm(P[h]-P[h-1]); P2=[P[h]]; ang=0; rad=nm(P[h]-c)
        for i in range(1,n-h): ang+=th[1]*1.0; q=rad*np.cos(-dr*ang)+np.cross(ax,rad)*np.sin(-dr*ang); P2.append(c+q*np.linalg.norm(P[h]-c)*(1-.30*i/(n-h))+ax*pitch*R*.02*i)
        P=np.vstack([P[:h],P2])
    k=6; st=np.linspace(0,1,k,endpoint=False)[:,None]; t0=nm(P[1]-P[0]); L_=np.linalg.norm(P[0]-root); b1=root+nrm(root)*L_*.45; b2=P[0]-t0*L_*.45; stem=(1-st)**3*root+3*(1-st)**2*st*b1+3*(1-st)*st**2*b2+st**3*P[0]; sp=np.vstack([stem,P])
    al=np.r_[0,np.cumsum(np.linalg.norm(np.diff(sp,axis=0),axis=1))]; RAW.append(dict(sp=sp,al=al,W=W,ax=ax,teal=teal,id=rng.random(),loose=loose,small=small,ls=al[k]))
def tube(q,seg,side,fat=1.):
    sp,al,W=q['sp'],q['al'],q['W']; L=al[-1]; cap=min(.30*L,1.15*W); m=max(2,seg//5); s=np.r_[np.linspace(0,L-cap,seg+1-m),L-cap+cap*np.sin(np.linspace(0,1,m+1)[1:]*PI/2)*.999]; P=np.stack([np.interp(s,al,sp[:,c]) for c in range(3)],1)
    if seg>6: P[1:-1]=P[1:-1]*.6+(P[:-2]+P[2:])*.2 if False else P[1:-1]
    x=s/L; w=W*(.60+.46*ss(0,.28,x))*(1-.76*ss(.30,1,x)**1.1)*(1-.35*x if q['small'] else 1); e=np.clip((s-(L-cap))/cap,0,1); w=w*np.sqrt(np.clip(1-e**2,.0004,1))*fat; tg=nm(np.gradient(P,axis=0)); a0=q['ax']; V=[];N=[];T=[];an=np.arange(side+1)/side*2*PI; dw=np.gradient(w)/np.maximum(np.gradient(s),1e-5)
    for i in range(seg+1): a=nm(a0-tg[i]*(a0@tg[i])); b=np.cross(tg[i],a); d=np.outer(np.cos(an),a)*1.0+np.outer(np.sin(an),b); V.append(P[i]+d*w[i]); N.append(nm(d-tg[i]*np.clip(dw[i],-6,1.))); T.append(np.tile(tg[i],(side+1,1)))
    r=np.repeat(x,side+1); g=q['teal']*ss(.20,.80,r); C=np.stack([np.ones(len(r)),g,np.full(len(r),q['id']),np.clip(q['loose']*ss(.0,.9,r),0,1)],1); U=np.stack([np.tile(np.arange(side+1)/side,seg+1)+np.floor(q['id']*64),np.repeat(s,side+1)*60],1)
    I=np.array([[p,p+1,p+side+1] if k else [p+1,p+side+2,p+side+1] for i in range(seg) for j in range(side) for p in[i*(side+1)+j] for k in(1,0)]); return np.vstack(V),np.vstack(N),np.vstack(T),U,C,I
def scatter(n,rmin,k,ok=lambda p:True,tries=40000):
    P=[]
    for _ in range(tries):
        d=nm(rng.normal(size=3)); p=shell(d,k)
        if p[1]>low(p) and ok(p) and all(np.linalg.norm(p-q)>rmin for q in P): P.append(p)
        if len(P)>=n: break
    return P
GP=nm(rng.normal(size=(64,3))); GV=nm(rng.normal(size=(64,3))); GS=rng.choice([-1,1],64)      # neighbours turn the same way: bunches of three to five
def roll(p,k,R,W,turns,j=.6,flat=None,**o):
    """the axis of a roll leans between "out of the head" (it lies there as a C one can look into) and "along the head" (it stands up as a loop)"""
    n=nrm(p); g=int(np.argmax(GP@nm((p-C0)/AX))); t=nm(np.cross(n,nm(GV[g]+rng.normal(size=3)*.25))); f=rng.uniform(.25,.95) if flat is None else flat; ax=nm(n*f*GS[g]+t*np.sqrt(1-f*f)+rng.normal(size=3)*.1); root=C0+(p-C0)*(.80 if k>.95 else .74)+rng.normal(size=3)*.004; lock(root,p,ax,R,W,turns,rng.uniform(-.55,.55),rng.uniform(.8,1.) if rng.random()<tealp(p,k) else 0,**o)
def layers(N,Z):
    # under layer: big and dark
    for p in scatter(int(36*N),.040*Z,.86): roll(p,.86,Z*rng.uniform(.0135,.0165),Z*rng.uniform(.0092,.0108),rng.uniform(.8,1.1),loose=.35)
    # the main layer: what makes him him
    for p in scatter(int(76*N),.0290*Z,1.0): e=ss(1.70,1.63,p[1]); big=rng.random(); R=Z*(.0162+.0062*big)*(1-.12*e); roll(p+nrm(p)*rng.uniform(-.004,.006),1.,R,R*rng.uniform(.48,.56),rng.uniform(.95,1.30),loose=.75,s_curve=rng.random()<.10)
    # the outer layer stands off: bumps and air in the outline
    for p in scatter(int(40*N),.043*Z,1.125,lambda p:p[1]>low(p)+.018): R=Z*rng.uniform(.0130,.0172); roll(p,1.1,R,R*rng.uniform(.48,.57),rng.uniform(.85,1.15),flat=rng.uniform(.05,.6),loose=1.)
    # the front edge falls over the forehead, lower to his left
    for row,(y0,z0,m,R0) in enumerate(((1.672,.138,round(10*min(1,N*1.15)),.0150),(1.655,.147,round(11*min(1,N*1.15)),.0140),(1.640,.150,round(8*min(1,N*1.15)),.0125))):
        for i in range(m):
            a=(i+.5*(row%2)+rng.uniform(-.2,.2))/(m-1); x=-.098+.226*a
            if row==2 and x<-.035: continue
            z=z0*np.sqrt(max(.06,1-(abs(x-.012)/.150)**2.4)); y=y0-.042*ss(.03,.125,x)+rng.uniform(-.004,.004); p=np.array([x,y,z]); n=nrm(p); R=Z*R0*rng.uniform(.78,1.22); te=rng.random()<.03+.62*ss(.025,.095,x); ax=nm(np.array([rng.uniform(-1.1,1.1),rng.uniform(-.8,.8),1.])*[1,1,rng.choice([-1,1])]+n*.2); lock(np.array([x*.92,y+.024,z-.020]),p,ax,R,R*rng.uniform(.60,.70),rng.uniform(.78,1.05),rng.uniform(-.4,.4),rng.uniform(.8,1.) if te else 0,.85)
    # his left side: a full bunch beside the brow
    for x,y,z in((.118,1.612,.100),(.137,1.628,.078),(.146,1.606,.062),(.130,1.590,.084),(.150,1.632,.040),(.147,1.604,.028)): p=np.array([x,y,z])+rng.normal(size=3)*.002; R=Z*rng.uniform(.0125,.0150); lock(np.array([x*.86,y+.020,z*.86]),p,nm(nrm(p)+rng.normal(size=3)*.45),R,R*.58,rng.uniform(.75,1.),rng.uniform(-.4,.4),1. if rng.random()<.85 else 0,.9)
    # the lower edge round the back and his right side
    for row,(yy,m) in enumerate(((1.640,round(17*min(1,N*1.1))),(1.662,round(15*min(1,N*1.1))))):
        for i in range(m):
            a=np.radians(np.interp(i+.5*(row%2)+rng.uniform(-.2,.2),[0,m-1],[-206,6])); d=np.array([np.cos(a),0,np.sin(a)]); hh=(yy-C0[1])/AX[1]; r=np.sqrt(max(.1,1-hh*hh)); y=yy-.030*ss(0,-1,d[2])+rng.uniform(-.004,.004); p=np.array([C0[0]+AX[0]*r*d[0]*.98,y,C0[2]+AX[2]*r*d[2]*.98]); R=Z*rng.uniform(.0110,.0140); te=p[0]>.07 and p[2]>-.03 and rng.random()<.5; lock(p*[.93,1,.93]+[0,.018,0],p,nm(nrm(p)*rng.choice([-1,1])+rng.normal(size=3)*.5),R,R*.60,rng.uniform(.7,.95),rng.uniform(-.4,.4),.9 if te else 0,.7)
    # two teal turns in the dark front, as in his picture
    for x,y,z,s in((-.022,1.716,.150,1),(-.050,1.782,.066,0),(.004,1.792,.050,0)): p=np.array([x,y,z]); lock(p*[1,1,.9]-nrm(p)*.02,p+nrm(p)*.006,nm(nrm(p)+[.1,.1,.2]),.0168,.0088,.85,.3,1.,.9,s_curve=bool(s))
    big=len(RAW)
    # fluff: small thin rolls that stick out all round
    for p in scatter(int(34*N),.034*Z,1.13,lambda p:p[1]>low(p)+.014): R=rng.uniform(.0085,.0120); roll(p+nrm(p)*rng.uniform(-.006,.006),1.1,R,R*rng.uniform(.36,.48),rng.uniform(.70,1.0),flat=rng.uniform(.0,.6),loose=1.,small=True)
    return big
big=layers(1.,1.)
print('locks',big,'fluff',len(RAW)-big)
def build(seg,side,sseg,sside,fat=1.,fluff=True):
    o=[[] for _ in range(6)]; n=0
    for q in RAW:
        if q['small'] and not fluff: continue
        t=tube(q,sseg,sside,fat) if q['small'] else tube(q,seg,side,fat)
        for a,b in zip(o[:5],t[:5]): a.append(b)
        o[5].append(t[5]+n); n+=len(t[0])
    r=[np.vstack(a) for a in o]; I=r[5]; V,N=r[0],r[1]; fn=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]); r[5]=I[:,::-1] if (fn*N[I].mean(1)).sum(1).mean()<0 else I; return r
# the dark cap under them
nu,nv=30,9; cv=[];cn=[];cf=[]
for j in range(nv+1):
    for i in range(nu+1):
        a=i/nu*2*PI; e=PI/2*(1-j/nv*1.02); d=np.array([np.cos(e)*np.cos(a),np.sin(e),np.cos(e)*np.sin(a)]); p=C0+d*AX*.84; p[1]=max(p[1],low(p)+.004) if d[1]<.4 else p[1]; cv.append(p); cn.append(nrm(p))
for j in range(nv):
    for i in range(nu): q=j*(nu+1)+i; cf+=[[q,q+1,q+nu+1],[q+1,q+nu+2,q+nu+1]]
cv,cn,cf=np.array(cv),np.array(cn),np.array(cf); f0=np.cross(cv[cf[:,1]]-cv[cf[:,0]],cv[cf[:,2]]-cv[cf[:,0]]); cf=cf[:,::-1] if (f0*cn[cf].mean(1)).sum(1).mean()<0 else cf; cap=[cv,cn,nm(np.cross(cn,[.3,1,.2])),np.stack([np.tile(np.linspace(0,9,nu+1),nv+1),np.repeat(np.linspace(0,3,nv+1),nu+1)],1),np.tile([.05,0,.5,.0],(len(cv),1)),cf]
A=build(18,8,15,6)
# light that reaches a point: rays to the open air over the locks and the head
import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector
hd=G(raw).get('Face'); hp,hi=hd['POSITION']/.72,hd['I']; V=np.vstack([A[0],cv,hp]); F=np.vstack([A[5],cf+len(A[0]),hi+len(A[0])+len(cv)]); T=BVHTree.FromPolygons([Vector(v) for v in V],[tuple(int(x) for x in f) for f in F]); m=40; k=np.arange(m)+.5; ph=PI*(1+5**.5)*k; z=1-k/m; D=np.stack([np.sqrt(1-z*z)*np.cos(ph),np.sqrt(1-z*z)*np.sin(ph),z],1); SKY=nm(np.array([-.15,.86,.42])); KEY=nm(np.array([-.40,.80,.52]))
def light(P,N):
    o=np.zeros(len(P))
    for i,(p,n) in enumerate(zip(P,N)):
        t=nm(np.cross(n,[.3,.9,.1] if abs(n[1])<.9 else [1,0,0])); b=np.cross(n,t); s=0;w=0
        for d in D[:,0:1]*t+D[:,1:2]*b+D[:,2:3]*n:
            q=.35+.65*max(0,d@SKY); w+=q; h=T.ray_cast(Vector(p+n*.0012),Vector(d),.10); s+=q*(1. if h[0] is None else min(1,(h[3]/.10)**1.6)*.75)
        o[i]=s/w
    return o
ao=light(A[0],A[1]); np.save('/dev/shm/w/tmp/hao.npy',ao); print('light of the locks',np.percentile(ao,[5,25,50,75,95]).round(2)); r_=np.clip((ao-.04)/.66,0,1)**1.15; A[4][:,0]=r_; from scipy.spatial import cKDTree; KT=None
def put(n,r):
    if n!='Wisps': keep=(r[4][:,0][r[5]]>.004).any(1)|(r[5]>=len(r[0])-len(cv)).all(1) if n!='X' else 0; r[5]=r[5][keep]; u=np.unique(r[5]); m=np.full(len(r[0]),-1); m[u]=np.arange(len(u)); r=[a[u] for a in r[:5]]+[m[r[5]]]
    np.savez(f'{OUT}/hair_{n}.npz',P=(r[0]*.72).astype('f4'),N=nm(r[1]).astype('f4'),T=nm(r[2]).astype('f4'),U=r[3].astype('f4'),C=np.clip(r[4],0,1).astype('f4'),I=r[5].astype('u4')); print(n,len(r[0]),'points',len(r[5]),'triangles')
join=lambda a,b:[np.vstack([x,y+(len(a[0]) if i==5 else 0)]) for i,(x,y) in enumerate(zip(a,b))]
put('Hair',join(A,cap))
NEAR=list(RAW); RAW.clear(); print('for the distance:',layers(.80,1.12),'locks'); B=build(14,6,8,4,1.10); V=np.vstack([B[0],cv,hp]); F=np.vstack([B[5],cf+len(B[0]),hi+len(B[0])+len(cv)]); T=BVHTree.FromPolygons([Vector(v) for v in V],[tuple(int(x) for x in f) for f in F]); bo=np.clip((light(B[0],B[1])+.03)/.62,0,1)**.95; B[4][:,0]=bo; KB=cKDTree(B[0]+B[1]*.004); put('HairMid',join(B,cap)); B2=build(6,4,4,3,1.12,False); d,i=KB.query(B2[0]+B2[1]*.004,k=3); B2[4][:,0]=bo[i].mean(1); put('HairFar',join(B2,cap)); RAW[:]=NEAR
# single hairs
P=[];Tn=[];U=[];C=[];F=[];NN=[]; M=[q for q in RAW]
for _ in range(5200):
    q=M[rng.integers(len(M))]; sp=q['sp']; a=rng.integers(len(sp)//2,len(sp)-1); p=sp[a]; n=nrm(p)
    if ((p-C0)/(AX*grow(nm(p-C0))))@((p-C0)/(AX*grow(nm(p-C0))))<.9: continue
    t=nm(sp[a+1]-sp[a]); d=nm(n*rng.uniform(.4,1.2)+t*rng.normal(0,.9)+rng.normal(size=3)*.3); L=rng.uniform(.010,.030); b=nm(np.cross(d,rng.normal(size=3)))*rng.uniform(1.2,4.2); st=4; w=[p+n*q['W']*.6]
    for i in range(st): d=nm(d+b/st+np.cross(b,d)*.12); w.append(w[-1]+d*L/st)
    w=np.array(w); tg=nm(np.gradient(w,axis=0)); k=len(P); te=float(q['teal']>.3)*.9
    for i in range(st+1):
        for s in(-1,1): P.append(w[i]); NN.append(n); Tn.append(tg[i]); U.append([s,i/st]); C.append([1.,te,rng.random() if i==0 and s<0 else C[-1][2] if len(C)>k else .5,.95])
    for i in range(st): r=k+2*i; F+=[[r,r+1,r+2],[r+1,r+3,r+2]]
put('Wisps',[np.array(P),np.array(NN),np.array(Tn),np.array(U),np.array(C),np.array(F)])
