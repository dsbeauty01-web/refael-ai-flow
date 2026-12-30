"""makes the model fit the live engine (public/n3d/live/engine.js): T-pose, about 1.25 m, eyes that turn by face shapes, a soft smile shape, material names the engine knows.
WHO=rio python3 live_export.py out.glb"""
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); from common import *
WHO=os.environ.get('WHO','rio'); out=sys.argv[1]; SC=.72 if WHO=='rio' else .78
if WHO=='bobo': from bobo_layout import ad,fd,mx
else: from rio_layout import ad,fd; from sdf import mx
bpy.ops.wm.open_mainfile(filepath=W+f'/build/{WHO}.blend'); A=bpy.data.objects[WHO.title()]; s=bpy.context.scene
# ---- eyes: turn left/right/up/down as face shapes, because the engine turns eyes that way
E=bpy.data.objects['Eyes']; F=bpy.data.objects['Face']; names=[k.name for k in F.data.shape_keys.key_blocks[1:]]; EXTRA=['smileSoft','mouthOpen']+[f'eyeLook{a}{q}' for q in('Left','Right') for a in('Out','In','Up','Down')]
co=np.array([v.co[:] for v in E.data.vertices]); gi={g.name:g.index for g in E.vertex_groups}; side=np.array([1 if any(g.group==gi['LeftEye'] and g.weight>.5 for g in v.groups) else -1 for v in E.data.vertices]); C={sg:np.array(A.data.bones['LeftEye' if sg>0 else 'RightEye'].head_local) for sg in(1,-1)}
def turn(q,ax,deg):
    sg=1 if q=='Left' else -1; R=np.array(Matrix.Rotation(math.radians(deg),3,ax)); o=np.zeros_like(co); k=side==sg; o[k]=(co[k]-C[sg])@R.T+C[sg]-co[k]; return o
A_H,A_V=(24,16); ey={}
for q,sg in(('Left',1),('Right',-1)): ey['eyeLookOut'+q]=turn(q,'Z',sg*A_H); ey['eyeLookIn'+q]=turn(q,'Z',-sg*A_H); ey['eyeLookUp'+q]=turn(q,'X',-A_V); ey['eyeLookDown'+q]=turn(q,'X',A_V)
for o in [F,E]+([bpy.data.objects['FaceFur']] if WHO=='bobo' else []):
    if not o.data.shape_keys: o.shape_key_add(name='Basis',from_mix=False)
    kb=o.data.shape_keys.key_blocks; g=lambda k:np.array([p.co[:] for p in k.points]); b=g(kb[0]); d={k.name:g(k)-b for k in kb[1:]}; z=np.zeros_like(b); l,r,so=d.get('mouthSmileLeft',z),d.get('mouthSmileRight',z),d.get('smileOpen',z); d['smileSoft']=(l+r)*.80; d['mouthOpen']=so-(l+r)*.80
    if o is E: d.update(ey)
    for n in names+EXTRA:
        if n not in kb: o.shape_key_add(name=n,from_mix=False)
        kb[n].points.foreach_set('co',(b+d.get(n,z)).ravel()); kb[n].value=0
# ---- arms from the relaxed rest to the T-pose
def rot(n,q):
    p=A.pose.bones[n]; R=p.bone.matrix_local.to_3x3(); p.rotation_mode='QUATERNION'; p.rotation_quaternion=(R.inverted()@q.to_matrix()@R).to_quaternion()
for sd,m in(('Left',lambda v:v),('Right',mx)):
    X=Vector((1 if sd=='Left' else -1,0,0)); qa=Vector(m(ad)).rotation_difference(X); qf=Vector(m(fd)).rotation_difference(X); rot(sd+'Arm',qa); rot(sd+'ForeArm',qa.inverted()@qf)
bpy.context.view_layer.update()
for o in list(A.children):
    if o.type!='MESH': continue
    md=next(x for x in o.modifiers if x.type=='ARMATURE')
    if o.data.shape_keys: o.modifiers.remove(md)          # head only, the arms do not touch it
    else: sel(o); bpy.ops.object.modifier_apply(modifier=md.name)
sel(A); bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
# ---- size
A.scale=(SC,)*3; bpy.context.view_layer.update(); bpy.ops.object.select_all(action='SELECT'); bpy.context.view_layer.objects.active=A; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
for o in A.children:
    if o.type=='MESH': md=o.modifiers.new('Armature','ARMATURE'); md.object=A
REN=dict(rio_A='rio_clothA',rio_B='rio_clothB',rio_skin='rio_faceskin2',rio_eye='rio_eyes',rio_hair='rio_haircurl',bobo_B='bobo_clothB',bobo_eye='bobo_eyes',bobo_fur='bobo_plush',bobo_card='bobo_tufts')
for m in bpy.data.materials:
    if m.name in REN: m.name=REN[m.name].replace('faceskin2','face')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_skins=True,export_morph=True,export_morph_normal=False,export_animations=False,export_def_bones=False,export_influence_nb=4,use_selection=True,export_vertex_color='ACTIVE',export_image_format='WEBP',export_image_quality=84)
print('HEIGHT',max((A.matrix_world@b.tail_local).z for b in A.data.bones),'hand z',A.data.bones['LeftHand'].head_local.z,A.data.bones['LeftArm'].head_local.z)
