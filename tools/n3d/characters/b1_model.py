"""Bobo stage 1: the whole buddy modelled from soft solid forms: head with mouth and lids, body, ears, vest, headphones, leg warmers, shoes, fur -> build/bobo_model.pkl"""
import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); from common import *
import pickle,bmesh; from bobo_layout import *; from skimage.measure import marching_cubes; from scipy.spatial import cKDTree
from mathutils.bvhtree import BVHTree; from mathutils import Vector as Vc
bpy.ops.wm.read_factory_settings(use_empty=True)
src=open(HERE+'/lib_parts.py').read(); i=src.index("OUT={}"); j=src.index("# ---------------- skin weights"); k=src.index("def smooth_w("); exec(src[i:j]); exec(src[k:]); rng=np.random.default_rng(5)
def norms(v,f):
    n=np.zeros_like(v)
    for q in f:
        a=np.cross(v[q[1]]-v[q[0]],v[q[2]]-v[q[0]]) if len(q)==3 else np.cross(v[q[2]]-v[q[0]],v[q[3]]-v[q[1]])
        for i in q: n[i]+=a
    return unit(n)
def flip(f,u): return [q[::-1] for q in f],np.concatenate([u[i:i+len(q)][::-1] for i,q in zip(np.r_[0,np.cumsum([len(q) for q in f])[:-1]],f)])
smin=lambda a,b,k:(lambda h:b*(1-h)+a*h-k*h*(1-h))(np.clip(.5+.5*(b-a)/k,0,1))
def ell(P,c,r): q=(P-c)/r; k0=np.linalg.norm(q,axis=1)+1e-9; k1=np.linalg.norm(q/r,axis=1)+1e-9; return k0*(k0-1)/k1
def capsule(P,a,b,ra,rb): ab=b-a; t=np.clip(((P-a)@ab)/(ab@ab),0,1); return np.linalg.norm(P-a-t[:,None]*ab,axis=1)-(ra+(rb-ra)*t)
def table(P,tab,g=0):
    a,b,cy=lerp(tab,P[:,2]); a=a+g; b=b+g; q=np.sqrt((P[:,0]/a)**2+((P[:,1]-cy)/b)**2)+1e-9; gr=np.sqrt((P[:,0]/a**2)**2+((P[:,1]-cy)/b**2)**2)+1e-6; return np.maximum(q*(q-1)/gr,np.maximum(tab[0][0]-P[:,2],P[:,2]-tab[-1][0]))
def chain(P,pts,rad,g=0):
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; L/=L[-1]; best=np.full(len(P),9.)
    for i in range(len(pts)-1): best=np.minimum(best,capsule(P,pts[i],pts[i+1],np.interp(L[i],*zip(*rad))+g,np.interp(L[i+1],*zip(*rad))+g))
    return best
sym=lambda P:np.stack([np.abs(P[:,0]),P[:,1],P[:,2]],1)
legp=np.array([J['LeftUpLeg'],J['LeftLeg'],J['LeftFoot']]); armp=np.array([V(.055,.012,.785),J['LeftArm'],J['LeftForeArm'],J['LeftHand']])
def torso(P,g=0): return table(P,BODY,g)
def bodyf(P):
    Q=sym(P); d=smin(torso(P),chain(Q,legp,LEG),.035); d=smin(d,chain(Q,armp,ARM),.030); h=ell((Q-J['LeftHand']-fd*.034)@np.stack([fd,fy,up_],1),0,V(.046,.044,.032))
    for F in('Index','Middle','Ring','Thumb'): a,b=FJ[f'LeftHand{F}1'][0],FJ[f'LeftHand{F}3'][1]; h=smin(h,capsule(Q,a-(b-a)*.2,b-(b-a)*.18,.0190,.0235),.007)
    return smin(d,h,.020)
def mesh(f,lo,hi,h):
    ax=[np.arange(l,u+h,h) for l,u in zip(lo,hi)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); s=G.shape[:3]; P=G.reshape(-1,3); v=np.concatenate([f(P[i:i+300000]) for i in range(0,len(P),300000)]).reshape(s); p,fc,_,_=marching_cubes(v,0,spacing=(h,)*3); p=p+np.array(lo); return p,fc
