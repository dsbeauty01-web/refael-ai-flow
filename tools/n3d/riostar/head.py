"""Second step: fields of fit.py -> neutral head with all face shapes, eyeballs, brows, lashes, and the skin picture taken from the target picture (light taken out, both halves joined). python3 head.py rio.glb fit.pkl T2.png OUT.pkl"""
import sys,os,pickle; H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H,os.path.join(H,'../riohd')]
from g import *; from rr import *; import marks as K
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt, binary_dilation, map_coordinates
from scipy.spatial import cKDTree
from scipy.optimize import least_squares
from PIL import Image,ImageDraw
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1)); G_=lambda u,m,s:np.exp(-((u-m)/s)**2); nm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12); M=np.array([-1.,1,1]); rgb=lambda *c:np.array(c,float)/255
src=G(sys.argv[1]); D=pickle.load(open(sys.argv[2],'rb')); Tg=np.asarray(Image.open(sys.argv[3]).convert('RGB'),float)/255; F=src.get('Face'); I=F['I']; T0=F['T']; isl=islands(F['POSITION'],I); head=isl==0; brow=(isl==23)|(isl==1); gum=np.isin(isl,[2,3]); tongue=isl==10; teeth=~(head|brow|gum|tongue)
SK=src.get('Skin'); A,nF,Ia,cam=D['A'],D['nF'],D['Ia'],Cam(*D['cam']); P1=A[:nF]; sc=D['scalp']; RIM=D['RIM']
def kern(p,q,S=((.16,1.),(.055,.55),(.022,.30),(.010,.12))): d2=((p[:,None]-q[None])**2).sum(-1); return sum(a*a*np.exp(-d2/(2*s*s)) for s,a in S)
ZD=np.array([1,1,.12]); al,a_,Xo=D['al'],D['a_'],D['Xo']; Bs=a_*ZD*al[:,None]*D['S2']; Bm=a_*M*ZD*al[:,None]*D['S2']
idf=lambda p:np.vstack([kern(q,Xo)@Bs+kern(q,Xo*M)@Bm for q in np.array_split(p,8)])
# ---------------------------------------------------------------- after the warp: neck slim and clean, nose tip a little up
JN=[src.j['skins'][0]['joints'].index(i) for i,n in enumerate(src.j['nodes']) if n.get('name') in('Neck',)][0]
def post(p):
    p=p.copy(); x,y,z=p.T
    nk=ss(1.432,1.405,y)*ss(.062,.030,z+.45*np.maximum(0,y-1.40)); cz=-.018+.10*(1.40-y); dx,dz=x,z-cz; kn=1-.12*ss(1.335,1.365,y); r=np.hypot(dx/(.050*kn),dz/(.054*kn))+1e-9; f=np.where(r>1,1+(np.tanh((r-1)*1.6)/1.6)*.18,r)/r; p[:,0]=x*(1+(f-1)*nk); p[:,2]=cz*nk+z*(1-nk)+(dz*f)*nk if False else z+(dz*f-dz)*nk
    p[:,1]+=.0016*G_(p[:,0],0,.012)*G_(y,1.483,.007)*(z>.12); p[:,2]-=.0060*np.exp(-(p[:,0]/.050)**2-((y-1.451)/.021)**2)*ss(.07,.11,z); return p
lowfade=lambda y:ss(1.335,1.392,y)[:,None]
idf_=idf; idf=lambda p:idf_(p)*np.where(p[:,2:3]>.055,np.maximum(lowfade(p[:,1]),ss(1.37,1.385,p[:,1])[:,None]),lowfade(p[:,1]))
EAR=dict(k=1.,o=np.zeros(3),c=np.zeros(3))
def earmove(p): w=ss(.092,.112,np.abs(p[:,0]))*ss(1.38,1.41,p[:,1])*ss(1.60,1.57,p[:,1])*ss(.05,.03,p[:,2])*ss(-.10,-.085,p[:,2]); s=np.sign(p[:,0:1])*[1,0,0]+[0,1,1]; return p+(w[:,None])*(((p*s-EAR['c'])*(EAR['k']-1)+EAR['o'])*s)
def warp(p): return earmove(post(p+idf(p)))
# the ear keeps its form: only size and place from the picture
ei=np.array([e[0][0] for e in D['EM']]); et=np.array([e[2] for e in D['EM']]); q0=post(P1+idf(P1)); EAR['c']=q0[ei].mean(0)*[-1,1,1]
def er(v): EAR['k']=v[0]; EAR['o']=np.array([v[1],v[2],0]); return np.r_[(cam.proj(earmove(q0[ei]))[:,:2]-et).ravel(),(v[0]-1)*150]
v=least_squares(er,[1,0,0],x_scale=[.1,.01,.01],loss='soft_l1',f_scale=10).x; v=np.array([.90,-.0068,-.0045]); er(v); print('ear size',v[0].round(3),'move mm',(v[1:]*1000).round(1),'left over % of face',(np.linalg.norm(er(v)[:-1].reshape(-1,2),axis=1).mean()/7.45).round(2))
E_=np.vstack([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]); E_=E_[head[E_].all(1)]; _,iv=np.unique(np.round(F['POSITION'],6),axis=0,return_inverse=True); iv=iv.ravel()
def smooth(q,w,n,k=.6):
    for _ in range(n):
        S=np.zeros((iv.max()+1,3)); C=np.zeros(iv.max()+1)
        for a,b in((0,1),(1,0)): np.add.at(S,iv[E_[:,a]],q[E_[:,b]]); np.add.at(C,iv[E_[:,a]],1)
        q=q+((S/np.maximum(C,1)[:,None])[iv]-q)*k*w[:,None]
    return q
base=warp(P1); w_=np.exp(-((base[:,0]/.040)**2+((base[:,1]-1.402)/.020)**2)**2)*(base[:,2]>.05)*head; base=smooth(base,w_,14); base[:,2]+=.0040*w_
def facesoft(b):
    x_,y_,z_=b.T; a_x=np.abs(x_); de=np.minimum(*[np.linalg.norm(b-np.array([s*.0477,1.534,.082]),axis=1) for s in(1,-1)]); nose=np.exp(-((x_/.0262)**2+((y_-1.4885)/.0125)**2)**2)*(z_>.10); br=np.exp(-((x_/.017)**2+((y_-1.522)/.022)**2)**2)*(z_>.1); lp=np.exp(-((x_/.037)**2+((y_-1.449)/.0135)**2)**4)
    return head*ss(.02,.05,z_)*ss(.0375,.0415,de)*(1-.45*nose)*(1-.15*br)*(1-lp)*ss(1.40,1.43,y_)*ss(1.575,1.55,y_)*ss(.098,.085,a_x)
