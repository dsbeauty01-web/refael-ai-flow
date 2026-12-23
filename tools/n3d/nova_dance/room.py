# rnd.py helpers: room, light, camera. exec after opening scene.blend
import bpy, math, random, time, sys, os
from mathutils import Vector, Matrix
S=bpy.context.scene; rig=bpy.data.objects['RIG-Ellie']; pb=rig.pose.bones
def aim(o,t): o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def mat(n,c,r=.5,em=0,coat=0):
    m=bpy.data.materials.new(n); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.15
    if em: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=em
    return m
M=bpy.ops.mesh
def add(op,mt,scale=None,**k):
    op(**k); o=bpy.context.object; o.data.materials.append(mt)
    if scale: o.scale=scale
    return o
def box(n,mt,lo,hi,bev=0):
    c=[(a+b)/2 for a,b in zip(lo,hi)]; o=add(M.primitive_cube_add,mt,[b-a for a,b in zip(lo,hi)],size=1,location=c); o.name=n
    if bev: bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=3
    return o
X,Yb,Yf,Zc=2.35,2.6,-6,2.75      # a real room: 4.7 m wide, 8.6 m deep, 2.75 m high
back=mat('back',(.56,.36,.80),.85); left=mat('left',(.45,.32,.80),.85); right=mat('right',(.86,.42,.62),.85); ceil=mat('ceil',(.93,.86,.90),.9); white=mat('white',(.94,.90,.97),.45)
box('W_back',back,(-X-.1,Yb,0),(X+.1,Yb+.1,Zc)); box('W_left',left,(-X-.1,Yf,0),(-X,Yb,Zc)); box('W_right',right,(X,Yf,0),(X+.1,Yb,Zc)); box('Ceil',ceil,(-X-.1,Yf,Zc),(X+.1,Yb+.1,Zc+.1)); box('W_front',back,(-X-.1,Yf-.1,0),(X+.1,Yf,Zc))
for lo,hi in (((-X,Yb-.03,0),(X,Yb,.13)),((-X,Yf,0),(-X+.03,Yb,.13)),((X-.03,Yf,0),(X,Yb,.13)),((-X,Yb-.05,Zc-.07),(X,Yb,Zc)),((-X,Yf,Zc-.07),(-X+.05,Yb,Zc)),((X-.05,Yf,Zc-.07),(X,Yb,Zc))): box('trim',white,lo,hi,.008)
random.seed(7); wood=[mat('w%d'%i,c,.33,coat=.35) for i,c in enumerate(((.46,.21,.09),(.52,.25,.11),(.41,.185,.075),(.56,.28,.13)))]
import bmesh; bm=bmesh.new(); W=.16; L=1.25
for i in range(int(2*X/W)+2):
    y=Yf-random.random()*L
    while y<Yb:
        x=-X+i*W; f=bmesh.ops.create_cube(bm,size=1); vs=f['verts']; bmesh.ops.scale(bm,verts=vs,vec=(W-.004,L-.004,.03)); bmesh.ops.translate(bm,verts=vs,vec=(x+W/2,y+L/2,-.015)); k=random.randrange(4)
        for fc in {f for v in vs for f in v.link_faces}: fc.material_index=k
        y+=L
me=bpy.data.meshes.new('floor'); bm.to_mesh(me); [me.materials.append(w) for w in wood]; S.collection.objects.link(bpy.data.objects.new('Floor',me)); box('under',mat('gap',(.08,.03,.015),.9),(-X,Yf,-.06),(X,Yb,-.012))
# round ceiling light like her game room
add(M.primitive_cylinder_add,mat('lamp',(1,.86,.66),.5,3.2),radius=.85,depth=.03,location=(0,.6,Zc-.02),vertices=96); add(M.primitive_torus_add,white,location=(0,.6,Zc-.02),major_radius=.88,minor_radius=.035,major_segments=96)
# neon star-ring behind her
add(M.primitive_torus_add,mat('neon',(1,.22,.62),.4,6),location=(0,Yb-.06,1.0),rotation=(math.radians(90),0,0),major_radius=.70,minor_radius=.02,major_segments=128); add(M.primitive_torus_add,mat('neon2',(.35,.45,1),.4,4),location=(0,Yb-.05,1.0),rotation=(math.radians(90),0,0),major_radius=.80,minor_radius=.012,major_segments=128)
# mirror-side shelf, balls, plant pot, speaker
bulb=mat('bulb',(1,.72,.38),.4,11); wire=mat('wire',(.25,.15,.3),.6)
for k in range(17):
    x=-X+.14+k*(2*X-.28)/16; z=2.03-.12*abs(math.sin(math.pi*k/4)); add(M.primitive_uv_sphere_add,bulb,radius=.03,location=(x,Yb-.12,z),segments=16,ring_count=8)
for side in(-1,1):
    for k in range(5): add(M.primitive_uv_sphere_add,bulb,radius=.03,location=(side*(X-.06),Yb-.5-k*.75,.55),segments=16,ring_count=8)
