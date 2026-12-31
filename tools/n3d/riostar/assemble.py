"""Fourth step (run it with Blender's Python: PYTHONPATH=bpy): ambient shade by rays, normals, everything into one raw glb. python3 assemble.py rio.glb head.pkl parts.pkl hair.pkl OUT.glb"""
import sys,os,pickle; H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H,os.path.join(H,'../riohd')]
import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector
from g import *; from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter as gf
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1)); nm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
src=G(sys.argv[1]); D,Q,HR=[pickle.load(open(f,'rb')) for f in sys.argv[2:5]]; face,brow,eyes,mouth=Q['face'],Q['brows'],Q['eyes'],Q['mouth']; KEYS=list(face['T']); eyec=lambda s:D['EC']*np.array([s,1,1])
HJ=[src.j['skins'][0]['joints'].index(i) for i,n in enumerate(src.j['nodes']) if n.get('name')=='Head'][0]
def rig(d): n=len(d['POSITION']); d['JOINTS_0']=np.tile([HJ,0,0,0],(n,1)); d['WEIGHTS_0']=np.tile([1.,0,0,0],(n,1)); return d
MATN=['rio_skin','rio_eye','rio_hair','rio_A','rio_B','rio_mouth','rio_brow','rio_wisp']; mid={n:i for i,n in enumerate(MATN)}
# ---------------------------------------------------------------- skin: face + skirt under its open edge + scalp
face['JOINTS_0'],face['WEIGHTS_0']=face.pop('W'); SK=src.get('Skin'); sc=islands(SK['POSITION'],SK['I'])==2
def pick(o,m): ix=np.where(m)[0]; re=-np.ones(len(m),int); re[ix]=np.arange(len(ix)); I=re[o['I']]; return dict({k:v[ix] for k,v in o.items() if k not in('I','T','mat')},I=I[(I>=0).all(1)],T={})
scalp=pick(SK,sc); scalp['POSITION']=D['scp'].copy(); d_,_=cKDTree(face['POSITION']).query(scalp['POSITION']); scalp['POSITION']-=normals(scalp['POSITION'],scalp['I'])*(.0042*(1-ss(.002,.010,d_)))[:,None]; from collections import Counter as C_; Is=scalp['I']; _,vs=np.unique(np.round(scalp['POSITION'],5),axis=0,return_inverse=True); vs=vs.ravel(); ec=C_()
for t in vs[Is]:
    for a_,b_ in((0,1),(1,2),(2,0)): ec[(min(t[a_],t[b_]),max(t[a_],t[b_]))]+=1
