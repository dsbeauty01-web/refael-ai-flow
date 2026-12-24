# bigger room: same camera and scale, the picture goes further up and down; Pip+speaker, Lumi and Bop closer to her
import bpy,sys,os
which=sys.argv[1]
bpy.ops.wm.open_mainfile(filepath='/dev/shm/dl/sc_listen.blend',use_scripts=False); names=[o.name for o in bpy.data.objects if 'ellie' in o.name.lower() and o.type in('MESH','CURVE')]
exec(open('/dev/shm/dl/room2.py').read()); S.frame_set(1); hair()
for n in names: bpy.data.objects[n].visible_camera=False
for e in CR.values():
    for o in e.children_recursive: o.visible_camera=False
H2=1500; R.resolution_x,R.resolution_y,R.resolution_percentage=1707,H2,int(os.environ.get('PC','100')); cam.data.sensor_height=36*H2/960; C.samples=int(os.environ.get('SM','40')); C.adaptive_threshold=.02; R.image_settings.file_format='PNG'
shot(which=='c'); cam.data.dof.use_dof=which=='c'; cam.data.dof.aperture_fstop=5; R.filepath=f'/dev/shm/dl/plate2_{which}{os.environ.get("SUF","")}.png'; bpy.ops.render.render(write_still=True); print('PL',which,flush=True)