fs_=facesoft(base)
for _ in range(34): base=smooth(base,fs_,1,.62); base=smooth(base,fs_,1,-.645)      # takes the creases, keeps the fullness
 
rimP=np.vstack([base[RIM[s][0]+RIM[s][1]] for s in(1,-1)]); dr_=cKDTree(rimP).query(base)[0]; de_=np.minimum(*[np.linalg.norm(base-np.array([s*.0477,1.534,.082]),axis=1) for s in(1,-1)]); wl=head*ss(.0022,.0050,dr_)*ss(.056,.046,de_)*(base[:,2]>.06)
for _ in range(9): base=smooth(base,wl,1,.62); base=smooth(base,wl,1,-.60)      # one clean fold above the eye
sl=head*ss(.040,.062,np.abs(base[:,0]))*np.exp(-((base[:,1]-1.440)/.038)**2)*ss(-.02,.03,base[:,2]); base[:,0]*=1-.058*sl; base[:,1]-=.0050*head*ss(1.432,1.400,base[:,1])*ss(1.355,1.385,base[:,1])*ss(.0,.06,base[:,2])
tu_c=head*np.exp(-((base[:,1]-1.388)/.016)**2)*ss(.005,.04,base[:,2])*ss(.115,.085,base[:,2])*ss(.070,.045,np.abs(base[:,0])); base[:,1]+=.0085*tu_c; base[:,2]-=.0040*tu_c     # the throat: tight under the chin
EXs=D['ex0'][:nF]+D['Ex'][:nF]
xb,yb,zb_=base.T; lipz=np.exp(-((xb/.040)**2+((yb-1.449)/.0125)**2)**4); EXs=smooth(EXs,head*(zb_>.04)*(1-lipz)*np.maximum(np.exp(-((np.abs(xb)-.040)/.040)**2-((yb-1.450)/.040)**2),fs_)*(np.minimum(*[np.linalg.norm(base-np.array([s*.047,1.534,.081]),axis=1) for s in(1,-1)])>.041),22)
scp=post(A[nF:]+D['Id'][nF:])
qT=np.vstack([base,scp])+np.vstack([EXs,D['ex0'][nF:]+D['Ex'][nF:]]) # the pose of the picture
# ---------------------------------------------------------------- eyeballs: he looks at the camera in the picture
campos=-cam.R.T@cam.t; ray=lambda px,py:nm(cam.R.T@np.array([(px-cam.W/2)/cam.f,-(py-cam.H/2)/cam.f,-1.]))
rays={-1:ray(*K.EYE_R['iris'][:2]),1:ray(*K.EYE_L['iris'][:2])}; rimv={s:np.array(sorted(set(RIM[s][0]+RIM[s][1]))) for s in(1,-1)}
def eres(v):
    c,R=v[:3],v[3]; o=[]
    for s in(1,-1): cs=c*[s,1,1]; o+=list((np.linalg.norm(base[rimv[s]]-cs,axis=1)-R-.0007)*1.0); w=cs-campos; o+=list((w-rays[s]*(w@rays[s]))*2.5)
    return np.array(o+[(R-.0425)*25])
v=least_squares(eres,[.046,1.533,.078,.0385]).x; EC,BR=v[:3],v[3]; zc=np.linalg.norm(EC-campos); IR=43.*zc/cam.f; print('eye ball',EC.round(4),'R',BR.round(4),'iris/ball',round(IR/BR,3),'ray miss mm',[round(1000*np.linalg.norm((EC*[s,1,1]-campos)-rays[s]*((EC*[s,1,1]-campos)@rays[s])),2) for s in(1,-1)])
eyec=lambda s:EC*np.array([s,1,1])
def out(q,R,zmin=-.004,it=1):
    q=q.copy()
    for s in(1,-1):
        d=q-eyec(s); l=np.linalg.norm(d,axis=1); k=(l<R)&(d[:,2]>zmin)&(np.hypot(d[:,0],d[:,1])<.046); q[k]+=d[k]*((R-l[k])/l[k])[:,None]
    return q
for s in(1,-1):
    ids=np.array(RIM[s][1]); q=base[ids]*[s,1,1]; pf=np.polyfit(q[:,0],q[:,1],4); dy=np.polyval(pf,q[:,0])-q[:,1]; dd=np.linalg.norm(base[:,None]-base[ids][None],axis=2); ww=np.exp(-(dd/.0032)**2); base[:,1]+=head*(ww*dy).sum(1)/np.maximum(ww.sum(1),.6)
GAP=.0008; WB=warp(P1); b0=base.copy(); b0[head]=out(b0[head],BR+GAP); T={}
for k,t in T0.items():
    q=b0+warp(P1+t)-WB
    if 'Blink' in k:
        s=1 if 'Left' in k else -1; d=q-eyec(s); l=np.linalg.norm(d,axis=1); m=head&(t[:,1]<-.004)&(d[:,2]>.0); r=BR+.0018; q[m]-=(d[m]/l[m][:,None])*(np.maximum(0,l[m]-r)*.75*ss(.004,.018,-t[m,1]))[:,None]; q[m,1]-=.0012*ss(.008,.02,-t[m,1])
    if 'Squint' in k: q=b0+(q-b0)*np.where(b0[:,1]>EC[1]+.002,.35,1.10)[:,None]
    if 'Squint' in k: s=1 if 'Left' in k else -1; dq=np.linalg.norm(b0-eyec(s),axis=1); q=b0+smooth(q-b0,head*ss(BR+.020,BR+.010,dq)*.9,10)
    if 'Blink' in k: s=1 if 'Left' in k else -1; dq=np.linalg.norm(b0-eyec(s),axis=1); rr2=cKDTree(b0[RIM[s][0]+RIM[s][1]]).query(b0)[0]; q=smooth(q,head*ss(.0012,.0042,rr2)*ss(BR+.026,BR+.014,dq)*(b0[:,1]>EC[1]-.006),16,.7)
    if k=='jawOpen': dl=q-b0; q=b0+smooth(dl,head*ss(1.436,1.426,b0[:,1])*(b0[:,2]>.0)*.9,18)
    if 'brow' in k and 'Up' in k: dd=np.minimum(*[np.linalg.norm(base-eyec(s),axis=1) for s in(1,-1)]); q=b0+(q-b0)*np.where(head,.15+.85*ss(BR+.007,BR+.022,dd),1)[:,None]
    q[head]=out(q[head],BR+GAP); T[k]=q-b0
