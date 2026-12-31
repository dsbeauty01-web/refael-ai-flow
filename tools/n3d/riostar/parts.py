"""Third step: finer mesh where the eye looks (ears, lids, lips, nose, jaw), eyeballs, lashes, brows, ambient shade. python3 parts.py rio.glb head.pkl OUT.pkl"""
import sys,os,pickle; H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H,os.path.join(H,'../riohd')]
from g import *; from rr import *; import marks as K; from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter as gf
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1)); nm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12); M=np.array([-1.,1,1])
src=G(sys.argv[1]); D=pickle.load(open(sys.argv[2],'rb')); F=src.get('Face'); isl=D['isl']; head=isl==0; base,T,EC,BR=D['base'],D['T'],D['EC'],D['BR']; eyec=lambda s:EC*np.array([s,1,1]); cam=Cam(*D['cam'])
def pick(m,*mats):
    ix=np.where(m)[0]; re=-np.ones(len(m),int); re[ix]=np.arange(len(ix)); I=re[F['I']]; I=I[(I>=0).all(1)]; return dict(POSITION=base[ix],TEXCOORD_0=F['TEXCOORD_0'][ix].astype(float),I=I,T={k:v[ix] for k,v in T.items()},W=(F['JOINTS_0'][ix],F['WEIGHTS_0'][ix]))
sk=pick(head)
# ---------------------------------------------------------------- finer: cut the chosen triangles in four with curved middles, neighbours follow without cracks
def finer(d,want):
    P,I=d['POSITION'],d['I']; _,inv=np.unique(np.round(P,6),axis=0,return_inverse=True); inv=inv.ravel(); W=inv[I]; key=lambda a,b:(min(a,b),max(a,b)); cut=set()
    for t in np.where(want)[0]:
        for a,b in((0,1),(1,2),(2,0)): cut.add(key(W[t,a],W[t,b]))
    for _ in range(3):
        for t in range(len(I)):
            e=[key(W[t,a],W[t,b]) in cut for a,b in((0,1),(1,2),(2,0))]
            if sum(e)==2: [cut.add(key(W[t,a],W[t,b])) for a,b in((0,1),(1,2),(2,0))]
    new={}; pa=[]; f=[]; n=len(P)
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in new: new[k]=n+len(pa); pa.append(k)
        return new[k]
    for t in range(len(I)):
        i=I[t]; e=[key(W[t,a],W[t,b]) in cut for a,b in((0,1),(1,2),(2,0))]
        if sum(e)==3 or sum(e)==2:
            a,b,c=i; x,y,z=mid(a,b),mid(b,c),mid(c,a); f+=[[a,x,z],[x,b,y],[z,y,c],[x,y,z]]
        elif sum(e)==1: j=e.index(True); a,b,c=i[j],i[(j+1)%3],i[(j+2)%3]; m=mid(a,b); f+=[[a,m,c],[m,b,c]]
        else: f.append(list(i))
    pa=np.array(pa)
    def pos(Q): N=normals(Q,I); a,b=Q[pa[:,0]],Q[pa[:,1]]; e=b-a; na,nb=N[pa[:,0]],N[pa[:,1]]; k=(na*nb).sum(1,keepdims=True); c=((nb*e).sum(1,keepdims=True)*nb-(na*e).sum(1,keepdims=True)*na)/8; c=np.clip(c,-.12*np.linalg.norm(e,axis=1,keepdims=True),.12*np.linalg.norm(e,axis=1,keepdims=True)); return np.vstack([Q,(a+b)/2+c*(k>.3)])
    lin=lambda v:np.concatenate([v,(v[pa[:,0]].astype(float)+v[pa[:,1]])/2]); B=pos(P); J,Wt=d['W']; o=dict(POSITION=B,TEXCOORD_0=lin(d['TEXCOORD_0']),I=np.array(f),T={k:pos(P+v)-B for k,v in d['T'].items()})
    Jn,Wn=[J],[Wt]; j2=np.zeros((len(pa),4),J.dtype); w2=np.zeros((len(pa),4))
    for r,(a,b) in enumerate(pa):
        q={}; 
        for s in(a,b):
            for j_,w_ in zip(J[s],Wt[s]): q[j_]=q.get(j_,0)+w_/2
        q=sorted(q.items(),key=lambda x:-x[1])[:4]; s=sum(v for _,v in q); 
        for c,(j_,w_) in enumerate(q): j2[r,c]=j_; w2[r,c]=w_/s
    o['W']=(np.vstack([J,j2]),np.vstack([Wt,w2])); return o
