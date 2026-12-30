"""shared helpers: open Spring safely, studio, render"""
import bpy, math, os, numpy as np
from mathutils import Vector, Matrix
W='/dev/shm/newnova'
def sel(o):
    if bpy.context.object and bpy.context.object.mode!='OBJECT': bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def aim(o,t): o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def light(n,loc,w,size,t=(0,0,1),col=(1,1,1)):
    d=bpy.data.lights.new(n,'AREA'); d.energy=w; d.size=size; d.color=col
    o=bpy.data.objects.new(n,d); bpy.context.scene.collection.objects.link(o); o.location=loc; aim(o,t); return o
def cam(loc,t,lens=60,shift=(0,0)):
    s=bpy.context.scene; c=bpy.data.objects.get('NCam')
    if not c: c=bpy.data.objects.new('NCam',bpy.data.cameras.new('NCam')); s.collection.objects.link(c)
    c.location=loc; c.data.lens=lens; c.data.shift_x,c.data.shift_y=shift; aim(c,t); c.data.dof.use_dof=False; s.camera=c; return c
def render(path,w=720,h=960,samples=24,view='AgX'):
    s=bpy.context.scene; r=s.render; r.engine='CYCLES'; r.resolution_x,r.resolution_y,r.resolution_percentage=w,h,100
    r.use_border=False; r.use_compositing=False; r.use_sequencer=False; r.use_persistent_data=True; r.use_motion_blur=False
    c=s.cycles; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=6; c.caustics_reflective=False; c.caustics_refractive=False
    s.view_settings.view_transform=view; s.view_settings.look='None'; s.view_settings.exposure=0; s.view_settings.gamma=1
    r.image_settings.media_type='IMAGE'; r.image_settings.file_format='PNG'; r.filepath=path; bpy.ops.render.render(write_still=True)
def open_spring():
    bpy.ops.wm.open_mainfile(filepath=W+'/src/spring/spring/spring/spring.blend',use_scripts=False)
    r=bpy.data.objects['RIG-Spring']
    if r.animation_data: r.animation_data.action=None
    for pb in r.pose.bones: pb.matrix_basis=Matrix()
    for s in 'LR':
        p=r.pose.bones.get('properties_arm_'+s)
        for k in p.keys():
            if k.startswith('ik_arm'): p[k]=1.0
            if k.startswith('hinge_hand'): p[k]=0.0
    for o in bpy.data.objects:
        for m in o.modifiers:
            if m.type=='PARTICLE_SYSTEM': m.show_viewport=m.show_render=False
    r.update_tag(); bpy.context.view_layer.update(); return r