for x,y,r,c in ((-1.08,1.85,.25,(1,.52,.08)),(-.78,2.0,.15,(.1,.68,.75)),(1.55,1.7,.22,(.98,.78,.12))): add(M.primitive_uv_sphere_add,mat('ball',c,.3,coat=.5),radius=r,location=(x,y,r),segments=48,ring_count=24).data.shade_smooth()
sp=mat('spk',(.16,.09,.28),.45); box('spk',sp,(.72,2.02,0),(1.08,2.36,.72),.03)
for z,r in((.24,.125),(.52,.08)): add(M.primitive_cylinder_add,mat('cone',(.03,.03,.05),.5),radius=r,depth=.03,location=(.90,2.015,z),rotation=(math.radians(90),0,0),vertices=64); add(M.primitive_torus_add,mat('rim',(1,.35,.65),.35),location=(.90,2.0,z),rotation=(math.radians(90),0,0),major_radius=r,minor_radius=.012,major_segments=64)
for n,l,e,s,col in (('K',(-1.5,-3.0,2.3),120,1.3,(1,.93,.85)),('F',(1.9,-3.0,1.4),48,2.0,(.86,.88,1)),('R',(1.3,1.7,2.3),55,.7,(1,.68,.92)),('R2',(-1.4,1.7,2.2),40,.7,(.7,.74,1)),('Top',(0,.6,Zc-.08),75,1.5,(1,.88,.74))):
    d=bpy.data.lights.new(n,'AREA'); d.energy=e; d.size=s; d.color=col; o=bpy.data.objects.new(n,d); S.collection.objects.link(o); o.location=l; aim(o,(0,0,.8) if n!='Top' else (0,.6,0))
w=bpy.data.worlds.new('W'); S.world=w; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(.8,.68,1,1); b.inputs[1].default_value=.25
cam=bpy.data.objects.new('C',bpy.data.cameras.new('C')); S.collection.objects.link(cam); cam.location=(.12,-3.95,.95); cam.data.lens=74; cam.data.sensor_fit='VERTICAL'; cam.data.sensor_height=36; aim(cam,(0,0,.665)); S.camera=cam
CL=cam.location.copy(); CR=cam.rotation_euler.copy()
def shot(close):
    if close: cam.location=(.02,-3.0,1.04); cam.data.lens=104; aim(cam,(-.035,0,.93)); cam.data.dof.focus_distance=2.95
    else: cam.location=CL; cam.rotation_euler=CR; cam.data.lens=74; cam.data.dof.focus_distance=3.9
CLOSE=lambda f: f<=47 or f>=239
cam.data.dof.use_dof=True; cam.data.dof.focus_distance=3.9; cam.data.dof.aperture_fstop=3.5
SC=bpy.data.objects['GEO-ellie_hair_cut.scalp']; SC0=SC.matrix_world.copy(); hb=pb['DEF-Head_Top']; HI=hb.bone.matrix_local.inverted()
EYT=pb['MSTR-TGT-Eyes']; TL,TR=pb['TGT-Eye.L'],pb['TGT-Eye.R']; EL,ER=pb['ROOT-Eye.L'],pb['ROOT-Eye.R']; SP=float(__import__('os').environ.get('SP','17'))
TL0,TR0=TL.matrix_basis.copy(),TR.matrix_basis.copy(); E0=EYT.matrix_basis.copy()
LIM=float(__import__('os').environ.get('LIM','11'))
def eyes():      # look half to the camera, half where the head points; both eyes nearly parallel (no cross-eye)
    EYT.matrix_basis=E0; TL.matrix_basis=TL0; TR.matrix_basis=TR0; bpy.context.view_layer.update()
    c=(EL.head+ER.head)/2; f=((TL.head+TR.head)/2-c).normalized(); g=(cam.location+Vector((0,0,.35))-c).normalized(); an=f.angle(g); k=min(.65*an,math.radians(11-5*max(0,min(1,(math.degrees(an)-17)/12))))/max(an,1e-4); d=f.slerp(g,k).normalized(); globals()['AN']=math.degrees(an); half=(EL.head-ER.head)*.5
    for b,s in ((TL,1),(TR,-1)): m=b.matrix.copy(); m.translation=c+d*2.5+half*s*SP; b.matrix=m
def hair(): eyes(); bpy.context.view_layer.update(); SC.matrix_world=rig.matrix_world@hb.matrix@HI@rig.matrix_world.inverted()@SC0; bpy.context.view_layer.update()
R=S.render; R.engine='CYCLES'; C=S.cycles; C.device='CPU'; C.use_adaptive_sampling=True; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=4; C.diffuse_bounces=3; C.caustics_reflective=C.caustics_refractive=False
R.use_compositing=False; R.use_sequencer=False; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; R.image_settings.media_type='IMAGE'
R.resolution_x,R.resolution_y=720,1280
from bpy_extras import anim_utils
if not S.get('lidfix'):
    ad=rig.animation_data; bag=anim_utils.action_get_channelbag_for_slot(ad.action,ad.action_slot)
    for fc in bag.fcurves:
        if 'ACT-Eyelid_Upper' in fc.data_path and fc.array_index==1:
            for k in fc.keyframe_points: k.co[1]=-k.co[1]; k.handle_left[1]=-k.handle_left[1]; k.handle_right[1]=-k.handle_right[1]
            fc.update()
