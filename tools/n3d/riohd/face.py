"""Rio, face round (lane n33): rio.glb (Snow, CC-BY, see tools/n3d/characters) -> riohd_raw.glb. Forms, lids, lashes, brows, eyeballs, teeth, curls and a new skin picture, all by numbers.
python3 face.py rio.glb out.glb"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from g import *
from numba import njit
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt
from scipy.spatial import cKDTree
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1)); G_=lambda u,m,s:np.exp(-((u-m)/s)**2); rgb=lambda *c:np.array(c,float)/255; mix=lambda a,b,k:a+(b-a)*np.asarray(k)[...,None]
rng=np.random.default_rng(7); src=G(sys.argv[1]); F=src.get('Face'); P0=F['POSITION'].copy(); isl=islands(P0,F['I']); nm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
EC=np.array([.04375,1.5355,.0781]); BR=.0376; T0={k:v.copy() for k,v in F['T'].items()}
head=isl==0; brow=(isl==23)|(isl==1); gum=np.isin(isl,[2,3]); tongue=isl==10; teeth=~(head|brow|gum|tongue)
# ---------------------------------------------------------------- forms
def eyec(sg): return EC*np.array([sg,1,1])
def warp(p):
    p=np.array(p,float); x,y,z=p.T; ax=np.abs(x); fr=ss(-.01,.05,z); x2=x.copy(); y2=y.copy(); z2=z.copy()
    # chin: round and a little wider, not a point; jaw side soft
    c=fr*G_(y,1.398,.020); x2=x2*(1+.05*c*(1-ss(.045,.075,ax))); z2+=c*.004*(1-ss(.0,.05,ax)); y2+=fr*.006*ss(1.425,1.385,y)*(1-ss(.0,.045,ax))
    x2=x2*(1-.075*fr*G_(y,1.440,.028)*ss(.03,.08,ax)*1.45); x2=x2*(1-.040*fr*ss(1.55,1.50,y)*ss(.02,.07,ax))
    # cheeks: fuller, higher
    z2+=fr*.0048*G_(ax,.063,.026)*G_(y,1.487,.020); x2+=np.sign(x)*fr*.0025*G_(ax,.082,.02)*G_(y,1.490,.022)
    # nose: smaller wings, round tip, softer bridge
    n=(z>.095)*G_(y,1.497,.016)*(1-ss(.028,.042,ax)); x2=x2*(1-.31*n); z2+=(z>.10)*(.0060*G_(ax,0,.010)*G_(y,1.500,.011)); y2+=(z>.10)*.0025*G_(ax,0,.022)*G_(y,1.492,.012)
    # lips: a clear bow, fuller under lip
    z2+=(z>.095)*(.0020*G_(ax,0,.022)*G_(y,1.447,.0055)+.0010*G_(ax,.009,.006)*G_(y,1.463,.004))
    # temples: less box; forehead round
    x2=x2*(1-.045*ss(1.565,1.63,y)*ss(.06,.10,ax)*ss(-.03,.03,z)); z2+=fr*.004*G_(ax,0,.045)*G_(y,1.60,.03)
    # bigger eyes: everything around the eye opens a little
    for sg in(1,-1):
        e=eyec(sg)[:2]; d=np.stack([x2,y2],1)-e; k=.15*np.exp(-(np.linalg.norm(d,axis=1)/.034)**4)*(z>.075); x2+=d[:,0]*k*.55; y2+=d[:,1]*k
    return np.stack([x2,y2,z2],1)
def outball(q,R,zmin=.004):
    q=q.copy()
    for sg in(1,-1):
        d=q-eyec(sg); l=np.linalg.norm(d,axis=1); k=(l<R)&(d[:,2]>zmin)&(np.abs(d[:,0])<.045)&(np.abs(d[:,1])<.045); q[k]+=d[k]*((R-l[k])/l[k])[:,None]
    return q
for k_ in T0:                                                                                                                                         # a brow that goes up does not pull the lids off the eye
    if 'brow' in k_ and 'Up' in k_: dd_=np.minimum(*[np.linalg.norm(P0-eyec(q_),axis=1) for q_ in(1,-1)]); T0[k_]=T0[k_]*np.where(head,.12+.88*ss(.0445,.060,dd_),1)[:,None]
lidL,lidR=T0['eyeBlinkLeft'],T0['eyeBlinkRight']; up=lambda t:np.where(t[:,1:2]<0,1.,0.)*t; OPEN=-.065*(up(lidL)+up(lidR))                       # eyes a little more open: the upper lids stand higher
base=warp(P0+OPEN*head[:,None]); base[head]=outball(base[head],BR+.0011)
T={}
for k,t in T0.items():
    q=warp(P0+OPEN*head[:,None]+t+(-OPEN*(np.abs(t).sum(1,keepdims=True)>.004) if 'Blink' in k else 0)); 
    if 'Blink' in k:                                                                                                                             # closed lid lies close to the ball, under the lower lid: no second ball
        sg=1 if 'Left' in k else -1; d=q-eyec(sg); l=np.linalg.norm(d,axis=1); m=head&(t[:,1]<-.006)&(d[:,2]>.01); q[m]-=(d[m]/l[m][:,None])*(np.maximum(0,l[m]-(BR+.0026))*.80*ss(.006,.02,-t[m][:,1]))[:,None]; q[m,1]+=.0015
    q[head]=outball(q[head],BR+.0011); T[k]=q-base
ly_=1.4558; dy_=base[:,1]-ly_; ax_=np.abs(base[:,0]); lw_=np.exp(-(dy_/.0135)**4)*ss(.050,.040,ax_)*(base[:,2]>.085)*head; base[:,1]-=dy_*.30*lw_; base[:,2]-=.0016*lw_          # round 2: thinner lips, like the picture
# round 2: the nose is one soft form (the rig has hard creases beside the wings), then a round tip and two soft wings
E_=np.vstack([F['I'][:,[0,1]],F['I'][:,[1,2]],F['I'][:,[2,0]]]); E_=E_[head[E_].all(1)]; key_=np.round(base,6); _,iv_=np.unique(key_,axis=0,return_inverse=True); iv_=iv_.ravel(); nw_=G_(np.abs(base[:,0]),0,.027)**.5*ss(.078,.092,base[:,2])*ss(1.470,1.482,base[:,1])*ss(1.530,1.512,base[:,1])*head; nw_=np.clip(nw_*1.3,0,1)[:,None]; q=base.copy()
for it_ in range(45):
    S_=np.zeros((iv_.max()+1,3)); C_=np.zeros(iv_.max()+1); np.add.at(S_,iv_[E_[:,0]],q[E_[:,1]]); np.add.at(S_,iv_[E_[:,1]],q[E_[:,0]]); np.add.at(C_,iv_[E_[:,0]],1); np.add.at(C_,iv_[E_[:,1]],1); av_=(S_/np.maximum(C_,1)[:,None])[iv_]; q=q+(av_-q)*.6*nw_
ax_=np.abs(q[:,0]); q[:,2]+=nw_[:,0]*(.0165*np.exp(-(q[:,0]/.0125)**2-((q[:,1]-1.4970)/.0105)**2)+.0075*G_(ax_,.0165,.0060)*G_(q[:,1],1.4915,.0070)+.0050*G_(ax_,0,.0075)*G_(q[:,1],1.516,.014)); base=q
# ---------------------------------------------------------------- teeth: whiter row with the small gap; a warm dark mouth
mt=src.j['materials']
# round 3: a smile bends the cheek in one round form: the hard folds beside the mouth are taken out, the lips stay as they are
yb_=base[:,1]-1.4558; lipm_=np.exp(-(yb_/.0125)**4)*ss(.050,.036,np.abs(base[:,0])); fw_=(head*(1-lipm_)*(base[:,2]>.02)*ss(1.535,1.515,base[:,1])*ss(.024,.040,np.abs(base[:,0])))[:,None]
for k_ in [k for k in T if 'mile' in k or 'heek' in k or 'quint' in k]:
    q=T[k_].copy()
    for it_ in range(14):
        S_=np.zeros((iv_.max()+1,3)); C_=np.zeros(iv_.max()+1); np.add.at(S_,iv_[E_[:,0]],q[E_[:,1]]); np.add.at(S_,iv_[E_[:,1]],q[E_[:,0]]); np.add.at(C_,iv_[E_[:,0]],1); np.add.at(C_,iv_[E_[:,1]],1); q=q+((S_/np.maximum(C_,1)[:,None])[iv_]-q)*.6*fw_
    T[k_]=q
# ---------------------------------------------------------------- composite shapes the page uses
S=lambda **k:sum(T[n]*v for n,v in k.items())
T['smirk']=S(mouthSmileLeft=.62,mouthSmileRight=.02,smileOpen=.46,eyeSquintLeft=.10,eyeSquintRight=.06); q=base+T['smirk']; y=base[:,1]; x=base[:,0]
T['smirk'][:,1]+=head*.0022*G_(y,1.461,.0055)*G_(x,.010,.024)*(base[:,2]>.09)*(y>1.4555)                                                        # the upper lip lifts: his teeth with the gap show
T['smile']=S(mouthSmileLeft=.78,mouthSmileRight=.66,smileOpen=.30,eyeSquintLeft=.18,eyeSquintRight=.18)
for k_,l_,r_ in(('smile',1.,1.),('smirk',1.,.25)):                                                                                                 # the cheeks go up with the mouth
    w_=head*G_(np.abs(base[:,0]),.056,.020)*G_(base[:,1],1.488,.015)*(base[:,2]>.05)*np.where(base[:,0]>0,l_,r_); T[k_]=T[k_]+w_[:,None]*np.array([0,.0030,.0032])
F['POSITION']=base; F['T']=T
# ---------------------------------------------------------------- split the parts: skin, mouth, (new) brows, lashes, eyes
def join(L): 
    o={}; off=0; I=[]
    for d in L: I.append(d['I']+off); off+=len(d['POSITION'])
    for k in L[0]:
        if k=='I': o[k]=np.vstack(I)
        elif k=='T': o[k]={n:np.vstack([d['T'].get(n,np.zeros((len(d['POSITION']),3))) for d in L]) for n in L[0]['T']} if L[0]['T'] else {}
        elif k=='mat': o[k]=L[0][k]
        else: o[k]=np.concatenate([d[k] for d in L])
    return o
def pick(o,m,mat):
    ix=np.where(m)[0]; re=-np.ones(len(m),int); re[ix]=np.arange(len(ix)); I=re[o['I']]; I=I[(I>=0).all(1)]; d={k:(v[ix] if k not in('I','T','mat') else v) for k,v in o.items()}; d['I']=I; d['T']={k:v[ix] for k,v in o['T'].items()}; d['mat']=mat; return d
MATN=['rio_skin','rio_eye','rio_hair','rio_A','rio_B','rio_mouth','rio_brow']; M=[dict(name=n) for n in MATN]; mid={n:i for i,n in enumerate(MATN)}
HEADJ=[src.j['skins'][0]['joints'].index(i) for i,n in enumerate(src.j['nodes']) if n.get('name')=='Head'][0]
def rig(d): n=len(d['POSITION']); d['JOINTS_0']=np.tile([HEADJ,0,0,0],(n,1)); d['WEIGHTS_0']=np.tile([1.,0,0,0],(n,1)); return d
skin=pick(F,head,mid['rio_skin'])
SK_=src.get('Skin'); si=islands(SK_['POSITION'],SK_['I']); sc_=[k for k in set(si) if SK_['POSITION'][si==k][:,1].min()>1.4]; sc_=min(sc_,key=lambda k:SK_['POSITION'][si==k][:,1].min()); scalp=pick(SK_,si==sc_,mid['rio_skin']); hands=pick(SK_,~np.isin(si,[k for k in set(si) if SK_['POSITION'][si==k][:,1].min()>1.4]),mid['rio_skin'])
_d,_i=cKDTree(skin['POSITION']).query(scalp['POSITION']); scalp['POSITION']=scalp['POSITION']-normals(scalp['POSITION'],scalp['I'])*(.0045*(1-ss(.004,.020,_d)))[:,None]; scalp['T']={k:np.zeros_like(scalp['POSITION']) for k in T}; LIDS=skin
# a skirt under the open edge of the face: no crack between face and the back of the head
def skirt(d):
    P,I=d['POSITION'],d['I']; _,ix,inv=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); W=inv[I]; from collections import Counter; e=Counter(); dr={}
    for t,(a,b,c) in enumerate(W):
        for j,(x,y) in enumerate(((a,b),(b,c),(c,a))): k=(min(x,y),max(x,y)); e[k]+=1; dr[k]=(I[t][j],I[t][(j+1)%3],t)
    N=normals(P,I); V=[];f=[];src_=[]; n=len(P)
    for k,v in e.items():
        if v!=1: continue
        a,b,t=dr[k]
        if P[a,1]<1.44 or np.linalg.norm(P[a]-P[b])<1e-6 or min(np.linalg.norm(P[a]-eyec(1)),np.linalg.norm(P[a]-eyec(-1)))<.045: continue
        cen=P[I[t]].mean(0); m=(P[a]+P[b])/2; ed=nm(P[b]-P[a]); out=nm((m-cen)-ed*np.dot(m-cen,ed)); i0=n+len(V)
        for q in(a,b): V.append(P[q]+out*.012-N[q]*.0035); src_.append(q)
        f+=[[b,a,i0],[b,i0,i0+1]]
    src_=np.array(src_); globals().update(NF=n,NSK=len(src_),SKS=src_); o={k:(np.concatenate([v,v[src_]]) if k not in('I','T','mat','POSITION') else v) for k,v in d.items()}; o['POSITION']=np.vstack([P,np.array(V)]); o['I']=np.vstack([I,np.array(f)]); o['T']={k:np.vstack([v,v[src_]]) for k,v in d['T'].items()}; return o
skin=join([skirt(skin),scalp])
mouth=pick(F,teeth|gum|tongue,mid['rio_mouth'])
tt=np.where(teeth[teeth|gum|tongue],1.,0.); gg=np.where(tongue[teeth|gum|tongue],1.,0.); bot=(isl[teeth|gum|tongue]!=2)&(np.abs(mouth['T']['jawOpen']).max(1)>.002); mouth['COLOR_0']=np.stack([tt,gg,bot*1.,np.ones(len(tt))],1)
# middle two teeth a little apart
xx=mouth['POSITION'][:,0]; k=(tt>.5)&(np.abs(xx)<.0115)&(bot<.5); mouth['POSITION'][k,0]+=np.sign(xx[k])*.0006; 
# ---------------------------------------------------------------- eyeballs: clean half balls, painted by the page
def ball(sg):
    c=eyec(sg); nu,nv=30,13; v=[c+[0,0,BR]];n=[[0,0,1]];f=[]
    for j in range(1,nv+1):
        a=j/nv*np.pi*.56
        for i in range(nu): b=i/nu*2*np.pi; d=np.array([np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)]); v.append(c+d*BR); n.append(d)
    for i in range(nu): f.append([0,1+i,1+(i+1)%nu])
    for j in range(nv-1):
        for i in range(nu): a=1+j*nu+i;b=1+j*nu+(i+1)%nu; f+=[[a,a+nu,b],[b,a+nu,b+nu]]
    return np.array(v),np.array(n,float),np.array(f)
EY=[]
for sg in(1,-1): v,n,f=ball(sg); EY.append(rig(dict(POSITION=v,NORMAL=n,TEXCOORD_0=np.tile([1. if sg>0 else 0.,0],(len(v),1)),I=f,T={},mat=mid['rio_eye'])))
eyes=join(EY)
# ---------------------------------------------------------------- lashes: a soft dark band on the rim of the upper lid, it turns over when he blinks
def lashes(sg):
    q=skin['POSITION']-eyec(sg); t=skin['T']['eyeBlinkLeft' if sg>0 else 'eyeBlinkRight']; q=q*[sg,1,1]; tt=t*[sg,1,1]; r=np.linalg.norm(q,axis=1); hy=np.hypot(q[:,0],q[:,1]); an=np.degrees(np.arctan2(q[:,1],q[:,0]))
    A=np.linspace(172,-14,26); C=[];B=[]; m=(q[:,2]>.012)&(r<.0455)&(hy<.036)
    for a in A:
        w0=np.abs((an-a+180)%360-180); k=np.where(m&(w0<9))[0]; lo=hy[k].min(); k=k[hy[k]<lo+.0026]; w=np.exp(-(w0[k]/4)**2)*np.exp(-((r[k]-.0425)/.0016)**2)+1e-9; w/=w.sum(); C.append((q[k]*w[:,None]).sum(0)); B.append((tt[k]*w[:,None]).sum(0))
    C,B=np.array(C),np.array(B)
    for _ in range(2): C[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4; 0
    B=gf(B,(2.6,0),mode='nearest'); s=np.linspace(0,1,len(A)); L=(.0012+.0042*ss(.15,.9,s))*ss(0,.12,s)*(1-.55*ss(.94,1,s)); o=nm(C*[1,1,0]); up_=nm(o*.8+[0,.35,.75]); dn=nm(np.stack([o[:,0]*.35,-.55+0*s,.85+0*s],1)); V=[];Tb=[];U=[]
    for j,h in enumerate((-.28,.25,1.)): 
        for i in range(len(A)): V.append(C[i]+up_[i]*L[i]*h+np.array([0,0,.0004])); Tb.append(B[i]+(dn[i]-up_[i])*L[i]*max(h,0)+np.array([0,.0022,.0042])); U.append([s[i],j/2])
    n=len(A); f=[]
    for j in range(2):
        for i in range(n-1): a=j*n+i; f+=[[a,a+1,a+n],[a+1,a+n+1,a+n]]
    V=np.array(V)*[sg,1,1]+eyec(sg); Tb=np.array(Tb)*[sg,1,1]; f=np.array(f) if sg<0 else np.array(f)[:,::-1]; TT={k:np.zeros_like(V) for k in T}; d,i=cKDTree(skin['POSITION']).query(V,k=1)
    for k in T: TT[k]=skin['T'][k][i].copy()
    TT['eyeBlinkLeft' if sg>0 else 'eyeBlinkRight']=Tb; return rig(dict(POSITION=V,NORMAL=np.tile([0,0,1.],(len(V),1)),TEXCOORD_0=np.array(U)+[2,0],I=f,T=TT,mat=mid['rio_brow'])),C*[sg,1,1]+eyec(sg)
# ---------------------------------------------------------------- brows: soft, thick, painted hair by hair by the page
def brows(sg):
    m=isl==(23 if sg>0 else 1); q=base[m]*[sg,1,1]; tq={k:v[m]*[sg,1,1] for k,v in T.items()}; N=24; xs=np.linspace(q[:,0].min()+.0005,q[:,0].max()-.0005,N); top=[];bo=[];zz=[]
    for x in xs: w=np.abs(q[:,0]-x)<.0055; top.append(q[w,1].max()); bo.append(q[w,1].min()); zz.append(np.percentile(q[w,2],85))
    top,bo,zz=[gf(np.array(a),1.6,mode='nearest') for a in(top,bo,zz)]; s=np.linspace(0,1,N); mid_=(top+bo)/2+.0012*np.sin(np.pi*s); hw=(top-bo)/2*1.16+.0034; hw*=(1-.52*ss(.55,1,s))*(.70+.30*ss(0,.28,s)); V=[];U=[];n=[]; sk=cKDTree(skin['POSITION'][:,:2]*[sg,1]); SP=skin['POSITION']; 
    for i in range(N):
        for j in range(7):
            c=(j-3)/3; y=mid_[i]+hw[i]*c; k=np.where(SP[:,2]>.03)[0]; d=np.hypot(SP[k,0]*sg-xs[i],SP[k,1]-y); o=np.argsort(d)[:4]; w=1/(d[o]+1e-4); z=(SP[k[o],2]*w).sum()/w.sum(); V.append([xs[i],y,z+.0021+.0032*(1-c*c)*(1-.5*s[i])]); U.append([s[i],j/6]); n.append(nm(np.array([.45*(s[i]-.2),c*.75,1.])))
    f=[]
    for i in range(N-1):
        for j in range(6): a=i*7+j; f+=[[a,a+7,a+1],[a+1,a+7,a+8]]
    V=np.array(V); d,i=cKDTree(q).query(V,k=3); w=1/(d+1e-4)**2; w/=w.sum(1,keepdims=True); TT={k:(v[i]*w[...,None]).sum(1)*[sg,1,1]*(1.25 if 'brow' in k else 1) for k,v in tq.items()}; f=np.array(f) if sg>0 else np.array(f)[:,::-1]
    return rig(dict(POSITION=V*[sg,1,1],NORMAL=np.array(n)*[sg,1,1],TEXCOORD_0=np.array(U),I=f,T=TT,mat=mid['rio_brow']))
la=[lashes(1),lashes(-1)]; browm=join([brows(1),brows(-1),la[0][0],la[1][0]]); RIM=np.vstack([la[0][1],la[1][1]])
# ---------------------------------------------------------------- the skin picture, painted in space (no seams)
@njit
def raster(uv,I,S):
    idx=-np.ones((S,S),np.int32); bar=np.zeros((S,S,3),np.float32)
    for t in range(len(I)):
        a,b,c=uv[I[t,0]]*S,uv[I[t,1]]*S,uv[I[t,2]]*S; d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(d)<1e-9: continue
        for y in range(max(0,int(min(a[1],b[1],c[1])-1)),min(S,int(max(a[1],b[1],c[1])+2))):
            for x in range(max(0,int(min(a[0],b[0],c[0])-1)),min(S,int(max(a[0],b[0],c[0])+2))):
                px,py=x+.5,y+.5; w0=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/d; w1=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/d; w2=1-w0-w1
                if min(w0,w1,w2)>-.02 and (idx[y,x]<0 or min(w0,w1,w2)>=0): idx[y,x]=t; bar[y,x]=(w0,w1,w2)
    return idx,bar
def vn(p,seed):
    p=np.asarray(p); i=np.floor(p).astype(np.int64); f=p-i; f=f*f*(3-2*f); r=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1):
                h=(i[...,0]+dx)*374761393+(i[...,1]+dy)*668265263+(i[...,2]+dz)*2147483647+seed*974711; h=(h^(h>>13))*1274126177; h=((h^(h>>16))&0xffff)/65535.; r=r+h*(f[...,0] if dx else 1-f[...,0])*(f[...,1] if dy else 1-f[...,1])*(f[...,2] if dz else 1-f[...,2])
    return r
Sz=2048; old=src.tex('rio_skin_color'); old=np.asarray(old,float)[...,:3]; old=old/255 if old.max()>1.5 else old
uv=skin['TEXCOORD_0'].astype(float); idx,bar=raster(uv,skin['I'],Sz); ok=idx>=0; tri=skin['I'][idx[ok]]; b=bar[ok]; X=(skin['POSITION'][tri]*b[...,None]).sum(1); N0=normals(skin['POSITION'],skin['I']); NN=nm((N0[tri]*b[...,None]).sum(1)); x,y,z=X.T; ax=np.abs(x)
BASE=rgb(170,112,72); col=np.tile(BASE,(len(X),1)); f_=z>.0
n1=vn(X*55,1)*.6+vn(X*130,2)*.4; col=col*(1+.05*(n1-.5))[:,None]; front=ss(.02,.07,z)
col=mix(col,rgb(190,122,80),front*.55*np.maximum(G_(ax,0,.034)*G_(y,1.602,.028),np.maximum(G_(ax,0,.009)*G_(y,1.515,.026),.7*G_(ax,.060,.020)*G_(y,1.497,.012)))); col=mix(col,rgb(186,117,76),front*.45*G_(ax,0,.022)*G_(y,1.405,.016))
col=mix(col,rgb(182,88,58),front*.40*np.maximum(G_(ax,.066,.026)*G_(y,1.484,.017),.95*G_(ax,0,.017)*G_(y,1.494,.012)*(z>.11)))                    # warm cheeks and nose
col=mix(col,rgb(158,92,60),front*.42*G_(np.hypot(ax-.0445,(y-1.5355)*1.05),.034,.010)*(y<1.60)); ear=ss(.1075,.1105,ax)*(y>1.455)*(y<1.60)*(z<.07); col=mix(col,rgb(196,96,68),(.40*vn(X*40,4)+.15)*ear)
dE=np.minimum(*[np.linalg.norm(X-eyec(s),axis=1) for s in(1,-1)]); ins=(dE<.0432)&(z>.095); col=mix(col,rgb(196,96,76),.6*ins)                                       # the wet inner rim
rd,_=cKDTree(RIM).query(X); col=mix(col,rgb(38,20,16),ss(.0024,.0011,rd)*(z>.08))                                                                                      # lash line
col=mix(col,rgb(110,56,40),.34*(z>.088)*(y<1.533)*ss(.0436,.0428,dE)*(dE>.040))
# lips
lip=src.get('Face')['T']; ly=1.4558; ub=ly+.0078-.0026*G_(ax,0,.0035)-.0085*ss(.008,.044,ax)**1.4; lb=ly-.0100+.0100*ss(.006,.043,ax)**1.5; L=(z>.072)*ss(.047,.043,ax)*ss(ub+.0014,ub-.0008,y)*ss(lb-.0014,lb+.0010,y); fine=vn(X*[900,60,60],6); col=mix(col,rgb(172,86,68)*(1+.10*(fine[:,None]-.5)),.50*L); col=mix(col,rgb(196,110,88),.35*L*G_(y,1.4505,.0035)*(1-ss(.0,.03,ax))); inner=(z>.05)&(z<.118)&(np.abs(y-ly)<.02)&(NN[:,2]<.15)&(ax<.045); col=mix(col,rgb(120,44,40),.75*inner)
col=mix(col,rgb(110,50,38),.55*np.exp(-(np.abs(y-ly)/.0011)**2)*(z>.08)*(ax<.044))
col=mix(col,rgb(84,38,28),.60*np.exp(-((ax-.0092)/.0036)**2-((y-1.4850+.10*(ax-.0092))/.0016)**2)*(z>.09)); col=mix(col,rgb(124,68,46),.38*np.exp(-(ax/.020)**2-((y-1.4818)/.0032)**2)*(z>.09)); col=mix(col,rgb(222,150,106),.42*np.exp(-(ax/.006)**2-((y-1.501)/.005)**2)*(z>.09))          # two soft nostrils, the shade under the nose, light on its tip
# freckles: soft, uneven, a cloud over nose and cheeks
fq=[]; 
while len(fq)<150:
    fx=rng.uniform(-.098,.098); fy=1.4955+rng.normal(0,.0125)-.10*max(0,abs(fx)-.05); 
    if rng.random()<np.exp(-((abs(fx)-.052)/.026)**2)+.45*np.exp(-(fx/.022)**2)-.05 and fy<1.514: fq.append((fx,fy,rng.uniform(.0007,.0014)*(1 if rng.random()<.8 else 1.35),rng.uniform(.45,.95)))
Ff=np.where((z>.05)&(y>1.44)&(y<1.53))[0]; amt=np.zeros(len(X)); XY=X[Ff][:,:2]
for fx,fy,fr_,fa in fq: d=np.hypot((XY[:,0]-fx)*(1-.25*(abs(fx)>.07)),XY[:,1]-fy); amt[Ff]=np.maximum(amt[Ff],fa*ss(1.35*fr_,.25*fr_,d))
col=mix(col,rgb(122,62,36),.62*amt)
# faded sides: short hair, dark on top, melting into skin
ZF=np.interp(y,[1.49,1.515,1.54,1.565,1.59,1.612,1.63],[.008,.026,.044,.058,.074,.092,.16]); YB=np.interp(z,[-.12,-.075,-.055,-.03,0,.03,.05],[1.437,1.440,1.455,1.490,1.520,1.510,1.515]); edge=ss(-.0025,.0025,ZF-z)*ss(-.012,.004,1.6-1.6+y-YB); dens=np.clip((y-YB)/.105,0,1)**.85; dens=np.maximum(dens,ss(1.608,1.618,y)); st=vn(X*[950,420,950],9); st2=vn(X*[420,200,420],10); h=edge*np.clip(dens*1.12+(st-.5)*.75*(1-dens*.8)+(st2-.5)*.25,0,1)*(1-ear); hc=mix(rgb(66,40,30),rgb(34,22,20),dens); col=col+(hc-col)*(h*.96)[:,None]
neck=ss(1.40,1.37,y)*ss(.12,.03,z); col=mix(col,col*rgb(222,205,200),.6*neck)
im=old.copy(); im[ok]=np.clip(col,0,1); near=distance_transform_edt(~ok,return_distances=True,return_indices=True); pad=(~ok)&(near[0]<14); im[pad]=im[near[1][0][pad],near[1][1][pad]]
# hands and arms: the same skin tone as the new face
hs=hands; ih,_=raster(hs['TEXCOORD_0'].astype(float),hs['I'],Sz); hm=(ih>=0)&~ok; sat=old[...,0]-old[...,2]; hk=gf((hm&(sat>.18)).astype(float),1.2); tone=BASE/np.median(old[hm&(sat>.18)],0); im=np.where((~ok&~pad)[...,None],im*(1+(tone-1)*hk[...,None]),im)
# ---------------------------------------------------------------- curls
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'curls.py')).read())
# ---------------------------------------------------------------- write
def snorm(d,P):
    N=normals(P,d['I'])
    if d is skin:
        n1=NF; n2=NF+NSK; N[n1:n2]=N[SKS]; a,b=slice(0,n1),slice(n2,None)
        for p,q in((a,b),(b,a)):
            dd,i=cKDTree(P[q]).query(P[p]); w=.5*(1-ss(.002,.016,dd)); N0_=normals(P,d['I'])[q][i]; N[p]=nm(N[p]*(1-w[:,None])+N0_*w[:,None])
        N[n1:n2]=N[SKS]
    return N
for d in(skin,mouth): d['NORMAL']=snorm(d,d['POSITION']); d['TN']={k:snorm(d,d['POSITION']+v)-d['NORMAL'] for k,v in d['T'].items()}
browm['TN']={k:np.zeros_like(v) for k,v in browm['T'].items()}
np.savez_compressed('/home/claude/rio/riohd.npz',skin=skin['POSITION'])
import pickle; body={'Skin':hands,'Top':src.get('Top'),'Legs':src.get('Legs')}; tp=body['Top']; ti=islands(tp['POSITION'],tp['I']); tk=[k for k in set(ti) if 340<(ti==k).sum()<420 and tp['POSITION'][ti==k][:,1].max()>1.3 and tp['POSITION'][ti==k][:,1].min()<.88][0]; q=tp['POSITION'][ti==tk]
sd=np.maximum(ss(.058,.082,np.abs(q[:,0])),ss(.055,.02,q[:,2]))[:,None]; q=q*(1-sd*np.stack([.06+.11*ss(.90,.97,q[:,1]),0*q[:,1],.20+0*q[:,1]],1)); lowr=ss(.93,.89,q[:,1])*ss(.075,.112,np.abs(q[:,0])); q[:,1]+=.030*lowr; tp['POSITION'][ti==tk]=q     # the shirt stays well under the jacket: no white corners shine through
lq=body['Legs']['POSITION']; print('legs top',lq[:,1].max(),'shirt',q.min(0),q.max(0),'legs front',[lq[(lq[:,1]>y)&(lq[:,1]<y+.02)].max(0).round(3).tolist() for y in(.84,.86,.88,.90,.92,.94)]); up=ss(.868,.900,lq[:,1])*ss(-.02,.03,lq[:,2])*ss(.175,.13,np.abs(lq[:,0])); lq[:,2]-=.045*up        # the trousers' front stays under the shirt
body['Skin']['mat']=mid['rio_skin']; body['Top']['mat']=mid['rio_A']; body['Legs']['mat']=mid['rio_B']
write2(src,sys.argv[2],dict(Face=skin,Mouth=mouth,Brows=browm,Eyes=eyes,Hair=hair,Skin=body['Skin'],Top=body['Top'],Legs=body['Legs']),MATN,dict(rio_skin=im,rio_A='rio_A',rio_B='rio_B'))
print({k:(len(v['POSITION']),len(v['I'])) for k,v in dict(Face=skin,Mouth=mouth,Brows=browm,Eyes=eyes,Hair=hair,**body).items()},'tri',sum(len(v['I']) for v in(skin,mouth,browm,eyes,hair,*body.values())))