ed_=np.isin(vs,[q for k,v in ec.items() if v==1 for q in k])&(scalp['POSITION'][:,1]<1.60); scalp['POSITION'][ed_]-=normals(scalp['POSITION'],Is)[ed_]*.0004; print('edge of the scalp tucked in',ed_.sum()); scalp['T']={k:np.zeros_like(scalp['POSITION']) for k in KEYS}
# a plate behind each ear closes the hole in the scalp
from scipy.interpolate import RBFInterpolator
for s in(1,-1):
    SP=scalp['POSITION']; m=(SP[:,0]*s>.055)&(SP[:,1]>1.43)&(SP[:,1]<1.63)&(SP[:,2]<.075)&(SP[:,2]>-.105); FP=face['POSITION']; m2=(FP[:,0]*s>.06)&(FP[:,0]*s<.1)&(FP[:,1]>1.44)&(FP[:,1]<1.60)&(FP[:,2]<.075)&(FP[:,2]>.030); A_=np.vstack([SP[m],FP[m2]]); r_=RBFInterpolator(A_[:,1:],A_[:,0]*s,neighbors=24,smoothing=2e-5,kernel='thin_plate_spline'); n1,n2=13,13; yy,zz=np.meshgrid(np.linspace(1.452,1.592,n1),np.linspace(-.074,.022,n2),indexing='ij'); q=np.stack([yy.ravel(),zz.ravel()],1); xx=r_(q)-.0026; V_=np.stack([xx*s,q[:,0],q[:,1]],1); ix=cKDTree(SP).query(V_)[1]
    # everything flat round the ear lies on one smooth surface: no ring, no ridges (the ear itself keeps its form)
    for D_,off in((face,.0008),(scalp,-.0012)):
        Q_=D_['POSITION']; uvf=np.minimum(D_['TEXCOORD_0'][:,0],1-D_['TEXCOORD_0'][:,0]); isear=(uvf<.22)&(D_['TEXCOORD_0'][:,1]<.37)&(D_ is face); w0=(Q_[:,0]*s>.05)&(Q_[:,1]>1.466)&(Q_[:,1]<1.61)&(Q_[:,2]<.060)&(Q_[:,2]>-.085)&~isear; jx=np.where(w0)[0]; t_=r_(Q_[jx,1:])+off; dx=t_-Q_[jx,0]*s; k_=ss(.016,.010,np.abs(dx))*ss(1.466,1.480,Q_[jx,1])*ss(1.61,1.592,Q_[jx,1])*ss(.060,.044,Q_[jx,2])*ss(-.085,-.068,Q_[jx,2]); Q_[jx,0]+=s*dx*k_
        if D_ is face: ct=Q_[face['I']].mean(1); lowt=(ct[:,0]*s>.05)&(ct[:,2]<-.028)&(ct[:,2]>-.095)&(ct[:,1]>1.474+.95*np.maximum(0,-ct[:,2]-.020))&(ct[:,1]<1.60); hh_=np.full(len(ct),9.); hh_[lowt]=ct[lowt,0]*s-r_(ct[lowt,1:]); face['I']=face['I'][~(lowt&(hh_<.0125))]; print('double skin behind the ear out',(lowt&(hh_<.0125)).sum())
    f=[]
    for a in range(n1-1):
        for b in range(n2-1): p=a*n2+b; f+=[[p,p+1,p+n2],[p+1,p+n2+1,p+n2]]
    f=np.array(f); keep=(V_[:,1]>1.462+.95*np.maximum(0,-V_[:,2]-.020))&(V_[:,1]>1.462+.8*np.maximum(0,V_[:,2]-.022)); f=f[keep[f].all(1)]; fn=np.cross(V_[f[:,1]]-V_[f[:,0]],V_[f[:,2]]-V_[f[:,0]])[:,0].sum()*s; f=f if fn>0 else f[:,::-1]; n0=len(SP); scalp['I']=np.vstack([scalp['I'],f+n0])
    for k in('NORMAL','JOINTS_0','WEIGHTS_0'): scalp[k]=np.concatenate([scalp[k],scalp[k][ix]])
    cz=np.where((SP[:,0]*s>.03)&(np.abs(SP[:,2]+.085)<.020))[0]; scalp['TEXCOORD_0']=np.concatenate([scalp['TEXCOORD_0'],scalp['TEXCOORD_0'][cz[np.abs(SP[cz,1][None]-V_[:,1:2]).argmin(1)]]])
    scalp['POSITION']=np.vstack([SP,V_]); scalp['T']={k:np.zeros_like(scalp['POSITION']) for k in KEYS}
P,I=face['POSITION'],face['I']; NF=len(P); _,ix,inv=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); W=inv[I]; from collections import Counter; e=Counter(); dr={}
for t in range(len(W)):
    for j,(x,y) in enumerate(((0,1),(1,2),(2,0))): k=(min(W[t,x],W[t,y]),max(W[t,x],W[t,y])); e[k]+=1; dr[k]=(I[t,x],I[t,y],t)
bd=np.zeros(NF,bool)
for k,v in e.items():
    if v==1: bd[list(dr[k][:2])]=True
