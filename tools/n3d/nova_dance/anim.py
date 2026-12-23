# loads Ellie, dresses, retargets mocap; saves scene.blend. usage: anim.py
import bpy, sys, math, numpy as np, re
from mathutils import Matrix, Vector, Quaternion
sys.path.insert(0,'/dev/shm/dl')
from bv import load, fk
BL=.04; FS=1; FPS=24; T0=2.75; N=240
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
idx=[0]+[1+int(round((T0+i/FPS)/dt)) for i in range(N)]; G,P=fk(J,D[idx]) if max(idx)<len(D) else (print('short',len(D),max(idx)),sys.exit())
C=np.array([[1,0,0],[0,0,-1],[0,1,0]],float); G=C@G@C.T; P=P@C.T
def sm(a,w=3):
    k=np.hanning(w+2)[1:-1]; k/=k.sum(); p=w//2; b=np.concatenate([a[:1]]*p+[a]+[a[-1:]]*p); return np.stack([np.tensordot(k,b[i:i+w],(0,0)) for i in range(len(a))])
P[1:]=sm(P[1:])
R0=G[0]; W=np.einsum('nkij,klj->nkil',G,R0)          # world delta from the T pose
yaw=np.arctan2(*(P[1:,I('LeftUpLeg')]-P[1:,I('RightUpLeg')])[:,[1,0]].mean(0)); Z=np.array([[math.cos(-yaw),-math.sin(-yaw),0],[math.sin(-yaw),math.cos(-yaw),0],[0,0,1]]); print('yaw',math.degrees(yaw))
W=np.einsum('ij,nkjl->nkil',Z,W); P=P@Z.T; T=P[0]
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
def fixarm(s,f):      # her shoulders are narrow: each hand stays on its own side, so claps meet and never cross
    sg=1 if s=='L' else -1; u,l=pb['FK-UpperArm.'+s],pb['FK-Forearm.'+s]; c=pb['FK-Chest'].matrix; ax=(c.to_3x3()@rest['FK-Chest'].to_3x3().inverted()); up=ax@Vector((0,0,1)); sd=ax@Vector((sg,0,0)); o=c.translation
    for k in range(4):
        w=l.tail; x=(w-o).dot(sd); d=.034-x
        if d<=.001: break
        fw=max(.08,(w-u.head).length); a=min(.35,d/fw); Q=Matrix.Rotation(a,3,sd.cross(ax@Vector((0,-1,0))) if False else up)
        if ((Q@(w-u.head))-(w-u.head)).dot(sd)<0: Q=Q.transposed()
        ru,rl=Q@u.matrix.to_3x3(),Q@l.matrix.to_3x3(); setrot(u.name,ru,f); setrot(l.name,rl,f)
for b,_,_ in MAP: pb[b].rotation_mode='QUATERNION'
for b in ('MSTR-Spine_Torso','IK-MSTR-Foot.L','IK-MSTR-Foot.R'): pb[b].rotation_mode='QUATERNION'
bpy.context.view_layer.update()
rz=(T[I('Hips')][2]-T[I('LeftFoot')][2])*sc; print('hip rest h',rz)
for i in range(1,N+1):
    if i==3: print('3 frames',time.time()-t0,flush=True)
    w=W[i]; h=P[i,0]; hipz=.71-(max(hz.max(),0)-h[2])*sc-.012
    loc=Vector(((h[0]-mean[0])*sc,(h[1]-mean[1])*sc,hipz))
    setrot('MSTR-Spine_Torso',M3(w[I('Hips')])@rest['MSTR-Spine_Torso'].to_3x3(),i,loc)
    for b,j,a in MAP:
        if b.startswith('FK-UpperArm'): push=0.0
        r=M3(w[I(j)])@((a@rest[b].to_3x3()) if a else rest[b].to_3x3())
        setrot(b,r,i)
        if b.startswith('FK-Forearm'): fixarm(b[-1],i)
    for s,k in (('L','Left'),('R','Right')):
        f=P[i,I(k+'Foot')]; loc=Vector(((f[0]-mean[0])*sc+(.02 if s=='L' else -.02),(f[1]-mean[1])*sc,ank+max(0,(f[2]-fl)*sc-.004))); setrot('IK-MSTR-Foot.'+s,M3(w[I(k+'Foot')])@rest['IK-MSTR-Foot.'+s].to_3x3(),i,loc)
# blinks
for s in 'LR':
    b=pb['ACT-Eyelid_Upper.'+s]; y0=b.location[1]; print('lid',y0)
    for f0 in (1,240): b.location[1]=y0; b.keyframe_insert('location',frame=f0)
    for f0 in (38,96,150,205):
        for df,v in ((-3,y0),(-1,BL),(0,BL),(3,y0)): b.location[1]=v; b.keyframe_insert('location',frame=f0+df)
# beaks: fingers and thumb open and close with the hands up
base={}
for f in range(82,124):
    k=.5-.5*math.cos((f-82)/42*2*math.pi*4)
    for s in 'LR':
        for fg in ('Index','Middle','Ring','Pinky','Thumb'):
            n='FK-Finger_%s1.%s'%(fg,s); b=pb[n]; base.setdefault(n,b.rotation_quaternion.copy()); b.rotation_quaternion=base[n]@Quaternion((1,0,0),math.radians((38 if fg!='Thumb' else -12)*k)*FS); b.keyframe_insert('rotation_quaternion',frame=f)
print('T',time.time()-t0)
for o,h in VIS: o.hide_viewport=h
S.render.fps=FPS; S.frame_start=1; S.frame_end=N
bpy.ops.wm.save_as_mainfile(filepath='/dev/shm/dl/scene.blend',compress=False); print('saved')
