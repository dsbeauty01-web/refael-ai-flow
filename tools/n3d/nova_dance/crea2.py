# the creatures' party clips, big and see-through, for the child's own picture. crea2.py [frames]
import bpy,sys,os,time,json,math
os.environ['DECO']='0'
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
# happy open mouths instead of the small smile line
mo=mat('mo',(.10,.01,.03),.4); tg=mat('tg',(1,.36,.44),.45,coat=.4)
def openm(e,x,y,z,w): a=kid(sph(mo,w,(x,y,z),(1,.35,.80)),e); b=kid(sph(tg,w*.62,(x,y-w*.12,z-w*.36),(1,.35,.55)),e); return a,b
for e in CR.values():
    for o in list(e.children):
        if o.type=='CURVE': o.hide_render=True
openm(CR['bop'],-.68,1.535,.385,.042); openm(CR['pip'],.82,2.012,.785,.028); openm(CR['lumi'],.60,1.160,1.520,.018)
for o in list(CR['pip'].children):
    if o.data and o.data.materials and o.data.materials[0].name.startswith('earin'): kid(o,bpy.data.objects['pip_ear%+d'%(1 if o.location.x>.82 else -1)])
R.film_transparent=True; R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'; R.use_persistent_data=True; C.samples=7; C.use_adaptive_sampling=False; C.max_bounces=3; cam.data.dof.use_dof=False; cam.data.sensor_fit='VERTICAL'; cam.data.lens=70
ld=bpy.data.lights.new('fr','AREA'); ld.size=1.2; lo=bpy.data.objects.new('fr',ld); S.collection.objects.link(lo)
V=dict(bop=((-.68,1.72,.53),.86,400,400,26),pip=((.82,2.16,.98),.92,400,440,24),lumi=((.60,1.25,1.545),.46,300,340,9)); N=48; out='/dev/shm/dl/cr_party'; os.makedirs(out,exist_ok=True)
base={o.name:(o.location.copy(),o.rotation_euler.copy(),o.scale.copy()) for o in list(own)+list(CR.values())+[o for e in CR.values() for o in e.children]}
B_=bpy.data.objects
def ss(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def anim(i):
    u=i/N; s=lambda k,p=0: math.sin(2*math.pi*(k*u+p))
    for n,(l,r,c) in base.items(): o=B_[n]; o.location=l; o.rotation_euler=r; o.scale=c
    b,p,l=CR['bop'],CR['pip'],CR['lumi']; h=abs(math.sin(4*math.pi*u)); b.location.z+=.13*h; k=.16*(h-.42); b.scale=(1-k*.6,1-k*.6,1+k); b.rotation_euler=(0,math.radians(8*s(1)),2*math.pi*ss((u-.52)/.42))
    for sg in(-1,1): o=B_['bop_arm%+d'%sg]; o.location.z+=.09+.035*s(4,.1*sg); o.location.x+=sg*.012
    p.location.z+=.05+.035*s(2); p.rotation_euler=(math.radians(-4),math.radians(9*s(1)),math.radians(12*s(1,.25)))
    for sg in(-1,1): B_['pip_ear%+d'%sg].rotation_euler=(0,math.radians(sg*(48+42*s(8))),0)
    l.location.z+=.018*s(2); k=.05*s(4); l.scale=(1+k*.6,1+k*.6,1-k); l.rotation_euler=(0,math.radians(14*s(1)),math.radians(16*s(1,.25)))
    for q in range(6): B_['lumi_t%d'%q].rotation_euler=(math.radians(20*s(3,q/6)),math.radians(20*s(3,q/6+.25)),0)
    for n,f0 in(('bop',20),('pip',34),('lumi',10)):
        d=abs(i-f0)
        if d<=2:
            for o in CR[n].children:
                if any(q in o.name for q in('_eye','_pup','_shn')): o.scale.z*=.12 if d<=1 else .55
    bpy.context.view_layer.update()
fr=range(N) if len(sys.argv)<2 else [int(x) for x in sys.argv[1].split(',')]
for i in fr:
    t=time.time(); anim(i); did=False
    for n,(c,h,w,hh,e) in V.items():
        q=f'{out}/{n}_{i:03d}'
        if os.path.exists(q+'.png'): continue
        d=2.6; cam.location=(c[0],c[1]-d,c[2]+.12); aim(cam,c); cam.data.lens=36*d/h; lo.location=(c[0]-.6,c[1]-1.7,c[2]+.8); aim(lo,c); ld.energy=e*.9; R.resolution_x,R.resolution_y,R.resolution_percentage=w,hh,100
        for m,x in CR.items():
            for o in x.children_recursive: o.hide_render=(m!=n) or o.type=='CURVE'
        R.filepath=q+'.tmp.png'; bpy.ops.render.render(write_still=True); os.rename(q+'.tmp.png',q+'.png'); did=True
    if did: print('F',i,round(time.time()-t,1),flush=True)