bd=bd[np.unique(inv,return_index=True)[1]][inv] if False else np.isin(inv,inv[bd]); ns_=normals(scalp['POSITION'],scalp['I']); 
N=normals(P,I); V=[];f=[];S=[]
for k,v in e.items():
    if v!=1: continue
    a,b,t=dr[k]
    if P[a,1]<1.44 or np.linalg.norm(P[a]-P[b])<1e-6 or min(np.linalg.norm(P[a]-eyec(1)),np.linalg.norm(P[a]-eyec(-1)))<.045 or (abs(P[a,0])>.083 and P[a,2]<.035 and P[a,1]<1.575): continue
    cen=P[I[t]].mean(0); m=(P[a]+P[b])/2; ed=nm(P[b]-P[a]); out=nm((m-cen)-ed*np.dot(m-cen,ed)); i0=NF+len(V)
    for q in(a,b): V.append(P[q]+out*.014-N[q]*.0040); S.append(q)
    f+=[[b,a,i0],[b,i0,i0+1]]
S=np.array(S); NS=len(S); V=np.array(V); dd,ii=cKDTree(scalp['POSITION']).query(V,k=4); w_=1/(dd+1e-4)**2; w_/=w_.sum(1,keepdims=True); ns_=normals(scalp['POSITION'],scalp['I']); on_=((scalp['POSITION'][ii]-ns_[ii]*.0006)*w_[...,None]).sum(1); V=np.where((dd[:,0]<.016)[:,None],on_,V)      # the skirt runs out onto the scalp: no step
sk={k:np.concatenate([face[k],face[k][S],scalp[k]]) for k in('TEXCOORD_0','JOINTS_0','WEIGHTS_0')}; sk['POSITION']=np.vstack([P,np.array(V),scalp['POSITION']]); sk['I']=np.vstack([I,np.array(f),scalp['I']+NF+NS]); sk['T']={k:np.vstack([v,v[S],scalp['T'][k]]) for k,v in face['T'].items()}
def snorm(Pn):
    N=normals(Pn,sk['I']); N[NF:NF+NS]=N[S]; a,b=slice(0,NF),slice(NF+NS,None)
    N0=N.copy()
    for p,q in((a,b),(b,a)): dd,i=cKDTree(Pn[q]).query(Pn[p]); w=.5*(1-ss(.002,.016,dd)); N[p]=nm(N[p]*(1-w[:,None])+N0[q][i]*w[:,None])
    N[NF:NF+NS]=N[S]; return N
def meanN(P,V,r): t=cKDTree(P); o=np.zeros_like(V); L=t.query_ball_point(P,r); return nm(np.array([V[l].mean(0) for l in L]))
sk['NORMAL']=snorm(sk['POSITION']); raw=sk['NORMAL'].copy(); sk['TN']={k:snorm(sk['POSITION']+v)-raw for k,v in sk['T'].items()}
px,py,pz=sk['POSITION'].T; axx=np.abs(px); de=np.minimum(*[np.linalg.norm(sk['POSITION']-eyec(s),axis=1) for s in(1,-1)]); EB=D['BR']
RG=ss(.066,.078,axx)*ss(1.42,1.44,py)*ss(1.62,1.58,py)*ss(.075,.05,pz)*ss(.113,.106,axx); RG=np.maximum(RG,ss(1.592,1.612,py)*ss(.0,.04,pz)*(axx<.112)); N1=meanN(sk['POSITION'],raw,.017)                      # round the ear and over the temple: one surface to the light
NS_=(pz>.075)*np.exp(-(((axx-.024)/.012)**2+((py-1.503)/.022)**2)**2)*ss(EB+.004,EB+.010,de)*ss(1.482,1.490,py)*(1-np.exp(-((axx/.017)**2+((py-1.491)/.011)**2)**2)); N2=meanN(sk['POSITION'],raw,.0105)    # nose side into the cheek
sk['NORMAL']=nm(raw+(N1-raw)*RG[:,None]); sk['NORMAL']=nm(sk['NORMAL']+(N2-sk['NORMAL'])*(.9*NS_)[:,None])
for n in('smirk','smile','smileOpen','viseme_O','viseme_U','viseme_aa','mouthPucker'): # soft skin round the corners of the mouth
    Q_=sk['POSITION']+sk['T'][n]; full=nm(raw+sk['TN'][n]); fi=np.zeros(len(Q_)); fi[:NF]=face['INN']; nr_=(axx<.066)&(np.abs(py-1.449)<.036)&(pz>.05)&(fi<=0); w_=nr_[nr_]*.85*(1-np.exp(-((axx[nr_]/.030)**2+((py[nr_]-1.449)/.012)**2)**3)*.8); mn=meanN(Q_[nr_],full[nr_],.0075); full[nr_]=nm(full[nr_]+(mn-full[nr_])*w_[:,None]); sk['TN'][n]=full-sk['NORMAL']
