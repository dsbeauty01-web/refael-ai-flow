"""A new mouth with clean loops: rings from the cheek to the lip line, over the lip, round its edge and into a dark mouth. Every shape is given by five smooth lines (ring on the cheek, lip lines above and below, lip edges above and below);
the lines of the old mesh are only averaged, the smile lines are the ones read off the target picture (marks.py)."""
import numpy as np, marks as K
from g import normals
from scipy.ndimage import gaussian_filter1d as g1
from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1)); nm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12); M=np.array([-1.,1,1])
NC=33; TT_=np.linspace(-1,1,NC); MW=.0345; CY=1.4490; A,BU,BL=.058,.0245,.0320
def rs(L,n): s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; u=np.linspace(0,s[-1],n); return np.stack([np.interp(u,s,L[:,k]) for k in range(L.shape[1])],1)
def newmouth(sk,F,Told,base,head,cam):
    P,I,T=sk['POSITION'],sk['I'],sk['T']; KEYS=list(T); fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); Fr=I[fn[:,2]>0]
    def look(x,y):
        a,b,c=(P[Fr[:,k]] for k in range(3)); d=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1])+1e-15; w0=((b[:,1]-c[:,1])*(x-c[:,0])+(c[:,0]-b[:,0])*(y-c[:,1]))/d; w1=((c[:,1]-a[:,1])*(x-c[:,0])+(a[:,0]-c[:,0])*(y-c[:,1]))/d; w=np.stack([w0,w1,1-w0-w1],1); ok=(w>-.01).all(1); z=(w*np.stack([a[:,2],b[:,2],c[:,2]],1)).sum(1); z[~ok]=-9; t=z.argmax(); return Fr[t],w[t]
    th=np.pi*(1-(TT_+1)/2); ring=[(A*np.cos(a),CY+BU*np.sin(a)**.8) for a in th]+[(A*np.cos(a),CY-BL*np.sin(a)**.8) for a in th[1:-1]]
    line=[(MW*t,CY+.0098-.0085*t*t) for t in TT_]+[(MW*t,CY-.0112+.0100*t*t) for t in TT_[1:-1]]
    lk=lambda L:[look(*q) for q in L]; at=lambda l,V:np.array([(V[i]*w[:,None]).sum(0) for i,w in l]); LB,LO=lk(ring),lk(line); jaw=np.abs(T['jawOpen']).max(1); jr=jaw/jaw.max()
    # ring order: 0..NC-1 upper left to right, NC.. lower left to right (without corners). closed order for smoothing:
    N=2*NC-2; order=np.r_[np.arange(NC),np.arange(N-1,NC-1,-1)]; back=np.argsort(order); sm=lambda V,s:g1(V[order],s,axis=0,mode='wrap')[back]
    def edge(V,up): # average of the old lip edge, column by column
        o=[]; g=(jr<.34) if up else (jr>.34)
        for t in TT_: d=((P[:,0]-t*MW)/.0036)**2+((P[:,1]-1.4508)/.0030)**2; w=np.exp(-d)*g*(P[:,2]>.09)*np.exp(-((P[:,2]-ZF(t))/.006)**2)+1e-12*(d<9); o.append((V*w[:,None]).sum(0)/w.sum())
        return g1(np.array(o),1.6,axis=0,mode='nearest')
    zt=np.array([P[(np.abs(P[:,0]-t*MW)<.003)&(np.abs(P[:,1]-1.4508)<.006)][:,2].max() for t in TT_]); zt=np.polyval(np.polyfit(TT_,.5*(zt+zt[::-1]),4),TT_)-.0022; ZF=lambda t:np.interp(t,TT_,zt)
    R0=dict(B=at(LB,P),O=sm(at(LO,P),.8)); e0=np.stack([MW*TT_,CY+.0014-.0010*TT_**2+.0004*np.cos(TT_*np.pi*2),zt],1); R0['U']=e0-[0,.0005,0]; R0['L']=e0+[0,.0005,0]; c=[0,-1]
    for k in('U','L'): R0[k][c]=e0[c]
    R0['O'][[0,NC-1]]=e0[c]+[[-.0012,0,-.0004],[.0012,0,-.0004]]
    cur={}
    for k in KEYS:
        d=dict(B=at(LB,T[k]),O=sm(at(LO,T[k]),1.6),U=edge(T[k],1),L=edge(T[k],0))
        for a in(0,NC-1): v=.5*(d['U'][a]+d['L'][a]); d['U'][a]=d['L'][a]=d['O'][a]=v
        cur[k]={q:R0[q]+d[q] for q in d}
    def GAPL(S): # lip lines never cross the edges
        o=S['O']; o[1:NC-1,1]=np.maximum(o[1:NC-1,1],S['U'][1:-1,1]+.0012); o[NC:,1]=np.minimum(o[NC:,1],S['L'][1:-1,1]-.0012); o[0]=.5*(S['U'][0]+S['L'][0])+[-.0026,-.0002,.0002]; o[NC-1]=.5*(S['U'][-1]+S['L'][-1])+[.0026,-.0002,.0002]
    # ---- the smile of the picture
    g=K.MOUTH; S=cur['smirk']; campos=-cam.R.T@cam.t
    def un(px,ref): r=np.stack([(px[:,0]-cam.W/2)/cam.f,-(px[:,1]-cam.H/2)/cam.f,-np.ones(len(px))],1)@cam.R; z=-cam.view(ref)[:,2]; return campos+r*z[:,None]
    def mk(n): q=rs(g[n],41); q=g1(q,2.2,axis=0,mode='nearest'); q[0],q[-1]=g[n][0],g[n][-1]; return rs(q,NC)
    curve=lambda V:np.stack([V[:,0],V[:,1],np.polyval(np.polyfit(TT_,V[:,2],4),TT_)],1)
    refU=curve(S['U']); up,lo=un(mk('upIn'),refU),un(mk('loIn'),refU-[0,0,.0012]); ot,ob=un(mk('upTop'),refU+[0,0,.0016]),un(mk('loBot'),refU+[0,0,.0004]); deep=np.zeros((NC,3)); deep[:,2]=-.0042*np.abs(TT_)**10
    S['U'],S['L']=up+deep,lo+deep; S['O'][:NC]=ot+deep; S['O'][NC:]=(ob+deep)[1:-1]; GAPL(S)
    def both(V,w=.5): # his raised side on both sides, the middle in between
        a=V.copy(); m=V[::-1]*M; k=ss(-.35,.35,TT_)[:,None]; return a*(1-k)+m*k
    full=lambda O:(O[:NC],np.vstack([O[:1],O[NC:],O[NC-1:NC]]))
    op_=(1-TT_**2)**1.2; S['L'][:,1]-=.0024*op_; S['O'][NC:,1]-=.0022*op_[1:-1]      # a little more open than the picture: the teeth can be seen on a phone
    sU,sL=both(S['U']),both(S['L']); oU,oL=[both(q) for q in full(S['O'])]; bU,bL=[both(q) for q in full(S['B'])]
    for q in(sU,oU): q[:,1]-=.0010*np.exp(-(TT_/.45)**2)
    sL[:,1]-=.0016*np.exp(-(TT_/.6)**2); oL[:,1]-=.0014*np.exp(-(TT_/.6)**2)
    cur['smile']=dict(U=sU,L=sL,O=np.vstack([oU,oL[1:-1]]),B=np.vstack([bU,bL[1:-1]])); j=cur['jawOpen']; w=(1-np.abs(TT_)**3)[:,None]; wo=np.vstack([0*w,w[1:-1]])
    cur['smileOpen']=dict(U=sU+w*[0,.0006,0],L=sL+.24*w*(j['L']-R0['L']),O=np.vstack([oU,oL[1:-1]])+.24*wo*(j['O']-R0['O']),B=np.vstack([bU,bL[1:-1]])+.24*(j['B']-R0['B'])*np.r_[np.zeros(NC),np.ones(NC-2)][:,None])
    # round mouths: drawn, not guessed from the old mesh
    def oval(k,w,up,lo,dz,ou=.0088,ol=.0100,jawk=0.):
        a=np.pi/2*TT_; x=w*np.sin(a); c_=np.cos(a).clip(0)**.92; zf=np.polyval(np.polyfit(MW*TT_,zt,4),x)+dz*np.cos(a).clip(0)**.5; mk_=lambda y,xx=x,zz=zf:np.stack([xx,y,zz],1); d=cur[k]; d['U']=mk_(CY+.0010+up*c_); d['L']=mk_(CY+.0010-lo*c_); xo=x+np.sin(a)*.0030; d['O']=np.vstack([mk_(CY+.0010+(up+ou)*np.cos(a).clip(0)**.8,xo,zf-.0010),mk_(CY+.0010-(lo+ol)*np.cos(a).clip(0)**.8,xo,zf-.0010)[1:-1]])
    oval('viseme_O',.0185,.0085,.0125,.0045); oval('viseme_U',.0130,.0036,.0050,.0075); oval('mouthPucker',.0135,.0004,.0006,.0075); oval('viseme_aa',.0315,.0042,.0190,.0005)
    GAPL(R0)
    for k_ in KEYS: GAPL(cur[k_])
    # the cheeks of the old mesh follow the new mouth: its lines are led into the old points inside, then all is smoothed outward
    from scipy.interpolate import RBFInterpolator; from scipy.sparse import coo_matrix,diags
    ell=np.hypot(P[:,0]/A,(P[:,1]-CY)/np.where(P[:,1]>CY,BU,BL)); front_=P[:,2]>.03; _,iv=np.unique(np.round(P,6),axis=0,return_inverse=True); iv=iv.ravel(); m=iv.max()+1; e=np.vstack([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]); a_=np.r_[iv[e[:,0]],iv[e[:,1]]]; b_=np.r_[iv[e[:,1]],iv[e[:,0]]]; Ad=coo_matrix((np.ones(len(a_)),(a_,b_)),shape=(m,m)).tocsr(); Ad.data[:]=1; Lp=diags(1/np.maximum(np.asarray(Ad.sum(1)).ravel(),1))@Ad; one=np.zeros(m,int); one[iv]=np.arange(len(P))
    nose=np.exp(-((P[:,0]/.027)**2+((P[:,1]-1.493)/.015)**2)**3); wout=(ss(2.1,1.35,ell)*front_*(1-nose))[one][:,None]; ctl=np.vstack([R0['O'],R0['U'][1:-1]]); jt=ctl[:,:2]+np.random.default_rng(3).normal(size=(len(ctl),2))*1e-5
    for k in('smirk','smile','smileOpen','viseme_O','viseme_U','mouthPucker','viseme_aa'):
        d=cur[k]; D_=np.vstack([d['O']-R0['O'],.5*((d['U']-R0['U'])+(d['L']-R0['L']))[1:-1]]); fr=(ell<1.0)&front_; t=T[k].copy(); t[fr]=RBFInterpolator(jt,D_,smoothing=1e-6,kernel='thin_plate_spline',degree=1)(P[fr][:,:2]); u=t[one]; hold=(ell<.80)[one][:,None]&(front_[one][:,None])
        for _ in range(160): u=np.where(hold,u,u+(Lp@u-u)*.7*wout)
        T[k]=u[iv]; cur[k]['B']=R0['B']+at(LB,T[k])
    # ---- the surface from the lines
    lip=np.sqrt(np.clip(1-TT_**2,0,1)); LP=np.r_[lip,lip[1:-1]][:,None]; UP=np.r_[np.ones(NC),-np.ones(NC-2)][:,None]; tilt=(1-np.abs(np.r_[TT_,TT_[1:-1]])**4)[:,None]
    def build(d):
        B,O=d['B'],d['O']; E=np.vstack([d['U'],d['L'][1:-1]]); o=[]
        for u in(0,.28,.58,.84): v=u*u*(3-2*u)*.45+u*.55; o.append(B+(O-B)*u+[0,0,1]*((np.zeros((N,1)))+.0016*np.sin(np.pi*u)*LP)*1.)
        o.append(O); fat=np.where(UP>0,.0021,.0048)*LP; o.append(O*.62+E*.38+fat*[0,0,1]); o.append(O*.24+E*.76+fat*[0,0,1]*.92); o.append(E); k=UP*LP
        o.append(E+k*[0,.0016,0]-[0,0,.0016]); o.append(E+k*[0,.0100,0]-[0,0,.0026]); q=E.copy(); q[:,0]=E[:,0]*1.04; q[:,1]=E[:,1]+UP[:,0]*(.030*LP[:,0]+.004); q[:,2]=E[:,2]*.25+.055; o.append(q); mid=np.tile(E.mean(0)*[1,1,0]+[0,0,.052],(N,1)); o.append(q*.0+mid-[0,0,.004]); return np.vstack(o)
    V0=build(R0); NR=len(V0)//N; Tn={k:build(cur[k])-V0 for k in KEYS}
    for k in KEYS: # the outer ring lies exactly on the old skin
        Tn[k][:N]=at(LB,T[k])
    f=[]
    for r in range(NR-1):
        for i in range(N): a,b=order[i],order[(i+1)%N]; p=r*N; f+=[[p+a,p+b,p+N+a],[p+b,p+N+b,p+N+a]]
    f=np.array(f); q=np.cross(V0[f[:,1]]-V0[f[:,0]],V0[f[:,2]]-V0[f[:,0]])[:N*4,2].sum(); f=f if q>0 else f[:,::-1]
    uv=np.zeros((len(V0),2)); vis=np.unique(Fr); vis=vis[(P[vis,2]>.06)&(np.abs(P[vis,0])<.08)&(P[vis,1]>1.40)&(P[vis,1]<1.50)&(P[vis,2]>ZF(np.clip(P[vis,0]/MW,-1,1))-.012-.6*np.maximum(0,np.abs(P[vis,0])-MW))]; li,ne=LinearNDInterpolator(P[vis,:2],sk['TEXCOORD_0'][vis]),NearestNDInterpolator(P[vis,:2],sk['TEXCOORD_0'][vis]); q=V0[:,:2].copy(); q[8*N:]=np.tile(V0[7*N:8*N,:2],(NR-8,1)); q[4*N:8*N][:,0]*=.965; lq=[look(*v) for v in q[:8*N]]; uv=np.vstack([at(lq,sk['TEXCOORD_0'])]+[at(lq[7*N:8*N],sk['TEXCOORD_0'])]*(NR-8)); uv[:N]=at(LB,sk['TEXCOORD_0'])
    # ---- the old mouth out; the new one is sewn point by point to the edge that is left
    from collections import Counter,defaultdict; from scipy.sparse.csgraph import connected_components
    c=P[I].mean(1); el=np.hypot(c[:,0]/A,(c[:,1]-CY)/np.where(c[:,1]>CY,BU,BL)); keep=~((el<1.0)&(c[:,2]>.03)); Ik=I[keep]; e=iv[np.vstack([Ik[:,[0,1]],Ik[:,[1,2]]])]; cc=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(m,m)),False)[1][iv]; big=np.bincount(cc[Ik[:,0]]).argmax(); Ik=Ik[(cc[Ik[:,0]]==big)|(c[keep][:,1]>1.50)|(c[keep][:,2]<.0)]
    cn=Counter(); dr={}
    for t in Ik:
        for x,y in((0,1),(1,2),(2,0)): a,b=iv[t[x]],iv[t[y]]; q=(min(a,b),max(a,b)); cn[q]+=1; dr[q]=(t[x],t[y])
    nx=defaultdict(list)
    for q,v in cn.items():
        if v==1: a,b=dr[q]; (nx[iv[a]].append((a,b)) if np.hypot(P[a,0]/A,(P[a,1]-CY)/.03)<1.6 and P[a,2]>.03 else None)
    loops=[]; used=set()
    for s0 in list(nx):
        if s0 in used: continue
        l=[]; p_=s0
        while p_ in nx and p_ not in used: used.add(p_); a,b=nx[p_][0]; l.append(a); p_=iv[b]
        loops.append(l)
    loop=np.array(max(loops,key=len)); print('edge left',[len(l) for l in loops])
    n0=len(P); J,W=sk['W']; near=np.array([i[w.argmax()] for i,w in LB]); near=np.tile(near,NR); f=f[(f>=N).all(1)]+n0          # ring 0 is not used: the edge itself is ring 0
    r1=n0+N+order; an=lambda V:np.arctan2((V[:,1]-CY)/.028,V[:,0]/A); la=an(P[loop]); ra=an(V0[N+order]); 
    if np.sum(np.diff(np.unwrap(la)))<0: loop=loop[::-1]; la=la[::-1]
    if np.sum(np.diff(np.unwrap(ra)))<0: r1=r1[::-1]; ra=ra[::-1]
    s_=ra.argmin(); r1,ra=np.roll(r1,-s_),np.roll(ra,-s_); s_=la.argmin(); loop,la=np.roll(loop,-s_),np.roll(la,-s_); la,ra=np.maximum.accumulate(np.unwrap(la)),np.maximum.accumulate(np.unwrap(ra)); z=[]; i=j_=0; nl,nr=len(loop),len(r1)
    while i<nl or j_<nr:
        li_=la[i+1] if i+1<nl else la[0]+2*np.pi if i<nl else 99; ri_=ra[j_+1] if j_+1<nr else ra[0]+2*np.pi if j_<nr else 99
        if li_<=ri_: z.append([loop[i%nl],loop[(i+1)%nl],r1[j_%nr]]); i+=1
        else: z.append([loop[i%nl],r1[(j_+1)%nr],r1[j_%nr]]); j_+=1
    z=np.array(z); PA=np.vstack([P,V0]); q=np.cross(PA[z[:,1]]-PA[z[:,0]],PA[z[:,2]]-PA[z[:,0]])[:,2].sum(); z=z if q>0 else z[:,::-1]
    at_=np.abs(np.r_[TT_,TT_[1:-1]]); cr=ss(.70,.95,at_); ins=np.r_[-np.ones(n0),np.zeros(6*N),.35*cr,.80*cr,.25+.72*cr,np.ones(3*N)]
    out=dict(POSITION=PA,TEXCOORD_0=np.vstack([sk['TEXCOORD_0'],uv]),I=np.vstack([Ik,f,z]),T={k:np.vstack([T[k],Tn[k]]) for k in KEYS},W=(np.vstack([J,J[near]]),np.vstack([W,W[near]])),INN=ins); print('new mouth',len(f)+len(z),'triangles, old out',len(I)-len(Ik)); return out,dict(R0=R0,cur=cur)