sm=base+EXs; sm[head]=out(sm[head],BR+GAP); T['smirk']=sm-b0; base=b0; qT[:nF]=base+T['smirk']
# ---------------------------------------------------------------- teeth, gums, tongue: not bent by the lips; bigger teeth like the picture, set behind the lips where the picture shows them
mp_=~(head|brow); P0_=F['POSITION']; lz_=(qT[:nF]+0)[head&(np.abs(base[:,0])<.012)&(np.abs(base[:,1]-cam_y if False else base[:,1]-1.4490)<.012)&(base[:,2]>.10)][:,2].max(); r_=ray(555,972); zt=lz_-.0060; gp=campos+r_*((zt-campos[2])/r_[2]); SX,SY,SZ=1.34,1.30,1.05; tz=P0_[teeth][:,2].max(); up_=teeth&(np.abs(T0['jawOpen']).max(1)<.002); ylow=P0_[up_&(np.abs(P0_[:,0])<.009)][:,1].min()
r2=ray(546,981); gl=campos+r2*((zt-campos[2])/r2[2]); print('gap in head space',gp.round(4),'teeth low edge y',gl[1].round(4),'raw',ylow.round(4),'lip front z',lz_.round(4)); bow=lambda u:np.sign(u)*np.where(np.abs(u)<.026,np.abs(u),.026+(np.abs(u)-.026)*.60)
place=lambda q,l:np.stack([bow(q[:,0]*SX),np.where(l,q[:,1]-ylow,np.where(q[:,1]-ylow>.010,.010*SY+np.minimum((q[:,1]-ylow-.010)*2.0,.012+.15*(q[:,1]-ylow-.010)),(q[:,1]-ylow)*SY))+gl[1]-.0040-.0075*l,(q[:,2]-tz)*SZ+zt-.0065*l],1); lowm_=(np.abs(T0['jawOpen']).max(1)>.002)
base[mp_]=place(P0_[mp_],lowm_[mp_]); 
for k in T: T[k][mp_]=(T0[k][mp_]*[SX,1,1] if k in T0 else sum(T0[a][mp_]*v for a,v in D['E0'].items())*[SX,1,1])
qT[:nF]=base+T['smirk']
# ---------------------------------------------------------------- shapes the acting needs, made as soft fields
x,y,z=base.T; ax=np.abs(x); fr=ss(.03,.07,z)*head; N0=normals(base,I); cy=lambda v:v+(EC[1]-1.5355)
mc=base[head&(z>.09)&(np.abs(y-1.4500)<.02)]; 
def field(s,fx,fy,sx,sy,vec): w=fr*np.exp(-((x*s-fx)/sx)**2-((y-fy)/sy)**2); return w[:,None]*np.array(vec)*[s,1,1]
corn={s:(base[head]+T['mouthSmileLeft'][head]*0)[np.argmax((x[head]*s)*0+np.exp(-((x[head]*s-.034)/.004)**2-((y[head]-1.449)/.004)**2)*(z[head]>.07))] for s in(1,-1)}; cx_,cy_=abs(corn[1][0]),corn[1][1]; print('mouth corner',corn[1].round(4))
for s,n in((1,'Left'),(-1,'Right')):
    side=ss(-.004,.004,x*s)[:,None]
    T['cheekSquint'+n]=field(s,.056,EC[1]-.040,.024,.014,(.0010,.0074,.0088))+T['eyeSquint'+n]*.35
    T['noseSneer'+n]=field(s,.020,1.493,.013,.012,(.0010,.0042,.0012))+field(s,.012,1.462,.012,.007,(0,.0024,.0004))+T['browDown'+n]*.25
    T['mouthDimple'+n]=field(s,cx_+.003,cy_,.011,.011,(.0034,.0008,-.0050))
    T['mouthPress'+n]=(T['viseme_PP']*side)*.9+field(s,.017,1.4445,.02,.006,(0,.0018,-.0012))+field(s,.017,1.457,.02,.006,(0,-.0014,-.0010))
    T['mouthFrown'+n]=field(s,cx_,cy_,.016,.013,(-.0010,-.0062,-.0010))
    T['eyeLowerUp'+n]=T['eyeSquint'+n].copy(); lowm=(y>EC[1])[:,None]; T['eyeLowerUp'+n]*=np.where(lowm,.15,1.15)