for s,n in((1,'Left'),(-1,'Right')): # the closed lid is one dome
    t_=sk['T']['eyeBlink'+n]; w_=ss(.0015,.006,-t_[:,1])*(de<EB+.012); Q_=sk['POSITION']+t_; dome=nm((Q_-eyec(s))*[1,1,1.0]); full=nm(raw+sk['TN']['eyeBlink'+n]); near_=(de<EB+.022)&(px*s>0)&(pz>.05); mn=meanN(Q_[near_],full[near_],.0075); full[near_]=nm(full[near_]*.25+mn*.75); sk['TN']['eyeBlink'+n]=nm(full+(dome-full)*w_[:,None])-sk['NORMAL']
# ---------------------------------------------------------------- clothes: as in riohd, the shirt ends just under the jacket
hands=pick(SK,~np.isin(islands(SK['POSITION'],SK['I']),[1,2])); tp,lg=src.get('Top'),src.get('Legs'); ti=islands(tp['POSITION'],tp['I']); tk=[k for k in set(ti) if 340<(ti==k).sum()<420 and tp['POSITION'][ti==k][:,1].max()>1.3 and tp['POSITION'][ti==k][:,1].min()<.88][0]; q=tp['POSITION'][ti==tk]
sd=np.maximum(ss(.058,.082,np.abs(q[:,0])),ss(.055,.02,q[:,2]))[:,None]; q=q*(1-sd*np.stack([.06+.11*ss(.90,.97,q[:,1]),0*q[:,1],.20+0*q[:,1]],1)); y=q[:,1]; q[:,1]=np.where(y<1.02,.905+(y-y.min())*(1.02-.905)/(1.02-y.min()),y); tp['POSITION'][ti==tk]=q
lq=lg['POSITION']; up=ss(.868,.900,lq[:,1])*ss(-.02,.03,lq[:,2])*ss(.175,.13,np.abs(lq[:,0])); lq[:,2]-=.022*up
for d in(hands,tp,lg): d['NORMAL']=normals(d['POSITION'],d['I'])
# ---------------------------------------------------------------- hair
hair=dict(POSITION=np.vstack([HR['V'],HR['cap']['V']]),NORMAL=np.vstack([HR['N'],HR['cap']['N']]),TEXCOORD_0=np.vstack([HR['U'],HR['cap']['U']]),_TAN=np.vstack([HR['T'],HR['cap']['T']]),COLOR_0=np.vstack([HR['C'],HR['cap']['C']]),I=np.vstack([HR['I'],HR['cap']['I']+len(HR['V'])]),T={}); w=HR['wisp']; wisp=dict(POSITION=w['V'],NORMAL=w['N'],TEXCOORD_0=w['U'],_TAN=w['T'],COLOR_0=w['C'],I=w['I'],T={})
# ---------------------------------------------------------------- ambient shade: rays from every point over its half ball against everything
tris=[];off=0;VV=[]
for d in(sk,hair,tp,lg,hands): VV.append(d['POSITION']); tris.append(d['I']+off); off+=len(d['POSITION'])
VV=np.vstack(VV); tr=np.vstack(tris); bvh=BVHTree.FromPolygons([Vector(v) for v in VV],[tuple(map(int,t)) for t in tr],epsilon=0.)
def dirs(n): i=np.arange(n)+.5; r=np.sqrt(i/n); a=np.pi*(1+5**.5)*i; return np.stack([r*np.cos(a),r*np.sin(a),np.sqrt(1-i/n)],1)
def ao(P,N,n,R,bias=.0012,pw=1.):
    L=dirs(n); o=np.zeros(len(P)); rc=bvh.ray_cast
    for i,(p,nn) in enumerate(zip(P,N)):
        t=np.cross(nn,[0,1,0] if abs(nn[1])<.9 else [1,0,0]); t/=np.linalg.norm(t); b=np.cross(nn,t); dd=L[:,:1]*t+L[:,1:2]*b+L[:,2:]*nn; s=0.; q=Vector(p+nn*bias)
        for d in dd:
            h=rc(q,Vector(d),R)
            if h[3] is not None: s+=1-(h[3]/R)**.7
        o[i]=1-s/n
    return o**pw
