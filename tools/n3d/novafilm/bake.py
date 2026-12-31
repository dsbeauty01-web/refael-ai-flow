"""Dark places like in the film, baked once in Blender Cycles (processor only): what every point of skin and cloth sees of the open air while she STANDS with her arms down, not in the T-pose of the file.
Two reaches: far (0.40 m: under the jacket, between the legs, under the chin, the inside of the arms) and near (0.045 m: folds, cuffs, collar). Written as point colours col_NAME.bin; shadows go to a colour (violet in cloth, warm in skin), never to grey or black.
PYTHONPATH=<bpy> NF=<folder of unpack.mjs> python3 bake.py [samples]"""
import bpy,sys,os,math,numpy as np
from scipy.sparse import coo_matrix
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from g import *
smp=int(sys.argv[-1]) if sys.argv[-1].isdigit() else 96; r=math.radians
POSE={'LeftArm':((0,0,1),r(-74)),'RightArm':((0,0,1),r(74)),'LeftForeArm':((0,1,0),r(-16)),'RightForeArm':((0,1,0),r(16)),'LeftUpLeg':((0,0,1),r(2)),'RightUpLeg':((0,0,1),r(-2))}; W=posed(POSE)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=smp; S.cycles.use_denoising=False; S.world=bpy.data.worlds.new('w'); S.render.threads_mode='AUTO'
OB={}
for n in M['meshes']:
    P=skin(n,W); I=arr(n,'I')
    if n=='Hair': pass
    P=P[:,[0,2,1]]*[1,-1,1]; me=bpy.data.meshes.new(n); me.vertices.add(len(P)); me.vertices.foreach_set('co',P.astype(np.float32).ravel()); me.loops.add(len(I)*3); me.loops.foreach_set('vertex_index',I.astype(np.int32).ravel()); me.polygons.add(len(I)); me.polygons.foreach_set('loop_start',np.arange(len(I),dtype=np.int32)*3); me.polygons.foreach_set('loop_total',np.full(len(I),3,np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',np.ones(len(I),bool)); o=bpy.data.objects.new(n,me); S.collection.objects.link(o); me.materials.append(bpy.data.materials.new(n)); OB[n]=o
bpy.ops.mesh.primitive_plane_add(size=8,location=(0,0,-.001))
def bake(o,dist):
    S.world.light_settings.distance=dist; me=o.data
    while me.color_attributes: me.color_attributes.remove(me.color_attributes[0])
    c=me.color_attributes.new('b','FLOAT_COLOR','POINT'); me.color_attributes.active_color=c; me.color_attributes.render_color_index=0
    for q in S.objects: q.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active=o; S.render.bake.target='VERTEX_COLORS'; bpy.ops.object.bake(type='AO'); a=np.zeros(len(c.data)*4,np.float32); c.data.foreach_get('color',a); return a.reshape(-1,4)[:,0].copy()
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
TINT={'Jacket':(.30,.24,.46),'Trousers':(.30,.26,.48),'Hands':(.66,.40,.38),'Neck':(.62,.38,.38),'Face':(.70,.46,.44)}
for n,t in TINT.items():
    if n=='Face': OB['Hair'].hide_render=True       # her own fringe must not black out the forehead (found by lane n36): the face gets only chin, neck and collar
    far=bake(OB[n],.40); near=bake(OB[n],.045); OB['Hair'].hide_render=False
    print(n,'far',np.percentile(far,[5,25,50,75,95]).round(2),'near',np.percentile(near,[5,25,50,75,95]).round(2))
    a=np.clip(ss(.18,.92,far)**.9*(.72+.28*ss(.25,.95,near)),0,1)
    I_=arr(n,'I'); A_=coo_matrix((np.ones(len(I_)*6),(np.r_[I_[:,0],I_[:,1],I_[:,2],I_[:,1],I_[:,2],I_[:,0]],np.r_[I_[:,1],I_[:,2],I_[:,0],I_[:,0],I_[:,1],I_[:,2]])),shape=(len(a),len(a))).tocsr(); deg=np.maximum(A_.sum(1).A1,1)
    for _ in range(3): a=.45*a+.55*(A_@a)/deg        # soft: a baked point value must not look like crumpled foil (outside judge, round 2)

    if n=='Face': a=1-(1-a)*.55
    if n=='Hands': a=1-(1-a)*.6
    col=np.ones((len(a),4),np.float32); col[:,:3]=np.array(t)[None]*(1-a[:,None])+a[:,None]; y=skin(n,W)[:,1]
    col[:,:3]*=(.86+.14*ss(.05,1.0,y))[:,None]; col[:,:3]*=1+np.array([.07,.0,-.06])[None]*(1-ss(.0,.42,y))[:,None]        # the main light falls off from head to feet; near the floor the warm bounce col.tofile(D+f'col_{n}.bin'); a.astype(np.float32).tofile(D+f'ao_{n}.bin'); print(n,len(a),'open: mean',a.mean().round(3),'darkest 5 %',np.percentile(a,5).round(3),flush=True)
