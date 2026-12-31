"""Dark places of the film, baked once in Blender Cycles: what every point of skin and cloth sees of the open air when he STANDS (arms down, legs a little apart), not in the T-pose of the file. PYTHONPATH=bpy python3 bake.py raw.glb OUT.npz [samples]"""
import bpy,sys,math,numpy as np; from mathutils import Quaternion,Vector,Matrix
src,out=sys.argv[-3:-1] if sys.argv[-1].isdigit() else sys.argv[-2:]; smp=int(sys.argv[-1]) if sys.argv[-1].isdigit() else 192
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src,merge_vertices=False); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=smp; S.cycles.use_denoising=False
arm=next(o for o in S.objects if o.type=='ARMATURE'); bpy.context.view_layer.update()
def turn(n,ax,a):                                   # turn a bone in the world round its own head
    b=arm.pose.bones[n]; M=arm.matrix_world@b.matrix; p=M.translation.copy(); R=Matrix.Translation(p)@Matrix.Rotation(a,4,Vector(ax))@Matrix.Translation(-p); b.matrix=arm.matrix_world.inverted()@R@M; bpy.context.view_layer.update()
# blender axes: x same, y = -z of the file, z up
turn('LeftArm',(0,1,0),math.radians(68)); turn('RightArm',(0,1,0),math.radians(-68)); turn('LeftForeArm',(1,0,0),math.radians(-14)); turn('RightForeArm',(1,0,0),math.radians(-14)); turn('LeftUpLeg',(0,1,0),math.radians(-5)); turn('RightUpLeg',(0,1,0),math.radians(5))
hide=('HairMid','HairFar','Wisps','Brows','Icosphere'); obs=[o for o in S.objects if o.type=='MESH']; print([(o.name,len(o.data.vertices)) for o in obs])
for o in obs:
    if o.name.split('.')[0] in hide or o.data.name in hide: o.hide_render=True
bpy.ops.mesh.primitive_plane_add(size=6,location=(0,0,min((o.matrix_world@Vector(c)).z for o in obs for c in o.bound_box)-.001)); W=bpy.data.worlds.new('w'); S.world=W; W.light_settings.distance=.42
m=bpy.data.materials.new('white'); res={}
for o in obs:
    n=o.data.name.split('.')[0]
    if n not in('Top','Legs','Skin','Face'): continue
    o.data.materials.clear(); o.data.materials.append(m); 
    while o.data.color_attributes: o.data.color_attributes.remove(o.data.color_attributes[0])
    c=o.data.color_attributes.new('b','FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=c; o.data.color_attributes.render_color_index=0
    for q in S.objects: q.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active=o; S.render.bake.target='VERTEX_COLORS'; bpy.ops.object.bake(type='AO'); a=np.zeros(len(c.data)*4); c.data.foreach_get('color',a); a=a.reshape(-1,4)[:,0]; res[n]=a.astype(np.float32); p=np.zeros(len(a)*3); o.data.vertices.foreach_get('co',p); res[n+'_p']=p.reshape(-1,3).astype(np.float32); print(n,len(a),'ao mean',a.mean().round(3),'p5',np.percentile(a,5).round(3),flush=True)
np.savez(out,**res)
