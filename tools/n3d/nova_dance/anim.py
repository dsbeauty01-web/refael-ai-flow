# loads Ellie, dresses, retargets mocap; saves scene.blend. usage: anim.py
import bpy, sys, math, numpy as np, re
from mathutils import Matrix, Vector, Quaternion
sys.path.insert(0,'/dev/shm/dl')
from bv import load, fk
from bpy_extras import anim_utils
BL=-.04; import os; TW=float(os.environ.get('TW','0')); NL=int(os.environ.get('NL','0')); FS=1; FPS=24; N=264
src=open('/dev/shm/dl/look.py').read(); exec(src)      # opens the file, tints, hides extras; gives S, rig
pb=rig.pose.bones
for a in ('face_excited','mouth_smileopen'): rig.pose.apply_pose_from_action(bpy.data.actions[a])
for n in [b.name for b in pb if 'hair' in b.name.lower() or 'ponytail' in b.name.lower()]: pb[n].matrix_basis=Matrix()
rig.pose.apply_pose_from_action(bpy.data.actions['hand_relax'])
for b in pb:
    if b.name.startswith('FK-Finger') and b.name.endswith('.L'):
        q=b.matrix_basis.to_quaternion(); o=pb[b.name[:-1]+'R']; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(q.w,q.x,-q.y,-q.z); b.rotation_mode='QUATERNION'; b.rotation_quaternion=q
pb['PRP-Spine']['ik_spine']=0.0
for s,k in (('L','left'),('R','right')): pb['PRP-UpperArm.'+s]['ik_%s_arm'%k]=0.0
rig.update_tag()
J,D,dt=load('/dev/shm/dl/18_15.bvh'); nm=[j['n'] for j in J]; I=nm.index
def ss(x): x=min(1,max(0,x)); return x*x*(3-2*x)
mt=[]; m=4.60
for i in range(N):
    mt.append(m); m+=ss((i/FPS-1.9)/.6)*.85/FPS
m25=mt[60]; mt=[x+(4.85-m25)*ss((i/FPS-1.0)/1.5) for i,x in enumerate(mt)]; print('mocap',[round(mt[int(q*FPS)],2) for q in (0,1,2,2.5,5,7.5,10)],max(mt))
G0,P0a=fk(J,D[:1]); GA,PA=fk(J,D[1:])
def qs(R):                                     # matrices -> continuous quaternions
    q=np.array([list(Matrix([list(map(float,a)) for a in m]).to_quaternion()) for m in R])
    for k in range(1,len(q)):
        if q[k]@q[k-1]<0: q[k]*=-1
    return q
def ga(a,sig):
    rr=int(3*sig)+1; k=np.exp(-.5*(np.arange(-rr,rr+1)/sig)**2); k/=k.sum(); b=np.concatenate([a[:1].repeat(rr,0),a,a[-1:].repeat(rr,0)]); return np.stack([np.tensordot(k,b[i:i+2*rr+1],(0,0)) for i in range(len(a))])
sel=np.array(mt)/dt; i0=np.clip(sel.astype(int),0,len(PA)-2); fr=(sel-i0)[:,None,None]
P1=PA[i0]*(1-fr)+PA[i0+1]*fr
G1=GA[i0].copy()
P1=ga(P1,1.7)
for j in range(G1.shape[1]):
    q=ga(qs(G1[:,j]),3.2 if nm[j] in('Head','Neck','Neck1') else 1.7); q/=np.linalg.norm(q,axis=1,keepdims=True); G1[:,j]=np.array([np.array(Quaternion(a).to_matrix()) for a in q])
G=np.concatenate([G0,G1]); P=np.concatenate([P0a,P1])
C=np.array([[1,0,0],[0,0,-1],[0,1,0]],float); G=C@G@C.T; P=P@C.T
def sm(a,w=3):
    k=np.hanning(w+2)[1:-1]; k/=k.sum(); p=w//2; b=np.concatenate([a[:1]]*p+[a]+[a[-1:]]*p); return np.stack([np.tensordot(k,b[i:i+w],(0,0)) for i in range(len(a))])