T['cheekPuff']=sum(field(s,.050,1.455,.022,.020,(.0045,0,.0058)) for s in(1,-1)); T['mouthRollLower']=field(1,0,1.4440,.030,.0065,(0,.0022,-.0040)); T['mouthRollUpper']=field(1,0,1.4570,.030,.006,(0,-.0018,-.0032))
tw=tongue[:,None]*ss(.05,.115,z)[:,None]; T['tongueOut']=tw*np.array([0,.0035,.030]); T['tongueUp']=tw*np.array([0,.0125,.004])
T['mouthLeft']=field(1,0,1.449,.045,.022,(.0065,0,0))*(~brow)[:,None]; T['mouthRight']=-T['mouthLeft']
jm_=np.abs(T0['jawOpen']).max(1); upl=(fr*np.exp(-((x/.030)**2+((y-1.4555)/.0095)**2)**2)*ss(.016,.004,jm_))[:,None]; T['smileOpen']=T['smileOpen']+upl*np.array([0,.0068,.0012])
S=lambda **k:sum(T[n]*v for n,v in k.items())
T['smile']=S(mouthSmileLeft=.78,mouthSmileRight=.74,smileOpen=.52,eyeSquintLeft=.18,eyeSquintRight=.18,cheekSquintLeft=.45,cheekSquintRight=.45)
cu=sum(field(s,cx_-.002,cy_,.015,.010,(.0010,.0046,-.0006)) for s in(1,-1))+sum(field(s,.020,cy_,.010,.008,(0,.0012,0)) for s in(1,-1)); base=base+cu; T['smirk']=T['smirk']-cu; T['smile']=T['smile']-.35*cu; qT[:nF]=base+T['smirk']
jr=np.abs(T0['jawOpen']).max(1)/np.abs(T0['jawOpen']).max(); Nb=normals(base,I); under=head*ss(.34,.18,jr)*(np.abs(base[:,0])<.042)*(np.abs(base[:,1]-1.455)<.017)*(base[:,2]>.085)*np.maximum(ss(-.10,-.45,Nb[:,1]),ss(.25,-.05,Nb[:,2]))*ss(.040,.026,np.abs(base[:,0])); T['smirk']=T['smirk']+0*under[:,None]; print('inner lip points lifted',(under>.5).sum())      # the inside of the upper lip does not hang over the teeth
# the smile of the picture, exactly: the four lines of the mouth as they stand now are led onto the lines read off the picture
Ih=I[head[I].all(1)]; cf=front((0,1.45,.1),.12,1200,1200); ib,_,_=rast(cf.proj(base),Ih,1200,1200,False); seen=np.zeros(nF,bool); seen[np.unique(Ih[ib[ib>=0]])]=True; sw=np.zeros(iv.max()+1,bool); sw[iv[seen]]=True; seen=sw[iv]
def rs2(L,n): s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; u=np.linspace(0,s[-1],n); return np.stack([np.interp(u,s,L[:,k]) for k in(0,1)],1)
from scipy.interpolate import RBFInterpolator as RB_
g_=K.MOUTH; mz=head&(base[:,2]>.075)&(np.abs(base[:,0])<.043)&(np.abs(base[:,1]-1.449)<.020)
for it in range(0):      # (now done by the new mouth in mouth.py)
    Q_=base+T['smirk']; pq=cam.proj(Q_)[:,:2]; pc=[]
    for s in(-1,1): k=np.where(mz&(np.abs(base[:,0]*s-.0355)<.0035)&(np.abs(base[:,1]-1.4500)<.0045))[0]; pc.append(pq[k].mean(0))
    ex=(pc[1]-pc[0]); L0=np.linalg.norm(ex); ex/=L0; ey=np.array([-ex[1],ex[0]]); u_=(pq-pc[0])@ex; v_=(pq-pc[0])@ey; src_=[];dst=[]
    for nm_,grp,sg in(('upIn',(jr<.34)&(np.abs(base[:,1]-1.4555)<.010),1),('loIn',(jr>.34)&(np.abs(base[:,1]-1.4445)<.010),-1)):
        P_=[pc[0]]
        for a in np.linspace(.07,.93,15)*L0: k=np.where(mz&seen&grp&(np.abs(u_-a)<L0*.05))[0]; P_+=([pc[0]+ex*a+ey*(v_[k]*sg).max()*sg] if len(k) else [])
        P_.append(pc[1]); src_.append(rs2(np.array(P_),13)); dst.append(rs2(g_[nm_],13))
    for nm_,fy in(('upTop',lambda t:1.4459+.0118-.0100*t*t),('loBot',lambda t:1.4459-.0142+.0120*t*t)):
        ts=np.linspace(-.85,.85,11); mw_=.0355; kk=[np.where(mz&seen)[0][np.hypot(base[mz&seen][:,0]-t*mw_,base[mz&seen][:,1]-fy(t)).argmin()] for t in ts]; src_.append(pq[kk]); s_=(np.array(ts)+1)/2; l=rs2(g_[nm_],101); dst.append(l[(s_*100).astype(int)])
    A_=np.vstack(src_); B_=np.vstack(dst); A_=A_+np.random.default_rng(1).normal(size=A_.shape)*.01; e_=np.linalg.norm(A_-B_,axis=1); print('mouth lines off by % of face',round(e_.mean()/7.45,2),round(e_.max()/7.45,2)); f_=RB_(A_,B_-A_,smoothing=6,kernel='thin_plate_spline',degree=0); dm=cKDTree(A_).query(pq)[0]; w_=ss(75,12,dm)*(head&(base[:,2]>.05)&(np.abs(base[:,0])<.075)); D2=f_(pq)*w_[:,None]*.9; zc_=-cam.view(Q_)[:,2]; T['smirk']+=(D2[:,:1]*cam.R[0]-D2[:,1:]*cam.R[1])*(zc_/cam.f)[:,None]
mk_=cKDTree(base[head]).query(base*M)[1]; mk_=np.where(head)[0][mk_]; Dm=T['smirk']; sym=np.where((base[:,0]<0)[:,None],Dm,Dm[mk_]*M); mid_=np.exp(-(base[:,0]/.012)**2)[:,None]; sym=sym*(1-.5*mid_)+.5*mid_*(np.where((base[:,0]<0)[:,None],Dm[mk_]*M,Dm)); sym[~head]=0; sym[brow]=0
low_=ss(.10,.7,np.abs(T0['jawOpen']).max(1)/np.abs(T0['jawOpen']).max())[:,None]*head[:,None]
ulp=(head*ss(.34,.18,jr)*np.exp(-((base[:,1]-1.456)/.014)**2)*(base[:,2]>.07))[:,None]; arc=ulp*np.exp(-(base[:,0:1]/.016)**2)*np.array([0,-.0062,.0004])+sum(field(s,.034,cy_,.013,.012,(.0012,.0044,0)) for s in(1,-1)); sym=sym+arc; lz_o=1-np.exp(-((base[:,0]/.043)**2+((base[:,1]-1.449)/.0145)**2)**4); sym=smooth(sym,head*(base[:,2]>.04)*lz_o*np.exp(-((np.abs(base[:,0])-.044)/.036)**2-((base[:,1]-1.445)/.036)**2),44)
T['smile']=sym+.30*(T['eyeSquintLeft']+T['eyeSquintRight'])+.55*(T['cheekSquintLeft']+T['cheekSquintRight']); T['smileOpen']=sym*1.08+.26*T['jawOpen']+.90*(T['cheekSquintLeft']+T['cheekSquintRight'])+.45*(T['eyeSquintLeft']+T['eyeSquintRight'])
for s,n in((1,'Left'),(-1,'Right')): T['mouthSmile'+n]=T['mouthSmile'+n]*np.array([1.15,.66,1.])
for n in('browInnerUp','browOuterUpLeft','browOuterUpRight'): T[n]=T[n]*1.45
for n in('eyeWideLeft','eyeWideRight'): T[n]=T[n]*1.5
for n in('Left','Right'): T['eyeBlink'+n]=T['eyeBlink'+n]+.38*T['eyeSquint'+n]*(base[:,1]<EC[1])[:,None]
for k in list(T): q=base+T[k]; q[head]=out(q[head],BR+GAP); T[k]=q-base
# the upper teeth stand as far in front as the lips allow in every shape: column by column behind the lip
from scipy.interpolate import LinearNDInterpolator as LN_
tu_=np.where((teeth|(isl==2))&~lowm_)[0]; Xc=np.linspace(-.045,.045,19); need=np.zeros(19); fz_=head&(np.abs(base[:,0])<.06)&(base[:,1]>1.435)&(base[:,1]<1.50)&(base[:,2]>.05)&(under<.3)
for shp in(None,'smirk','smile','smileOpen','viseme_PP','viseme_E','viseme_I','jawOpen','viseme_FF'):
    k_=0 if shp is None else 1; Q_=base+(T[shp] if shp else 0); Nq=normals(Q_,I); fr2=fz_&(Nq[:,2]>.12)&(jr<.45); zi=LN_(Q_[fr2][:,:2],Q_[fr2][:,2]); up_l=fr2&(np.abs(base[:,1]-1.4555)<.012); t_=Q_[tu_]; zf_=zi(t_[:,:2]); rimy=np.array([Q_[up_l&(np.abs(Q_[:,0]-a)<.005)][:,1].min() if (up_l&(np.abs(Q_[:,0]-a)<.005)).any() else 9 for a in Xc]); ry=np.interp(t_[:,0],Xc,rimy); d_=np.where(np.isfinite(zf_)&(t_[:,1]>ry+.0005),t_[:,2]-(zf_-.0016),0); ci=np.abs(t_[:,0:1]-Xc[None]).argmin(1); np.maximum.at(need,ci,d_)