def remesh(v,f,faces=None,ratio=None,smooth=3,quad=True):
    o=bm_obj(v,f); sel(o); md=o.modifiers.new('s','SMOOTH'); md.iterations=smooth; md.factor=.5; bpy.ops.object.modifier_apply(modifier='s')
    if quad: bpy.ops.object.quadriflow_remesh(target_faces=faces,use_mesh_symmetry=False,smooth_normals=False)
    if quad is False: md=o.modifiers.new('d','DECIMATE'); md.ratio=ratio or faces*2/len(f); bpy.ops.object.modifier_apply(modifier='d')
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); bm.to_mesh(o.data); bm.free(); r=vco(o.data),[tuple(p.vertices) for p in o.data.polygons]; bpy.data.objects.remove(o); return r
def smartuv(v,f,ang=60,margin=.012):
    o=bm_obj(v,f); sel(o); o.data.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(ang),island_margin=margin); bpy.ops.object.mode_set(mode='OBJECT'); u=np.empty(len(o.data.loops)*2); o.data.uv_layers[0].data.foreach_get('uv',u); bpy.data.objects.remove(o); return u.reshape(-1,2)
# ================= body with weights from Blender's heat map
bv,bf=mesh(bodyf,(-.48,-.19,.03),(.48,.19,.92),.0075); bv,bf=remesh(bv,bf,faces=4300,smooth=3); print('body',len(bv),len(bf))
ar=bpy.data.armatures.new('w'); AR=bpy.data.objects.new('w',ar); bpy.context.scene.collection.objects.link(AR); sel(AR); bpy.ops.object.mode_set(mode='EDIT')
def bone(n,h,t,par=None):
    b=ar.edit_bones.new(n); b.head=h; b.tail=t
    if par: b.parent=ar.edit_bones[par]
bone('Hips',J['Hips'],J['Spine'])
for n,t in(('Spine','Spine1'),('Spine1','Spine2'),('Spine2','Neck'),('Neck','Head')): bone(n,J[n],J[t],PAR[n])
for s in('Left','Right'):
    m=(lambda v:v) if s=='Left' else mx; g=lambda n:m(J['Left'+n])
    for a,b,p in(('Arm','ForeArm','Spine2'),('ForeArm','Hand',s+'Arm')): bone(s+a,g(a),g(b),p)
    bone(s+'Hand',g('Hand'),g('Hand')+m(fd*.05),s+'ForeArm')
    for F in('Thumb','Index','Middle','Ring'):
        for i in(1,2,3): h,t=FJ[f'LeftHand{F}{i}']; bone(f'{s}Hand{F}{i}',m(h),m(t),s+'Hand' if i==1 else f'{s}Hand{F}{i-1}')
    for a,b,p in(('UpLeg','Leg','Hips'),('Leg','Foot',s+'UpLeg'),('Foot','ToeBase',s+'Leg')): bone(s+a,g(a),g(b),p)
bpy.ops.object.mode_set(mode='OBJECT'); o=bm_obj(bv,bf); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); AR.select_set(True); bpy.context.view_layer.objects.active=AR; bpy.ops.object.parent_set(type='ARMATURE_AUTO'); G=[g.name for g in o.vertex_groups]; A=np.zeros((len(bv),len(G)))
for i,v in enumerate(o.data.vertices):
    for e in v.groups: A[i,e.group]=e.weight
print('weights ok',(A.sum(1)>.1).mean()); A/=np.maximum(A.sum(1,keepdims=True),1e-6); BW=smooth_w({g:A[:,i] for i,g in enumerate(G)},bf,3); bpy.data.objects.remove(o); bpy.data.objects.remove(AR)
KB=list(BW); BWA=np.stack([BW[k] for k in KB],1)
def follow(q,soft=6):
    d,i=cKDTree(bv).query(q,k=soft); w=1/(d+.004)**2; w/=w.sum(1,keepdims=True); r=(BWA[i]*w[...,None]).sum(1); return {k:r[:,n] for n,k in enumerate(KB)}
one=lambda n,b:{b:np.ones(n)}
# ================= head: rings that start at the lips and run round to the back, so the mouth can open and close cleanly
HC=V(0,.004,1.022)
def headf(P):
    Q=sym(P); d=ell(P,V(0,.006,1.050),V(.194,.176,.190)); d=smin(d,ell(Q,V(.108,-.030,.945),V(.122,.120,.098)),.060); d=smin(d,ell(P,V(0,-.112,.945),V(.085,.078,.060)),.050); d=smin(d,ell(P,V(0,-.050,.905),V(.110,.105,.062)),.05); return d
def surf(D):
    lo=np.full(len(D),.02); hi=np.full(len(D),.40)
    for _ in range(26): mid=(lo+hi)/2; k=headf(HC+D*mid[:,None])<0; lo=np.where(k,mid,lo); hi=np.where(k,hi,mid)
    return HC+D*lo[:,None]
