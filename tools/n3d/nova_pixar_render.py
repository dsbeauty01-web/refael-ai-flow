# Pixar-style Nova still (bpy 5.3.1, 2026-12-23). Character: Ellie (CC-BY) Blender Foundation | studio.blender.org, recoloured. Run: nova_pixar_render.py 48 100 final.png 1 mouth_smileopen
import bpy, sys, math, time, random
from mathutils import Vector
SM=int(sys.argv[1]); PC=int(sys.argv[2]); out=sys.argv[3]
bpy.ops.wm.open_mainfile(filepath='/dev/shm/dl/ellie.blend',use_scripts=False)
S=bpy.context.scene; rig=bpy.data.objects['RIG-Ellie']; P=rig.pose.bones['Properties_Character_Ellie']
P['Hairstyle']=1; P['Quality']=1; P['Particle Hair']=int(sys.argv[4])
for a in ('pose_wave','face_excited','mouth_smileopen'):
    if a in bpy.data.actions and a not in sys.argv[5:]: rig.pose.apply_pose_from_action(bpy.data.actions[a])
H=[b.name for b in rig.pose.bones if 'hair' in b.name.lower() or 'ponytail' in b.name.lower()]; print('head hairbones',len(H),H[:12])
from mathutils import Matrix
for n in H: rig.pose.bones[n].matrix_basis=Matrix()
HO=bpy.data.objects['GEO-ellie_hair_cut']; print('head HO',HO.parent and HO.parent.name,HO.parent_bone,[(m.name,m.type,m.show_viewport,m.show_render,getattr(m,'object',None) and m.object.name) for m in HO.modifiers],[g.name for g in HO.vertex_groups][:25])
def cons(n,d=0):
    b=rig.pose.bones.get(n)
    while b and d<9: print('head ',' '*d,b.name,[(c.type,c.influence,[(t.subtarget,round(t.weight,2)) for t in c.targets] if c.type=='ARMATURE' else getattr(c,'subtarget','')) for c in b.constraints]); b=b.parent; d+=1
for m in list(HO.modifiers): pass
for g in list(HO.vertex_groups):
    if g.name.startswith('DEF-') and g.name!='DEF-Head_Top': HO.vertex_groups.remove(g)
HO.vertex_groups['DEF-Head_Top'].add(range(len(HO.data.vertices)),1.0,'REPLACE')
rig.update_tag(); bpy.context.view_layer.update()
def tint(name,dark,light,gain):
    m=bpy.data.materials.get(name)
    if not m: print('no',name); return
    t=m.node_tree; n=0
    for nd in list(t.nodes):
        if nd.type.startswith('BSDF') or (nd.type=='GROUP' and any(o.type=='SHADER' for o in nd.outputs)):
            for s in nd.inputs:
                if s.type=='RGBA' and s.name.lower() in('base color','color','color root','color tip','hair color','color 1','color 2','diffuse') :
                    bw=t.nodes.new('ShaderNodeRGBToBW'); mu=t.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=gain; mu.use_clamp=True; r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*dark,1); r.color_ramp.elements[1].color=(*light,1)
                    if s.is_linked: t.links.new(s.links[0].from_socket,bw.inputs[0])
                    else: bw.inputs[0].default_value=s.default_value
                    t.links.new(bw.outputs[0],mu.inputs[0]); t.links.new(mu.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],s); n+=1
    print('tint',name,n,[ (g.name,[i.name for i in g.inputs if i.type=='RGBA']) for g in t.nodes if g.type=='GROUP' and any(o.type=='SHADER' for o in g.outputs)] if n==0 else '')
for h in ('ellie.hair_mesh','ellie.hair_particles','ellie.hair','ellie.head_hair'): tint(h,(1,.36,.55),(1,.7,.82),11)
tint('ellie.eyebrows',(.35,.05,.12),(.6,.12,.25),4)
tint('ellie.denim',(.13,.03,.33),(.5,.24,.9),1.6); tint('ellie.denim_inside',(.4,.25,.7),(.75,.6,1),1)
tint('ellie.shorts',(.012,.014,.03),(.06,.07,.13),1.5); tint('ellie.handkerchief',(.9,.45,.02),(1,.72,.12),2)
tint('ellie.shoes_leather',(.35,.18,.75),(.85,.7,1),4)
for o in bpy.data.objects:
    if 'fannypack' in o.name.lower() or 'jacket_pin' in o.name: [o.driver_remove(p) for p in ('hide_render','hide_viewport')]; o.hide_render=True; o.hide_viewport=True
    if o.type in('LIGHT','CAMERA'): o.hide_render=True
for m in bpy.data.objects['GEO-ellie_trousers'].modifiers:
    if m.type=='VERTEX_WEIGHT_MIX': pass
def aim(o,t): o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def mat(n,c,r=.5,em=0,metal=0):
    m=bpy.data.materials.new(n); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=metal
    if em: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=em
    return m