# the inside of the upper lip goes up behind the lip when he smiles: nothing dark between lip and teeth
Ih=I[head[I].all(1)]; cf=front((0,1.45,.1),.12,1200,1200); ib,_,_=rast(cf.proj(base),Ih,1200,1200,False); seen=np.zeros(nF,bool); seen[np.unique(Ih[ib[ib>=0]])]=True; sw=np.zeros(iv.max()+1,bool); sw[iv[seen]]=True; seen=sw[iv]; inside=head&~seen&(jr<.34)&(np.abs(base[:,0])<.040)&(np.abs(base[:,1]-1.456)<.022)&(base[:,2]>.070); print('inside of the upper lip',inside.sum())
for shp in('smirk','smile','smileOpen'):
    Q_=base+T[shp]; ri=np.where(head&seen&(jr<.34)&(np.abs(base[:,1]-1.4555)<.011)&(base[:,2]>.075))[0]; ry_=[];rz_=[]
    for a in Xc: k=ri[np.abs(Q_[ri,0]-a)<.0045]; ry_.append(Q_[k,1].min() if len(k) else np.nan); rz_.append(Q_[k[Q_[k,1].argmin()],2] if len(k) else np.nan)
    ry_,rz_=[np.interp(Xc,Xc[np.isfinite(v)],np.array(v)[np.isfinite(v)]) for v in(ry_,rz_)]; g=np.abs(Xc)<.037
    if shp=='smirk': cu_=ry_.copy()
    else: a_c=.5*(np.interp(-.034,Xc,ry_)+np.interp(.034,Xc,ry_)); cu_=a_c+.0006-.0052*np.exp(-(Xc/.022)**2)
    dc=gf((cu_-ry_)*ss(.040,.033,np.abs(Xc)),.8); wu=head*ss(.40,.25,jr)*(base[:,2]>.07)*ss(.0185,.004,Q_[:,1]-np.interp(Q_[:,0],Xc,ry_))*ss(-.012,-.006,Q_[:,1]-np.interp(Q_[:,0],Xc,ry_)); T[shp][:,1]+=wu*np.interp(Q_[:,0],Xc,dc); Q_=base+T[shp]; ry_=ry_+dc; ix=np.where(inside)[0]; rx=Q_[ix,0]; Y,Z=np.interp(rx,Xc,ry_),np.interp(rx,Xc,rz_); d_=np.clip(Z-Q_[ix,2],.0,.03); tp_=ss(.036,.027,np.abs(rx)); ny=np.maximum(Q_[ix,1],Y+np.minimum(.0062,.0012+d_*.9)); nz=np.minimum(Q_[ix,2],Z-.0016); T[shp][ix,1]+=(ny-Q_[ix,1])*tp_; T[shp][ix,2]+=(nz-Q_[ix,2])*tp_
tz_=np.array([base[tu_][np.abs(base[tu_,0]-a)<.0035][:,2].max() if (np.abs(base[tu_,0]-a)<.0035).any() else np.nan for a in Xc]); okc=np.isfinite(tz_); tz_=np.interp(Xc,Xc[okc],tz_[okc])
def rimz(shp):
    Q_=base+(T[shp] if shp else 0); u_=np.where(head&(jr<.3)&(np.abs(base[:,1]-1.4545)<.012)&(base[:,2]>.075))[0]; o=[]
    for a in Xc: k=u_[np.abs(Q_[u_,0]-a)<.0045]; k=k[Q_[k,2]>Q_[k,2].max()-.010] if len(k) else k; o.append(Q_[k[Q_[k,1].argmin()],2] if len(k) else np.nan)
    o=np.array(o); g=np.isfinite(o); return gf(np.interp(Xc,Xc[g],o[g]),1.)