MZ=.952; dM=unit(np.array([0,-.185,MZ-HC[2]])); eU=V(1,0,0); eV=np.cross(dM,eU); eV*=np.sign(eV[2]); RR=.196
def todir(u,v): r=np.hypot(u,v)+1e-9; return dM*np.cos(r)[:,None]+(u/r*np.sin(r))[:,None]*eU+(v/r*np.sin(r))[:,None]*eV
NC=56; th=np.linspace(0,2*np.pi,NC,endpoint=False)
def lipcurve(w,cu,c0,o,wl=None,wr=None,cl=None,cr=None):
    """w half width, cu corner height, c0 height of the middle of the upper lip, o opening; l/r = his left (+x) / right side"""
    x=np.cos(th); up=np.sin(th)>=0; wd=np.where(x>0,wl or w,wr or w); c=np.where(x>0,cu if cl is None else cl,cu if cr is None else cr); t=np.abs(x); y=c*t**2+c0*(1-t**2)-.004*np.exp(-(t/.16)**2)*(o>.02); y=np.where(up,y,y-o*(1-t**2.4)**.9); return np.stack([x*wd/RR,y/RR],1)
REST=(.058,.014,-.006,.0012)
SHAPE=dict(jawOpen=(.056,.008,.003,.072),smileOpen=(.093,.036,-.003,.080),mouthPucker=(.024,.002,-.002,.007),viseme_PP=(.054,.010,-.007,.0004),viseme_FF=(.056,.012,-.001,.010),viseme_TH=(.056,.012,-.002,.019),viseme_DD=(.058,.013,-.002,.020),viseme_kk=(.056,.011,-.001,.025),viseme_CH=(.038,.006,.001,.024),viseme_SS=(.066,.016,-.002,.014),viseme_nn=(.057,.013,-.002,.016),viseme_RR=(.042,.007,.000,.021),viseme_aa=(.062,.012,.003,.064),viseme_E=(.070,.017,0,.040),viseme_I=(.075,.019,-.001,.025),viseme_O=(.036,.003,.006,.052),viseme_U=(.024,.001,.004,.026))
NAMES=['jawOpen','mouthSmileLeft','mouthSmileRight','smileOpen','eyeBlinkLeft','eyeBlinkRight','eyeWideLeft','eyeWideRight','eyeSquintLeft','eyeSquintRight','browInnerUp','browOuterUpLeft','browOuterUpRight','browDownLeft','browDownRight','mouthPucker','viseme_PP','viseme_FF','viseme_TH','viseme_DD','viseme_kk','viseme_CH','viseme_SS','viseme_nn','viseme_RR','viseme_aa','viseme_E','viseme_I','viseme_O','viseme_U']
rho=np.r_[0,.045,.10,.17,.25,.34,.44,.55,.67,.80,.94,1.09,1.24,1.40,1.56,1.73,1.90,2.08,2.26,2.45,2.65,2.85,3.02]; L0=lipcurve(*REST); circle=np.stack([np.cos(th),np.sin(th)],1)
def rings(lip,o):
    """angles of every ring for a lip line; the move fades out over the face"""
    R=[]; dl=lip-L0
    for i,r in enumerate(rho):
        s=ss(0,.62,r); b=L0*(1-s)*(1+r*1.2)+circle*r*(1-.35*(1-s)); f=(1-ss(0,.80,r))**1.25; down=np.zeros((NC,2)); down[:,1]=-o/RR*.42*np.clip(-np.sin(th),0,1)*np.exp(-((r-.32)/.30)**2)*(r>0); R.append(b+dl*f+down)
    return R
def headpts(lip,o,pr=0.):
    R=rings(lip,o); P=[]
    for i,q in enumerate(R):
        p=surf(todir(q[:,0],q[:,1])); 
        k=np.exp(-(rho[i]/.12)**2); p=p+dM*(.0045*np.exp(-((rho[i]-.05)/.07)**2)+pr*np.exp(-(rho[i]/.22)**2)); P.append(p)
    lp=P[0]; c=lp.mean(0); inner=[lp-dM*.007+(c-lp)*.03,lp-dM*.030+(c-lp)*.05,lp-dM*.060+(c-lp)*.16,lp-dM*.085+(c-lp)*.55]; return np.vstack(inner[::-1]+P)
