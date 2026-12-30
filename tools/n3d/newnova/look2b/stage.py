"""poses, faces, backdrop and lights shared by the picture scripts"""
from common import *
from layout import *
def srgb(*c): c=np.array(c)/255; return tuple(np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4))
def load(): bpy.ops.wm.open_mainfile(filepath=W+'/build/nova2.blend'); return bpy.data.objects['Nova']
def clear(A):
    for b in A.pose.bones: b.matrix_basis=Matrix()
def rot(A,b,ax,deg):
    """turn a bone around a world axis as seen in the rest pose"""
    p=A.pose.bones[b]; R=p.bone.matrix_local.to_3x3(); q=Matrix.Rotation(math.radians(deg),3,Vector(ax)); p.matrix_basis=(R.inverted()@q@R).to_4x4()@p.matrix_basis
X,Y,Z=(1,0,0),(0,1,0),(0,0,1)
def pose(A,P):
    clear(A)
    for q in P:
        if q[0]=='move': p=A.pose.bones['Hips']; p.location=p.bone.matrix_local.to_3x3().inverted()@Vector(q[1])
        else: rot(A,*q)
    A.location.z=0; bpy.context.view_layer.update(); o=bpy.data.objects['Trousers'].evaluated_get(bpy.context.evaluated_depsgraph_get()); m=o.to_mesh(); c=np.empty(len(m.vertices)*3); m.vertices.foreach_get('co',c); c=c.reshape(-1,3)@np.array(o.matrix_world)[:3,:3].T+np.array(o.matrix_world)[:3,3]; o.to_mesh_clear(); A.location.z=-c[:,2].min(); bpy.context.view_layer.update()   # feet on the floor
def curlhand(s,k=1.,thumb=.4):
    sg=1 if s=='Left' else -1; o=[]; pax=np.cross(fd,[0,1,0]); pax=np.array([0,1,0.])
    for i,f in enumerate(('Index','Middle','Ring','Pinky')):
        for j,a in enumerate((14,18,12)): o.append((f'{s}Hand{f}{j+1}',(0,1,0),sg*a*k*(1+.18*i)))
    return o
HERO=[('move',(.015,0,-.034)),('Hips',Y,-5),('Hips',Z,-6),('Spine',Y,-5),('Spine1',Y,-4),('Spine2',Y,-3),('Neck',Y,7),('Head',Y,20),('Head',Z,4),('Head',X,2),
 ('RightShoulder',Y,8),('RightArm',Y,45),('RightArm',Z,10),('RightForeArm',Y,73),('RightHand',Y,-76),('LeftShoulder',Y,3),('LeftArm',Y,56),('LeftArm',X,-4),('LeftForeArm',Z,-10),('LeftForeArm',Y,6),('LeftForeArm',X,-10),
 ('RightUpLeg',Y,24),('LeftUpLeg',Y,1),('LeftUpLeg',X,-15),('LeftLeg',X,27),('LeftFoot',X,-12),('RightFoot',Y,-15),('LeftFoot',Y,5),('RightUpLeg',Z,-12),('LeftUpLeg',Z,10)]+curlhand('Left',1.0)+[(f'RightHand{f}{j}',Y,a) for f,k in(('Index',.2),('Middle',.7),('Ring',1.),('Pinky',.9)) for j,a in((1,-12*k),(2,-14*k),(3,-10*k))]