def newteeth(mo,te,low,C):
    """a clean upper row: ten teeth with round lower corners and the small gap in the middle, just behind the lip edge; in a smile they end on the lower lip. The old upper row goes out."""
    P,T=mo['POSITION'],mo['T']; KEYS=list(T); R0,cur=C['R0'],C['cur']; X=np.linspace(-.046,.046,47); fz=lambda V:np.interp(X,V[:,0],V[:,2]); fy=lambda V:np.interp(X,V[:,0],V[:,1])
    z0=np.polyval(np.polyfit(X[6:-6],fz(R0['U'])[6:-6],4),X)-.0064; y0=np.full(47,1.4450)
    lo_=np.where(low)[0]
    for n in('smirk','smile','smileOpen'): T[n][lo_]+=np.array([0,-.0060,-.0030])*(1 if n!='smileOpen' else .7)
    out=te&~low; old=np.where(~out)[0]; re=-np.ones(len(P),int); re[old]=np.arange(len(old)); I=re[mo['I']]; I=I[(I>=0).all(1)]
    s=np.r_[0,np.cumsum(np.hypot(np.diff(X),np.diff(z0)))]; mid=np.interp(0,X,s); xs=lambda a:np.interp(a+mid,s,X)
    V=[];f=[];own=[]
    for sd in(1,-1):
        a=.0011
        for j,(w,ht) in enumerate(((.0168,0),(.0122,.0014),(.0092,.0008),(.0074,.0020))):
            c=a+w/2; a+=w+.00035; nu,nv=8,7; b=len(V)
            for r in range(nv):
                v=r/(nv-1); y=ht+.021*v**1.15
                for q in range(nu):
                    u=2*q/(nu-1)-1; half=w/2*(.93+.07*min(1,v*3)); uu=np.sign(u)*(1-(1-abs(u))**1.0); rc=.0016*max(0,(abs(u)-.55)/.45)**2*(1 if v<.05 else .25 if v<.2 else 0); s_=sd*(c+half*uu); back=.0012*abs(u)**5+.0009*abs(u)**2+.0007*(1-min(1,v*5))**2; V.append((xs(s_),y+rc,-back)); own.append(xs(sd*c))
            for r in range(nv-1):
                for q in range(nu-1): p=b+r*nu+q; f+=[[p,p+1,p+nu],[p+1,p+nu+1,p+nu]]
    V=np.array(V); own=np.array(own); f=np.array(f); at=lambda c:np.interp(V[:,0],X,c); V[:,2]-=.0022*ss(.022,.034,np.abs(own)); N0=np.stack([V[:,0],1.4450+V[:,1],at(z0)+V[:,2]],1); q=np.cross(N0[f[:,1]]-N0[f[:,0]],N0[f[:,2]]-N0[f[:,0]])[:,2]; f[q<0]=f[q<0][:,::-1]
    Tn={k:np.zeros_like(N0) for k in KEYS}
    for n in KEYS:
        if n not in('smirk','smile','smileOpen'): # the row keeps behind the lip when the mouth gets round or narrow
            c=cur[n]; ze=np.minimum(fz(c['U']),fz(c['L'])+(9 if n in('jawOpen','viseme_aa') else 0)); dz_=np.clip(ze-fz(R0['U']),-.016,.0); wd=np.clip((c['U'][-1,0]-c['U'][0,0])/(R0['U'][-1,0]-R0['U'][0,0]),.55,1.)
            if wd<.97 or dz_.min()<-.0008: Tn[n]=np.stack([V[:,0]*(wd-1),0*V[:,0],np.interp(V[:,0]*wd,X,g1(dz_,1.5))+.0*V[:,0]],1)
            up_={'viseme_O':.0072,'viseme_U':.0085,'viseme_aa':.0022,'jawOpen':-.0015,'viseme_E':-.0015}.get(n,0)
            if up_: Tn[n]=Tn[n]+[0,up_,0]
            continue
        c=cur[n]; b=cur['smile' if n=='smileOpen' else n]; sx=1.10; xa=V[:,0]*sx; g=lambda cv,x:np.interp(x,X,g1(cv,1.5)); zz=np.minimum(fz(c['U']),fz(c['L'])+.0015)-.0042; yy=np.polyval(np.polyfit(X[5:-5],fy(b['L'])[5:-5],4),X)+.0002+.0030*(n=='smileOpen'); xo=own*sx; sl=(g(yy,xo+.002)-g(yy,xo-.002))/.004; Tn[n]=np.stack([xa-V[:,0],g(yy,xo)+sl*(xa-xo)-1.4450,g(zz,xa)-at(z0)],1)
    n_=len(old); mo.update(POSITION=np.vstack([P[old],N0]),TEXCOORD_0=np.vstack([mo['TEXCOORD_0'][old],np.zeros((len(N0),2))]),I=np.vstack([I,f+n_]),T={k:np.vstack([T[k][old],Tn[k]]) for k in KEYS},COLOR_0=np.vstack([mo['COLOR_0'][old],np.tile([1.,0,0,1.],(len(N0),1))])); mo.pop('W',None); print('teeth',len(f))
