"""Rio's head -> the target picture. Camera, then a smooth symmetric change of form (who he is) + a smooth one-sided one (the smirk), both solved at once from the marks. python3 fit.py rio.glb OUT.pkl"""
import sys,os,pickle; H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H,os.path.join(H,'../riohd')]
from g import *; from rr import *; import marks as K
from scipy.optimize import least_squares
from scipy.spatial import cKDTree
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1)); M=np.array([-1.,1,1]); W,Hh=K.SIZE
src=G(sys.argv[1]); F=src.get('Face'); P=F['POSITION'].copy(); I=F['I']; T=F['T']; isl=islands(P,I); head=isl==0; EC=np.array([.04375,1.5355,.0781]); BR=.0376
SK=src.get('Skin'); si=islands(SK['POSITION'],SK['I']); scalp=si==2
# ---- the nose: take the hard creases between the three lumps away first
E_=np.vstack([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]); E_=E_[head[E_].all(1)]; _,iv=np.unique(np.round(P,6),axis=0,return_inverse=True); iv=iv.ravel()
def smooth(q,w,n,k=.6):
    for _ in range(n):
        S=np.zeros((iv.max()+1,3)); C=np.zeros(iv.max()+1)
        for a,b in((0,1),(1,0)): np.add.at(S,iv[E_[:,a]],q[E_[:,b]]); np.add.at(C,iv[E_[:,a]],1)
        q=q+((S/np.maximum(C,1)[:,None])[iv]-q)*k*w[:,None]
    return q
ax=np.abs(P[:,0]); nw=ss(.040,.026,ax)*ss(.088,.102,P[:,2])*ss(1.484,1.490,P[:,1])*ss(1.525,1.508,P[:,1])*head
P1=smooth(P,nw,14); P1[:,2]+=.0035*nw*np.exp(-(P[:,0]/.017)**2-((P[:,1]-1.496)/.011)**2)
# the profile: chin a little forward, the mouth less, before the fit (the picture can not see depth)
fr_=ss(.0,.06,P1[:,2])*head; P1[:,2]+=fr_*(.0075*np.exp(-((P1[:,1]-1.405)/.018)**2-(P1[:,0]/.035)**2)-.0065*np.exp(-((P1[:,1]-1.458)/.017)**2-(P1[:,0]/.040)**2)); 
E0={'mouthSmileRight':.62,'mouthSmileLeft':.40,'smileOpen':.46}; ex0=sum(T[k]*v for k,v in E0.items())
# ---- places on the mesh: ray along z on the neutral face
Ih=I[head[I].all(1)]; Fn=np.cross(P[Ih[:,1]]-P[Ih[:,0]],P[Ih[:,2]]-P[Ih[:,0]])[:,2]>0; Ih=Ih[Fn]
def pick(x,y):
    a,b,c=(P[Ih[:,k]] for k in range(3)); d=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1])+1e-15; w0=((b[:,1]-c[:,1])*(x-c[:,0])+(c[:,0]-b[:,0])*(y-c[:,1]))/d; w1=((c[:,1]-a[:,1])*(x-c[:,0])+(a[:,0]-c[:,0])*(y-c[:,1]))/d; w=np.stack([w0,w1,1-w0-w1],1); ok=(w>-.02).all(1); z=(w*np.stack([a[:,2],b[:,2],c[:,2]],1)).sum(1); z[~ok]=-9; t=z.argmax(); return Ih[t],w[t]
def poly(ids_w,n):
    """resample a line of places by arc length on the neutral face -> places"""
    X=np.array([(P[i]*np.array(w)[:,None]).sum(0) for i,w in ids_w]); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))]; o=[]
    for u in np.linspace(0,s[-1],n): k=min(np.searchsorted(s,u,'right')-1,len(s)-2); f=(u-s[k])/(s[k+1]-s[k]+1e-12); o.append((np.r_[ids_w[k][0],ids_w[k+1][0]],np.r_[np.array(ids_w[k][1])*(1-f),np.array(ids_w[k+1][1])*f]))
    return o
