# Bop for the copy-me game: body without arms (eyes open / closed) and one arm, big and see-through
import re
src=open('/home/claude/refael-ai-flow/tools/n3d/nova_dance/room2.py').read()
import bpy,math,random,os,sys
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; CR={}; DECO=False
from mathutils import Vector
head=src.split("X,Yb,Yf,Zc=")[0].replace("rig=bpy.data.objects['RIG-Ellie']; pb=rig.pose.bones",""); exec(head)
i=src.index("def sph("); j=src.index("def cyl("); exec(src[i:j])
a=src.index("if CREAT"); b=src.index("    # PIP:"); blk=src[a:b]; CREAT=True; exec(blk)
e=CR['bop']; arms=[o for o in e.children if o.name.startswith('bop_arm')]
for o in list(e.children):
    if o.type=='CURVE': o.hide_render=True
for o in arms: o.hide_render=True
mo=mat('mo',(.10,.01,.03),.4); tg=mat('tg',(1,.36,.44),.45,coat=.4); w=.042; x,y,z=-.68,1.535,.385
kid(sph(mo,w,(x,y,z),(1,.35,.80)),e); kid(sph(tg,w*.62,(x,y-w*.12,z-w*.36),(1,.35,.55)),e)
W=bpy.data.worlds.new('w'); S.world=W; W.node_tree.nodes['Background'].inputs[0].default_value=(.80,.72,.95,1); W.node_tree.nodes['Background'].inputs[1].default_value=.35
for loc,en,sz in (((-1.3,.2,1.5),26,1.2),((.1,.3,.7),7,1.5),((-.4,2.6,1.4),14,.8)):
    d=bpy.data.lights.new('l','AREA'); d.energy=en; d.size=sz; o=bpy.data.objects.new('l',d); S.collection.objects.link(o); o.location=loc; aim(o,(-.68,1.72,.43))
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera=cam; cam.location=(-.68,1.72-2.6,.55); aim(cam,(-.68,1.72,.44)); cam.data.sensor_fit='VERTICAL'; cam.data.sensor_height=36; cam.data.lens=36*2.6/.52
R=S.render; R.engine='CYCLES'; C=S.cycles; C.samples=48; C.use_denoising=False; C.max_bounces=4; R.film_transparent=True; R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'; R.resolution_x=R.resolution_y=600; S.view_settings.view_transform='AgX'
def go(n): R.filepath='/dev/shm/dl/'+n; bpy.ops.render.render(write_still=True); print('OK',n,flush=True)
go('bb_open.png')
eye=[o for o in e.children if any(q in o.name for q in('_eye','_pup','_shn'))]; print(len(eye))
sc=[o.scale.copy() for o in eye]
for o in eye: o.scale.z*=.14
go('bb_shut.png')
for o in e.children_recursive: o.hide_render=True
mint=bpy.data.materials['mint']; ar=sph(mint,.034,(-.68,1.72,.44),(1,1,2.55),48); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); fur(ar,(.20,.86,.64),.016,1500,9); sph(bpy.data.materials['boot'],.036,(-.68,1.70,.35),(1,1,1.05))
cam.data.lens=36*2.6/.27; go('bb_arm.png')
