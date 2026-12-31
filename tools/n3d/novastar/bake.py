"""soft shade baked once in Blender Cycles (no light, only how open a place is): face picture and hair points. python3 bake.py  -> m/ao_skin.npy, m/ao_hair.npy"""
import sys,os; os.chdir('/dev/shm/w'); sys.path[:0]=['/dev/shm/w/s','/dev/shm/w/bl']
import bpy,numpy as np; from g import *
g=G('m/star.glb'); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=int(os.environ.get('SPP','48')); sc.cycles.use_denoising=False; sc.world=bpy.data.worlds.new('w'); sc.world.light_settings.distance=.055; sc.render.bake.margin=6; sc.render.bake.use_selected_to_active=False
def add(n,face=None,sel=None):
    d=g.get(n); P=d['POSITION'].astype(np.float32); I=d['I'] if sel is None else d['I'][sel(d)]; me=bpy.data.meshes.new(n); me.vertices.add(len(P)); me.vertices.foreach_set('co',P.ravel()); me.loops.add(len(I)*3); me.loops.foreach_set('vertex_index',I.astype(np.int32).ravel()); me.polygons.add(len(I)); me.polygons.foreach_set('loop_start',np.arange(len(I),dtype=np.int32)*3); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',np.ones(len(I),bool)); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); m=bpy.data.materials.new(n); me.materials.append(m)
    if n in('Face','Neck'): uv=me.uv_layers.new(name='u'); t=d['TEXCOORD_0'][I.ravel()].astype(np.float32); t=np.stack([t[:,0],1-t[:,1]],1); uv.data.foreach_set('uv',t.ravel())
    return o,I
F,_=add('Face'); add('Neck'); add('Eyes'); add('Jacket',sel=lambda d:(d['POSITION'][d['I']][:,:,1].min(1)>.98)); add('Trousers',sel=lambda d:(d['POSITION'][d['I']][:,:,1].min(1)>1.2))
notfine=lambda d:d['COLOR_0'][d['I'][:,0],2]<.5
H,HI=add('Hair',sel=notfine)
im=bpy.data.images.new('ao',1024,1024,float_buffer=True); nt=F.data.materials[0].node_tree; n=nt.nodes.new('ShaderNodeTexImage'); n.image=im; nt.nodes.active=n
def pick(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
# her own fringe must not black out the forehead: hair is lighter on skin than cloth, so the skin is baked with a short reach
pick(F); bpy.ops.object.bake(type='AO'); a=np.array(im.pixels[:],np.float32).reshape(1024,1024,4)[::-1,:,0]; np.save('m/ao_skin.npy',a)
sc.world.light_settings.distance=.020; at=H.data.color_attributes.new('c','FLOAT_COLOR','POINT'); H.data.color_attributes.active_color=at; pick(H); bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); c=np.zeros(len(H.data.vertices)*4,np.float32); at.data.foreach_get('color',c); c=c.reshape(-1,4)[:,0]; np.save('m/ao_hair.npy',c); print('ao skin',a.mean(),'hair',np.percentile(c,[5,25,50,75,95]).round(2))