def rs(L,n): s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; u=np.linspace(0,s[-1],n); return np.stack([np.interp(u,s,L[:,k]) for k in(0,1)],1)
marks=[]; add=lambda pl,tg,w,g:marks.extend([(p[0],np.array(p[1]),np.array(t,float),w,g) for p,t in zip(pl,tg)])
def rim(sg):
    q=(P-EC*[sg,1,1])*[sg,1,1]; m=head&(q[:,2]>.004)&(np.linalg.norm(q,axis=1)<.046); hy=np.hypot(q[:,0],q[:,1]); an=np.degrees(np.arctan2(q[:,1],q[:,0])); L=[]
    for a in np.arange(0,360,9): d=np.abs((an-a+180)%360-180); k=np.where(m&(d<6))[0]; j=k[hy[k].argmin()]; L.append(j) if not L or L[-1]!=j else 0
    L=list(dict.fromkeys(L)); X=q[L]; o=X[:,0].argmax(); L=L[o:]+L[:o]; X=q[L]; i=X[:,0].argmin(); return L[:i+1],[L[0]]+L[:i-1:-1]
RIM={}
for sg,E in((-1,K.EYE_R),(1,K.EYE_L)):
    u,l=rim(sg); RIM[sg]=(u,l); add(poly([([i],[1.]) for i in u],11),rs(E['up'],11),2.,'eye'); add(poly([([i],[1.]) for i in l],9)[1:-1],rs(E['lo'],9)[1:-1],2.,'eye')
xs=np.linspace(-1,1,15); seam=lambda x:1.4512-.0006*(x/.03)**2; X_=xs*.0336
g=K.MOUTH; cor=lambda f:[pick(x,f(x)) for x in X_]
jm=np.abs(T['jawOpen']).max(1); qe=P1+ex0
def lip(up,n=17):
    o=[]
    for x in np.linspace(-.0325,.0325,n):
        k=np.where(head&(np.abs(P[:,0]-x)<.0036)&(np.abs(P[:,1]-1.4508)<.0085)&(P[:,2]>.075))[0]; h_=jm[k].max()*.5; k=k[(jm[k]<h_) if up else (jm[k]>h_)]
        if len(k): k=k[P[k,2]>P[k,2].max()-.009]; o.append(k[(qe[k,1]*(1 if up else -1)+.25*np.abs(P[k,0]-x)).argmin()])
    return list(dict.fromkeys(o))
cR,cL=[head&(P[:,2]>.07)&(np.abs(P[:,1]-1.4505)<.004) for _ in(0,1)]; ck_=lambda s:np.where(cR)[0][np.abs(P[cR,0]*s-.0340).argmin()]
for up,nme in((1,'upIn'),(0,'loIn')): L_=lip(up); add(poly([([i],[1.]) for i in [ck_(-1)]+L_+[ck_(1)]],15),rs(g[nme],15),1.6,'mouth')
print('jaw move of the lips',np.percentile(jm[head&(np.abs(P[:,0])<.02)&(np.abs(P[:,1]-1.4512)<.007)&(P[:,2]>.11)],[0,20,40,60,80,100]).round(4))
add(poly(cor(lambda x:seam(x)+.0018+.0088*(1-(x/.033)**2)),11)[1:-1],rs(g['upTop'],11)[1:-1],1.,'mouth'); add(poly(cor(lambda x:seam(x)-.0020-.0100*(1-(x/.033)**2)),11)[1:-1],rs(g['loBot'],11)[1:-1],1.,'mouth')
for (x,y),t in K.NOSE.items():
    if len(t)==1: add([pick(0,y)],t,.5,'nose')
    else: add([pick(-x,y),pick(x,y)],t,.5,'nose')
# all points that move together: face + scalp
A=np.vstack([P1,SK['POSITION'][scalp]]); nF=len(P); Ia=np.vstack([I[head[I].all(1)],(-np.ones(len(scalp),int)).tolist() and (np.cumsum(scalp)-1)[SK['I'][scalp[SK['I']].all(1)]]+nF]); EX=np.vstack([ex0,np.zeros((scalp.sum(),3))]); aax=np.abs(A[:,0])
ear=(aax>.105)&(A[:,1]>1.44)&(A[:,1]<1.56)&(A[:,2]<.05)&(A[:,2]>-.09); ear[nF:]=False; jawc=(A[:,1]<1.56)&(A[:,1]>1.36)&~ear&(A[:,2]>-.02); jawc[nF:]=False; jawc[:nF]&=head; ear[:nF]&=head
def kern(p,q,S=((.16,1.),(.055,.55),(.022,.30),(.010,.12))):
    d2=((p[:,None]-q[None])**2).sum(-1); return sum(a*a*np.exp(-d2/(2*s*s)) for s,a in S)