POSES={'hero':HERO,'rest':[],
 'stand':[('LeftArm',Y,38),('RightArm',Y,-38),('LeftForeArm',X,-8),('RightForeArm',X,-8)]+curlhand('Left',.9)+curlhand('Right',.9),
 'armsup':[('LeftShoulder',Y,-14),('RightShoulder',Y,14),('LeftArm',Y,-88),('RightArm',Y,88),('LeftForeArm',Y,-14),('RightForeArm',Y,14)],
 'wave':[('RightShoulder',Y,8),('RightArm',Y,32),('RightForeArm',Y,-38),('RightHand',Y,44),('LeftArm',Y,-28),('LeftForeArm',Y,36),('LeftHand',Y,-42)],
 'squat':[('move',(0,.05,-.30)),('LeftUpLeg',X,-92),('RightUpLeg',X,-92),('LeftUpLeg',Z,14),('RightUpLeg',Z,-14),('LeftLeg',X,118),('RightLeg',X,118),('LeftFoot',X,-26),('RightFoot',X,-26),('Spine',X,14),('Spine1',X,10),('LeftArm',Z,-70),('RightArm',Z,70),('LeftArm',Y,14),('RightArm',Y,-14)],
 'twist':[('Hips',Z,-14),('Spine',Z,16),('Spine1',Z,18),('Spine2',Z,16),('LeftArm',Y,20),('RightArm',Y,-20),('LeftForeArm',Z,-60),('RightForeArm',Z,60)],
 'legup':[('LeftUpLeg',X,-88),('LeftLeg',X,82),('LeftFoot',X,10),('LeftArm',Y,22),('RightArm',Y,24),('RightForeArm',Y,40),('Spine',X,4)]}
def face(v):
    for o in bpy.data.objects:
        if o.type=='MESH' and o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]: k.value=v.get(k.name,0)
FACES={'hero':dict(smileOpen=.95,eyeBlinkLeft=.05,eyeBlinkRight=.05,browInnerUp=.05,browOuterUpLeft=.34,browOuterUpRight=.34,eyeWideLeft=.05,eyeWideRight=.05),'smile':dict(mouthSmileLeft=.9,mouthSmileRight=.9,browOuterUpLeft=.15,browOuterUpRight=.15),'neutral':{},
 'talk_a':dict(viseme_aa=.85,mouthSmileLeft=.35,mouthSmileRight=.35,browOuterUpLeft=.3,browOuterUpRight=.3),'talk_o':dict(viseme_O=.95,browOuterUpLeft=.4,browOuterUpRight=.4),'talk_e':dict(viseme_E=.9,mouthSmileLeft=.4,mouthSmileRight=.4),'blink':dict(eyeBlinkLeft=1,eyeBlinkRight=1,mouthSmileLeft=.8,mouthSmileRight=.8)}
def studio(floor=True,k=1.):
    s=bpy.context.scene; s.world=bpy.data.worlds.new('sky'); b=s.world.node_tree.nodes['Background']; b.inputs[0].default_value=(*srgb(214,204,244),1); b.inputs[1].default_value=.34*k
    if floor:
        n=40; v=[];r=3.0; prof=[(-8,0)]+[(3.2+r*math.sin(a),r-r*math.cos(a)) for a in np.linspace(0,math.pi/2,12)]+[(3.2+r,12)]; 
        for y,z in prof: v+= [(-14,y,z),(14,y,z)]
        m=bpy.data.meshes.new('bg'); m.from_pydata(v,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]); m.shade_smooth(); o=bpy.data.objects.new('bg',m); s.collection.objects.link(o); k_=bpy.data.materials.new('bg'); p=k_.node_tree.nodes['Principled BSDF']; p.inputs[0].default_value=(*srgb(180,164,216),1); p.inputs['Roughness'].default_value=1; p.inputs['Specular IOR Level'].default_value=0; m.materials.append(k_)
    light('key',(-2.2,-3.4,3.5),185*k,1.3,(0,0,1.15),(1,.965,.92)); light('fill',(3.2,-3.6,1.7),40*k,2.6,(0,0,1.0),(.93,.90,1)); light('rim',(2.0,2.4,3.0),150*k,1.0,(0,0,1.3),(1,.90,.98)); light('rim2',(-2.4,2.2,2.4),70*k,1.0,(0,0,1.2),(.88,.85,1)); light('bgl',(0,1.2,5.5),190*k,4,(0,4,1.5))
V_='Khronos PBR Neutral'