c=sk['POSITION'][sk['I']].mean(1); ax=np.abs(c[:,0]); dE=np.minimum(*[np.linalg.norm(c-eyec(s),axis=1) for s in(1,-1)]); y,z=c[:,1],c[:,2]
want=((ax>.098)&(y>1.40)&(y<1.57)&(z<.045)&(z>-.09))|((dE<BR+.012)&(z>.055))|((ax<.050)&(y>1.418)&(y<1.512)&(z>.085))|((y<1.44)&(y>1.375)&(z>.02)&(ax<.10))
e=np.linalg.norm(sk['POSITION'][sk['I'][:,0]]-sk['POSITION'][sk['I'][:,1]],axis=1); e=np.maximum(e,np.linalg.norm(sk['POSITION'][sk['I'][:,2]]-sk['POSITION'][sk['I'][:,1]],axis=1)); want&=e>np.where(dE<BR+.012,.0056,.0072)
sk=finer(sk,want); print('face',len(c),'->',len(sk['I']))
P=sk['POSITION']; I=sk['I']
def outk(q):
    for s in(1,-1): d=q-eyec(s); l=np.linalg.norm(d,axis=1); k=(l<BR+D['GAP'])&(d[:,2]>-.004)&(np.hypot(d[:,0],d[:,1])<.046); q[k]+=d[k]*((BR+D['GAP']-l[k])/l[k])[:,None]
    return q
P=outk(P.copy()); sk['T']={k:outk(sk['POSITION']+v)-P for k,v in sk['T'].items()}; sk['POSITION']=P; TT=sk['T']; KEYS=list(TT)
from mouth import newmouth; sk,CURV=newmouth(sk,F,T,base,head,cam); P,I,TT=sk['POSITION'],sk['I'],sk['T']
# ---------------------------------------------------------------- lashes: one thick soft band with volume on the rim of the upper lid
def lashes(s):
    ids=[i for i in D['RIM'][s][0]]; tr=cKDTree(P).query(base[ids])[1]; X=P[tr]; u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))]; n=26; v=np.linspace(0,u[-1],n); at=lambda V:np.stack([np.interp(v,u,V[tr][:,k]) for k in range(3)],1)
    sm=lambda V:gf(V,(2.0,0),mode='nearest'); C=sm(at(P)); q=(C-eyec(s)); t=v/u[-1]; o=nm(q*[1,1,0]); up=nm(o*.75+[0,.30,.55]); dn=nm(np.stack([o[:,0]*.35,-.75+0*t,.75+0*t],1)); L=.0040*(.10+.90*ss(1.,.62,t))*(.35+.65*ss(.0,.16,t)); out=nm(q)
    rows=((-.40,.0006),(-.02,.0022),(.45,.0026),(1.,.0016)); V=[];U=[];Tb={k:[] for k in KEYS}; bl='eyeBlink'+('Left' if s>0 else 'Right')
    lo=base[D['RIM'][s][1]]; u2=np.r_[0,np.cumsum(np.linalg.norm(np.diff(lo,axis=0),axis=1))]; LO=sm(np.stack([np.interp(t*u2[-1],u2,lo[:,k]) for k in range(3)],1)); LO=np.stack([gf(LO[:,k],3.2,mode='nearest') for k in range(3)],1); LO=eyec(s)+nm(LO-eyec(s))*(BR+.0022)
    ext=np.zeros((n,3)); ext[:,0]=s*.0008*ss(.13,0,t); ext[:,1]=.0006*ss(.13,0,t)
    for h,b in rows:
        V.append(C+up*(L*h)[:,None]+out*b+ext); U.append(np.stack([2+t,np.full(n,(h+.42)/1.42)],1))
        for k in KEYS:
            C2=LO if k==bl else sm(at(P+TT[k])); d=C2-C
            if k==bl: d=C2-C+(dn-up)*(L*h)[:,None]+(nm(C2-eyec(s))-out)*b
            Tb[k].append(d)
    # a liner that lies on the lid itself: the line stays thick while the lashes turn over
    tan=lambda Z:nm(np.tile([0,1.,0],(n,1))-nm(Z-eyec(s))*nm(Z-eyec(s))[:,1:2]); w2=.0026*(.18+.82*ss(1.,.66,t))*(.5+.5*ss(0,.12,t))
    for h_,b in((-.15,.0009),(1.,.0014)):
        V.append(C+nm(o*.8+tan(C)*.3)*(w2*h_)[:,None]+out*b+ext*.6); U.append(np.stack([2+t,np.full(n,.30 if h_<0 else .62)],1))
        for k in KEYS:
            C2=LO if k==bl else sm(at(P+TT[k])); d=C2-C
            if k==bl: d=C2-C+tan(C2)*(w2*h_)[:,None]-nm(o*.8+tan(C)*.3)*(w2*h_)[:,None]
            Tb[k].append(d)
    f=[]
    for j in(0,1,2,4):
        for i in range(n-1): a=j*n+i; f+=[[a,a+1,a+n],[a+1,a+n+1,a+n]]
    f=np.array(f); V=np.vstack(V); fn=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]).sum(0); f=f if fn[2]>0 else f[:,::-1]; return dict(POSITION=V,TEXCOORD_0=np.vstack(U),I=f,T={k:np.vstack(v) for k,v in Tb.items()},NORMAL=np.tile([0,0,1.],(len(V),1)))