KD=nm(np.array([-.46,.52,.72])); kt_=nm(np.cross(KD,[0,1,0])); kb_=np.cross(KD,kt_); CO=[nm(KD+.30*r_*(np.cos(a_)*kt_+np.sin(a_)*kb_)) for r_ in(.35,.7,1.) for a_ in np.linspace(0,2*np.pi,6,endpoint=False)]
def keylight(P,N,R=.30): # soft shadow of the key light, for the head at rest
    o=np.ones(len(P))
    for i,(p,n) in enumerate(zip(P,N)):
        q=Vector(p+n*.0035); o[i]=1-np.mean([bvh.ray_cast(q,Vector(d),R)[3] is not None for d in CO])
    return o
import time; t0=time.time(); sx,sy,sz=sk['POSITION'].T; a=ao(sk['POSITION'],sk['NORMAL'],56,.13,.0020); a2=ao(sk['POSITION'],sk['NORMAL'],40,.13,.0075); w_=ss(1.47,1.50,sy)*ss(.055,.075,np.abs(sx))*(np.minimum(*[np.linalg.norm(sk['POSITION']-eyec(s),axis=1) for s in(1,-1)])>.05)*(np.abs(sx)<.112); a=a+(np.maximum(a,a2)-a)*w_; zf=np.interp(np.abs(sx),[0,.012,.024,.034,.046],[.146,.144,.136,.124,.108]); a=a+(np.array([a[l].mean() for l in cKDTree(sk['POSITION']).query_ball_point(sk['POSITION'],.015)])-a)*RG; inn=np.array([0. if not(abs(p[0])<.055 and 1.424<p[1]<1.495 and p[2]>.0) else np.mean([bvh.ray_cast(Vector(p+np.array([0,0,.0012])),Vector((dx,dy,1)).normalized(),.2)[3] is not None for dx,dy in((0,0),(.25,0),(-.25,0),(0,.3),(0,-.3))]) for p in sk['POSITION']]); inn=ss(.35,.9,inn); ii=np.where(inn>0)[0]; F_=sk['POSITION'][:NF]
for i_ in ii: p=sk['POSITION'][i_]; m_=(np.abs(F_[:,0]-p[0])<.004)&(np.abs(F_[:,1]-p[1])<.012); inn[i_]*=ss(.0035,.0085,F_[m_,2].max()-p[2]); a[NF:NF+NS]=a[S]; lb=np.maximum(-sk['T']['eyeBlinkLeft'][:,1],-sk['T']['eyeBlinkRight'][:,1]); a=np.maximum(a,.72*ss(.0008,.004,lb)); sk['COLOR_0']=np.stack([a,a,a,np.ones(len(a))],1)
ha=ao(hair['POSITION'],hair['NORMAL'],40,.075,.0010); hair['COLOR_0'][:,0]=np.clip(ha*1.05,0,1)
# how thin is the flesh here (ears, nose wings): a short ray inward
sh_=keylight(sk['POSITION'],sk['NORMAL']); nz_=np.minimum(1,.35+1.3*np.clip(sk['NORMAL']@KD+.1,0,1)); sh_=1-(1-sh_)*np.clip((sk['NORMAL']@KD+.15)*2,0,1); lbk=np.maximum(-sk['T']['eyeBlinkLeft'][:,1],-sk['T']['eyeBlinkRight'][:,1]); sh_=np.maximum(sh_,ss(.0008,.004,lbk)); a3=ao(sk['POSITION'],sk['NORMAL'],40,.030,.0014); a3=np.maximum(a3,ss(.0008,.004,lbk)*.9); mu_=(.44+.56*sh_)*(.55+.45*a3); mu_=mu_+(np.maximum(mu_,.86)-mu_)*RG; sk['COLOR_0'][:,0]=np.maximum(sk['COLOR_0'][:,0],.62*RG)*mu_; hs_=keylight(hair['POSITION'],hair['NORMAL'],.12); hair['COLOR_0'][:len(HR['V']),0]*=(.62+.38*hs_[:len(HR['V'])])
sk['COLOR_0'][:,3]=np.maximum(ss(.060,.088,np.abs(sk['POSITION'][:,0])),np.maximum(ss(.070,.040,sk['POSITION'][:,2]),ss(1.425,1.405,sk['POSITION'][:,1]))); sx,sy,sz=sk['POSITION'].T; sk['COLOR_0'][:,3]*=1-.85*ss(.062,.074,np.abs(sx))*ss(1.490,1.505,sy)*ss(.112,.104,np.abs(sx)); uu_=np.minimum(sk['TEXCOORD_0'][:,0],1-sk['TEXCOORD_0'][:,0]); ne_=~((uu_<.22)&(sk['TEXCOORD_0'][:,1]<.37)); sk['COLOR_0'][:,3]*=np.where(ne_,1-.93*ss(.064,.076,np.abs(sx))*ss(1.485,1.505,sy)*ss(1.66,1.64,sy),1); sk['COLOR_0'][NF:,3]*=np.where(sy[NF:]<1.66,.08,1)      # where the light edge may lie: the outline, never round the nose
for d in(tp,lg,hands): a=ao(d['POSITION'],d['NORMAL'],40,.20,.0030); d['COLOR_0']=np.stack([a,a,a,np.ones(len(a))],1)
def thick(P,N):
    o=np.ones(len(P))
    for i,(p,n) in enumerate(zip(P,N)):
        h=bvh.ray_cast(Vector(p-n*.0008),Vector(-n),.03)
        if h[3] is not None: o[i]=h[3]/.03
    return o