def amp(p): # where the face may be one-sided
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2]; return .10+.9*np.exp(-((y-1.447)/.022)**2)*ss(.075,.045,x)*ss(.05,.08,z)+.30*np.exp(-(((x-.047)/.035)**2+((y-1.537)/.022)**2))*(z>.05)
YAW=float(os.environ.get('YAW','23')); PIT=float(os.environ.get('PITCH','-6')); ZD=np.array([1,1,float(os.environ.get('ZD','.12'))])
IdD=np.zeros_like(A); ExD=np.zeros_like(A); cam=dict(x=np.array([.0,np.radians(YAW),-.44,0,0,-1.35]),f=3400.)
def mkcam(x): R=rot(x[0],x[1],x[2]); return Cam(R,-R@np.array([0,1.50,.04])+[x[3],x[4],x[5]],cam['f'],W,Hh)
def ears(pq):
    k=np.where(ear&(A[:,0]<0))[0]; p=pq[k,:2]; tp=rs(K.EAR_R,40); ct=(tp.max(0)+tp.min(0))/2*[1,1]; ct[0]=tp[:,0].min()+.62*np.ptp(tp[:,0]); cm=(p.max(0)+p.min(0))/2; cm[0]=p[:,0].min()+.62*np.ptp(p[:,0]); at=np.arctan2(*(tp-ct).T[::-1]); am_=np.arctan2(*(p-cm).T[::-1]); o=[]
    for a in np.radians([-95,-115,-135,-155,-175,165,145,125,105,85]):
        d=lambda x:np.abs((x-a+np.pi)%(2*np.pi)-np.pi); t_=tp[d(at).argmin()]; m=np.where(d(am_)<.16)[0]
        if len(m): j=m[np.linalg.norm(p[m]-cm,axis=1).argmax()]; o.append((np.array([k[j]]),np.array([1.]),t_,.8,'ear'))
    return o