# ---------------------------------------------------------------- brows: from the picture onto the skin, the same for both sides when the face is at rest
QT=P+TT['smirk']; idx,bar,zb=rast(cam.proj(QT),I,cam.W,cam.H,False)
from scipy.ndimage import distance_transform_edt
near=distance_transform_edt(idx<0,return_distances=False,return_indices=True)
def cast(px):
    x=np.clip(px[:,0].astype(int),0,cam.W-1); y=np.clip(px[:,1].astype(int),0,cam.H-1); a,b=near[0][y,x],near[1][y,x]; return I[idx[a,b]],bar[a,b]
def rs(L,n): s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; u=np.linspace(0,s[-1],n); return np.stack([np.interp(u,s,L[:,k]) for k in(0,1)],1)
nu,nv=28,7
def grid(b): t,o=rs(b['top'],nu),rs(b['bot'],nu); return np.vstack([t+(o-t)*j/(nv-1) for j in range(nv)])
def on(V,l): return (V[l[0]]*l[1][...,None]).sum(1)
lR,lL=cast(grid(K.BROW_R)),cast(grid(K.BROW_L)); NR,NL=on(P,lR),on(P,lL)*M; B=.62*NR+.38*NL; g_=B.reshape(nv,nu,3); s_=np.linspace(0,1,nu)
B=np.stack([gf(g_[...,k],(0,.9),mode='nearest') for k in range(3)],-1); B[...,1]-=.0042*ss(.35,1,s_)[None]; B=B.reshape(-1,3); kt=cKDTree(P[(P[:,2]>.0)]); ix=np.where(P[:,2]>.0)[0]; N=normals(P,I)
def brow(s):
    Q=B*[-s,1,1] ; tgt=(NR if s<0 else NL*M); d,i=kt.query(Q,k=4); i=ix[i]; w=1/(d+1e-4)**2; w/=w.sum(1,keepdims=True); no=nm((N[i]*w[...,None]).sum(1)); pl=(P[i]*w[...,None]).sum(1); Q=Q-no*((Q-pl)*no).sum(1,keepdims=True); c=np.repeat(np.linspace(1,-1,nv),nu); t=np.tile(s_,nv); lift=.0010+.0030*(1-c*c)*(.55+.45*np.sin(np.pi*np.clip(t*.9+.05,0,1))); V=Q+no*lift[:,None]
    Td={k:(TT[k][i]*w[...,None]).sum(1)*(1.15 if 'brow' in k else 1) for k in KEYS}; Td['smirk']=Td['smirk']+(tgt-Q)*(.96*(ss(.0,.60,t) if s>0 else 1+0*t))[:,None]
    # the brows smile too: the worried inner ends come down, the bow goes up a little
    inn_=ss(.45,1.,t)[:,None]
    for k in('browInnerUp','browOuterUpLeft','browOuterUpRight'): Td[k]=Td[k]+no*np.minimum(1,np.linalg.norm(Td[k],axis=1)/.004)[:,None]*.0022      # they ride on the skin, they do not sink into it
    for k,am in(('smileOpen',1.),('smile',.6)): Td[k]=Td[k]+am*np.stack([0*t,.0030*(1-inn_[:,0])-.0030*inn_[:,0],0*t],1)
    f=[]
    for j in range(nv-1):
        for a in range(nu-1): p=j*nu+a; f+=[[p,p+1,p+nu],[p+1,p+nu+1,p+nu]]
    f=np.array(f); fn=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]).sum(0); f=f if fn[2]>0 else f[:,::-1]; return dict(POSITION=V,TEXCOORD_0=np.stack([1-t,(c+1)/2],1),I=f,T=Td,NORMAL=nm(no+np.stack([0*c,c*.55,0*c],1)))
