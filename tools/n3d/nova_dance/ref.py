import re
src=open('/dev/shm/dl/cr.py').read()
src=src.split("def rend(p)")[0].replace("CLIP=sys.argv[1]","CLIP='listen'").replace("end=time.time()+float(sys.argv[2])","end=0").replace("shot(not WD)","shot(False)")
exec(src)
R.resolution_x,R.resolution_y=1296,1728; C.samples=48; C.max_bounces=4; rig.pose.bones['Properties_Character_Ellie']['Quality']=1; rig.update_tag()
S.frame_set(1); hair(); R.use_border=False; R.filepath='/dev/shm/dl/ref_full.png'; bpy.ops.render.render(write_still=True); print('REF OK')
