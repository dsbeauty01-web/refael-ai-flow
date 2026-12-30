"""(from Nova look 2) poses, faces, backdrop and lights shared by the picture scripts"""
from common import *
import os as _o
WHO=_o.environ.get('WHO','rio')
if WHO=='bobo': from bobo_layout import *
else: from rio_layout import *
def srgb(*c): c=np.array(c)/255; return tuple(np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4))
def load():
    A=load_()
    for m in bpy.data.materials:           # Cycles does not hide the back of one-sided cards by itself, the browser does
        if m.name.endswith('_card'):
            t=m.node_tree; b=t.nodes['Principled BSDF']; l=b.inputs['Alpha'].links[0]; g=t.nodes.new('ShaderNodeNewGeometry'); x=t.nodes.new('ShaderNodeMath'); x.operation='SUBTRACT'; x.use_clamp=True; t.links.new(l.from_socket,x.inputs[0]); t.links.new(g.outputs['Backfacing'],x.inputs[1]); t.links.new(x.outputs[0],b.inputs['Alpha'])
    return A
def load_(): bpy.ops.wm.open_mainfile(filepath=W+f'/build/{WHO}.blend'); return bpy.data.objects[WHO.title()]
def clear(A):
    for b in A.pose.bones: b.matrix_basis=Matrix()
def rot(A,b,ax,deg):
    """turn a bone around a world axis as seen in the rest pose"""
    p=A.pose.bones[b]; R=p.bone.matrix_local.to_3x3(); q=Matrix.Rotation(math.radians(deg),3,Vector(ax)); p.matrix_basis=(R.inverted()@q@R).to_4x4()@p.matrix_basis
X,Y,Z=(1,0,0),(0,1,0),(0,0,1)
def ground(A):
    """puts the lower foot on the floor"""
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); lo=9
    for o in A.children:
        if o.name in('Legs','Shoes'):
            m=o.evaluated_get(dg).to_mesh(); c=np.empty(len(m.vertices)*3); m.vertices.foreach_get('co',c); lo=min(lo,c.reshape(-1,3)[:,2].min()); o.evaluated_get(dg).to_mesh_clear()
    p=A.pose.bones['Hips']; p.location=p.location+p.bone.matrix_local.to_3x3().inverted()@Vector((0,0,-lo)); bpy.context.view_layer.update()
def flatfeet(A):
    """the soles stay flat on the floor, only turned left or right"""
    fz=lambda s:(A.pose.bones[s+'Foot'].matrix.translation.z)
    for _ in range(14):                # the longer leg bends its knee until both feet stand
        bpy.context.view_layer.update(); d=fz('Left')-fz('Right')
        if abs(d)<.0015: break
        s='Right' if d>0 else 'Left'; k=min(4,abs(d)*260)
        for n,a in(('UpLeg',-k),('Leg',2*k)): p=A.pose.bones[s+n]; R=p.bone.matrix_local.to_3x3(); p.matrix_basis=p.matrix_basis@((R.inverted()@Matrix.Rotation(math.radians(a),3,'X')@R).to_4x4())
    for s in('Left','Right'):
        bpy.context.view_layer.update(); p=A.pose.bones[s+'Foot']; M0=p.bone.matrix_local; R=(p.matrix@M0.inverted()).to_3x3(); f=R@Vector((0,-1,0)); a=math.atan2(f.x,-f.y); a=max(-.6,min(.6,a)); N_=Matrix.Rotation(a,4,'Z')@M0.to_3x3().to_4x4(); N_.translation=p.matrix.translation; p.matrix=N_
def pose(A,P):
    clear(A)
    for q in P:
        if q[0]=='move': p=A.pose.bones['Hips']; p.location=p.bone.matrix_local.to_3x3().inverted()@Vector(q[1])
        else: rot(A,*q)
    if P is not POSES.get('legup'): flatfeet(A)
    ground(A)
def curlhand(s,k=1.,thumb=.4):
    sg=1 if s=='Left' else -1; o=[]; pax=np.cross(fd,[0,1,0]); pax=np.array([0,1,0.])
    for i,f in enumerate(('Index','Middle','Ring','Pinky')):
        for j,a in enumerate((14,18,12)): o.append((f'{s}Hand{f}{j+1}',(0,1,0),sg*a*k*(1+.18*i)))
    return o