pr=lambda n:.010 if n in('mouthPucker','viseme_U','viseme_O','viseme_CH') else -.003 if n=='viseme_PP' else 0.
H0=headpts(L0,REST[3]); nr=len(rho)+4; hf=[(i*NC+j,i*NC+(j+1)%NC,(i+1)*NC+(j+1)%NC,(i+1)*NC+j) for i in range(nr-1) for j in range(NC)]; c0=len(H0); hf+=[(c0,(j+1)%NC,j) for j in range(NC)]+[(c0+1,(nr-1)*NC+j,(nr-1)*NC+(j+1)%NC) for j in range(NC)]
close=lambda h:np.vstack([h,h[:NC].mean(0),surf(-dM[None])[0]])
H0c=close(H0); SHH={}
for n in NAMES:
    if n in SHAPE: a=SHAPE[n]; SHH[n]=close(headpts(lipcurve(*a),a[3],pr(n)))-H0c
    elif n.startswith('mouthSmile'): s=n.endswith('Left'); l=lipcurve(*REST,wl=.080 if s else None,wr=None if s else .080,cl=.034 if s else None,cr=None if s else .034); SHH[n]=close(headpts(l,REST[3]))-H0c
    else: SHH[n]=np.zeros_like(H0c)
def bump(P,c,s): return np.exp(-np.sum(((P-c)/s)**2,1))[:,None]
for sg,s in((1,'Left'),(-1,'Right')):            # cheeks push up when he smiles
    for n,a in(('mouthSmile'+s,1.),('smileOpen',1.)): SHH[n]+=bump(H0c,V(sg*.115,-.125,.955),V(.045,.06,.035))*np.array([sg*.004,-.008,.012])*a
n_=norms(H0c,hf); 
if np.sum(n_[c0-NC*8:c0-NC*4]*(H0c[c0-NC*8:c0-NC*4]-HC))<0: hf=[q[::-1] for q in hf]
bag=np.zeros(len(H0c)); bag[:NC*4]=1; bag[c0]=1; HB=H0c
fu=np.zeros((sum(map(len,hf)),2)); add('head',H0c,hf,fu,'fur',one(len(H0c),'Head'),sh=SHH,bag=bag)
# teeth, tongue
def bmapp(v): return v
def boxy(c,r,p=.55,n=14,m=9):
    a=np.linspace(0,2*np.pi,n,endpoint=False); e=np.linspace(-np.pi/2,np.pi/2,m); f_=lambda x:np.sign(x)*np.abs(x)**p; rows=[np.stack([c[0]+r[0]*f_(np.cos(t))*f_(np.cos(a)),c[1]+r[1]*f_(np.cos(t))*f_(np.sin(a)),np.full(n,c[2]+r[2]*f_(np.sin(t)))],1) for t in e]; v,f,u=strip(rows,True); return v,f,u
