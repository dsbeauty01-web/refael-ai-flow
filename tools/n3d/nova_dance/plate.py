import bpy,sys,os
bpy.ops.wm.open_mainfile(filepath='/dev/shm/dl/sc_listen.blend',use_scripts=False); names=[o.name for o in bpy.data.objects if 'ellie' in o.name.lower() and o.type in('MESH','CURVE')]
exec(open('/dev/shm/dl/room2.py').read()); S.frame_set(1); hair()
for n in names: bpy.data.objects[n].visible_camera=False
for e in CR.values():
    for o in e.children_recursive: o.visible_camera=False
R.resolution_x,R.resolution_y,R.resolution_percentage=1707,960,100; C.samples=48; C.adaptive_threshold=.02; R.image_settings.file_format='PNG'
for k,c in (('w',False),('c',True)): shot(c); cam.data.dof.use_dof=c; cam.data.dof.aperture_fstop=5; R.filepath=f'/dev/shm/dl/plate_{k}.png'; bpy.ops.render.render(write_still=True); print('PL',k,flush=True)
