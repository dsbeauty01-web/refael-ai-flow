# draws one clip of Nova alone (no room in the picture, but lit by it) + her mouth tiles. python3 cr.py <clip> <seconds> [frames]
import bpy,sys,os,time,json,math,numpy as np
CLIP=sys.argv[1]; end=time.time()+float(sys.argv[2]); os.environ['DECO']='0'; os.environ['CREAT']='0'
bpy.ops.wm.open_mainfile(filepath=f'/dev/shm/dl/sc_{CLIP}.blend',use_scripts=False); before=set(o.name for o in bpy.data.objects)
exec(open('/dev/shm/dl/room2.py').read())
for o in bpy.data.objects:
    if o.name not in before and o.type in('MESH','CURVE'): o.visible_camera=False
from bpy_extras.object_utils import world_to_camera_view as w2c
N=S['N']; TILE=S['TILES']; WD=S['WIDE']; out=f'/dev/shm/dl/nv_{CLIP}'; os.makedirs(out,exist_ok=True)
R.resolution_x,R.resolution_y,R.resolution_percentage=720,960,100; R.film_transparent=True; R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'; R.use_persistent_data=True; C.samples=12; C.adaptive_threshold=.04; cam.data.dof.use_dof=False
rig.pose.bones['Properties_Character_Ellie']['Quality']=0; rig.update_tag()
C.samples=5; C.use_adaptive_sampling=False; C.max_bounces=3; C.diffuse_bounces=2; C.glossy_bounces=2; C.transmission_bounces=2; C.transparent_max_bounces=6
for T_ in [m.node_tree for m in bpy.data.materials if m.node_tree]+list(bpy.data.node_groups):
    for nd in T_.nodes:
        for i_ in nd.inputs:
            if i_.name in('Subsurface Weight','Subsurface') and not i_.is_linked and getattr(i_,'default_value',0): i_.default_value=0
PV=os.environ.get('PV')
if PV: R.resolution_percentage=30; C.samples=2; out+='_pv'; os.makedirs(out,exist_ok=True); TILE=False
shot(not WD); BW,BH=176,120
MXT=[{4:.5,2:.35,0:.15},{3:.4,2:.6},{6:.6,2:.4},{7:.85,6:.15}]
if TILE: z=np.load('/dev/shm/dl/mouth_sv.npz',allow_pickle=True); SV,var,MB=z['SV'],z['var'],[str(x) for x in z['MB']]
def mouth(w):
    V=sum(SV[k]*x for k,x in w.items())
    for k in var:
        b=pb[MB[k]]; v=V[k]; b.location=v[:3]; b.scale=v[10:13]
        if b.rotation_mode=='QUATERNION': b.rotation_quaternion=v[3:7]/np.linalg.norm(v[3:7])
        else: b.rotation_euler=v[7:10]
def rend(p): R.filepath=p+'.tmp.png'; bpy.ops.render.render(write_still=True); os.rename(p+'.tmp.png',p+'.png')
fr=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else list(range(1,N+1,2))+list(range(2,N+1,2))
bx=json.load(open(out+'/box.json')) if os.path.exists(out+'/box.json') else {}
for f in fr:
    if os.path.exists(f'{out}/{f:04d}.png') and (not TILE or os.path.exists(f'{out}/{f:04d}_3.png')): continue
    if time.time()>end: break
    t=time.time(); S.frame_set(f); 
    if TILE: mouth({0:1})
    hair(); R.use_border=False
    if not os.path.exists(f'{out}/{f:04d}.png'): rend(f'{out}/{f:04d}')
    t1=time.time()
    if TILE:
        m=w2c(S,cam,rig.matrix_world@pb['MSTR-Mouth'].matrix.translation); x=int(round(m.x*720))-BW//2; y=int(round((1-m.y)*960))-int(BH*.42); bx[str(f)]=[x,y]
        R.use_border=R.use_crop_to_border=True; R.border_min_x,R.border_max_x=(x+.01)/720,(x+BW+.01)/720; R.border_max_y,R.border_min_y=1-(y+.01-.02)/960,1-(y+BH-.01)/960
        for k,w in enumerate(MXT): mouth(w); hair(); rend(f'{out}/{f:04d}_{k}')
        json.dump(bx,open(out+'/box.json','w'))
    print('F',f,round(t1-t,1),round(time.time()-t1,1),flush=True)