def add(op,mt,**k): op(**k); o=bpy.context.object; o.data.materials.append(mt); return o
M=bpy.ops.mesh
wall=add(M.primitive_plane_add,mat('wall',(.62,.34,.78),.8),size=1,location=(0,2.2,1.6)); wall.scale=(9,4,1); wall.rotation_euler=(math.radians(90),0,0)
# wood floor from planks
random.seed(4); wood=[mat('w%d'%i,c,.28) for i,c in enumerate(((.55,.27,.12),(.62,.32,.15),(.48,.23,.1),(.66,.36,.18)))]
for i in range(-16,17):
    for j in range(5):
        o=add(M.primitive_cube_add,random.choice(wood),size=1,location=(i*.17,-3+j*1.3+(i%2)*.6,-.02)); o.scale=(.083*2-.004,.645*2-.004,.04)
sk=add(M.primitive_cube_add,mat('sk',(.95,.9,1),.5),size=1,location=(0,2.17,.09)); sk.scale=(9,.05,.18)
add(M.primitive_torus_add,mat('neon',(1,.25,.65),.4,5),location=(.05,2.05,1.0),rotation=(math.radians(90),0,0),major_radius=.78,minor_radius=.018,major_segments=96)
bulb=mat('bulb',(1,.72,.35),.4,9)
for k in range(13):
    x=-1.8+k*.3; z=2.02-.16*math.sin(math.pi*((k%6)/6)); add(M.primitive_uv_sphere_add,bulb,radius=.028,location=(x,1.95,z),segments=16,ring_count=8)
for x,y,r,c in ((-.98,1.2,.2,(1,.55,.1)),(-.62,1.55,.13,(.15,.75,.8)),(1.0,1.35,.24,(.95,.25,.5))):
    o=add(M.primitive_uv_sphere_add,mat('ball',c,.35),radius=r,location=(x,y,r),segments=48,ring_count=24); o.data.shade_smooth()
bpy.context.view_layer.update(); hb=rig.pose.bones['DEF-Head_Top']; DM=rig.matrix_world@hb.matrix@hb.bone.matrix_local.inverted()@rig.matrix_world.inverted()
for n in ('GEO-ellie_hair_cut.scalp',):
    o=bpy.data.objects[n]; o.matrix_world=DM@o.matrix_world
bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get(); hd=bpy.data.objects['GEO-ellie_head'].evaluated_get(dg); c=[hd.matrix_world@Vector(v) for v in hd.bound_box]; ctr=sum(c,Vector())/8; print('head',ctr)
for n,l,e,s,col in (('K',(-1.3,-2.5,1.9),95,1.2,(1,.93,.85)),('F',(1.8,-2.6,1.2),45,2.2,(.85,.88,1)),('R',(1.1,1.5,2.2),60,.7,(1,.7,.95)),('R2',(-1.3,1.4,2),35,.7,(.7,.75,1))):
    d=bpy.data.lights.new(n,'AREA'); d.energy=e; d.size=s; d.color=col; o=bpy.data.objects.new(n,d); S.collection.objects.link(o); o.location=l; aim(o,ctr)
w=bpy.data.worlds.new('W'); S.world=w; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(.8,.65,1,1); b.inputs[1].default_value=.35
cam=bpy.data.objects.new('C',bpy.data.cameras.new('C')); S.collection.objects.link(cam); full='full' in sys.argv; t=Vector((0,0,.68)) if full else ctr+Vector((.0,0,-.16)); cam.location=t+(Vector((.4,-4.2,.18)) if full else Vector((.3,-2.35,.06))); cam.data.lens=78 if full else 80; aim(cam,t); S.camera=cam

cam.location=ctr+Vector((.25,-3.6,-.16)); cam.data.lens=88; aim(cam,ctr+Vector((.16,0,-.27))); bpy.context.view_layer.update()
eb=rig.pose.bones['MSTR-TGT-Eyes']; print('head eyes',eb.matrix.translation,eb.bone.length,[(n,rig.pose.bones[n].matrix.translation) for n in ('TGT-Eye.L','TGT-Eye.R')])
m=eb.matrix.copy(); d=(cam.location-ctr).normalized(); o0=(m.translation-ctr); d1=(o0.normalized()*.72+d*.28).normalized(); m.translation=ctr+d1*o0.length; eb.matrix=m; bpy.context.view_layer.update(); print('head eyes2',eb.matrix.translation,[(n,rig.pose.bones[n].matrix.translation) for n in ('TGT-Eye.L','TGT-Eye.R')])
cam.data.dof.use_dof=True; cam.data.dof.focus_distance=(ctr-cam.location).length-.1; cam.data.dof.aperture_fstop=2.2 if not full else 2.8
R=S.render; R.engine='CYCLES'; C=S.cycles; C.device='CPU'; C.samples=SM; C.use_adaptive_sampling=True; C.adaptive_threshold=.02; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=6; C.caustics_reflective=C.caustics_refractive=False
R.resolution_x,R.resolution_y,R.resolution_percentage=1080,1440,PC; R.use_compositing=False; R.use_sequencer=False
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; R.image_settings.media_type='IMAGE'; R.image_settings.file_format='PNG'; R.filepath='/dev/shm/dl/'+out
t0=time.time(); bpy.ops.render.render(write_still=True); print('T',time.time()-t0)