R0=G[0]; W=np.einsum('nkij,klj->nkil',G,R0)          # world delta from the T pose
yaw=np.arctan2(*(P[1:,I('LeftUpLeg')]-P[1:,I('RightUpLeg')])[:,[1,0]].mean(0)); Z=np.array([[math.cos(-yaw),-math.sin(-yaw),0],[math.sin(-yaw),math.cos(-yaw),0],[0,0,1]]); print('yaw',math.degrees(yaw))
W=np.einsum('ij,nkjl->nkil',Z,W); P=P@Z.T; T=P[0]
ih=I('Head'); ic=I('Spine1')                   # calmer head: 45 % of its extra movement removed
for i in range(1,N+1):
    a=Matrix(W[i,ih].tolist()).to_quaternion(); b=Quaternion((1,0,0,0)).slerp(Matrix(W[i,ic].tolist()).to_quaternion(),.35); W[i,ih]=np.array(a.slerp(b,.45).to_matrix()); W[i,I('Neck')]=np.array(Matrix(W[i,I('Neck')].tolist()).to_quaternion().slerp(b,.35).to_matrix())
for k in ('LeftFoot','RightFoot'):              # feet stay on the floor
    j=I(k); P[1:,j]=np.median(P[1:,j],0); q=qs(W[1:,j]).mean(0); q/=np.linalg.norm(q); W[1:,j]=np.array(Quaternion(q).to_matrix())
VIS=[(o,o.hide_viewport) for o in bpy.data.objects if o.type in('MESH','CURVE','CURVES','LATTICE')]
for o,_ in VIS:
    try: o.driver_remove('hide_viewport')
    except Exception: pass
    o.hide_viewport=True
import time; t0=time.time()
rest={b.name:b.bone.matrix_local.copy() for b in pb}
def M3(a): return Matrix([list(map(float,r)) for r in a])
def d0(a,b): v=T[I(b)]-T[I(a)]; return Vector(v).normalized()
def al(bone,a,b):   # turn her rest limb onto the dancer's T-pose limb first
    v=(pb[bone].bone.tail_local-pb[bone].bone.head_local).normalized(); return v.rotation_difference(d0(a,b)).to_matrix()
MAP=[('FK-Spine','LowerBack',None),('FK-Belly','Spine',None),('FK-Chest','Spine1',None),('FK-Neck','Neck',None),('FK-Head','Head',None)]
for s,k in (('L','Left'),('R','Right')):
    MAP+=[('FK-UpperArm.'+s,k+'Arm',al('FK-UpperArm.'+s,k+'Arm',k+'ForeArm')),('FK-Forearm.'+s,k+'ForeArm',al('FK-Forearm.'+s,k+'ForeArm',k+'Hand')),('FK-Wrist.'+s,k+'Hand',al('FK-Wrist.'+s,k+'ForeArm',k+'Hand'))]
leg=lambda q:(np.linalg.norm(T[I('LeftUpLeg')]-T[I('LeftLeg')])+np.linalg.norm(T[I('LeftLeg')]-T[I('LeftFoot')]))
sc=(.284+.273)/leg(0); hip0=T[I('Hips')]; fl=min(P[1:,I('LeftFoot'),2].min(),P[1:,I('RightFoot'),2].min()); print('scale',sc)
mean=P[1:,0].mean(0); hz=P[1:,0,2]; ank=.086
quat={}
def setrot(b,Rw,f,loc=None):
    p=pb[b]; m=Rw.to_4x4(); m.translation=p.matrix.translation if loc is None else loc; p.matrix=m; bpy.context.view_layer.update()
    p.rotation_mode='QUATERNION'; q=p.matrix_basis.to_quaternion() if False else p.rotation_quaternion.copy()
    if b in quat and quat[b].dot(q)<0: q.negate(); p.rotation_quaternion=q
    quat[b]=q; p.keyframe_insert('rotation_quaternion',frame=f)
    if loc is not None: p.keyframe_insert('location',frame=f)
def wave(b,r,i):       # hello: her right arm goes up and waves, then drops into the dance
    tv=(i-1)/FPS; w=ss((tv+.35)/.35)*(1-ss((tv-1.55)/.75)); sway=math.sin(2*math.pi*tv/.916)*(1-ss((tv-1.7)/.7))
    if b in('FK-Belly','FK-Chest'): return Matrix.Rotation(math.radians(2.2*sway),3,'Y')@r
    if b=='FK-Head': return Matrix.Rotation(math.radians(-5*w+2.5*sway),3,'Y')@r
    if w<=0 or not b.endswith('.R') or b[:-2] not in('FK-UpperArm','FK-Forearm','FK-Wrist'): return r
    ph=math.radians(13*math.sin(2*math.pi*tv/.62)); up=Vector((-.42,-.30,-.62)).normalized(); fo=(Matrix.Rotation(ph,3,'Y')@Vector((-.20,-.25,.93))).normalized()
    d=up if 'Upper' in b else fo; bn=pb[b].bone; v=(bn.tail_local-bn.head_local).normalized(); tw=math.radians(TW) if 'Upper' not in b else 0
    m=Matrix.Rotation(tw,3,d)@v.rotation_difference(d).to_matrix()@rest[b].to_3x3()
    return r.to_quaternion().slerp(m.to_quaternion(),w).to_matrix() if r.to_quaternion().dot(m.to_quaternion())>=0 else r.to_quaternion().slerp(-m.to_quaternion(),w).to_matrix()
