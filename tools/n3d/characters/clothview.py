import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from common import *
import pickle; from PIL import Image
D=pickle.load(open(W+'/build/cloth.pkl','rb')); bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
for n,v,f,c in (('b',*D['body'],(.4,.2,.12)),('j',D['jog']['sim'],D['jog']['f'],(.5,.4,.25)),('k',D['jack']['sim'],D['jack']['f'],(.02,.35,.38)),('t',D['tee']['sim'],D['tee']['f'],(.8,.78,.75))):
    me=bpy.data.meshes.new(n); me.from_pydata(np.asarray(v).tolist(),[],[tuple(map(int,q)) for q in f]); me.shade_smooth(); m=bpy.data.materials.new(n); m.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(*c,1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.8; me.materials.append(m); s.collection.objects.link(bpy.data.objects.new(n,me))
s.world=bpy.data.worlds.new('w'); s.world.node_tree.nodes['Background'].inputs[1].default_value=.5; s.world.node_tree.nodes['Background'].inputs[0].default_value=(.8,.8,.85,1)
light('k',(-2.2,-2.5,2.6),170,1,(0,0,1)); light('f',(2.5,-2.5,1),40,2,(0,0,.8)); light('r',(1,2.5,2.5),120,1,(0,0,1))
I=[]
for l in((0,-6,.95),(4.2,-4.3,1.1),(-1.5,6,1.1)): cam(l,(0,0,.78),105); render('/dev/shm/friends/tmp/c.png',560,760,12); I.append(Image.open('/dev/shm/friends/tmp/c.png').convert('RGB'))
o=Image.new('RGB',(1680,760)); [o.paste(i,(560*k,0)) for k,i in enumerate(I)]; o.save(sys.argv[1])
