"""New Nova, STAR look (lane n36). m/base.glb -> m/star.glb. Forms fitted to her picture (fitface.py), eyes, lids, lashes, new face shapes, skin, hair (tail.py). Same skeleton, same names: every page that has her can take it.
order: face.make (lane n32, the old forms) -> D (the fit) -> eyes -> shapes -> finer skin mesh -> lashes -> paint -> hair -> write"""
import sys,os; W=os.environ.get('W','/dev/shm/w'); sys.path.insert(0,W+'/s'); os.chdir(W)
from g import *; import face as F0; from face import ss,G_,mix,rgb,vn,raster; from rr import *; from scipy.interpolate import RBFInterpolator,CubicSpline,PchipInterpolator as Pc; from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter as gf,distance_transform_edt,label
fit=np.load('m/fit.npz'); N=[str(n) for n in fit['N']]; X=fit['X']; Y=fit['Y']; q=fit['q']; YY=dict(zip(N,Y)); C0=np.array([0,1.17,0]); R_=rot(*q[:3])
def unproj(px,z):
    """a place in her picture -> (x,y,z) of the head, on the depth z"""
    a=(px[0]-q[4])/q[3]; b=-(px[1]-q[5])/q[3]; M=R_; A=M[:2,:2]; r=np.array([a,b])-M[:2,2]*z; s=np.linalg.solve(A,r); return np.array([s[0],s[1]+C0[1],z])
NECK=rgb(200,128,95)
EC=np.array([.0357,1.1768,.0502]); ER=.0238                                      # the new eyeball: smaller and rounder, two balls that do not touch
def field(face0):
    """the bend of the head: known points go where the picture has them, the back of the head and the neck stay"""
    x=X.copy(); y=Y.copy(); w=np.zeros(len(N))
    for i,n in enumerate(N):
        if n[:2]=='eo': y[i,2]=.0655; w[i]=0
        if n[:3]=='ear': y[i]=x[i]+(y[i]-x[i])*.55
        if n[:3]=='chC': y[i,1]=x[i,1]+(y[i,1]-x[i,1])*.80
        if n[:2] in('j2','j3','j4','j1'): y[i,1]=x[i,1]+(y[i,1]-x[i,1])*.72
    P=face0; k=((P[:,2]<-.012)&(np.abs(P[:,0])<.070)|(P[:,1]>1.232)|(P[:,1]<1.105)&(P[:,2]<.015)); A=P[k]; tr=[];
    for p in A:
        if all(np.linalg.norm(p-r)>.017 for r in tr): tr.append(p)
    A=np.array(tr); extra=np.array([[0,1.31,-.03],[.07,1.31,-.03],[-.07,1.31,-.03],[0,1.05,0],[.1,1.05,0],[-.1,1.05,0],[0,1.05,.08],[.16,1.2,-.08],[-.16,1.2,-.08],[0,1.2,-.14],[0,1.26,.085]]); A=np.vstack([A,extra])
    src=np.vstack([x,A]); d=np.vstack([y-x,np.zeros_like(A)]); f=RBFInterpolator(src,d,kernel='thin_plate_spline',smoothing=2e-6,degree=1)
    def D(p):
        p=np.asarray(p,float); o=p.copy(); far=(p[:,1]>1.0)&(p[:,1]<1.36)&(np.abs(p[:,0])<.14)&(p[:,2]>-.13); v=f(p[far]); fade=ss(1.055,1.100,p[far][:,1])*(1-ss(1.24,1.30,p[far][:,1]))*(1-ss(.095,.13,np.abs(p[far][:,0]))); o[far]+=v*fade[:,None]; return o
    return D
def bend(o,D):
    P=o['POSITION']; b=D(P); o['T']={n:D(P+t)-b for n,t in o['T'].items()}; o['POSITION']=b
# ---------- finer skin: every triangle of the front of the face becomes four, the new points lie on the round surface, not on the flat one
def finer(o,sel):
    P=o['POSITION']; I=o['I']; key=np.unique(np.round(P,6),axis=0,return_inverse=True)[1].ravel(); st=[None]+list(o['T']); mid={}; new=[]; pairs=[]; E=set()
    for t in I[sel]:
        for a,b in((0,1),(1,2),(2,0)): E.add(tuple(sorted((key[t[a]],key[t[b]]))))
    n0=len(P); FA=[]
    def m(a,b):
        k=(min(a,b),max(a,b))
        if k not in mid: mid[k]=n0+len(pairs); pairs.append(k)
        return mid[k]
    for t in I:
        a,b,c=t; e=[tuple(sorted((key[t[i]],key[t[(i+1)%3]]))) in E for i in range(3)]; s=sum(e)
        if s==0: FA.append((a,b,c))
        elif s==3: x,y,z=m(a,b),m(b,c),m(c,a); FA+=[(a,x,z),(x,b,y),(z,y,c),(x,y,z)]
        else:
            r=[(a,b,c),(b,c,a),(c,a,b)]
            if s==1: a,b,c=r[e.index(True)]; x=m(a,b); FA+=[(a,x,c),(x,b,c)]
            else: a,b,c=r[(e.index(False)+1)%3]; x,y=m(a,b),m(b,c); FA+=[(a,x,y),(x,b,y),(a,y,c)]
    pr=np.array(pairs); ph=.62
    def sub(Q):
        n=normals(Q,I); a,b=Q[pr[:,0]],Q[pr[:,1]]; na,nb=n[pr[:,0]],n[pr[:,1]]; h=(a+b)/2; pa=h-((h-a)*na).sum(1,keepdims=True)*na; pb=h-((h-b)*nb).sum(1,keepdims=True)*nb; k=ph*ss(.2,.7,(na*nb).sum(1))[:,None]; return np.vstack([Q,h*(1-k)+(pa+pb)/2*k])
    b=sub(P); r={'POSITION':b,'I':np.array(FA),'T':{n:sub(P+t)-b for n,t in o['T'].items()},'mat':o['mat']}
    for a in o:
        if a in r: continue
        v=o[a]; r[a]=np.vstack([v,v[pr[:,0]] if 'JOINTS' in a else (v[pr[:,0]]+v[pr[:,1]])/2])
    # joints: take the stronger list of the two ends, weights go with it
    if 'WEIGHTS_0' in o: r['WEIGHTS_0']=np.vstack([o['WEIGHTS_0'],o['WEIGHTS_0'][pr[:,0]]])
    return r