lipm=lambda n,up:SHH[n][4*NC+(NC//4 if up else 3*NC//4)]          # move of the middle of the upper / lower lip
U0=H0[4*NC+NC//4]; D0=H0[4*NC+3*NC//4]
T=join([boxy(U0+V(sg*.0166,.026,.0060),V(.0160,.0080,.0185),.62) for sg in(1,-1)]); add('teeth',*T[:3],'teeth',one(len(T[0]),'Head'),sh={n:np.tile(lipm(n,1)*V(1,.6,1)+V(0,-.014,-.0090)*min(1,(SHAPE[n][3]/.030 if n in SHAPE else 0)),(len(T[0]),1)) for n in NAMES})
v,f,u=boxy(D0+V(0,.068,.004),V(.050,.046,.021),.9,18,9); v[:,2]+=-.004*np.exp(-((v[:,0])/.006)**2)*(v[:,2]>D0[2]-.004)+.12*(v[:,1]-v[:,1].min())*0; add('tongue',v,f,u,'tongue',one(len(v),'Head'),sh={n:np.tile(lipm(n,0)*V(1,.5,.66)+V(0,0,.004)*(abs(lipm(n,0)[2])>.01),(len(v),1)) for n in NAMES})
# eyes and lids
EYE={}
for s,sg in(('Left',1),('Right',-1)):
    C=EYEC*V(sg,1,1); EYE[s]=C; gz=unit(V(sg*.10,-1,.02)); rg=np.r_[0,.10,.20,.30,.40,.50,.56,.66,.82,1.0,1.2,1.4]; m=28; V_=[];U_=[]
    for t in rg:
        for j in range(m): a=2*np.pi*j/m; d=V(np.sin(t)*np.cos(a),-np.cos(t),np.sin(t)*np.sin(a)); V_.append(C+d*(EYER+.0016*(1-ss(.35,.62,t)))); U_.append((.5+t/3.0*np.cos(a),.5+t/3.0*np.sin(a)))
    V_=np.array(V_);U_=np.array(U_); F_=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(1,len(rg)-1) for j in range(m)]+[(0,m+(j+1)%m,m+j) for j in range(m)]; keep=np.unique(np.concatenate([list(q) for q in F_])); r_=-np.ones(len(V_),int); r_[keep]=np.arange(len(keep)); F_=[tuple(r_[list(q)]) for q in F_]; V_=V_[keep];U_=U_[keep]
    if np.sum(norms(V_,F_)*(V_-C))<0: F_=[q[::-1] for q in F_]
    add('eye'+s[0],V_,F_,np.vstack([U_[list(q)] for q in F_]),'eye',one(len(V_),s+'Eye'))
    a=np.linspace(.06,np.pi-.06,17); X=np.cos(a); S=np.sin(a)
    def lune(rim,back,r,up,rows=7,tilt=0.):
        """an eyelid: part of a ball from the back edge to the rim, hinged at the corners of the eye"""
        R=[]
        for q in np.linspace(0,1,rows):
            ps=np.radians(back+(rim-back)*q); rr_=r+.0022*np.exp(-((q-1)/.12)**2); R.append(C+np.stack([X*rr_,-S*np.cos(ps)*rr_,S*np.sin(ps)*rr_+tilt*sg*X*rr_],1))
        e=R[-1]; R.append(C+(e-C)*(EYER-.001)/np.linalg.norm(e-C,axis=1)[:,None]); v,f,u=strip(R); return v,f,u
    for up,nm in((True,'lidU'),(False,'lidD')):
        back=125 if up else -120; r0=56 if up else -53; v0,f,u=lune(r0,back,EYER+.0040,up); sh={}
        for n in NAMES:
            rim={'eyeBlink'+s:-14.,'eyeWide'+s:66. if up else -58.,'eyeSquint'+s:32. if up else -28.}.get(n); 
            if n=='smileOpen' and not up: rim=-36.
            if rim is None and n=='mouthSmile'+s and not up: rim=-36.
            sh[n]=(lune(rim-(.0 if up else 1.0),back,EYER+(.0068 if n.startswith('eyeBlink') else .0040),up)[0]-v0) if rim is not None else np.zeros_like(v0)
        if np.sum(norms(v0,f)[17*2:17*5]*(v0[17*2:17*5]-C))<0: f,u=flip(f,u)
        add(nm+s[0],v0,f,u,'lid',one(len(v0),'Head'),sh=sh,rim=np.repeat(np.r_[np.linspace(0,1,7),1.1],17))
    # brow: a short soft dark tuft
    P=np.array([V(sg*.052,0,1.128),V(sg*.075,0,1.143),V(sg*.100,0,1.142),V(sg*.122,0,1.128)]); D=unit(P*V(1,0,1)+V(0,-.155,0)-HC); P=surf(D)+D*.004; v,f,u=tube(catmull(P,9),np.array([.002,.0065,.0085,.0095,.0092,.0082,.0066,.0045,.0014]),np.array([.002,.004,.005,.005,.005,.005,.004,.003,.001]),7,N=np.tile([0,0,1.],(9,1))); sh={n:np.zeros_like(v) for n in NAMES}; t=np.clip((np.abs(v[:,0])-.052)/.07,0,1)
    sh['browInnerUp'][:,2]=.016*(1-t); sh['browOuterUp'+s][:,2]=.006+.014*t; sh['browDown'+s][:,2]=-.014*(1-.5*t); sh['browDown'+s][:,0]=-sg*.004
    add('brow'+s[0],v,f,u,'brow',one(len(v),'Head'),sh=sh)
v,f,u=boxy(surf(unit(V(0,-.19,.996-HC[2]))[None])[0]+V(0,-.004,0),V(.0235,.0150,.0150),.80,18,11); z=(v[:,2]-v[:,2].mean())/.015; v[:,0]*=1+.22*z; add('nose',v,f,u,'nose',one(len(v),'Head')); nc=v.mean(0); L=[]
for sg in(1,-1):
    a_,b_,c_=boxy(nc+V(sg*.0088,-.0125,-.0050),V(.0046,.0040,.0032),1.,10,5); a_[:,2]+=sg*(a_[:,0]-nc[0]-sg*.0088)*.5; L.append((a_,b_,c_))
v,f,u=join(L); add('nostril',v,f,u,'nostril',one(len(v),'Head'))
# ================= ears: long soft bags on three bones each
EC=catmull(EAR,24)
for s,sg in(('Left',1),('Right',-1)):
    P=EC*V(sg,1,1); t=np.linspace(0,1,24); wd=np.interp(t,[0,.12,.35,.7,.88,.96,1],[.060,.076,.090,.116,.118,.094,.034]); dp=np.interp(t,[0,.12,.35,.7,.88,.96,1],[.038,.044,.048,.066,.070,.056,.020]); T_=unit(np.gradient(P,axis=0)); N=unit(np.cross(np.tile([0,1.,0],(24,1)),T_)); v,f,u=tube(P,dp,wd*1.0,14,N=N); 
    if np.sum(norms(v,f)[:24*14]*(v[:24*14]-np.repeat(P,14,0)))<0: f,u=flip(f,u)
    tt=np.r_[np.repeat(t,14),0,1]; b=[0,.30,.62]; w={'Head':1-ss(.02,.16,tt),s+'Ear1':ss(.02,.16,tt)*(1-ss(.24,.42,tt)),s+'Ear2':ss(.24,.42,tt)*(1-ss(.54,.74,tt)),s+'Ear3':ss(.54,.74,tt)}; add('ear'+s[0],v,f,u,'fur',w,tt=tt,inn=np.r_[np.tile(-np.cos(np.linspace(0,2*np.pi,15)[:14]),24),0,0]); EARV=OUT['ear'+s[0]]
EARJ=[EC[0],EC[7],EC[15],EC[23]]
add('body',bv,bf,np.zeros((sum(map(len,bf)),2)),'fur',BW)
# ================= vest
edge=lambda z:np.interp(z,[.50,.56,.64,.72,.80],[.080,.077,.069,.062,.057])
def vestf(P):
    Q=sym(P); t=smin(torso(P),chain(Q,armp[:2],[(0,.050),(1,.052)]),.03); d=np.abs(t-.0195-.013*(1-ss(.52,.70,P[:,2])))-.0058; d=np.maximum(d,np.maximum(.512-P[:,2],P[:,2]-.822)); front=np.where(P[:,1]<.0,edge(P[:,2])-Q[:,0],-9.); d=np.maximum(d,front); hole=np.linalg.norm((Q-V(.150,.012,.745))*V(0,1,.92),axis=1)-.064; d=np.maximum(d,np.where(Q[:,0]>.085,-hole,-9)); d=np.maximum(d,Q[:,0]-.200)
    d=np.maximum(d,-(capsule(P,V(0,.0,.84),V(0,-.05,.90),.088,.10))); return d
nz=lambda P:.0022*np.sin(P[:,2]*70+3*np.sin(P[:,0]*22))*np.exp(-((P[:,2]-.60)/.05)**2)
v,f=mesh(lambda P:vestf(P)+nz(P),(-.23,-.20,.49),(.23,.20,.84),.0052); v,f=remesh(v,f,faces=2900,smooth=2,quad=False); u=smartuv(v,f,66); print('vest',len(f)); add('vest',v,f,u,'cloth',follow(v,10),rp=v.copy()); VV,VF=v,f; vt=BVHTree.FromPolygons([tuple(x) for x in v],f)
def onvest(x,z):
    h=vt.ray_cast(Vc((x,-.5,z)),Vc((0,1,0))); return (np.array(h[0]),np.array(h[1])) if h[0] is not None else None
def bandv(P,N,wd,th_,name,mat,sg=1,rows=5):
    T_=unit(np.gradient(P,axis=0)); B=unit(np.cross(T_,N)); R=[P+B*wd*a+N*th_*(1-abs(a)**4) for a in np.linspace(-1,1,rows)]; v,f,u=strip(np.array(R)); 
    if np.sum(norms(v,f)*np.tile(N,(rows,1)))<0: f,u=flip(f,u)
    return v,f,u
for s,sg in(('L',1),('R',-1)):                      # zip on both front edges
    P=[];N=[]
    for z in np.linspace(.516,.800,22):
        h=next((q for q in(onvest(sg*(edge(z)+e_),z) for e_ in(.007,.010,.014,.019,.025)) if q is not None),None); 
        if h is not None: P.append(h[0]*V(0,1,1)+V(sg*(edge(z)+.0015),-.001,0)); N.append(unit(h[1]*V(1,1,0)))
    v,f,u=bandv(np.array(P),np.array(N),.0044,.0030,'zip','cloth'); add('zip'+s,v,f,u,'cloth',follow(v,10),rp=v.copy())
    h=onvest(sg*.128,.598); 
    # pocket flap
    R=[]
    for a in np.linspace(0,1,5):
        row=[]
        for b in np.linspace(-1,1,9): x=sg*(.128+b*.026); z=.622-.004*b*sg*0-a*(.026+.007*(1-abs(b))); q=onvest(x,z); e=min(1-abs(b),1-a)*4; row.append(q[0]+q[1]*(.0010+.0055*min(1,e+.15)) if q else [x,-.13,z])
        R.append(row)
    v,f,u=strip(np.array(R)); 
    if norms(v,f)[20][1]>0: f,u=flip(f,u)
    add('flap'+s,v,f,u,'cloth',follow(v,10),rp=v.copy())
v,f,u=join([OUT['zipL'] and tube(np.array([onvest(.1035,.520)[0]+V(-.004,-.004,.006),onvest(.1035,.520)[0]+V(-.004,-.005,-.014)]),.0044,.0018,8,power=.6)]); add('pull',v,f,u,'gold',follow(v,10))
h=onvest(.098,.700); X=unit(np.cross([0,0,1],h[1]*-1*np.sign(h[1][1]))); N=unit(h[1]*-np.sign(h[1][1])); X=unit(np.cross([0,0,1.],N)); Y=np.cross(N,X); a=np.linspace(0,2*np.pi,28,endpoint=False)
rows=[h[0]+N*hh+r*(np.cos(a)[:,None]*X+np.sin(a)[:,None]*Y) for r,hh in((.0265,-.002),(.0275,.003),(.0262,.0062),(.0235,.0066),(.0225,.0054),(.012,.0060))]; v,f,u=strip(rows,True); c=len(v); v=np.vstack([v,h[0]+N*.0058]); f+=[(c,5*28+j,5*28+(j+1)%28) for j in range(28)]; q=(v-h[0]); uvp=np.stack([.5+q@X/.056,.5+q@Y/.056],1)
if np.sum(norms(v,f)[28*3:]@N)<0: f=[q_[::-1] for q_ in f]
add('button',v,f,np.vstack([uvp[list(q_)] for q_ in f]),'cloth',{k:np.full(len(v),x[0]) for k,x in follow(h[0][None],10).items()})
# ================= headphones round the neck
def lathe(prof,c,ax,n=32):
    ax=unit(ax); e1=unit(np.cross(ax,[0,0,1.])); e2=np.cross(ax,e1); a=np.linspace(0,2*np.pi,n,endpoint=False); rows=[c+ax*h_+r*(np.cos(a)[:,None]*e1+np.sin(a)[:,None]*e2) for r,h_ in prof]; v,f,u=strip(rows,True); 
    if np.sum(norms(v,f)*(v-(c+((v-c)@ax)[:,None]*ax)))<0: f,u=flip(f,u)
    return v,f,u
cups=[];cush=[];disc=[]
for sg in(1,-1):
    c=V(sg*.112,-.128,.800); ax=unit(V(sg*.66,-.74,.06)); cups.append(lathe([(.020,-.012),(.046,-.012),(.0545,-.006),(.0560,.004),(.0535,.013),(.0450,.0165),(.0440,.0230),(.0400,.0280),(.0330,.0290),(.0315,.0270)],c,ax)); cush.append(lathe([(.022,-.012),(.044,-.010),(.0545,-.016),(.0585,-.026),(.0560,-.037),(.0460,-.044),(.0300,-.043),(.0200,-.034),(.004,-.032)],c,ax)); disc.append(lathe([(.0320,.0265),(.0300,.0290),(.0160,.0305),(.00001,.0310)],c,ax))
hw=lambda v:{'Spine2':.75*np.ones(len(v)),'Neck':.25*np.ones(len(v))}
for n,L,m in(('cups',cups,'yellow'),('cush',cush,'cushion'),('disc',disc,'disc')): v,f,u=join(L); add(n,v,f,u,m,hw(v))
P=catmull(np.array([V(-.108,-.095,.812),V(-.128,-.040,.830),V(-.118,.050,.852),V(0,.118,.866),V(.118,.050,.852),V(.128,-.040,.830),V(.108,-.095,.812)]),34); v,f,u=tube(P,.0190,.0068,8,N=np.tile([0,0,1.],(34,1)),power=.7); add('hband',v,f,u,'yellow',hw(v))
# ================= leg warmers and shoes
a=np.linspace(0,2*np.pi,40,endpoint=False)
for s in('Left','Right'):
    rows=[]; zz=np.linspace(.292,.088,31)
    for k_,z in enumerate(zz):
        t=(.292-z)/.204; cx=np.interp(z,[.085,.245,.40],[.118,.106,.090]); cy=np.interp(z,[.085,.245,.40],[.012,.0,.01]); r=np.interp(t,[0,.05,.3,.6,.9,1],[.076,.080,.081,.085,.092,.089]); fold=.0052*np.sin(t*2*np.pi*3.9+1.5*np.sin(a+.6)+1.0*np.sin(2*a+1))+.0022*np.sin(t*2*np.pi*7.3+2*np.sin(a-1)); rr_=r+fold*np.clip(t*6,0,1)*np.clip((1-t)*8,0,1); rows.append(np.stack([cx+rr_*np.sin(a),cy-rr_*np.cos(a),np.full(40,z)+.006*np.sin(a*1+.4)*np.sin(np.pi*t)],1))
    rows=[rows[0]*V(1,1,1)+(np.array([rows[0][:,0].mean(),rows[0][:,1].mean(),zz[0]-.02])-rows[0])*V(.10,.10,1)]+rows+[rows[-1]+(rows[-1].mean(0)-rows[-1])*.14+V(0,0,.008)]; v,f,u=strip(rows,True)
    if s=='Right': v=mx(v)
    if np.sum(norms(v,f)[40*3:40*28]*(v[40*3:40*28]-V(.105 if s=='Left' else -.105,.005,0))*V(1,1,0))<0: f,u=flip(f,u)
    zk=v[:,2]; k=1-ss(.215,.300,zk); add('warm'+s[0],v,f,u,'cloth',{s+'UpLeg':1-k,s+'Leg':k},rp=v.copy())
sh=open(HERE+'/r5_shoe.py').read(); i=sh.index("def putshoe"); sh=sh[:i].replace("kt,no=onramp(0,.99)","kt,no=onramp(0,.99); LAC=LAC[:-2]"); wleg=None; exec(sh[:sh.index('for sg in(1,-1):\n    b=kt')]+'\n'+sh[sh.index('v,f,u=strip(np.array(TON))'):])
def putshoe(v,s):
    a=np.radians(10); c,q=np.cos(a),np.sin(a); w=v*V(1.66,1.22,1.06); w[:,2]=np.where(w[:,2]>.075,.075+(w[:,2]-.075)*.62,w[:,2]); w[:,2]*=1.10; p=w.copy(); p[:,0],p[:,1]=w[:,0]*c-w[:,1]*q,w[:,0]*q+w[:,1]*c; p+=[.120,-.006,0]; return p if s=='Left' else mx(p)
for s in('Left','Right'):
    for n_,(v,f,u),mat in(('sole',SOLE,'cloth'),('upper',UPPER,'cloth'),('tongue',TONGUE,'cloth'),('laces',join(LAC),'lace')):
        p=putshoe(v,s); fl,uu=(f,u) if s=='Left' else flip(f,u); tb=1-ss(-.105,-.055,p[:,1]); add(n_+s[0],p,fl,uu,mat,{s+'Foot':1-tb,s+'ToeBase':tb},rp=v.copy())
# contact shade: how much of the sky every point sees past the other parts (chin, headphones, vest), kept in the colours
def shade(names,others,far,k,push=.004):
    V_=[];F_=[];n0=0
    for n in others: p=OUT[n]; V_.append(p['v']); F_+=[tuple(i+n0 for i in q) for q in p['f']]; n0+=len(p['v'])
    bt=BVHTree.FromPolygons([tuple(x) for x in np.vstack(V_)],F_); g=np.random.default_rng(1).normal(size=(40,3)); g=unit(g)
    for n in names:
        p=OUT[n]; N_=norms(p['v'],p['f']); a=np.zeros(len(N_))
        for i,(q,nn) in enumerate(zip(p['v'],N_)):
            o=Vc(q+nn*push)
            for d in unit(g+nn*1.02):
                h=bt.ray_cast(o,Vc(d),far)
                if h[0] is not None: a[i]+=(1-h[3]/far)
        a=a/40; adj=smooth_w({'a':a},p['f'],2)['a'] if n!='x' else a; p['ao']=np.clip(1-k*adj,.25,1)
shade(['body'],['vest','cups','cush','hband','warmL','warmR','head'],.11,1.25); shade(['head'],['cups','cush','hband','nose','body'],.07,.9); shade(['vest'],['cups','cush','hband','head'],.10,1.3); shade(['earL','earR'],['head'],.07,.8)
exec(open(HERE+'/b1_fur.py').read())
print('TOTAL',sum(sum(len(q)-2 for q in p['f']) for p in OUT.values()),{k:sum(len(q)-2 for q in p['f']) for k,p in OUT.items()})
pickle.dump(dict(parts=OUT,joints={**J,**{k.replace('Left','Right'):mx(x) for k,x in J.items() if k.startswith('Left')}},fingers=FJ,eyes=EYE,ears=EARJ,names=NAMES,cloth={}),open(W+'/build/bobo_model.pkl','wb'))