sk['COLOR_0'][:,1]=1-np.clip(thick(sk['POSITION'],sk['NORMAL']),0,1); fi_=face['INN']>=0; inn[:NF]=np.where(fi_,face['INN'],inn[:NF]*0); sk['COLOR_0'][:,2]=inn; sk['COLOR_0'][:NF,0]=np.where(fi_,np.maximum(sk['COLOR_0'][:NF,0],.62),sk['COLOR_0'][:NF,0]); sk['COLOR_0'][:,1]*=ss(.098,.106,np.abs(sx))*(sz<.05)*(sz>-.09)*ss(1.60,1.57,sy); sk['COLOR_0'][NF:,1]=0; hands['COLOR_0'][:,1]=1-np.clip(thick(hands['POSITION'],hands['NORMAL']),0,1); hands['COLOR_0'][:,2]=0; print('shade by rays',round(time.time()-t0,1),'s, face',sk['COLOR_0'][:,0].min().round(2),'hair mean',hair['COLOR_0'][:,0].mean().round(2))
def lod(m): 
    V=np.vstack([m['V'],HR['cap']['V']]); d,i=cKDTree(HR['V']).query(V,k=3); o=dict(POSITION=V,NORMAL=np.vstack([m['N'],HR['cap']['N']]),TEXCOORD_0=np.vstack([m['U'],HR['cap']['U']]),_TAN=np.vstack([m['T'],HR['cap']['T']]),COLOR_0=np.vstack([m['C'],HR['cap']['C']]),I=np.vstack([m['I'],HR['cap']['I']+len(m['V'])]),T={}); o['COLOR_0'][:,0]=np.r_[hair['COLOR_0'][:len(HR['V']),0][i[:len(m['V'])]].mean(1),hair['COLOR_0'][len(HR['V']):,0]]; return rig(o)