# ---------- shapes: a smile lifts the cheek and the lower lid; nose, dimple, press are new
def shapes(o,skin=True):
    P=o['POSITION']; T=o['T']; x,y,z=P.T; T['smileOpen']=T['smileOpen']*(1-.95*ss(1.138,1.168,y))[:,None]; T['mouthSmileLeft']=T['mouthSmileLeft']*(1-ss(1.142,1.168,y))[:,None]; T['mouthSmileRight']=T['mouthSmileRight']*(1-ss(1.142,1.168,y))[:,None]; fr=ss(.005,.045,z); Z0=np.zeros_like(P); mk=lambda:Z0.copy(); cor=YY['mcL']; base_c=np.array([.0225,1.1245])
    if skin:
        global CORN; i=np.argmin(np.linalg.norm(P+.92*T['smileOpen']-YY['mcL'],axis=1)); CORN=P[i].copy(); print('mouth corner at rest',(CORN*1000).round(1),'smile moves it',(T['mouthSmileLeft'][i]*1000).round(1))
    P[:,2]-=np.exp(-((x/.017)**4+((y-1.1255)/.0085)**2))*ss(.06,.072,z)*.0014      # lips a little less pushed out
    lift=np.exp(-(((np.abs(x)-CORN[0])/.0085)**2+((y-CORN[1])/.0065)**2))*ss(.05,.062,z)*ss(.004,.012,np.abs(x)); P[:,1]+=lift*.0011                      # at rest the corners look up a little
    for s,sg in(('Left',1),('Right',-1)):
        li=np.exp(-(((x*sg-CORN[0]-.001)/.0095)**2+((y-CORN[1])/.0075)**2))*ss(.045,.06,z)*(x*sg>0); T['mouthSmile'+s]+=np.stack([sg*li*.0022,li*.0052,-li*.0012],1)
        a=x*sg; ch=np.exp(-(((a-.0385)/.0165)**2+((y-1.1445)/.0160)**2))*fr; lo=np.exp(-(((a-.0355)/.017)**2+((y-1.1615)/.0062)**2))*fr*ss(1.1735,1.1680,y); t=mk(); t[:,1]+=ch*.0036+lo*.0012; t[:,0]+=sg*ch*.0016; t[:,2]+=ch*.0042+lo*.0008; fold=np.exp(-(((a-.0335-.35*(1.137-y))/.0032)**2+((y-1.1335)/.012)**2))*fr; t[:,2]-=fold*.0014
        T['cheekSquint'+s]=t if skin else mk()
        w=np.exp(-(((a-.0130)/.0052)**2+((y-1.1472)/.0065)**2))*ss(.05,.07,z); t=mk(); t[:,1]+=w*.0022; t[:,0]+=sg*w*.0012; T['noseSneer'+s]=t if skin else mk()
        d=np.exp(-(((a-.0255)/.0062)**2+((y-1.1262)/.0075)**2))*fr; t=mk(); t[:,2]-=d*.0032; t[:,0]+=sg*d*.0012; T['mouthDimple'+s]=t if skin else mk()
        l=np.exp(-(((y-1.1255)/.0085)**2))*ss(.05,.065,z)*(1-ss(.024,.034,a))*ss(-.006,.006,a); t=mk(); t[:,2]-=l*.0016; t[:,1]-=l*(y-1.1255)*.30; T['mouthPress'+s]=t if skin else mk()
        if skin:
            T['mouthSmile'+s]+=T['cheekSquint'+s]*.42; T['smileOpen']+=T['cheekSquint'+s]*.30
            # squint = the LOWER lid; the upper one only a little
            q_=T['eyeSquint'+s]; up=y>1.1800; q_[up]*=.25; T['eyeSquint'+s]=q_+np.stack([0*x,lo*.0032,0*x],1)
        else: q_=T['eyeSquint'+s]; q_[y>1.1800]*=.25
def graph(o):
    from scipy.sparse import coo_matrix; P=o['POSITION']; I=o['I']; key=np.unique(np.round(P,6),axis=0,return_inverse=True)[1].ravel(); n=key.max()+1; e=key[np.vstack([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]])]; A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); A.data[:]=1; return key,n,A,np.maximum(np.asarray(A.sum(1)).ravel(),1)
def smoothT(o,names,wt,it=8):
    """a face shape without folds: its movement is spread over the neighbours where wt says so"""
    key,n,A,dg=graph(o); w=np.zeros(n); w[key]=wt
    for k in names:
        q=np.zeros((n,3)); q[key]=o['T'][k]
        for _ in range(it): q+=(A@q/dg[:,None]-q)*w[:,None]*.6
        o['T'][k]=q[key]
