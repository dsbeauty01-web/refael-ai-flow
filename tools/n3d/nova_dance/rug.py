import bpy
s=open('/dev/shm/dl/plate2.py').read().replace("which=sys.argv[1]","which='w'").replace("bpy.data.objects[n].visible_camera=False","bpy.data.objects[n].hide_render=True",1)
s=s.replace("for n in names: ","for n in names:\n    try: bpy.data.objects[n].driver_remove('hide_render')\n    except Exception: pass\n    ",1)
s=s.split("R.filepath=")[0]; exec(s)
x0,y0,x1,y1=600,940,1110,1200; R.use_border=R.use_crop_to_border=True; R.border_min_x,R.border_max_x=(x0+.01)/1707,(x1+.01)/1707; R.border_max_y,R.border_min_y=1-(y0-.01)/1500,1-(y1-.01)/1500
R.filepath='/dev/shm/dl/rug.png'; bpy.ops.render.render(write_still=True); print('RUG')
