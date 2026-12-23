import bpy,sys,os,time
bpy.ops.wm.open_mainfile(filepath='/dev/shm/dl/scene.blend',use_scripts=False); exec(open('/dev/shm/dl/room.py').read())
sm,pc,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; fr=[int(x) for x in sys.argv[4].split(',')] if ',' in sys.argv[4] else list(range(*map(int,sys.argv[4].split(':'))))
C.samples=sm; C.adaptive_threshold=.05; R.resolution_percentage=pc; R.image_settings.file_format='PNG'; R.use_persistent_data=True; os.makedirs(out,exist_ok=True)
if os.environ.get('MB'): R.use_motion_blur=True; R.motion_blur_shutter=.35
for f in fr:
    t=time.time(); S.frame_set(f); shot(CLOSE(f)); hair(); R.filepath=f'{out}/{f:04d}.png'; bpy.ops.render.render(write_still=True); print('F',f,round(time.time()-t,1),flush=True)