def fist(s,k=1.,skip=()):
    sg=1 if s=='Left' else -1; return [(f'{s}Hand{f}{j}',(0,1,0),sg*a*k) for f in('Index','Middle','Ring','Pinky') if f not in skip for j,a in((1,62),(2,80),(3,50))]
# the picture: right elbow high, forearm hanging, two fingers down; left arm loose
HERO=[('move',(.012,0,-.014)),('Hips',Y,-3),('Spine',Y,-2),('Spine1',Y,-2),('Neck',Y,6),('Head',Y,15),('Head',Z,3),('Head',X,2),
 ('RightShoulder',Y,7),('RightArm',Y,33),('RightForeArm',Y,-100),('RightForeArm',Z,-8),('RightHand',Y,10),
 ('LeftShoulder',Y,3),('LeftArm',Y,30),('LeftArm',X,-3),('LeftForeArm',Y,-4),('LeftForeArm',X,-12),('LeftForeArm',Z,20),
 ('RightUpLeg',Y,11),('LeftUpLeg',Y,-9),('RightFoot',Y,-8),('LeftFoot',Y,12),('RightUpLeg',Z,-10),('LeftUpLeg',Z,14)]+curlhand('Left',1.2)+fist('Right',.8,('Index','Pinky'))+[('RightHandIndex1',Y,-10),('RightHandPinky1',Y,-6)]
if WHO=='bobo':
    HERO=[('Hips',Y,-2),('Spine1',Y,-3),('Head',Y,16),('Head',Z,2),('RightShoulder',Y,4),('RightArm',Y,30),('RightForeArm',Y,-2),('RightHand',Y,6),('LeftShoulder',Y,-2),('LeftArm',Y,-10),('LeftForeArm',Y,-3),('LeftHand',Y,-6),('RightUpLeg',Y,10),('LeftUpLeg',Y,-12),('RightFoot',Y,-5),('LeftFoot',Y,13),('RightUpLeg',Z,-8),('LeftUpLeg',Z,12),('RightEar1',Y,-6),('LeftEar1',Y,-6),('LeftHand',tuple(fd),-78),('RightHand',tuple(mx(fd)),78)]
POSES={'hero':HERO,'rest':[],
 'stand':[('LeftArm',Y,38),('RightArm',Y,-38),('LeftForeArm',X,-8),('RightForeArm',X,-8)]+curlhand('Left',.9)+curlhand('Right',.9),
 'armsup':[('LeftShoulder',Y,-14),('RightShoulder',Y,14),('LeftArm',Y,-88),('RightArm',Y,88),('LeftForeArm',Y,-14),('RightForeArm',Y,14)],
 'wave':[('RightShoulder',Y,8),('RightArm',Y,32),('RightForeArm',Y,-38),('RightHand',Y,44),('LeftArm',Y,-28),('LeftForeArm',Y,36),('LeftHand',Y,-42)],
 'squat':[('move',(0,.05,-.30)),('LeftUpLeg',X,-92),('RightUpLeg',X,-92),('LeftUpLeg',Z,14),('RightUpLeg',Z,-14),('LeftLeg',X,118),('RightLeg',X,118),('LeftFoot',X,-34),('RightFoot',X,-34),('Spine',X,14),('Spine1',X,10),('LeftArm',Z,-70),('RightArm',Z,70),('LeftArm',Y,14),('RightArm',Y,-14)],
 'twist':[('Hips',Z,-14),('Spine',Z,16),('Spine1',Z,18),('Spine2',Z,16),('LeftArm',Y,20),('RightArm',Y,-20),('LeftForeArm',Z,-60),('RightForeArm',Z,60)],
 'pop':[('move',(0,.0,-.03)),('LeftShoulder',Y,-8),('RightShoulder',Y,8),('LeftArm',Y,-30),('RightArm',Y,30),('LeftForeArm',Y,-88),('RightForeArm',Y,-88),('LeftHand',Y,30),('RightHand',Y,-30),('Spine1',X,-8),('Spine2',X,-8),('Neck',X,8),('Head',Z,18),('LeftUpLeg',Y,-9),('RightUpLeg',Y,9),('LeftUpLeg',X,-16),('RightUpLeg',X,-16),('LeftLeg',X,30),('RightLeg',X,30),('LeftFoot',X,-14),('RightFoot',X,-14)],
 'legup':[('LeftUpLeg',X,-88),('LeftLeg',X,82),('LeftFoot',X,10),('LeftArm',Y,22),('RightArm',Y,24),('RightForeArm',Y,40),('Spine',X,4)]}