def join(L):
    off=0; I=[]
    for d in L: I.append(d['I']+off); off+=len(d['POSITION'])
    return {k:(np.vstack(I) if k=='I' else {n:np.vstack([d['T'][n] for d in L]) for n in KEYS} if k=='T' else np.concatenate([d[k] for d in L])) for k in L[0]}
bro=join([brow(1),brow(-1),lashes(1),lashes(-1)])
def ball(s):
    c=eyec(s); nu,nv=32,12; v=[c+[0,0,BR]];n=[[0,0,1]];f=[]
    for j in range(1,nv+1):
        a=j/nv*np.pi*.55
        for i in range(nu): b=i/nu*2*np.pi; d=np.array([np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)]); v.append(c+d*BR); n.append(d)
    for i in range(nu): f.append([0,1+i,1+(i+1)%nu])
    for j in range(nv-1):
        for i in range(nu): a=1+j*nu+i;b=1+j*nu+(i+1)%nu; f+=[[a,a+nu,b],[b,a+nu,b+nu]]
    return dict(POSITION=np.array(v),NORMAL=np.array(n,float),TEXCOORD_0=np.tile([1. if s>0 else 0,0],(len(v),1)),I=np.array(f))
e1,e2=ball(1),ball(-1); eyes={k:(np.vstack([e1['I'],e2['I']+len(e1['POSITION'])]) if k=='I' else np.concatenate([e1[k],e2[k]])) for k in e1}
mo=pick(np.isin(isl,[k for k in range(33) if k not in(0,1,23)])); mi=isl[np.isin(isl,[k for k in range(33) if k not in(0,1,23)])]; te=~np.isin(mi,[2,3,10]); low=(np.abs(F['T']['jawOpen']).max(1)>.002)[np.isin(isl,[k for k in range(33) if k not in(0,1,23)])]; mo['COLOR_0']=np.stack([te*1.,(mi==10)*1.,low*1.,np.ones(len(mi))],1)
from mouth import newteeth; newteeth(mo,te,low,CURV)
print({k:len(v['I']) for k,v in dict(face=sk,brows=bro,eyes=eyes,mouth=mo).items()}); pickle.dump(dict(face=sk,brows=bro,eyes=eyes,mouth=mo),open(sys.argv[3],'wb'))
