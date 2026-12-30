"""quick look at the bare face in many shapes: python headview.py data.pkl out.png shape,shape ... (grey clay)"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from common import *
import pickle; from PIL import Image
D=pickle.load(open(sys.argv[1],'rb')); shp=sys.argv[3].split(','); vw=(sys.argv[4] if len(sys.argv)>4 else 'f'); cz=float(sys.argv[5]) if len(sys.argv)>5 else 1.61
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
def mat(n,c,r=.5,sss=0): m=bpy.data.materials.new(n); b=m.node_tree.nodes['Principled BSDF']; b.inputs[0].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Subsurface Weight'].default_value=sss; return m
MT=dict(head=mat('h',(.42,.2,.11),.5),eyes=mat('e',(.85,.85,.85),.1),brows=mat('b',(.03,.02,.02),.8),teethT=mat('t',(.9,.88,.82),.2),gumsT=mat('g',(.5,.15,.15),.3),tongue=mat('to',(.55,.18,.17),.4)); MT['teethB']=MT['teethT'];MT['gumsB']=MT['gumsT']
obs={}
for k,m in MT.items():
    p=D[k]; me=bpy.data.meshes.new(k); me.from_pydata(p['shapes']['neutral'].tolist(),[],p['faces']); me.materials.append(m); me.shade_smooth(); o=bpy.data.objects.new(k,me); s.collection.objects.link(o); obs[k]=o
s.world=bpy.data.worlds.new('w'); s.world.node_tree.nodes['Background'].inputs[0].default_value=(.8,.8,.85,1); s.world.node_tree.nodes['Background'].inputs[1].default_value=.5
light('k',(-1.5,-2.5,cz+1.2),70,1,(0,0,cz)); light('f',(2,-2,cz),18,1.5,(0,0,cz)); light('r',(1,2,cz+1),60,1,(0,0,cz))
I=[]
for v in vw.split(','):
    for sh in shp:
        for k,o in obs.items():
            c=sum((float((x+'*1').split('*')[1])*(D[k]['shapes'][x.split('*')[0]]-D[k]['shapes']['neutral']) for x in sh.split('+')),D[k]['shapes']['neutral']); o.data.vertices.foreach_set('co',c.ravel()); o.data.update()
        cam({'f':(0,-3,cz),'q':(1.7,-2.4,cz+.05),'s':(3,0,cz)}[v],(0,-.03,cz),190); render('/dev/shm/friends/tmp/h.png',300,380,8,'AgX'); I.append(Image.open('/dev/shm/friends/tmp/h.png').convert('RGB'))
n=min(6,len(I)); o=Image.new('RGB',(300*n,380*((len(I)+n-1)//n)))
for i,im in enumerate(I): o.paste(im,(300*(i%n),380*(i//n)))
o.save(sys.argv[2])