def lidsclear(o):
    for n in('eyeBlinkLeft','eyeBlinkRight'):
        sg=1 if 'Left' in n else -1; c=EC*[sg,1,1]; t=o['T'][n]; mv=np.linalg.norm(t,axis=1)>.002; p=o['POSITION']+t; d=p-c; l=np.linalg.norm(d,axis=1); R=ER+.0012; k=mv&(l<R)&(d[:,2]>.003); t[k]+=d[k]*((R-l[k])/l[k])[:,None]
def restclear(o):
    P=o['POSITION']
    for sg in(1,-1):
        c=EC*[sg,1,1]; d=P-c; l=np.linalg.norm(d,axis=1); R=ER+.0005; k=(l<R)&(d[:,2]>.004); P[k]+=d[k]*((R-l[k])/l[k])[:,None]
def nowall(o):
    """the old wall behind the lids is cut away: since the face is slimmer it came through the skin beside the eye"""
    key,n,A,_=graph(o); P=o['POSITION']; Q=np.zeros((n,3)); Q[key]=P; J=key[o['I']]; from collections import Counter; E=Counter()
    for t in J:
        for a,b in((0,1),(1,2),(2,0)): E[tuple(sorted((t[a],t[b])))]+=1
    d=np.zeros(n,bool)
    for e,c in E.items():
        if c==1:
            for v in e:
                if abs(Q[v,0])>.0005 and 1.14<Q[v,1]<1.215 and Q[v,2]>.02: d[v]=True
    for _ in range(4): d=d|((A@d.astype(float))>0)
    o['I']=o['I'][~d[J].all(1)]; print('wall behind the lids',(d[J].all(1)).sum()); return clean(o)
def nose(o):
    """small, round, a little up: the flat triangle on the tip becomes a ball"""
    P=o['POSITION']; I=o['I']; key=np.unique(np.round(P,6),axis=0,return_inverse=True)[1].ravel(); n=key.max()+1; from scipy.sparse import coo_matrix; e=key[np.vstack([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]])]; A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); A.data[:]=1; dg=np.asarray(A.sum(1)).ravel(); Q=np.zeros((n,3)); Q[key]=P; ax=np.abs(Q[:,0]); w=np.exp(-((ax/.0105)**2+((Q[:,1]-1.1555)/.0085)**2))*ss(.080,.090,Q[:,2])
    for _ in range(7): Q+=(A@Q/dg[:,None]-Q)*w[:,None]*.55
    # give the ball back what the smoothing took
    w=np.exp(-((ax/.0085)**2+((Q[:,1]-1.1530)/.0070)**2))*ss(.075,.085,Q[:,2]); Q[:,2]+=w*.0022; Q[:,1]+=w*.0006; w2=ss(.0085,.013,ax)*np.exp(-((Q[:,1]-1.1480)/.0065)**2)*ss(.070,.082,Q[:,2])*(1-ss(.017,.022,ax)); Q[:,0]*=1-.07*w2; o['POSITION']=Q[key]