def fixarm(s,f):      # her shoulders are narrow: each hand stays on its own side, so claps meet and never cross
    if s=='R' and f<52: return
    sg=1 if s=='L' else -1; u,l=pb['FK-UpperArm.'+s],pb['FK-Forearm.'+s]; c=pb['FK-Chest'].matrix; ax=(c.to_3x3()@rest['FK-Chest'].to_3x3().inverted()); up=ax@Vector((0,0,1)); sd=ax@Vector((sg,0,0)); o=c.translation
    for k in range(4):
        w=l.tail; x=(w-o).dot(sd); d=.034-x
        if d<=.001: break
        fw=max(.08,(w-u.head).length); a=min(.35,d/fw); Q=Matrix.Rotation(a,3,sd.cross(ax@Vector((0,-1,0))) if False else up)
        if ((Q@(w-u.head))-(w-u.head)).dot(sd)<0: Q=Q.transposed()
        ru,rl=Q@u.matrix.to_3x3(),Q@l.matrix.to_3x3(); setrot(u.name,ru,f); setrot(l.name,rl,f)
for b,_,_ in MAP: pb[b].rotation_mode='QUATERNION'
for b in ('MSTR-Spine_Torso','IK-MSTR-Foot.L','IK-MSTR-Foot.R'): pb[b].rotation_mode='QUATERNION'
LID={s:pb['ACT-Eyelid_Upper.'+s].location[1] for s in 'LR'}
bpy.context.view_layer.update()
rz=(T[I('Hips')][2]-T[I('LeftFoot')][2])*sc; print('hip rest h',rz)
for i in range(1,(NL or N)+1):
    if i==3: print('3 frames',time.time()-t0,flush=True)
    w=W[i]; h=P[i,0]; hipz=.71-(max(hz.max(),0)-h[2])*sc-.012
    tv=(i-1)/FPS; kk=1-ss((tv-1.7)/.7); sw=math.sin(2*math.pi*tv/.916)*kk; loc=Vector(((h[0]-mean[0])*sc+.014*sw,(h[1]-mean[1])*sc,hipz-.006*abs(sw)))
    setrot('MSTR-Spine_Torso',M3(w[I('Hips')])@rest['MSTR-Spine_Torso'].to_3x3(),i,loc)
    for b,j,a in MAP:
        if b.startswith('FK-UpperArm'): push=0.0
        r=M3(w[I(j)])@((a@rest[b].to_3x3()) if a else rest[b].to_3x3())
        r=wave(b,r,i)
        setrot(b,r,i)
        if b.startswith('FK-Forearm'): fixarm(b[-1],i)
    for s,k in (('L','Left'),('R','Right')):
        f=P[i,I(k+'Foot')]; loc=Vector(((f[0]-mean[0])*sc+(.02 if s=='L' else -.02),(f[1]-mean[1])*sc,ank)); setrot('IK-MSTR-Foot.'+s,M3(w[I(k+'Foot')])@rest['IK-MSTR-Foot.'+s].to_3x3(),i,loc)
# beaks: fingers and thumb open and close with the hands up
base={}
for f in range(98,138):
    k=.5-.5*math.cos((f-98)/40*2*math.pi*4)
    for s in 'LR':
        for fg in ('Index','Middle','Ring','Pinky','Thumb'):
            n='FK-Finger_%s1.%s'%(fg,s); b=pb[n]; base.setdefault(n,b.rotation_quaternion.copy()); b.rotation_quaternion=base[n]@Quaternion((1,0,0),math.radians((38 if fg!='Thumb' else -12)*k)*FS); b.keyframe_insert('rotation_quaternion',frame=f)