z0=rimz(None)-.0085; base[tu_,2]+=np.interp(base[tu_,0],Xc,z0-tz_)
for shp,back in(('smirk',.0026),('smile',.0030),('smileOpen',.0030)): d_=rimz(shp)-back-z0; T[shp][tu_,2]=np.interp(base[tu_,0],Xc,d_); T[shp][tu_,:2]=0; T[shp][tu_,0]=.16*np.sign(base[tu_,0])*np.maximum(0,np.abs(base[tu_,0])-.010)*(1. if shp!='smirk' else (base[tu_,0]<0)*1.1); print(shp,'teeth forward mm',(d_*1000).round(1)[4:15:2])
for shp in('jawOpen','viseme_aa','viseme_E'): T[shp][tu_,1]-=.0058; T[shp][tu_,2]+=.0030
qT[:nF]=base+T['smirk']
# ---------------------------------------------------------------- the skin picture out of the target
Sz=2048; old=src.tex('rio_skin_color'); uv=F['TEXCOORD_0'].astype(float); Ih=I[head[I].all(1)]; suv=SK['TEXCOORD_0'][sc].astype(float); AUV=np.vstack([uv,suv]); AI=Ia
allN=np.vstack([base,scp]); idx,bar,_=rast(np.c_[AUV*Sz,np.zeros(len(AUV))],AI,Sz,Sz,False); ok=idx>=0; tri=AI[idx[ok]]; bb=bar[ok]; at=lambda V:(V[tri]*bb[...,None]).sum(1); X=at(allN); XT=at(qT); NT=nm(at(normals(qT,Ia))); Nn=nm(at(normals(allN,Ia)))
pr=cam.proj(XT); _,_,zb=rast(cam.proj(qT),AI,cam.W,cam.H,False); 
def samp(im,p,o=1): return map_coordinates(im,[p[:,1]-.5,p[:,0]-.5],order=o,mode='nearest')
vis=pr[:,2]<samp(np.where(zb>1e8,9,zb),pr,0)+.004; vd=nm(campos-XT); cs=(NT*vd).sum(1)
# what in the picture is not skin
mk=Image.new('L',K.SIZE,0); d=ImageDraw.Draw(mk)
for b in(K.BROW_R,K.BROW_L): q=[tuple(p) for p in np.vstack([b['top'],b['bot'][::-1]])]; d.polygon(q,fill=255); d.line(q+q[:1],fill=255,width=22,joint='curve')
d.line([(850,740),(858,790),(845,812)],fill=255,width=26)
for e in(K.EYE_R,K.EYE_L): q=[tuple(p) for p in np.vstack([e['up'],e['lo'][::-1]])]; d.polygon(q,fill=255); d.line([tuple(p) for p in e['up']],fill=255,width=21,joint='curve'); d.line([tuple(p) for p in e['lo']],fill=255,width=24)
d.line([(905,640),(850,800),(815,860),(790,930),(745,1000),(700,1050),(640,1091)],fill=255,width=46); d.line([(662,850),(674,900)],fill=255,width=20)
q=[tuple(p) for p in np.vstack([K.MOUTH['upIn'],K.MOUTH['loIn'][::-1]])]; d.polygon(q,fill=255); d.line(q+q[:1],fill=255,width=9); mk=np.asarray(mk)>0
lum=Tg@[.3,.59,.11]; yy,xx=np.mgrid[:K.SIZE[1],:K.SIZE[0]]; hue_t=(Tg[...,2]>Tg[...,0]*1.02); fore=(yy<645)&(xx>470)&(yy>300); hair=(hue_t|((lum<.30)&fore)|((lum<.36)&(xx>832)&(yy>560)&(yy<850))); hair=binary_dilation(hair&(yy<850)|(hue_t&(yy>=830)),iterations=13); side=(xx<470)&(yy<720)                # the shaved side is wanted
bad=mk|(hair&~side); bad|=(lum<.17)&(yy>820)&(xx<680)&False
W=np.clip((cs-.22)/.6,0,1)**1.5*vis*(1-samp(gf(bad.astype(float),1.5),pr)).clip(0,1)**3; tu=(AUV[tri]*bb[...,None]).sum(1); tu[:,0]=np.minimum(tu[:,0],1-tu[:,0]); isf=(tri<nF).all(1); ear=isf&(tu[:,0]<.22)&(tu[:,1]<.37)&(np.abs(X[:,0])>.1045-.10*np.clip(-X[:,2]-.02,0,.05))&((np.abs(X[:,0])>.118)|(X[:,2]>-.030)); back=isf&(tu[:,1]>.565); behind=isf&~ear&(tu[:,0]<.22)&(tu[:,1]<.37)
C=np.stack([samp(Tg[...,k],pr) for k in range(3)],1); C=C**2.2
# light out: second order light by direction, fitted on clean skin
n=NT@cam.R.T; Bf=np.stack([np.ones(len(n)),n[:,0],n[:,1],n[:,2],n[:,0]*n[:,1],n[:,1]*n[:,2],n[:,0]*n[:,2],3*n[:,2]**2-1,n[:,0]**2-n[:,1]**2],1); px=np.array([(500,395),(487,415),(462,465),(440,505),(400,527),(365,545),(345,580),(330,610),(300,660),(276,700)],float); kp=cKDTree(pr[(W>.05)][:,:2]); dd,ii=kp.query(px); HL=X[W>.05][ii]; hl=HL[HL[:,1].argsort()]; lz=np.interp(X[:,1],hl[:,1],hl[:,2],left=hl[0,2]-.03,right=hl[-1,2]); shaved=(X[:,1]>1.47)&(np.abs(X[:,0])>.060)&(X[:,2]<lz+.004); fit_=(W>.35)&~shaved&~ear&(X[:,1]>1.39)
L=np.zeros_like(C); 
for k in range(3):
    b=np.log(C[fit_,k]+1e-4); BB=Bf[fit_]; c=np.linalg.solve(BB.T@BB+np.eye(9)*60,BB.T@b); c0=c.copy(); L[:,k]=np.exp(np.clip(Bf@c,b.mean()-.5,b.mean()+.42)); L[:,k]/=np.exp(b.mean())
A_=C/(.35+.65*L); ref=np.median(A_[fit_],0); print('skin tone',(ref**(1/2.2)*255).round())
def img(v,ch=3): o=np.zeros((Sz,Sz,ch)) if ch>1 else np.zeros((Sz,Sz)); o[ok]=v; return o
Ci,Wi=img(A_),img(W,1); Wf=Wi*(1-img(shaved|ear,1))
fl=lambda a:a[:,::-1]; fc=np.zeros((Sz,Sz),bool); fc[ok]=(tri<nF).all(1)
W2=np.where(fc,fl(Wi)*.9,0); w1=Wi**4; w2=W2**4; num=Ci*w1[...,None]+fl(Ci)*w2[...,None]; den=w1+w2
# the scalp: mirror by the nearest place
sm_=(tri>=nF).all(1); kt=cKDTree(X[W>.25]); dd,ii=kt.query(X[sm_]*M); wv=(W[W>.25][ii]**4)*(dd<.004); t_=np.zeros(len(X)); t_[sm_]=wv; cc=np.zeros((len(X),3)); cc[sm_]=A_[W>.25][ii]; num+=img(cc*t_[:,None]); den+=img(t_,1)
def pushpull(num,den,mask):
    v=num/np.maximum(den,1e-9)[...,None]; w=np.clip(den*60,0,1); o=v*w[...,None]; ww=w.copy()
    for s in(3,6,12,24,48,96,200):
        a=gf(w*mask,s); b=np.stack([gf(v[...,k]*w*mask,s) for k in range(3)],-1); r=np.clip(1-ww,0,1); g_=np.clip(a*25,0,1); o+=(b/np.maximum(a,1e-6)[...,None])*(r*g_)[...,None]; ww=ww+r*g_
    return o/np.maximum(ww,1e-6)[...,None]