for it in range(9):
    Q=A+IdD+EX+ExD; N=normals(Q,Ia); L=[(i,w,t,q,g) for i,w,t,q,g in marks]
    if it==1: EM=ears(pq_)
    if it<0: L+=EM
    X=np.array([(Q[i]*w[:,None]).sum(0) for i,w,_,_,_ in L]); t2=np.array([l[2] for l in L]); wt=np.array([l[3] for l in L]); grp=[l[4] for l in L]; X0=np.array([(A[i]*w[:,None]).sum(0) for i,w,_,_,_ in L])
    C=mkcam(cam['x']); v=C.view(Q); nv=np.einsum('ij,ij->i',N@C.R.T,-v/np.linalg.norm(v,axis=1,keepdims=True)); pq=C.proj(Q)
    def contour(tp,mask,w,gname,rad=70):
        k=np.where(mask&(np.abs(nv)<.30))[0]; tg=np.gradient(tp,axis=0); tg/=np.linalg.norm(tg,axis=1,keepdims=True); no=np.stack([tg[:,1],-tg[:,0]],1); n2=N[k]@C.R.T; n2=n2[:,:2]*[1,-1]; n2/=np.linalg.norm(n2,axis=1,keepdims=True)+1e-9; o=[]
        for p,n_,t_ in zip(tp,no,tg):
            d=pq[k,:2]-p; al=np.abs(d@t_); s=np.abs(n2@n_); c=np.hypot(d[:,0],d[:,1])+2.5*al+(s<.75)*60; j=c.argmin()
            if c[j]<rad*4: o.append((k[j],p,n_,w))
        return o
    ct=contour(K.JAW,jawc,1.,'jaw')+contour(K.SKULL_R,(np.arange(len(A))>=nF)&(A[:,0]<0)&(A[:,1]>1.5),.6,'skull')
    ck=np.array([c[0] for c in ct]); cp=np.array([c[1] for c in ct]); cn=np.array([c[2] for c in ct]); cw=np.array([c[3] for c in ct])
    def res(x): C=mkcam(x); a=(C.proj(X)[:,:2]-t2)*(wt*np.where(np.array(grp)=='mouth',.35,1))[:,None]; b=((C.proj(Q[ck])[:,:2]-cp)*cn).sum(1)*cw; return np.r_[a.ravel(),b]
    if it<5: fr=lambda y:np.r_[np.radians(PIT),np.radians(YAW),y]; cam['x']=fr(least_squares(lambda y:res(fr(y)),cam['x'][2:],x_scale=[.1,.02,.02,.3],loss='soft_l1',f_scale=12).x)
    C=mkcam(cam['x']); r=C.proj(X)[:,:2]-t2; e=np.linalg.norm(r,axis=1); rc=np.abs(((C.proj(Q[ck])[:,:2]-cp)*cn).sum(1)); FH=745.
    print(it,'pose',np.degrees(cam['x'][:3]).round(1),cam['x'][3:].round(3),'err % of face height',{g:round(100*e[np.array(grp)==g].mean()/FH,2) for g in('eye','mouth','nose','ear')},'outline',round(100*rc.mean()/FH,2),round(100*rc.max()/FH,2))
    pq_=C.proj(Q)
    # solve the two fields: every mark gives two (or one) picture directions
    R=C.R; ob=[]; 
    zc=-C.view(X)[:,2]; Rt=R.T
    for k in range(len(X)):
        for a in(0,1): ob.append((X0[k],Rt[:,a],(-r[k,a] if a==0 else r[k,a])*zc[k]/C.f+0,.0004/wt[k]))
    zq=-C.view(Q[ck])[:,2]; rr_=((cp-C.proj(Q[ck])[:,:2])*cn).sum(1)
    for k in range(len(ck)): d=Rt[:,0]*cn[k,0]-Rt[:,1]*cn[k,1]; ob.append((A[ck[k]],d,rr_[k]*zq[k]/C.f,.0007/cw[k]))
    Xo=np.array([o[0] for o in ob]); a_=np.array([o[1] for o in ob]); d_=np.array([o[2] for o in ob]); s_=np.array([o[3] for o in ob])
    # what is asked = rest + what the fields already do there (solve the whole field new each time)
    idx=np.r_[np.repeat(np.arange(len(X)),2)]; cur=np.r_[[ (( (IdD+ExD)[L[k][0]]*L[k][1][:,None]).sum(0)@Rt[:,a]) for k in range(len(X)) for a in(0,1)],np.einsum('ij,ij->i',(IdD+ExD)[ck],a_[2*len(X):])]; d_=d_+cur
    am=amp(Xo); S2=.012**2; kk=kern(Xo,Xo); km=kern(Xo,Xo*M); Ck=S2*(kk*((a_*ZD)@a_.T)+km*((a_*ZD)@(a_*M).T)+3.*kk*np.outer(am,am)*((a_*ZD)@a_.T)); al=np.linalg.solve(Ck+np.diag(s_**2),d_); en=float(d_@al)
    k1=kern(A,Xo); k2=kern(A,Xo*M); IdD=S2*(k1@(a_*ZD*al[:,None])+k2@(a_*M*ZD*al[:,None])); ExD=S2*3.*amp(A)[:,None]*(k1@(a_*ZD*(al*am)[:,None]))
print('ENERGY',YAW,round(en,1),'biggest change mm',(np.abs(IdD).max(0)*1000).round(1))
EM=ears(C.proj(A+IdD+EX+ExD))
pickle.dump(dict(EM=EM,ear=ear,A=A,nF=nF,Ia=Ia,Id=IdD,Ex=ExD,ex0=EX,cam=(C.R,C.t,C.f,W,Hh),RIM=RIM,E0=E0,scalp=scalp,Xo=Xo,a_=a_,al=al,am=am,S2=S2),open(sys.argv[2],'wb'))
# pictures
from PIL import Image
Tg=np.asarray(Image.open('/dev/shm/w/t/T2.png').convert('RGB'),float)/255; Q=A+IdD+EX+ExD; cc=np.tile((.75,.48,.33),(len(A),1)); im=shade(C,[(Q,Ia,normals(Q,Ia),cc)])
idx,_,_=rast(C.proj(Q),Ia,W,Hh,False); m=idx>=0; mix=Tg.copy(); mix[m]=.45*Tg[m]+.55*im[m]; s=(slice(380,1260),slice(40,940)); out=[mix[s],im[s]]
q=A+IdD; n=normals(q,Ia)
row=[shade(front((0,1.50,.03),.36,600,640,y),[(q,Ia,n,cc)]) for y in(0,40,90)]
save(np.hstack(out),'/dev/shm/w/t/f1.jpg'); save(np.hstack(row),'/dev/shm/w/t/f2.jpg')
