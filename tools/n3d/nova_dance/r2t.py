import bpy,sys,os,time
bpy.ops.wm.open_mainfile(filepath='/dev/shm/dl/scene.blend',use_scripts=False); exec(open('/dev/shm/dl/room2.py').read())
w,h,pc,sm,f,cl,out=[int(x) for x in sys.argv[1:7]]+[sys.argv[7]]
R.resolution_x,R.resolution_y=w,h; C.samples=sm; C.adaptive_threshold=.05; R.resolution_percentage=pc; R.image_settings.file_format='PNG'; R.use_persistent_data=True
t=time.time(); S.frame_set(f); shot(bool(cl)); hair(); R.filepath=out; bpy.ops.render.render(write_still=True); print('R',round(time.time()-t,1))