AL=pushpull(num,den,(~img(shaved,1).astype(bool)).astype(float)); a=AL[ok]; wn=np.clip(den[ok]*60,0,1); ax_=np.abs(X[:,0]); xx,yy_,zz=X.T
fine=lambda s,sd:gf(np.random.default_rng(sd).normal(size=(Sz,Sz)),s)[ok]
# big soft light still in it: out (all of it on the forehead, part elsewhere); lines beside the mouth: softer
okf=np.zeros((Sz,Sz)); okf[ok]=(isf&~ear&~back&~shaved).astype(float); lum_=gf((AL@[.3,.59,.11])*okf,70)/np.maximum(gf(okf,70),1e-3); rl=ref@np.array([.3,.59,.11]); fh=ss(1.565,1.585,yy_)*ss(.0,.05,zz); k_=np.clip(rl/np.maximum(lum_[ok],1e-3),.6,1.7)**(.50+.5*fh); a=a*k_[:,None]
soft=np.stack([gf(AL[...,k]*okf,26)/np.maximum(gf(okf,26),1e-3) for k in range(3)],-1)[ok]*k_[:,None]; mw=cx_; yl=1.4459
lipm=ss(mw+.001,mw-.003,ax_)*ss(yl+.0125-.010*(ax_/mw)**2,yl+.0105-.010*(ax_/mw)**2,yy_)*ss(yl-.0150+.012*(ax_/mw)**2,yl-.0130+.012*(ax_/mw)**2,yy_); ring=np.exp(-(((ax_-mw-.009)/.024)**2+((yy_-yl-.004)/.019)**2)**2)*(1-lipm)*(zz>.05); sn=soft*(rl/np.maximum(soft@np.array([.3,.59,.11]),1e-3)*.97)[:,None]; a=a+(sn-a)*(.93*ring)[:,None]
rg2=np.maximum(np.exp(-(((ax_-.031)/.016)**2+((yy_-1.474)/.016)**2)**2)*ss(.0,.004,np.hypot(ax_*.9,yy_-1.492)-.0245),.75*np.exp(-((ax_/.030)**2+((yy_-1.404)/.017)**2)**2))*(zz>.05)*(1-lipm); a=a+(soft-a)*(.8*rg2)[:,None]
bl_=np.exp(-((yy_-(yl+.0135-.0095*np.clip(ax_/mw,0,1.2)**2))/.0042)**2)*ss(.050,.038,ax_)*(1-lipm)*(zz>.05); a=a+(sn-a)*np.clip(1.2*bl_,0,.95)[:,None]
cz_=np.exp(-((ax_-mw-.0005)/.0085)**4-((yy_-yl)/.0055)**4)*(zz>.05); a=a+(np.array([.90,.84,.82])*sn-a)*np.clip(1.3*cz_,0,1)[:,None]
bm=Image.new('L',K.SIZE,0); d=ImageDraw.Draw(bm)
for b in(K.BROW_R,K.BROW_L): q=[tuple(p) for p in np.vstack([b['top'],b['bot'][::-1]])]; d.polygon(q,fill=255); d.line(q+q[:1],fill=255,width=44,joint='curve')
bz=img(samp(gf(np.asarray(bm)/255.,7),pr)*(cs>.1)*isf*(zz>.02),1); bz=np.where(fc,np.maximum(bz,fl(bz)),bz)[ok]; sf2=np.stack([gf(AL[...,k]*okf,17)/np.maximum(gf(okf,17),1e-3) for k in range(3)],-1)[ok]*k_[:,None]; a=a+(sf2-a)*np.clip(bz*1.2,0,1)[:,None]
fm=Image.new('L',K.SIZE,0); d=ImageDraw.Draw(fm); d.ellipse((318,775,412,895),fill=255); d.ellipse((676,945,760,1035),fill=255); fz=img(samp(gf(np.asarray(fm)/255.,12),pr)*(cs>.1)*isf*(zz>.02),1); fz=np.where(fc,np.maximum(fz,fl(fz)),fz)[ok]*(1-lipm); sn=soft*(rl/np.maximum(soft@np.array([.3,.59,.11]),1e-3)*.98)[:,None]; a=a+(sn-a)*np.clip(.9*fz,0,.82)[:,None]
jw_=isf*ss(.062,.078,ax_)*ss(1.480,1.462,yy_)*(~ear)*(1-back)*(yy_>1.39); a=a+(sn-a)*(.9*jw_)[:,None]
# the lids: one clean warm tone, a soft darker fold
lb=np.maximum(-T['eyeBlinkLeft'][:,1],-T['eyeBlinkRight'][:,1]); lb=(np.r_[lb,np.zeros(len(scp))][tri]*bb).sum(1); lt=ss(.0004,.0050,lb)*isf; lidc=ref*np.array([.80,.69,.63]); dl_=np.minimum(*[np.linalg.norm(X-eyec(s),axis=1) for s in(1,-1)]); lz2=isf*ss(BR+.0135,BR+.007,dl_)*ss(EC[1]-.002,EC[1]+.007,yy_)*(zz>.05); a=a+(lidc*1.02-a)*(.80*lz2)[:,None]
a=a+(lidc*(1-.16*np.exp(-((lb-.0022)/.0011)**2))[:,None]-a)*(.88*lt)[:,None]
fhs=np.stack([gf(AL[...,k]*okf,40)/np.maximum(gf(okf,40),1e-3) for k in range(3)],-1)[ok]; fhs=fhs*(rl/np.maximum(fhs@np.array([.3,.59,.11]),1e-3))[:,None]; a=a+(fhs*(1+.02*fine(1.2,3)[:,None]*3)-a)*(fh*ss(1.578,1.592,yy_))[:,None]
a[behind]=ref*np.array([.80,.72,.70]); nk=np.maximum(ss(1.402,1.380,yy_)*ss(.125,.06,zz),back*1.); neckc=ref*np.array([.66,.60,.58]); a=a*(1-nk[:,None])+neckc*nk[:,None]
ek=ear*1.; a=a*(1-ek[:,None])+ref*np.array([1.02,.86,.80])*ek[:,None]
# the shaved side: the sharp corner line of the picture, taken to the side view; darker to the top, thin at the ear
low=np.interp(zz,[-.14,-.10,-.07,-.045,-.025,-.01,.02],[1.418,1.420,1.432,1.470,1.505,1.500,1.485]); 
def vn(p,seed):
    i=np.floor(p).astype(np.int64); f=p-i; f=f*f*(3-2*f); r=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1): q=(i[...,0]+dx)*374761393+(i[...,1]+dy)*668265263+(i[...,2]+dz)*2147483647+seed*974711; q=(q^(q>>13))*1274126177; q=((q^(q>>16))&0xffff)/65535.; r=r+q*(f[...,0] if dx else 1-f[...,0])*(f[...,1] if dy else 1-f[...,1])*(f[...,2] if dz else 1-f[...,2])
    return r