if WHO=='bobo':
    tw=[('LeftHand',tuple(fd),-55),('RightHand',tuple(mx(fd)),55)]
    POSES['stand']=[('LeftArm',Y,14),('RightArm',Y,-14)]+tw; POSES['squat']=[q for q in POSES['squat'] if q[0] not in('LeftArm','RightArm')]+[('LeftArm',Z,-45),('RightArm',Z,45),('LeftArm',Y,-6),('RightArm',Y,6)]+tw
    POSES['armsup']=[('LeftShoulder',Y,-10),('RightShoulder',Y,10),('LeftArm',Y,-62),('RightArm',Y,62),('LeftForeArm',Y,-10),('RightForeArm',Y,10)]
    for k in('armsup','wave','pop'): POSES[k]=[q for q in POSES[k] if 'Hand' not in q[0] or k=='wave']+tw
def face(v):
    for o in bpy.data.objects:
        if o.type=='MESH' and o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]: k.value=v.get(k.name,0)
FACES={'hero':dict(smileOpen=.62,mouthSmileRight=.42,mouthSmileLeft=.10,browInnerUp=.55,browOuterUpRight=.25,browDownLeft=.05) if WHO=='rio' else dict(smileOpen=.97,browInnerUp=.35),'smile':dict(mouthSmileLeft=.9,mouthSmileRight=.9,browOuterUpLeft=.15,browOuterUpRight=.15),'neutral':{},
 'talk_a':dict(viseme_aa=.85,mouthSmileLeft=.25,mouthSmileRight=.25,browInnerUp=.2),'talk_o':dict(viseme_O=.95,browInnerUp=.3),'talk_e':dict(viseme_E=.9,mouthSmileLeft=.4,mouthSmileRight=.4),'blink':dict(eyeBlinkLeft=1,eyeBlinkRight=1,mouthSmileLeft=.8,mouthSmileRight=.8)}
SKY,BACK=((246,232,220),(222,176,146)) if WHO=='rio' else ((232,244,236),(186,214,196))
def studio(floor=True,k=1.):
    s=bpy.context.scene; s.world=bpy.data.worlds.new('sky'); b=s.world.node_tree.nodes['Background']; b.inputs[0].default_value=(*srgb(*SKY),1); b.inputs[1].default_value=.42*k
    if floor:
        n=40; v=[];r=3.0; prof=[(-8,0)]+[(3.2+r*math.sin(a),r-r*math.cos(a)) for a in np.linspace(0,math.pi/2,12)]+[(3.2+r,12)]; 
        for y,z in prof: v+= [(-14,y,z),(14,y,z)]
        m=bpy.data.meshes.new('bg'); m.from_pydata(v,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]); m.shade_smooth(); o=bpy.data.objects.new('bg',m); s.collection.objects.link(o); k_=bpy.data.materials.new('bg'); p=k_.node_tree.nodes['Principled BSDF']; p.inputs[0].default_value=(*srgb(*BACK),1); p.inputs['Roughness'].default_value=1; p.inputs['Specular IOR Level'].default_value=0; m.materials.append(k_)
    light('key',(-2.2,-3.4,3.5),165*k,1.5,(0,0,1.15),(1,.965,.92)); light('fill',(3.2,-3.6,1.7),52*k,2.6,(0,0,1.0),(.93,.90,1)); rk=1 if WHO=='rio' else 1.9; light('rim',(2.0,2.4,3.0),150*k*rk,1.0,(0,0,1.3),(1,.93,.86) if WHO=='rio' else (1,.95,.95)); light('rim2',(-2.4,2.2,2.4),70*k*rk*1.3 if WHO=='bobo' else 70*k,1.0,(0,0,1.2),(1,.93,.88) if WHO=='rio' else (.92,.96,1)); light('bgl',(0,1.2,5.5),110*k,4,(0,4,1.5))
V_='Khronos PBR Neutral'
