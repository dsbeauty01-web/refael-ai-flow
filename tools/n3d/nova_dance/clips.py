# builds one posed+keyed scene per clip: python3 clips.py <clip>
import bpy, sys, math, json, os, time, numpy as np
from mathutils import Matrix, Vector, Quaternion
from bpy_extras import anim_utils
sys.path.insert(0,'/dev/shm/dl')
from bv import load, fk
CL=sys.argv[1]; FPS=24; t0=time.time()
exec(open('/dev/shm/dl/look.py').read()); pb=rig.pose.bones; A=bpy.data.actions
CAP={}
def ss(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def ga(a,sig):
    rr=int(3*sig)+1; k=np.exp(-.5*(np.arange(-rr,rr+1)/sig)**2); k/=k.sum(); b=np.concatenate([a[:1].repeat(rr,0),a,a[-1:].repeat(rr,0)]); return np.stack([np.tensordot(k,b[i:i+2*rr+1],(0,0)) for i in range(len(a))])
def mq(m): return Matrix([list(map(float,a)) for a in m]).to_quaternion()
def cont(q):
    q=np.array(q)
    for k in range(1,len(q)):
        if q[k]@q[k-1]<0: q[k]*=-1
    return q
JN=['Hips','LowerBack','Spine','Spine1','Neck','Head','LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand','LeftFoot','RightFoot']
C3=np.array([[1,0,0],[0,0,-1],[0,1,0]],float)
def source(f,m0,speed,n,yawfix=True,sm=1.7,mirror=False):
    """human recording -> world turns (quaternions n x joints x 4, from the T-pose) + hip path, facing the camera"""
    if f not in CAP: J,D,dt=load(f'/dev/shm/dl/{f}.bvh'); CAP[f]=(J,dt,fk(J,D[:1]),fk(J,D[1:]))
    J,dt,(G0,P0a),(GA,PA)=CAP[f]; nm=[j['n'] for j in J]; I=[nm.index(k) for k in JN]
    sel=np.clip((m0+np.arange(n)/FPS*speed)/dt,0,len(PA)-2); i0=sel.astype(int); fr=(sel-i0)[:,None]
    R0=C3@G0[0]@C3.T; q=np.zeros((n,len(JN),4)); P=(PA[i0][:,0]*(1-fr)+PA[i0+1][:,0]*fr)@C3.T
    lu,ru=nm.index('LeftUpLeg'),nm.index('RightUpLeg'); d=(PA[i0][:,lu]-PA[i0][:,ru])@C3.T; ya=math.atan2(d[:,1].mean(),d[:,0].mean()) if yawfix else 0
    Z=np.array([[math.cos(-ya),-math.sin(-ya),0],[math.sin(-ya),math.cos(-ya),0],[0,0,1]]); P=P@Z.T
    T=P0a[0]@C3.T; leg=np.linalg.norm(T[lu]-T[nm.index('LeftLeg')])+np.linalg.norm(T[nm.index('LeftLeg')]-T[nm.index('LeftFoot')]); sc=.557/leg
    for a,j in enumerate(I):
        W=np.einsum('ij,njk,lk->nil',Z@C3,GA[i0][:,j],C3) ; W=np.einsum('nij,kj->nik',W,R0[j]); q[:,a]=cont([mq(m) for m in W])
        q[:,a]=ga(q[:,a],3.0 if JN[a] in('Head','Neck') else sm); q[:,a]/=np.linalg.norm(q[:,a],axis=1,keepdims=True)
    P=ga(P,sm)*sc; stand=np.percentile((PA[:,0]@C3.T)[:,2],97)*sc
    return dict(q=q,xy=P[:,:2]-P[:,:2].mean(0),dz=np.minimum(0,P[:,2]-stand),T=T,nm=nm)
def slerp(a,b,w):   # arrays n x j x 4, w (n,)
    o=np.empty_like(a)
    for i in range(len(a)):
        for j in range(a.shape[1]):
            x,y=Quaternion(a[i,j]),Quaternion(b[i,j]); 
            if x.dot(y)<0: y.negate()
            o[i,j]=x.slerp(y,float(w[i]))
    return o
neu1=source('19_08',.45,.0001,2); NEU=neu1['q'][:1]
def hold(n): return dict(q=np.repeat(NEU,n,0),xy=np.zeros((n,2)),dz=np.zeros(n),T=neu1['T'],nm=neu1['nm'])
def rotj(s,j,ax,deg):  # extra world turn on joints, deg per frame
    k=JN.index(j)
    for i in range(len(s['q'])): s['q'][i,k]=np.array(Quaternion(ax,math.radians(float(deg[i])))@Quaternion(s['q'][i,k]))
def env(n,a,b): return np.array([ss(i/a)*ss((n-1-i)/b) for i in range(n)])
def mix(s,w):          # neutral at the ends, the move in the middle
    n=len(w); s['q']=slerp(np.repeat(NEU,n,0),s['q'],w); s['xy']=s['xy']*w[:,None]; s['dz']=s['dz']*w; return s
def loop(f,m0,speed,n,x=12,**k):
    s=source(f,m0,speed,n+x,**k); w=np.array([ss(i/x) for i in range(x)])
    s['q'][:x]=slerp(s['q'][n:n+x],s['q'][:x],w)
    for key in('xy','dz'): u=w[:,None] if s[key].ndim==2 else w; s[key][:x]=s[key][n:n+x]*(1-u)+s[key][:x]*u; s[key]=s[key][:n]
    s['q']=s['q'][:n]; return s
def breathe(s,beat=None,amp=1.0):
    n=len(s['q']); t=np.arange(n)/n; per=max(1,round(n/48)); a=np.sin(2*np.pi*per*t); 
    s['xy'][:,0]+=.011*amp*np.sin(2*np.pi*t*max(1,round(n/96))); rotj(s,'Spine1',(0,1,0),1.4*amp*np.sin(2*np.pi*t*max(1,round(n/96)))); s['dz']-=.0035*amp*(1-np.cos(2*np.pi*per*t))/2
    for j in('LeftArm','RightArm'): rotj(s,j,(0,1,0),(1 if j[0]=='L' else -1)*-1.2*amp*(1-np.cos(2*np.pi*per*t))/2)
    return s
BL=[]; M0=lambda t:{0:1}; TILES=False; WIDE=False; DAMP=.45; FEET=None
if CL=='listen':
    N=96; s=breathe(hold(N)); t=np.arange(N)/N
    rotj(s,'Head',(0,1,0),5*np.sin(2*np.pi*t)*np.sin(np.pi*t)**2); rotj(s,'Head',(1,0,0),2.2*np.sin(4*np.pi*t)*np.sin(np.pi*t)); BL=[20,70]; M0=lambda t:{0:1-.35*math.sin(math.pi*t)**2,1:.35*math.sin(math.pi*t)**2}
elif CL=='talk':
    N=144; s=source('19_08',1.0,.62,N); s=mix(s,.72*env(N,14,16)); breathe(s,amp=.7); BL=[30,88,128]; TILES=True
elif CL=='hello':
    N=60; s=breathe(hold(N),amp=.6); BL=[48]; TILES=True
elif CL=='cheer':
    N=54; s=breathe(hold(N),amp=.5); BL=[44]; TILES=True
elif CL=='dance1':
    N=216; s=loop('18_15',4.72,.85,N); WIDE=True; BL=[20,72,118,170,205]; M0=lambda t:(lambda k:{0:1-k,2:.8*k,1:.2*k})(max(0,math.sin(2*math.pi*(t*3-.15))))
elif CL=='dance2':
    N=96; s=loop('15_04',109.9,.92,N); WIDE=True; BL=[30,80]; M0=lambda t:(lambda k:{0:1-k,2:.8*k,1:.2*k})(max(0,math.sin(2*math.pi*t)))
elif CL=='poses':
    N=4; s=hold(N); WIDE=True
    # flamingo, bear, frog, star: hips (x, y, height, lean side, lean front), feet L/R (x, y, z, toe-out, pitch), arms L/R upper+fore directions, head (tilt, nod)
    PO=[dict(h=(-.055,0,.69,5,4),L=(.02,.05,.36,25,55),R=(-.055,0,.086,-10,0),aL=((.92,-.12,.22),(.75,-.15,.62)),aR=((-.92,-.12,.22),(-.75,-.15,.62)),hd=(8,-3)),
        dict(h=(0,0,.62,0,8),L=(.17,0,.086,28,0),R=(-.17,0,.086,-28,0),aL=((.80,-.35,.30),(.10,-.60,.80)),aR=((-.80,-.35,.30),(-.10,-.60,.80)),hd=(-6,4)),
        dict(h=(0,.03,.36,0,24),L=(.21,0,.086,48,0),R=(-.21,0,.086,-48,0),aL=((.10,-.55,-.80),(-.03,-.30,-.95)),aR=((-.10,-.55,-.80),(.03,-.30,-.95)),hd=(5,-20)),
        dict(h=(0,0,.62,0,0),L=(.27,0,.086,30,0),R=(-.27,0,.086,-30,0),aL=((.72,-.06,.62),(.70,-.08,.70)),aR=((-.72,-.06,.62),(-.70,-.08,.70)),hd=(6,-4))]
    MP=[{2:.5,0:.5},{3:.45,2:.55},{1:.7,2:.3},{2:1.0}]; M0=lambda x: MP[int(round(x*4))]
T=s['T']; nm=s['nm']; I=nm.index
# calmer head
ih,ic,ik=JN.index('Head'),JN.index('Spine1'),JN.index('Neck')
for i in range(N):
    if CL in('listen','poses'): break
    b=Quaternion((1,0,0,0)).slerp(Quaternion(s['q'][i,ic]),.35); s['q'][i,ih]=np.array(Quaternion(s['q'][i,ih]).slerp(b,DAMP)); s['q'][i,ik]=np.array(Quaternion(s['q'][i,ik]).slerp(b,.35))
rig.pose.apply_pose_from_action(A['face_excited']); rig.pose.apply_pose_from_action(A['mouth_smileclosed2'])
for n in [b.name for b in pb if 'hair' in b.name.lower() or 'ponytail' in b.name.lower()]: pb[n].matrix_basis=Matrix()
rig.pose.apply_pose_from_action(A['hand_relax'])
for b in pb:
    if b.name.startswith('FK-Finger') and b.name.endswith('.L'):
        q=b.matrix_basis.to_quaternion(); o=pb[b.name[:-1]+'R']; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(q.w,q.x,-q.y,-q.z); b.rotation_mode='QUATERNION'; b.rotation_quaternion=q
pb['PRP-Spine']['ik_spine']=0.0
for sd,k in (('L','left'),('R','right')): pb['PRP-UpperArm.'+sd]['ik_%s_arm'%k]=0.0
rig.update_tag()
VIS=[(o,o.hide_viewport) for o in bpy.data.objects if o.type in('MESH','CURVE','CURVES','LATTICE')]
for o,_ in VIS:
    try: o.driver_remove('hide_viewport')
    except Exception: pass
    o.hide_viewport=True
rest={b.name:b.bone.matrix_local.copy() for b in pb}
d0=lambda a,b: Vector(T[I(b)]-T[I(a)]).normalized()
def al(bone,a,b): v=(pb[bone].bone.tail_local-pb[bone].bone.head_local).normalized(); return v.rotation_difference(d0(a,b)).to_matrix()
MAP=[('FK-Spine','LowerBack',None),('FK-Belly','Spine',None),('FK-Chest','Spine1',None),('FK-Neck','Neck',None),('FK-Head','Head',None)]
for sd,k in (('L','Left'),('R','Right')): MAP+=[('FK-UpperArm.'+sd,k+'Arm',al('FK-UpperArm.'+sd,k+'Arm',k+'ForeArm')),('FK-Forearm.'+sd,k+'ForeArm',al('FK-Forearm.'+sd,k+'ForeArm',k+'Hand')),('FK-Wrist.'+sd,k+'Hand',al('FK-Wrist.'+sd,k+'ForeArm',k+'Hand'))]
quat={}
def setrot(b,Rw,f,loc=None):
    p=pb[b]; m=Rw.to_4x4(); m.translation=p.matrix.translation if loc is None else loc; p.matrix=m; bpy.context.view_layer.update()
    q=p.rotation_quaternion.copy()
    if b in quat and quat[b].dot(q)<0: q.negate(); p.rotation_quaternion=q
    quat[b]=q; p.keyframe_insert('rotation_quaternion',frame=f)
    if loc is not None: p.keyframe_insert('location',frame=f)
def fixarm(sd,f):
    sg=1 if sd=='L' else -1; u,l=pb['FK-UpperArm.'+sd],pb['FK-Forearm.'+sd]; c=pb['FK-Chest'].matrix; ax=(c.to_3x3()@rest['FK-Chest'].to_3x3().inverted()); up=ax@Vector((0,0,1)); sv=ax@Vector((sg,0,0)); o=c.translation
    for k in range(4):
        w=l.tail; d=.034-(w-o).dot(sv)
        if d<=.001: break
        fw=max(.08,(w-u.head).length); Q=Matrix.Rotation(min(.35,d/fw),3,up)
        if ((Q@(w-u.head))-(w-u.head)).dot(sv)<0: Q=Q.transposed()
        ru,rl=Q@u.matrix.to_3x3(),Q@l.matrix.to_3x3(); setrot(u.name,ru,f); setrot(l.name,rl,f)
def limb(b,d,tw=0):
    bn=pb[b].bone; v=(bn.tail_local-bn.head_local).normalized(); d=Vector(d).normalized(); return Matrix.Rotation(math.radians(tw),3,d)@v.rotation_difference(d).to_matrix()@rest[b].to_3x3()
def sl(r,m,w):
    a,b=r.to_quaternion(),m.to_quaternion()
    if a.dot(b)<0: b.negate()
    return a.slerp(b,w).to_matrix()
def over(b,r,i):       # hand-made arms: the hello wave and the cheer
    tv=(i-1)/FPS
    if CL=='hello':
        w=ss(tv/.42)*(1-ss((tv-1.75)/.62)); 
        if b=='FK-Head': return Matrix.Rotation(math.radians(-5*w),3,'Y')@r
        if w<=0 or b[:-2] not in('FK-UpperArm','FK-Forearm','FK-Wrist') or b[-1]!='R': return r
        ph=math.radians(13*math.sin(2*math.pi*tv/.62)); fo=Matrix.Rotation(ph,3,'Y')@Vector((-.20,-.25,.93)).normalized(); return sl(r,limb(b,(-.42,-.30,-.62) if 'Upper' in b else fo),w)
    if CL=='cheer':
        w=ss((tv-.05)/.35)*(1-ss((tv-1.45)/.7)); sg=1 if b[-1]=='L' else -1; sh=.06*math.sin(2*math.pi*tv/.30)*w
        if b=='FK-Head': return Matrix.Rotation(math.radians(-7*w),3,'X')@r
        if w<=0 or b[:-2] not in('FK-UpperArm','FK-Forearm','FK-Wrist'): return r
        return sl(r,limb(b,(sg*.80,-.25,.28+sh) if 'Upper' in b else (sg*.28,-.22,.93+sh)),w)
    return r
for b in [m[0] for m in MAP]+['MSTR-Spine_Torso','IK-MSTR-Foot.L','IK-MSTR-Foot.R']: pb[b].rotation_mode='QUATERNION'
LID={sd:pb['ACT-Eyelid_Upper.'+sd].location[1] for sd in 'LR'}; bpy.context.view_layer.update()
q0={k:Quaternion(np.median(s['q'][:,JN.index(k)],0)).normalized().to_matrix() for k in('LeftFoot','RightFoot')}
J_=lambda i,j: Quaternion(s['q'][i,JN.index(j)]).to_matrix()
for i in range(1,N+1):
    k=i-1; hop=0
    if CL=='cheer': tv=k/FPS; hop=-.035*math.exp(-((tv-.12)/.10)**2)+.0*tv
    if CL=='poses':
        p=PO[k]; hx,hy,hz,ls,lf=p['h']; TR=Matrix.Rotation(math.radians(ls),3,'Y')@Matrix.Rotation(math.radians(lf),3,'X'); setrot('MSTR-Spine_Torso',TR@rest['MSTR-Spine_Torso'].to_3x3(),i,Vector((hx,hy,hz)))
        for b,j,a in MAP:
            sd=b[-1]; aa=p.get('a'+sd)
            if b=='FK-Head': rr=Matrix.Rotation(math.radians(p['hd'][0]),3,'Y')@Matrix.Rotation(math.radians(p['hd'][1]),3,'X')@rest[b].to_3x3()
            elif aa and b[:2]=='FK' and b[-2]=='.': rr=limb(b,aa[0] if 'Upper' in b else aa[1])
            else: rr=Matrix.Rotation(math.radians(ls*.4),3,'Y')@Matrix.Rotation(math.radians(lf*.5),3,'X')@rest[b].to_3x3()
            setrot(b,rr,i)
        for sd in 'LR':
            x,y,z,to,pi_=p[sd]; setrot('IK-MSTR-Foot.'+sd,Matrix.Rotation(math.radians(to),3,'Z')@Matrix.Rotation(math.radians(pi_),3,'X')@rest['IK-MSTR-Foot.'+sd].to_3x3(),i,Vector((x,y,z)))
        continue
    loc=Vector((s['xy'][k,0],s['xy'][k,1],.698+s['dz'][k]+hop)); setrot('MSTR-Spine_Torso',J_(k,'Hips')@rest['MSTR-Spine_Torso'].to_3x3(),i,loc)
    for b,j,a in MAP:
        r=J_(k,j)@((a@rest[b].to_3x3()) if a else rest[b].to_3x3()); r=over(b,r,i); setrot(b,r,i)
        if b.startswith('FK-Forearm') and CL not in('hello','cheer','listen'): fixarm(b[-1],i)
    for sd,j in (('L','LeftFoot'),('R','RightFoot')):
        if i in(1,N): setrot('IK-MSTR-Foot.'+sd,Matrix.Rotation(math.radians(8 if sd=='L' else -8),3,'Z')@rest['IK-MSTR-Foot.'+sd].to_3x3(),i,Vector((.098 if sd=='L' else -.098,0,.086)))
print('keys',round(time.time()-t0),flush=True)
# mouth
SH=['mouth_smileclosed2','mouth_smileclosed','mouth_smileopen','Mouth_Aa','mouth_Ee','mouth_Eh','mouth_Oo','mouth_Uu']
MB=sorted({fc.data_path.split('"')[1] for n in SH for l in A[n].layers for st in l.strips for cb in st.channelbags for fc in cb.fcurves if '"' in fc.data_path}&{b.name for b in pb}); MB=[b for b in MB if not b.startswith(('CTR-Eye','MSTR-Eye','PRP'))]
grab=lambda: np.array([list(pb[b].location)+list(pb[b].rotation_quaternion)+list(pb[b].rotation_euler)+list(pb[b].scale) for b in MB]); SV=[]
for n in SH: rig.pose.apply_pose_from_action(A['face_excited']); rig.pose.apply_pose_from_action(A[n]); SV.append(grab())
SV=np.array(SV); var=[k for k in range(len(MB)) if np.ptp(SV[:,k],axis=0).max()>1e-5]
np.savez('/dev/shm/dl/mouth_sv.npz',SV=SV,var=np.array(var),MB=np.array(MB))
X=np.zeros((N,len(SH)))
for i in range(N):
    for k,x in M0(i/N).items(): X[i,k]=x
if not TILES:
    for i in range(N):
        V=np.tensordot(X[i],SV,(0,0))
        for k in var:
            b=pb[MB[k]]; v=V[k]; b.location=v[:3]; b.scale=v[10:13]; b.keyframe_insert('location',frame=i+1); b.keyframe_insert('scale',frame=i+1)
            if b.rotation_mode=='QUATERNION': b.rotation_quaternion=v[3:7]/np.linalg.norm(v[3:7]); b.keyframe_insert('rotation_quaternion',frame=i+1)
            else: b.rotation_euler=v[7:10]; b.keyframe_insert('rotation_euler',frame=i+1)
for sd in 'LR':
    b=pb['ACT-Eyelid_Upper.'+sd]; y0=LID[sd]
    for f0 in (1,N): b.location[1]=y0; b.keyframe_insert('location',frame=f0)
    for f0 in BL:
        for df,v in ((-3,y0),(-1,-.04),(0,-.04),(3,y0)): b.location[1]=v; b.keyframe_insert('location',frame=f0+df)
bag=anim_utils.action_get_channelbag_for_slot(rig.animation_data.action,rig.animation_data.action_slot)
for fc in bag.fcurves:
    if 'rotation_quaternion' in fc.data_path and any(k in fc.data_path for k in('FK-UpperArm','FK-Forearm','FK-Wrist')):
        c=np.array([k.co[1] for k in fc.keyframe_points]); w=3
        if CL=='poses': break
        cc=np.concatenate([c[-w-1:-1],c,c[1:w+1]]) if CL.startswith('dance') else c; c2=ga(cc[:,None],1.0)[:,0]; c2=c2[w:-w] if CL.startswith('dance') else c2
        for k,v in zip(fc.keyframe_points,c2): k.co[1]=v; k.interpolation='LINEAR'
        fc.update()
for o,h in VIS: o.hide_viewport=h
S['lidfix']=1; S['N']=N; S['TILES']=TILES; S['WIDE']=WIDE; S.render.fps=FPS; S.frame_start=1; S.frame_end=N
bpy.ops.wm.save_as_mainfile(filepath=f'/dev/shm/dl/sc_{CL}.blend',compress=True); print('saved',CL,N,round(time.time()-t0))
