# creatures only, with see-through background: crea.py <cam c|w> <idle|dance> <seconds>
import bpy,sys,os,time,json,math
cm,md=sys.argv[1],sys.argv[2]; end=time.time()+float(sys.argv[3]); os.environ['DECO']='0'
bpy.ops.wm.open_mainfile(filepath='/dev/shm/dl/sc_listen.blend',use_scripts=False); names=[o.name for o in bpy.data.objects if 'ellie' in o.name.lower() and o.type in('MESH','CURVE')]
exec(open('/dev/shm/dl/room2.py').read())
for n in names:
    o=bpy.data.objects[n]
    try:o.driver_remove('hide_render')
    except Exception:pass
    o.hide_render=True
own={o for e in CR.values() for o in e.children_recursive}
for o in bpy.data.objects:
    if o.type in('MESH','CURVE') and o not in own: o.visible_camera=False
from bpy_extras.object_utils import world_to_camera_view as w2c
R.resolution_x,R.resolution_y,R.resolution_percentage=1707,1500,100; R.film_transparent=True; R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'; R.use_persistent_data=True; C.samples=6; C.use_adaptive_sampling=False; C.max_bounces=3; cam.data.dof.use_dof=False; shot(cm=='c'); cam.data.sensor_height=36*1500/960
N=72 if md=='idle' else 50; out=f'/dev/shm/dl/c2_{cm}_{md}'; os.makedirs(out,exist_ok=True)
base={o.name:(o.location.copy(),o.rotation_euler.copy(),o.scale.copy()) for o in list(own)+list(CR.values())}
def anim(i):
    u=i/N; s=lambda k,p=0: math.sin(2*math.pi*(k*u+p))
    for n,(l,r,c) in base.items(): o=bpy.data.objects[n]; o.location=l; o.rotation_euler=r; o.scale=c
    bop,pip,lum=CR['bop'],CR['pip'],CR['lumi']; B_=bpy.data.objects
    if md=='idle':
        k=.015*s(2); bop.scale=(1-k*.6,1-k*.6,1+k); bop.rotation_euler=(0,math.radians(2.5*s(1)),math.radians(7*s(1,.2)))
        k=.013*s(2,.3); pip.scale=(1-k*.6,1-k*.6,1+k); pip.rotation_euler=(0,math.radians(3*s(1,.5)),math.radians(-8*s(1,.4)))
        for sg in(-1,1): B_['pip_ear%+d'%sg].rotation_euler=(math.radians(5*s(1)),math.radians(16*sg+7*s(2,.1*sg)*(1 if sg>0 else .4)),0)
        lum.location.z+=.035*s(1); lum.location.x+=.02*s(1,.25); lum.rotation_euler=(0,math.radians(6*s(1,.25)),0)
        bl={'bop':(18,),'pip':(44,),'lumi':(60,)}
    else:                                       # 4 beats in 50 frames (115 a minute), like the song
        h=abs(math.sin(4*math.pi*u)); q=1-h; bop.location.z+=.055*h; k=.10*(h-.45); bop.scale=(1-k*.6,1-k*.6,1+k); bop.rotation_euler=(0,math.radians(10*s(1)),0)
        for sg in(-1,1): o=B_['bop_arm%+d'%sg]; o.location.z+=.05*h
        k=.09*math.cos(8*math.pi*u); pip.scale=(1+k*.5,1+k*.5,1-k); pip.rotation_euler=(0,math.radians(11*s(2)),math.radians(9*s(1)))
        for sg in(-1,1): B_['pip_ear%+d'%sg].rotation_euler=(math.radians(8*s(4)),math.radians(16*sg-20*s(2,-.08)),0)
        lum.location.z+=.05*s(2); lum.location.x+=.05*s(1); lum.rotation_euler=(0,math.radians(16*s(1,.1)),math.radians(20*s(1)))
        bl={'bop':(12,),'pip':(30,),'lumi':(40,)}
    for n,fs in bl.items():
        for f0 in fs:
            d=abs(i-f0); 
            if d<=2:
                for o in CR[n].children: 
                    if ('_eye' in o.name or '_pup' in o.name or '_shn' in o.name): o.scale.z*= .12 if d<=1 else .55
    bpy.context.view_layer.update()
def boxes():
    b={}
    for n,e in CR.items():
        P=[w2c(S,cam,o.matrix_world@Vector(c)) for o in e.children for c in o.bound_box]; b[n]=[min(p.x for p in P)*1707,min(1-p.y for p in P)*1500,max(p.x for p in P)*1707,max(1-p.y for p in P)*1500]
    return b
U=None
for i in range(0,N,2):
    anim(i); b=boxes(); U=b if U is None else {n:[min(U[n][0],b[n][0]),min(U[n][1],b[n][1]),max(U[n][2],b[n][2]),max(U[n][3],b[n][3])] for n in b}
P_=26; B={n:[int(v[0])-P_,int(v[1])-P_,(int(v[2]-v[0])+2*P_+1)//2*2,(int(v[3]-v[1])+2*P_+1)//2*2] for n,v in U.items()}; B={n:v for n,v in B.items() if v[0]<1707 and v[0]+v[2]>0 and v[1]<1500 and v[1]+v[3]>0}; json.dump(dict(N=N,boxes=B),open(out+'/box.json','w')); print('BOX',B,flush=True)
R.use_border=R.use_crop_to_border=True
fr=range(N) if len(sys.argv)<5 else [int(x) for x in sys.argv[4].split(',')]
for i in fr:
    if time.time()>end: break
    t=time.time(); done=True
    for n,(x,y,w_,h_) in B.items():
        p=f'{out}/{n}_{i:03d}'
        if os.path.exists(p+'.png'): continue
        if done: anim(i); done=False
        x0,y0,x1,y1=max(0,x),max(0,y),min(1707,x+w_),min(1500,y+h_); R.border_min_x,R.border_max_x=(x0+.01)/1707,(x1+.01)/1707; R.border_max_y,R.border_min_y=1-(y0-.01)/1500,1-(y1-.01)/1500
        for m,e in CR.items():
            for o in e.children: o.hide_render=m!=n
        R.filepath=p+'.tmp.png'; bpy.ops.render.render(write_still=True); os.rename(p+'.tmp.png',p+'.png')
    if not done: print('F',i,round(time.time()-t,1),flush=True)