hair['COLOR_0'][len(HR['V']):,0]*=.12
hmid,hfar=lod(HR['mid']),lod(HR['far'])
# ---------------------------------------------------------------- pictures
im=D['im'].copy(); hm=np.zeros(im.shape[:2],bool); old=src.tex('rio_skin_color')**2.2; ok=D['ok']; g_=(~ok); sat=old[...,0]**(1/2.2)-old[...,2]**(1/2.2); yy=np.mgrid[:2048,:2048][0]; region=(yy>1490); hk=gf((region&g_&(sat>.18)).astype(float),1.2); tone=D['ref']/np.median(old[region&g_&(sat>.18)],0); im=np.where(g_[...,None]&region[...,None],old*(1+(tone-1)*hk[...,None]),im)
from scipy.ndimage import distance_transform_edt
nr=distance_transform_edt(~ok,return_distances=True,return_indices=True); pad=(~ok)&(nr[0]<12); im[pad]=im[nr[1][0][pad],nr[1][1][pad]]; im=np.clip(im,0,1)**(1/2.2)
mouth['NORMAL']=normals(mouth['POSITION'],mouth['I']); bvm=BVHTree.FromPolygons([Vector(v) for v in mouth['POSITION']],[tuple(map(int,t)) for t in mouth['I']]); bvh_,bvh=bvh,bvm; mouth['COLOR_0'][:,3]=ao(mouth['POSITION'],mouth['NORMAL'],40,.004,.0002); bvh=bvh_; mouth.pop('W',None); brow['TN']={k:np.zeros_like(v) for k,v in brow['T'].items()}
for d in(mouth,brow,eyes,hair,wisp): rig(d)
eyes['T']={}
for d,m in((sk,'rio_skin'),(mouth,'rio_mouth'),(brow,'rio_brow'),(eyes,'rio_eye'),(hair,'rio_hair'),(hmid,'rio_hair'),(hfar,'rio_hair'),(wisp,'rio_wisp'),(hands,'rio_skin'),(tp,'rio_A'),(lg,'rio_B')): d['mat']=mid[m]
for d in(hands,tp,lg): d['T']={}
write2(src,sys.argv[5],dict(Face=sk,Mouth=mouth,Brows=brow,Eyes=eyes,Hair=hair,HairMid=hmid,HairFar=hfar,Wisps=wisp,Skin=hands,Top=tp,Legs=lg),MATN,dict(rio_skin=im,rio_A='rio_A',rio_B='rio_B'))
print({k:len(v['I']) for k,v in dict(face=sk,mouth=mouth,brow=brow,eyes=eyes,hair=hair,wisps=wisp,hands=hands,top=tp,legs=lg).items()},'total',sum(len(d['I']) for d in(sk,mouth,brow,eyes,hair,wisp,hands,tp,lg)),'eyes',D['EC'].round(4).tolist(),round(D['BR'],4),'iris',round(D['IR'],3))