# lips: her own mouth poses, blended from the word timing
import json
SEG=[(.12,1.48,.20),(2.15,2.97,1.88),(3.70,4.72,3.42),(5.42,6.51,5.28),(6.93,9.53,7.15),(9.90,10.42,9.72),(10.62,11.48,10.02)]
cue=json.load(open('/dev/shm/dl/lip.json'))['mouthCues']; SH=['mouth_smileclosed2','mouth_smileclosed','mouth_smileopen','Mouth_Aa','mouth_Ee','mouth_Eh','mouth_Oo','mouth_Uu']
MX={'A':{0:1},'B':{4:.5,2:.35,0:.15},'C':{5:.5,2:.5},'D':{3:.4,2:.6},'E':{6:.6,2:.4},'F':{7:.85,6:.15},'G':{4:.6,2:.2,0:.2},'X':{0:1}}
H=8; X=np.zeros((N*H,len(SH)))
for i in range(N*H):
    tv=i/(FPS*H)+.03; w={0:1.0}
    for a0,b0,v0 in SEG:
        if v0-.02<=tv<v0+(b0-a0):
            s=a0+tv-v0; c=[c for c in cue if c['start']<=s<c['end']]; w=MX[c[0]['value']] if c else w; break
    else:
        if tv>10.78: w={0:.55,2:.45}
    for k,x in w.items(): X[i,k]=x
X=ga(X,.030*FPS*H)[::H]; X/=X.sum(1,keepdims=True)
MB=sorted({fc.data_path.split('"')[1] for n in SH for l in bpy.data.actions[n].layers for s in l.strips for cb in s.channelbags for fc in cb.fcurves if '"' in fc.data_path}&{b.name for b in pb})
MB=[b for b in MB if not b.startswith(('CTR-Eye','MSTR-Eye','PRP'))]
def grab(): return np.array([list(pb[b].location)+list(pb[b].rotation_quaternion)+list(pb[b].rotation_euler)+list(pb[b].scale) for b in MB])
SV=[]
for n in SH: rig.pose.apply_pose_from_action(bpy.data.actions['face_excited']); rig.pose.apply_pose_from_action(bpy.data.actions[n]); SV.append(grab())
SV=np.array(SV); var=[k for k in range(len(MB)) if np.ptp(SV[:,k],axis=0).max()>1e-5]; print('mouth bones',len(var),'of',len(MB))
np.save('/dev/shm/dl/mouth_w.npy',X)
for i in range(N):
    V=np.tensordot(X[i],SV,(0,0))
    for k in var:
        b=pb[MB[k]]; v=V[k]; b.location=v[:3]; b.scale=v[10:13]; b.keyframe_insert('location',frame=i+1); b.keyframe_insert('scale',frame=i+1)
        if b.rotation_mode=='QUATERNION': b.rotation_quaternion=v[3:7]/np.linalg.norm(v[3:7]); b.keyframe_insert('rotation_quaternion',frame=i+1)
        else: b.rotation_euler=v[7:10]; b.keyframe_insert('rotation_euler',frame=i+1)
# blinks
for s in 'LR':
    b=pb['ACT-Eyelid_Upper.'+s]; y0=LID[s]; print('lid',y0)
    for f0 in (1,N): b.location[1]=y0; b.keyframe_insert('location',frame=f0)
    for f0 in (30,82,128,176,232):
        for df,v in ((-3,y0),(-1,BL),(0,BL),(3,y0)): b.location[1]=v; b.keyframe_insert('location',frame=f0+df)
# last soft pass on the arms, so no single frame jumps
bag=anim_utils.action_get_channelbag_for_slot(rig.animation_data.action,rig.animation_data.action_slot)
for fc in bag.fcurves:
    if 'rotation_quaternion' in fc.data_path and any(k in fc.data_path for k in('FK-UpperArm','FK-Forearm','FK-Wrist')):
        c=np.array([k.co[1] for k in fc.keyframe_points]); c2=ga(c[:,None],1.0)[:,0]
        for k,v in zip(fc.keyframe_points,c2): k.co[1]=v; k.interpolation='LINEAR'
        fc.update()
S['lidfix']=1
print('T',time.time()-t0)
for o,h in VIS: o.hide_viewport=h
S.render.fps=FPS; S.frame_start=1; S.frame_end=N
bpy.ops.wm.save_as_mainfile(filepath='/dev/shm/dl/scene.blend',compress=False); print('saved')
