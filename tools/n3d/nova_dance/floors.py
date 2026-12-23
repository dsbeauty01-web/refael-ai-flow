import bpy,sys,os
bpy.ops.wm.open_mainfile(filepath='/dev/shm/dl/sc_poses.blend',use_scripts=False); names=[o.name for o in bpy.data.objects if 'ellie' in o.name.lower() and o.type in('MESH','CURVE')]
exec(open('/dev/shm/dl/room2.py').read())
for n in names: bpy.data.objects[n].visible_camera=False
for e in CR.values():
    for o in e.children_recursive: o.visible_camera=False
R.resolution_x,R.resolution_y,R.resolution_percentage=1707,960,100; C.samples=32; C.adaptive_threshold=.02; R.image_settings.file_format='PNG'; shot(False); cam.data.dof.use_dof=False
x0,y0,x1,y1=454,640,1254,940; R.use_border=R.use_crop_to_border=True; R.border_min_x,R.border_max_x=(x0+.01)/1707,(x1+.01)/1707; R.border_max_y,R.border_min_y=1-(y0-.01)/960,1-(y1-.01)/960
for k in range(1,5): S.frame_set(k); hair(); R.filepath=f'/dev/shm/dl/floor_{k}.png'; bpy.ops.render.render(write_still=True); print('FL',k,flush=True)