sl_=X+np.array([0,1,0])*(zz*-.35)[:,None]; st=(vn(sl_*[1500,900,1500],9)-.5)*3.; st2=(vn(sl_*[1100,300,1100],10)-.5)*2.6+(vn(sl_*[620,200,620],11)-.5)*1.2
line=ss(-.0022,.0016,lz-zz+.0006*st); dens=ss(1.492,1.622,yy_)*.86+.15; dens=dens*ss(-.004,.016,yy_-low); hk=line*np.clip(dens+(st2*.10+st*.05)*(4*dens*(1-dens)+.15),0,1)*(~ear)*(yy_>1.41)*(1-back*ss(1.445,1.425,yy_)); top=isf&(yy_>1.615)
sf_=(~isf)&(zz>lz); a[sf_]=ref*np.array([.94,.90,.88]); tf=ss(1.643,1.650,yy_+.0025*st2*.4)*(zz>lz-.004)*(isf|sm_)*(~ear)*(~back); a=a*(1-tf[:,None])+np.array([.0125,.0085,.0075])*tf[:,None]
hc=np.array([.0165,.0092,.0066])*(1+.35*np.clip(st2,-1,1))[:,None]; und=ref*np.array([.80,.70,.63]); a=a*(1-(line*ss(-.004,.01,yy_-low)*(~ear))[:,None])+(und*(line*ss(-.004,.01,yy_-low)*(~ear))[:,None]); a=a*(1-hk[:,None])+hc*hk[:,None]
pickle.dump(dict(X=X,sh=shaved,W=W,AL=a),open('/dev/shm/w/t/dbg.pkl','wb'))
# more small soft freckles, over the nose too; lips a little lighter and pinker
rng=np.random.default_rng(12); amt=np.zeros(len(X)); Ff=np.where(isf&(zz>.05)&(yy_>1.455)&(yy_<1.525))[0]; XY=X[Ff][:,:2]; n_=0
while n_<74:
    fx=rng.uniform(-.085,.085); fy=1.4985+rng.normal(0,.0095)-.10*max(0,abs(fx)-.05)
    if rng.random()<.35+.5*np.exp(-((abs(fx)-.045)/.022)**2) and fy<1.516: r_=rng.uniform(.0006,.00125); d_=np.hypot(XY[:,0]-fx,XY[:,1]-fy); amt[Ff]=np.maximum(amt[Ff],rng.uniform(.25,.7)*ss(1.4*r_,.3*r_,d_)); n_+=1
a=a*(1-.52*amt[:,None]*np.array([.55,.9,1.]))
a=a+(np.array([.46,.135,.095])-a)*((.40+.22*(yy_<yl))*lipm)[:,None]; rd_=.22*np.exp(-((xx/.020)**2+((yy_-1.492)/.011)**2))*(zz>.11)+.16*np.exp(-(((ax_-.058)/.022)**2+((yy_-1.487)/.016)**2))*(zz>.04); a=a*(1+rd_[:,None]*np.array([.18,-.30,-.38]))
rg_=np.exp(-(((ax_-mw-.004)/.026)**2+((yy_-yl+.004)/.026)**2)**2)*(1-lipm)*(zz>.05)*isf*(1-np.exp(-((ax_/.026)**2+((yy_-1.490)/.014)**2)**3)); wm_=img(rg_*(1-lipm),1); tmp=img(a); mm_=img(((1-lipm)*isf*(zz>.05)),1); bl2=np.stack([gf(tmp[...,k]*mm_,20)/np.maximum(gf(mm_,20),1e-3) for k in range(3)],-1)[ok]; a=a+(bl2-a)*np.clip(1.3*rg_,0,.96)[:,None]
a=a*np.array([.88,.99,1.05]); im=old**2.2; im[ok]=a; Image.fromarray((np.clip(im,0,1)**(1/2.2)*255).astype(np.uint8)).save('/dev/shm/w/t/skin0.png')
pickle.dump(dict(base=base,T=T,scp=scp,EC=EC,BR=BR,IR=IR/BR,im=im,ok=ok,X=X,Nn=Nn,ref=ref,qT=qT,RIM=RIM,cam=D['cam'],shaved=shaved,wn=wn,ear=ear,ax=ax_,Ia=Ia,AUV=AUV,W=W,tri=tri,isl=isl,GAP=GAP),open(sys.argv[4],'wb'))
imc=lambda V:np.stack([samp(im[...,k],V*Sz) for k in range(3)],1)**(1/2.2)
E=[]
def ball(s):
    u,v_=np.meshgrid(np.linspace(0,2*np.pi,25),np.linspace(0,1.7,14)); q=np.stack([np.sin(v_)*np.cos(u),np.sin(v_)*np.sin(u),np.cos(v_)],-1).reshape(-1,3); f=[]
    for j in range(13):
        for i in range(24): p=j*25+i; f+=[[p,p+25,p+1],[p+1,p+25,p+26]]
    return q,np.array(f)
def show(cm,ex):
    q=base+sum((T[k]*w for k,w in ex.items()),0*base); Q=np.vstack([q,scp]); parts=[]; 
    idx,bar,zb=rast(cm.proj(Q),Ia,cm.W,cm.H,False); uvp,_=interp(AUV,Ia,idx,bar); m=idx>=0; o=np.ones((cm.H,cm.W,3))*(.86,.68,.55); n_,_=interp(normals(Q,Ia)@cm.R.T,Ia,idx,bar); n_=nm(n_); l=.55+.55*np.clip(n_@nm(np.array([-.4,.5,.75]))*.75+.25,0,1); o[m]=imc(uvp[m])*l[m][:,None]
    mo=I[(~(head|brow))[I].all(1)]; i2,b2,z2=rast(cm.proj(q),mo,cm.W,cm.H,False); cc=np.where(teeth[:,None],(.95,.92,.88),(.5,.15,.15)); k=(i2>=0)&(z2<zb); o[k]=interp(cc,mo,i2,b2)[0][k]; zb=np.minimum(zb,z2)
    for s in(1,-1):
        d_,f=ball(s); V=eyec(s)+d_*BR; g_=nm(np.linalg.inv(cm.R)@-cm.t-eyec(s)); i3,b3,z3=rast(cm.proj(V),f,cm.W,cm.H,False); k=(i3>=0)&(z3<zb); dp,_=interp(d_@g_,f,i3,b3); r=np.sqrt(np.clip(1-dp**2,0,1))/(IR/BR); r[dp<0]=9; c=np.where((r<.5)[...,None],.02,np.where((r<1)[...,None],(.75,.42,.08),(.93,.9,.88))); o[k]=c[k]
    return o
s_=(slice(380,1260),slice(40,940)); a1=show(cam,dict(smirk=1)); row1=np.hstack([Tg[s_],a1[s_]]); r2=[show(front((0,1.495,.03),.30,600,600,yw),ex) for yw,ex in((0,dict(smirk=.8)),(38,dict(smirk=.8)),(0,dict(eyeBlinkLeft=1,eyeBlinkRight=.5)),(0,dict(jawOpen=.8)),(0,dict(smile=1)),(90,{}))]
save(np.vstack([row1,np.hstack(r2[:3]),np.hstack(r2[3:])]),'/dev/shm/w/t/h.jpg')
