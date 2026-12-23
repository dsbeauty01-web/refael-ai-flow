import bpy,sys,os,time
bpy.ops.wm.open_mainfile(filepath='/dev/shm/dl/scene.blend',use_scripts=False); exec(open('/dev/shm/dl/room.py').read())
C.adaptive_threshold=.04; R.resolution_percentage=75; R.image_settings.file_format='PNG'; R.use_persistent_data=True; os.makedirs('fr',exist_ok=True)
if not os.path.exists('plate.png'):
    hid=[(o,o.hide_render) for o in bpy.data.objects if 'ellie' in o.name.lower()]
    for o,_ in hid:
        try:o.driver_remove('hide_render')
        except Exception: pass
        o.hide_render=True
    C.samples=64; R.filepath='/dev/shm/dl/plate.png'; S.frame_set(100); shot(False); bpy.ops.render.render(write_still=True)
    for o,h in hid: o.hide_render=h
    print('PLATE',flush=True); sys.exit()
C.samples=10; R.use_crop_to_border=True; R.border_min_x,R.border_max_x,R.border_min_y,R.border_max_y=.09,.91,.09,.87
end=time.time()+float(sys.argv[1])
for f in list(range(1,265,2))+list(range(2,265,2)):
    p=f'/dev/shm/dl/fr/{f:04d}.png'
    if os.path.exists(p): continue
    if time.time()>end: break
    t=time.time(); S.frame_set(f); cl=CLOSE(f); shot(cl); R.use_border=not cl; hair(); R.filepath=p[:-4]+'.tmp.png'; bpy.ops.render.render(write_still=True); os.rename(R.filepath,p); print('F',f,round(time.time()-t,1),flush=True)