# ---------- the edge of the open eye, seen from the front: that is where the lashes grow
def rim(o,sg):
    K=9000; c=EC*[sg,1,1]; S=520; P=o['POSITION']; Q=np.stack([S/2+(P[:,0]-c[0])*K*sg,S/2-(P[:,1]-c[1])*K,P[:,2]*K],1); k=(np.abs(Q[o['I']][:,:,:2]-S/2).max((1,2))<S)&(P[o['I']][:,:,2].max(1)>.02); I=o['I'][k]; Z,T,B=zr(Q,I,S,S)
    yy,xx=np.mgrid[:S,:S]; dx=(xx+.5-S/2)/K; dy=-(yy+.5-S/2)/K; zb=c[2]+np.sqrt(np.maximum(ER**2-dx**2-dy**2,0)); op=(Z/K<zb)&(dx**2+dy**2<ER**2*.98); lb,_=label(op); op=lb==lb[S//2,S//2]; pts=[]
    cy,cx=np.argwhere(op).mean(0)
    for a in np.radians(np.arange(-180,180,2.)):
        r=np.arange(0,S/2-2,.5); u=(cx+r*np.cos(a)).astype(int).clip(0,S-1); v=(cy-r*np.sin(a)).astype(int).clip(0,S-1); i=np.argmin(op[v,u]) 
        while i<len(r)-1 and T[v[i],u[i]]<0: i+=1
        t=I[T[v[i],u[i]]]; b=B[v[i],u[i]][:,None]; pts.append(((P[t]*b).sum(0),{n:(m[t]*b).sum(0) for n,m in o['T'].items()},a))
    return pts,op.sum()/K**2*1e6
def lashes(face,parts):
    """a soft dark band that gets thicker to the outside, and full curved lashes in small bunches; tiny ones below. They hang on the lid: when it closes they turn down and stay visible"""
    V=[];I=[];TT={n:[] for n in face['T']}; rng=np.random.default_rng(8)
    for s,sg in(('Left',1),('Right',-1)):
        pts,_=rim(face,sg); P=np.array([p[0] for p in pts]); A=np.array([p[2] for p in pts]); MT={n:np.array([p[1][n] for p in pts]) for n in face['T']}; loc=P*[sg,1,1]
        inn=np.argmin(loc[:,0]+.35*np.abs(loc[:,1]-1.170)); out=np.argmax(loc[:,0]); 
        up=[i for i in range(len(P)) if A[i]>=0]; up=sorted(up,key=lambda i:-A[i]); dn=sorted([i for i in range(len(P)) if A[i]<0],key=lambda i:A[i])       # from the nose to the outside
        def line(ix):
            p=loc[ix]; k=np.r_[True,np.linalg.norm(np.diff(p,axis=0),axis=1)>2e-4]; ix=np.array(ix)[k]; p=gf(loc[ix],(1.3,0),mode='nearest'); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; L/=L[-1]; return CubicSpline(L,p),L,ix
        cu,Lu,iu=line(up); cd,Ld,id_=line(dn); c=EC
        def morph(t,L,ix,off,isup,tip=0.):
            r={}
            for n,m in MT.items():
                mm=np.array([np.interp(t,L,gf(m[ix,k],1.3,mode='nearest')) for k in range(3)])*[sg,1,1]
                if isup and n=='eyeBlink'+s: # closed: the lash points down and forward
                    mm=cd(np.interp(t,[0,.5,1],[.13,.53,.965]))+np.array([0,.0002,.0009])-cu(np.clip(t,0,1))      # the closed line = the edge of the lower lid: one clean curve from corner to corner
                    o2=np.array([off[0]*(1-.25*ss(.85,1.,t)),-abs(off[1])*.80*(1-.72*ss(.80,1.,t))+.0016,off[2]*.85+.0026]); mm=mm+(o2-off)
                if isup and n=='eyeWide'+s: mm=mm+np.array([0,.0002,-.0002])*tip
                r[n]=mm
            return r
        def add(p,off,t,L,ix,isup,tip=0.):
            V.append((p+off)*[sg,1,1]); mo=morph(t,L,ix,off,isup,tip); [TT[n].append(mo[n]*[sg,1,1]) for n in TT]
        def fr(cs,t): p=cs(t); d=cs(t,1); d/=np.linalg.norm(d); o=p-c; o/=np.linalg.norm(o); u=np.cross(o,d); u/=np.linalg.norm(u); u=u if (u[1]>0) else -u; return p,d,o,u      # along the lid, out of the eye, up from the lid
        def tri(f): I.extend([f] if sg>0 else [f[::-1]])
        # band
        n=34; ts=np.linspace(.04,1,n); th=np.interp(ts,[.04,.15,.45,.75,.93,1],[.0004,.0016,.0031,.0042,.0044,.0026]); b=len(V)
        for t,h in zip(ts,th):
            p,d,o,u=fr(cu,t)
            for w,k in((-.45,.0002),(.25,.0010),(1.,.0004)): add(p,u*h*w+o*k,t,Lu,iu,True)
        for i in range(n-1):
            for q_ in(0,1): a=b+i*3+q_; tri((a,a+3,a+4)); tri((a,a+4,a+1))
        # upper lashes, in bunches of three
        m=31
        for i in range(m):
            t=.10+.90*((i+.5*(i%3==1)*.35)/(m-1))**.86; t=min(t,.998); p,d,o,u=fr(cu,t); ln=np.interp(t,[0,.2,.5,.8,1],[.0011,.0019,.0037,.0074,.0082])*(1 if i%3==1 else .80)*rng.uniform(.93,1.05); lean=np.interp(t,[0,.3,.6,.85,1],[-.10,.25,.62,1.0,1.45])+(i%3-1)*-.10; wd=np.interp(t,[0,.4,1],[.00040,.00066,.00078]); h0=np.interp(t,ts,th)*.35; b=len(V); sg_=5
            for j in range(sg_+1):
                k=j/sg_; f=o*(.62*k-.10*k*k)+u*(.42*k+.55*k*k)+d*lean*(.62*k+.18*k*k); off=u*h0+o*.0006+f*ln; ww=wd*(1-k**1.7)
                if j<sg_:
                    for e in(-1,1): add(p,off+d*ww*e,t,Lu,iu,True,k)
                else: add(p,off,t,Lu,iu,True,k)
            for j in range(sg_-1): a=b+2*j; tri((a,a+1,a+3)); tri((a,a+3,a+2))
            a=b+2*(sg_-1); tri((a,a+1,a+2))
        # lower: a thin warm line at the outside and a few short ones
        for i in range(5):
            t=.70+.27*i/4; p,d,o,u=fr(cd,t); ln=.0019*np.interp(i,[0,2,4],[.8,1,.9]); b=len(V); off=o*.0005
            for e in(-1,1): add(p,off+d*.00026*e,t,Ld,id_,False)
            add(p,off+(-u*.75+o*.5+d*.45)*ln,t,Ld,id_,False); tri((b,b+2,b+1))
    V=np.array(V); I=np.array(I); n0=len(parts['POSITION']); u=parts['TEXCOORD_0'].round(3); la=np.abs(u[:,0]-.935)<.004; keep=~la[parts['I']].any(1); src=np.where(la)[0][0]; r={}
    for a in parts:
        if a=='I': r[a]=np.vstack([parts[a][keep],I+n0])
        elif a=='T': r[a]={n:np.vstack([t,np.array(TT[n]) if n in TT else np.zeros_like(V)]) for n,t in parts[a].items()}
        elif a=='mat': r[a]=parts[a]
        elif a=='POSITION': r[a]=np.vstack([parts[a],V])
        else: r[a]=np.vstack([parts[a],np.repeat(parts[a][src:src+1],len(V),0)])
    # closed: every lash lies on the skin, never under it
    K=6000; S=1000; 
    for s,sg in(('Left',1),('Right',-1)):
        c=EC*[sg,1,1]; Fq=face['POSITION']+face['T']['eyeBlink'+s]; Q=np.stack([S/2+(Fq[:,0]-c[0])*K,S/2-(Fq[:,1]-c[1])*K,Fq[:,2]*K],1); k=(np.abs(Q[face['I']][:,:,:2]-S/2).max((1,2))<S)&(Fq[face['I']][:,:,2].max(1)>.02); Z,_,_=zr(Q,face['I'][k],S,S); Z=gf(np.maximum(Z/K,.03),2.); v=r['POSITION'][n0:]+r['T']['eyeBlink'+s][n0:]; mine=v[:,0]*sg>0; u=(S/2+(v[:,0]-c[0])*K).astype(int).clip(0,S-1); w=(S/2-(v[:,1]-c[1])*K).astype(int).clip(0,S-1); d=Z[w,u]+.0016-v[:,2]; d=np.where(mine&(d>0)&(d<.02),d,0); r['T']['eyeBlink'+s][n0:,2]+=d; print('lash lift',(d*1000).max().round(1))
    print('lashes',len(I)); return clean(r)
def clean(o):
    us=np.unique(o['I']); re=np.full(len(o['POSITION']),-1); re[us]=np.arange(len(us)); return {a:(re[o[a]] if a=='I' else {n:t[us] for n,t in o[a].items()} if a=='T' else o[a] if a=='mat' else o[a][us]) for a in o}
def eyes(g):
    o=g.get('Eyes'); J=json.load(open('m/pose.json')); P=[];Nn=[];I=[];Wj=[];UV=[]; na,nr=30,13; nb=0
    for s,sg in(('LeftEye',1),('RightEye',-1)):
        i=(o['POSITION'][:,0]*sg).argmax(); j=np.repeat(o['JOINTS_0'][i][o['WEIGHTS_0'][i].argmax()],4); n=[(0,0,1.)]
        for i in range(1,nr+1): t=np.radians(86)*(i/nr); n+=[(np.sin(t)*np.cos(a),np.sin(t)*np.sin(a),np.cos(t)) for a in np.arange(na)*2*np.pi/na]
        n=np.array(n); P.append(EC*[sg,1,1]+n*ER); Nn.append(n); Wj.append(np.tile(j,(len(n),1))); UV.append(np.tile([.5*(1+sg),.5],(len(n),1))); f=[(0,1+i,1+(i+1)%na) for i in range(na)]
        for i in range(nr-1):
            for k in range(na): a,a2=1+i*na+k,1+i*na+(k+1)%na; f+=[(a,a+na,a2+na),(a,a2+na,a2)]
        I.append(np.array(f)+nb); nb+=len(n)
    w=np.zeros((nb,4)); w[:,0]=1; return dict(POSITION=np.vstack(P),NORMAL=np.vstack(Nn),TEXCOORD_0=np.vstack(UV),JOINTS_0=np.vstack(Wj),WEIGHTS_0=w,I=np.vstack(I),T={},mat=o['mat'])
def movebones(g,new):
    """bones go to new places; the skin and the turns stay as they were bound. new = {name: place}, parents first"""
    sk=g.j['skins'][0]; ib=g.acc(sk['inverseBindMatrices']).copy(); nm=[g.j['nodes'][k]['name'] for k in sk['joints']]; B={n:np.linalg.inv(ib[i].reshape(4,4).T) for i,n in enumerate(nm)}; par={g.j['nodes'][c]['name']:n['name'] for n in g.j['nodes'] for c in n.get('children',[])}; pos={n:B[n][:3,3].copy() for n in nm}
    old=dict(pos); pos.update({k:np.array(v,float) for k,v in new.items()})
    for i,n in enumerate(nm):
        if n in new or par.get(n) in new:
            r=B[par[n]][:3,:3]; r=r/np.linalg.norm(r,axis=0); g.j['nodes'][sk['joints'][i]]['translation']=(r.T@(pos[n]-pos[par[n]])).tolist()
        if n in new: d=pos[n]-old[n]; T=np.eye(4); T[:3,3]=-d; ib[i]=(ib[i].reshape(4,4).T@T).T.ravel()
    g.over[sk['inverseBindMatrices']]=ib.astype(np.float32); g.over_p=pos
def moveeyes(g): movebones(g,{'LeftEye':EC,'RightEye':EC*[-1,1,1]})
# ---------- skin
def LIDM(o,idx,bar,m,S):
    a=np.zeros((S,S)); w=ss(.0012,.006,np.linalg.norm(o['T']['eyeBlinkLeft'],axis=1)+np.linalg.norm(o['T']['eyeBlinkRight'],axis=1)); a[m]=(w[o['I'][idx[m]]]*bar[m]).sum(1); return gf(a,2.)
def paint(o,p0,uv0,old,part,S=2048):
    """o = face as it is now; p0 = the same points before the fit (the old lip picture is found there)"""
    idx,bar=raster(o['TEXCOORD_0'].astype(np.float64),o['I'],S); m=idx>=0; I=o['I'][idx[m]]; b=bar[m][:,:,None]; at=lambda a:(a[I]*b).sum(1); r=at(o['POSITION']); r0=at(p0); sp=F0.sample(old,at(uv0)); ou=at(uv0); x,y,z=r.T; ax=np.abs(x); v0=(1.1796-r0[:,1])/.069; a0=np.abs(r0[:,0])/.069; fr=ss(.0,.045,z); mm=.001
    def soft(k,sig): a=np.zeros((S,S)); a[m]=k; w=gf(m.astype(float),sig); return (gf(a,sig)/np.maximum(w,1e-3))[m]
    G2=lambda cx,cy,sx,sy,p=2:np.exp(-(np.abs((ax-cx)/sx)**p+np.abs((y-cy)/sy)**p))*fr
    ins=(ou[:,1]<.27)&(ou[:,0]>.36)&(ou[:,0]<.64); scal=soft(((sp[:,0]<.78)&(sp[:,0]-sp[:,2]<.36)&(sp[:,0]-sp[:,1]>.30)&((v0<-.75)|(z<.02))&~ins)*1.,3)
    q3=np.c_[x+z*.4,y+z*.3]; n1,n2,n3=vn(q3*48,1),vn(q3*170,2),vn(q3*700,3); c=np.tile(rgb(242,184,150),(len(r),1)); c*=1+.018*n1[:,None]*[.4,1,1.2]+.012*n2[:,None]*[.3,1,1.1]+.007*n3[:,None]
    c=mix(c,rgb(250,206,174),G2(0,1.228,.036,.024)*.62); c=mix(c,rgb(246,196,160),G2(0,1.172,.0050,.016)*.40)                                       # light forehead and bridge
    c=mix(c,rgb(232,160,124),fr*np.clip(ss(.050,.068,ax)*.55+ss(1.112,1.096,y)*.35,0,1)*.6)
    bc=unproj((368,398),.066); bl=np.abs(unproj((968,560),.066)); bx,by=(abs(bc[0])+bl[0])/2,(bc[1]+bl[1])/2                                          # blush where the picture has it: big, soft, a little uneven
    k=np.exp(-(((ax-bx)/.0190)**2+((y-by)/.0132)**2))*fr; c=mix(c,rgb(226,104,92),np.clip(k*(.70+.16*n1+.05*n2),0,1)*.90); c=mix(c,rgb(228,112,92),np.exp(-((ax/.0095)**2+((y-1.1525)/.0072)**2))*ss(.07,.09,z)*.34); c=mix(c,rgb(228,124,102),np.exp(-((ax/.030)**2+((y-1.158)/.0070)**2))*fr*.18)
    c=mix(c,rgb(238,138,116),((ax>.070)&(z<.03)&(y>1.12)&(y<1.20))*.50)                                                                              # ears
    # lids: warm shade in the fold, a light edge at the rim
    ec=np.hypot(ax-EC[0],y-EC[1]); up=ss(1.172,1.186,y); c=mix(c,rgb(206,128,104),np.exp(-((ec-.0215)/.0042)**2)*up*fr*.26); c=mix(c,rgb(214,138,112),np.exp(-((ec-.0172)/.0030)**2)*up*fr*.18); c=mix(c,rgb(226,142,118),np.exp(-((ec-.0205)/.0030)**2)*(1-up)*fr*.30); c=mix(c,rgb(224,154,124),np.exp(-(((ax-.0125)/.0055)**2+((y-1.186)/.0105)**2))*fr*.42)
    hd=HAIRTREE.query(r,distance_upper_bound=.03)[0]; hd=np.where(np.isfinite(hd),hd,.03); c=mix(c,rgb(208,128,98),soft(1-ss(.002,.014,hd),5)*fr*(y>1.172)*.55)
    # nostrils, wing line, shade under nose and lip
    for px,sx in(((576,502),-1),((664,527),1)):
        n_=unproj(px,.088); nx=.0072*sx; ny=1.1450; c=mix(c,rgb(128,50,42),np.exp(-(((x-nx)/.0027)**2+((y-ny+.25*(np.abs(x)-.0072))/.00125)**2))*(z>.05)*.88)
    c=mix(c,rgb(212,128,104),np.exp(-(((ax-.0142)/.0015)**2+((y-1.1480)/.0032)**2))*(z>.05)*.42); c=mix(c,rgb(224,146,118),np.exp(-((ax/.011)**2+((y-1.1395)/.0019)**2))*fr*.35)
    # freckles: few, two sizes, most of them hardly there
    rng=np.random.default_rng(21); fk=np.zeros(len(r)); sel=np.where((fr>.6)&(y>1.135)&(y<1.170)&(ax<.062)&(np.hypot(ax-EC[0],y-EC[1])>.0185))[0]; tr=cKDTree(np.c_[x,y][sel]); done=[]
    for i in range(300):
        s_=rng.choice([-1,1]); near=rng.random()<.72; fx=s_*abs(rng.normal(.036,.0095)) if near else rng.normal(0,.0095); fy=(1.1545+rng.normal(0,.0042)) if near else 1.1585+rng.normal(0,.0045)
        if abs(fx)>.056 or any(np.hypot(fx-a,fy-b_)<.0026 for a,b_ in done): continue
        done.append((fx,fy)); big=rng.random()<.30; rad=rng.uniform(.00058,.00078) if big else rng.uniform(.00034,.00050); al=rng.uniform(.52,.74) if big else rng.uniform(.32,.56); k=sel[tr.query_ball_point([fx,fy],rad*2.4)]
        if len(k): fk[k]=np.maximum(fk[k],np.exp(-(np.hypot((x[k]-fx)*1.0,(y[k]-fy)*1.12)/rad)**2.2)*al)
        if len(done)>88: break
    c=mix(c,rgb(186,94,62),fk)
    # lips
    rg=sp[:,0]-sp[:,1]; near=(a0<.55)&(v0>.55)&(v0<.98)&(z>.05)&~ins; lip=soft(ss(.27,.40,rg)*near*(sp[:,2]<.62),2.6); lm=.715; cr=vn(np.c_[x*2600,y*260],4); L=np.where((v0<lm)[:,None],rgb(188,76,74),rgb(224,106,98))*(1+.04*cr[:,None]); L=mix(L,rgb(250,178,160),G_(v0,.79,.026)*G_(a0,0,.19)*.55); L=mix(L,rgb(150,54,56),G_(v0,lm,.012)*.5); lk=np.clip(lip*2.0,0,1); c=mix(c,L,lk*.92)
    # brows: soft single hairs, thick in the middle, thin at the end, a soft front
    BR=[(836,171,19),(870,167,23),(915,166,24.5),(965,171,23.5),(1015,186,19.5),(1060,214,13.5),(1092,250,8),(1112,292,3)]; B3=np.array([unproj((a,b_),.070) for a,b_,_ in BR]); B3[:,0]=np.abs(B3[:,0]); hh=np.array([h for *_,h in BR])/q[3]; Lb=np.r_[0,np.cumsum(np.linalg.norm(np.diff(B3[:,:2],axis=0),axis=1))]; csb=CubicSpline(Lb,B3[:,:2]); tt=np.linspace(0,Lb[-1],240); bp=csb(tt); bd=csb(tt,1); bd/=np.linalg.norm(bd,axis=1,keepdims=True); hs=Pc(Lb,hh)(tt); tb=cKDTree(bp); near=np.where((y>1.185)&(y<1.225)&(z>.02))[0]; d,i=tb.query(np.c_[ax,y][near]); e=np.c_[ax,y][near]-bp[i]; sd=e[:,0]*-bd[i,1]+e[:,1]*bd[i,0]; al=tt[i]+(e*bd[i]).sum(1); u=sd/hs[i]; fall=np.where(np.abs(u)<6,u,6)
    lean=np.interp(al/Lb[-1],[0,.25,.6,1],[1.25,.62,.18,-.05]); s1=vn(np.c_[(al-sd*lean)*2300,(al+sd)*150],7); s2=vn(np.c_[(al-sd*lean*1.1)*4200,sd*300],8); st=.6*s1+.4*s2; end=ss(-.0012,.0030,al+.0011*st)*(1-ss(Lb[-1]-.002,Lb[-1]+.0004,al)); k=(1-ss(.52,1.12,np.abs(u)+.26*st))*end; bm=np.zeros(len(r)); bm[near]=k; bs=np.zeros(len(r)); bs[near]=st; bm=soft(bm,.55); c=mix(c,rgb(106,56,58)*(1+.26*bs[:,None]),bm*np.where(bs>-.2,.93,.80)); print('brow',B3.round(4).tolist()[0],B3.round(4).tolist()[-1])
    nk=np.clip(ss(1.128,1.116,y)*ss(.052,.034,z),0,1); info_n=np.zeros((S,S)); info_n[m]=nk
    np.save('m/brow.npy',np.c_[bp,hs])
    c=mix(c,NECK,np.clip(ss(.030,.004,z)*ss(1.150,1.128,y)+ss(1.122,1.108,y)*ss(.060,.034,z),0,1))
    ny=at(o['NORMAL'].astype(float))[:,1]; c=mix(c,rgb(214,138,106),np.clip(ss(.45,.98,-ny)*(y<1.13)*.5,0,1)); scal=scal*ss(1.128,1.140,y+.0015*n2); scal=np.maximum(scal,soft(((z<.050)&(y>1.196)&(ax>.058)|(y>1.245))*1.,9)); c=mix(c,rgb(132,32,68),np.clip(scal*1.2,0,1)*.97); c=np.where(ins[:,None],rgb(84,20,24)*np.ones((len(r),1))*(.7+.6*sp[:,:1]),c)
    im=np.zeros((S,S,3)); im[m]=c; gl=np.zeros((S,S)); gl[m]=lk; ii=distance_transform_edt(~m,return_distances=False,return_indices=True); return im[ii[0],ii[1]],dict(m=m,lid=np.maximum(LIDM(o,idx,bar,m,S),1.25*gf(info_n,2.)),lip=gl[ii[0],ii[1]])
def build():
    global HAIRTREE; g=G('m/base.glb'); HAIRTREE=cKDTree(g.get('Hair')['POSITION']); M,TX=F0.make(g); Fc=M['Face']; Pt=M['FaceParts']; D=field(Fc['POSITION']+sum(v*Fc['T'][k] for k,v in {'smileOpen':.92,'eyeSquintLeft':.3,'eyeSquintRight':.3}.items()))
    p0=Fc['POSITION'].copy(); uv0=g.get('Face')['TEXCOORD_0'].astype(float); Fc['_P0']=p0; Fc['_U0']=uv0
    bend(Fc,D); bend(Pt,D); Fc=nowall(Fc); restclear(Fc); nose(Fc); shapes(Fc); shapes(Pt,False); lidsclear(Fc); P_=Fc['POSITION']; ck=np.exp(-(((np.abs(P_[:,0])-.040)/.020)**2+((P_[:,1]-1.150)/.015)**2))*ss(.03,.05,P_[:,2])*(1-ss(1.164,1.169,P_[:,1])); smoothT(Fc,['smileOpen','mouthSmileLeft','mouthSmileRight','cheekSquintLeft','cheekSquintRight'],np.clip(ck*1.6,0,1),9); Fc['NORMAL']=normals(Fc['POSITION'],Fc['I'])
    ec_=np.hypot(np.abs(P_[:,0])-EC[0],P_[:,1]-EC[1]); smoothT(Fc,['eyeBlinkLeft','eyeBlinkRight'],ss(.0172,.0205,ec_)*ss(1.160,1.170,P_[:,1])*ss(.0,.03,P_[:,2]),14)
    c=Fc['POSITION'][Fc['I']].mean(1); seen=~((c[:,2]<-.012)&(c[:,1]>1.212)&(np.abs(c[:,0])<.074)|(c[:,1]>1.262)); Fc['I']=Fc['I'][seen]; Fc=clean(Fc); c=c[seen]; Fc=finer(Fc,(c[:,2]>.016)&(c[:,1]<1.236)&(c[:,1]>1.092)&~((np.abs(c[:,0])<.030)&(c[:,2]<.060)&(c[:,1]<1.15))); restclear(Fc); lidsclear(Fc); Fc['NORMAL']=normals(Fc['POSITION'],Fc['I']); p0=Fc.pop('_P0'); uv0=Fc.pop('_U0')
    # jaw and neck take one light where they meet
    Nk=M['Neck']; Nk['NORMAL']=normals(Nk['POSITION'],Nk['I']); d,i=cKDTree(Nk['POSITION']).query(Fc['POSITION'],k=4); w=1/(d+.001); nn=(Nk['NORMAL'][i]*w[...,None]).sum(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True); k=(1-ss(.004,.016,d[:,0]))*ss(1.140,1.118,Fc['POSITION'][:,1]); Fc['NORMAL']=Fc['NORMAL']*(1-k)[:,None]+nn*k[:,None]; Fc['NORMAL']/=np.linalg.norm(Fc['NORMAL'],axis=1,keepdims=True); print('jaw and neck',(k>.5).sum())
    Pt=lashes(Fc,Pt); M['Eyes']=eyes(g); moveeyes(g); tex,info=paint(Fc,p0,uv0,g.tex('skin_color'),Pt); kk=int(.985*2048); tex[kk:,kk:]=NECK; TX={'skin_color':tex}; M['Face']=Fc; M['FaceParts']=Pt; Pt['NORMAL']=normals(Pt['POSITION'],Pt['I'])
    import tail; M['Hair']=tail.build(g,Fc,D)
    F0.HAIRTREE=HAIRTREE; dressup(g,M,TX); return g,M,TX,info
def dressup(g,M,TX):
    """clothes and small things as lane n32 made them (scrunchie, pins, bracelets, cloth colours)"""
    Q=g.get('Trousers'); il=islands(Q['POSITION'],Q['I']); sc=[i for i in np.unique(il) if Q['POSITION'][il==i][:,1].min()>1.22]; k=np.isin(il,sc); m=Q['POSITION'][k].mean(0); Q['POSITION'][k]=m+(Q['POSITION'][k]-m)*1.20; M['Trousers']=Q
    Jk=g.get('Jacket'); JP=Jk['POSITION']; fz=lambda x,y:np.sort(JP[(np.hypot(JP[:,0]-x,JP[:,1]-y)<.012)&(JP[:,2]>0)][:,2])[-3:].mean()
    for grp in((26,31,32,34),(28,),(35,)):
        k=np.isin(il,grp); m=Q['POSITION'][k].mean(0); n=m+[-.002,0,0]; n[2]+=fz(n[0],n[1])-fz(m[0],m[1])+.002; d=(Q['POSITION'][k]-m)*1.12; a=-.62; ca,sa=np.cos(a),np.sin(a); d=np.stack([d[:,0]*ca-d[:,2]*sa,d[:,1],d[:,0]*sa+d[:,2]*ca],1); Q['POSITION'][k]=n+d+np.array([-.0035,0,.0065])
    for sd in(1,-1):
        br=sorted([i for i in np.unique(il) if abs(Q['POSITION'][il==i][:,0].mean()*sd-.40)<.045 and .2<Q['POSITION'][il==i][:,1].mean()], key=lambda i:Q['POSITION'][il==i][:,0].mean()*sd)
        for n,i in enumerate(br): Q['TEXCOORD_0'][il==i]=[.9935,(.905,.925,.945)[n%3]]
    import cloth; TX.update(cloth.run(g))
if __name__=='__main__':
    g,M,TX,info=build()
    if os.path.exists('m/ao_skin.npy') and '--ao' in sys.argv:
        a=np.load('m/ao_skin.npy'); a=gf(a,2.2); a=np.asarray(Image.fromarray((np.clip(a,0,1)*65535).astype(np.uint16)).resize((2048,2048),3)).astype(float)/65535; a=np.clip(a/.93,0,1); T=TX['skin_color']; k=(1-ss(.0,1.,a**.9))[...,None]*np.where(info['lip']>.5,.45,1.)[...,None]*np.clip(1-.80*info['lid'],0,1)[...,None]; T=T*(1-k*np.array([.42,.62,.66])); kk=int(.985*2048); T[kk:,kk:]=NECK; TX['skin_color']=T
        h=np.load('m/ao_hair.npy'); C=M['Hair']['COLOR_0']; nf=C[:,2]<.5
        if len(h)==len(C): C[nf,0]=np.clip(C[nf,0]*.35+.65*ss(.12,.95,h[nf])*(.35+.65*C[nf,0]),0,1)
    for n in('Face','FaceParts'): o=M[n]; o['TN']={k:(normals(o['POSITION']+t,o['I'])-o['NORMAL'])*(np.abs(t).max()>1e-6) for k,t in o['T'].items()}
    write(g,'m/star.glb',M,TX); Image.fromarray((np.clip(TX['skin_color'],0,1)*255).astype(np.uint8)).save('out/skin.png'); print({k:len(v['I']) for k,v in M.items()},'all',sum(len(v['I']) for v in M.values())+11820+3042); np.save('m/skin.npy',TX['skin_color'].astype(np.float32))
