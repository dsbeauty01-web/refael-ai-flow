# rnd.py helpers: room, light, camera. exec after opening scene.blend
import bpy, math, random, time, sys, os
from mathutils import Vector, Matrix
S=bpy.context.scene; rig=bpy.data.objects['RIG-Ellie']; pb=rig.pose.bones
def aim(o,t): o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def mat(n,c,r=.5,em=0,coat=0):
    m=bpy.data.materials.new(n); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.15
    if em: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=em
    return m
M=bpy.ops.mesh
def add(op,mt,scale=None,**k):
    op(**k); o=bpy.context.object; o.data.materials.append(mt)
    if scale: o.scale=scale
    return o
def box(n,mt,lo,hi,bev=0):
    c=[(a+b)/2 for a,b in zip(lo,hi)]; o=add(M.primitive_cube_add,mt,[b-a for a,b in zip(lo,hi)],size=1,location=c); o.name=n
    if bev: bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=3
    return o
X,Yb,Yf,Zc=2.35,2.6,-6,2.75      # a real room: 4.7 m wide, 8.6 m deep, 2.75 m high
back=mat('back',(.56,.36,.80),.85); left=mat('left',(.45,.32,.80),.85); right=mat('right',(.86,.42,.62),.85); ceil=mat('ceil',(.93,.86,.90),.9); white=mat('white',(.94,.90,.97),.45)
box('W_back',back,(-X-.1,Yb,0),(X+.1,Yb+.1,Zc)); box('W_left',left,(-X-.1,Yf,0),(-X,Yb,Zc)); box('W_right',right,(X,Yf,0),(X+.1,Yb,Zc)); box('Ceil',ceil,(-X-.1,Yf,Zc),(X+.1,Yb+.1,Zc+.1)); box('W_front',back,(-X-.1,Yf-.1,0),(X+.1,Yf,Zc))
for lo,hi in (((-X,Yb-.03,0),(X,Yb,.13)),((-X,Yf,0),(-X+.03,Yb,.13)),((X-.03,Yf,0),(X,Yb,.13)),((-X,Yb-.05,Zc-.07),(X,Yb,Zc)),((-X,Yf,Zc-.07),(-X+.05,Yb,Zc)),((X-.05,Yf,Zc-.07),(X,Yb,Zc))): box('trim',white,lo,hi,.008)
random.seed(7); wood=[mat('w%d'%i,c,.33,coat=.35) for i,c in enumerate(((.46,.21,.09),(.52,.25,.11),(.41,.185,.075),(.56,.28,.13)))]
import bmesh; bm=bmesh.new(); W=.16; L=1.25
for i in range(int(2*X/W)+2):
    y=Yf-random.random()*L
    while y<Yb:
        x=-X+i*W; f=bmesh.ops.create_cube(bm,size=1); vs=f['verts']; bmesh.ops.scale(bm,verts=vs,vec=(W-.004,L-.004,.03)); bmesh.ops.translate(bm,verts=vs,vec=(x+W/2,y+L/2,-.015)); k=random.randrange(4)
        for fc in {f for v in vs for f in v.link_faces}: fc.material_index=k
        y+=L
me=bpy.data.meshes.new('floor'); bm.to_mesh(me); [me.materials.append(w) for w in wood]; S.collection.objects.link(bpy.data.objects.new('Floor',me)); box('under',mat('gap',(.08,.03,.015),.9),(-X,Yf,-.06),(X,Yb,-.012))
# round ceiling light like her game room
add(M.primitive_cylinder_add,mat('lamp',(1,.86,.66),.5,3.2),radius=.85,depth=.03,location=(0,.6,Zc-.02),vertices=96); add(M.primitive_torus_add,white,location=(0,.6,Zc-.02),major_radius=.88,minor_radius=.035,major_segments=96)
# ---- HER ROOM v2: neon ring, window with night sky, reading corner, shelf, rug, and her little creatures ----
add(M.primitive_torus_add,mat('neon',(1,.22,.62),.4,6),location=(0,Yb-.06,1.0),rotation=(math.radians(90),0,0),major_radius=.70,minor_radius=.02,major_segments=128); add(M.primitive_torus_add,mat('neon2',(.35,.45,1),.4,4),location=(0,Yb-.05,1.0),rotation=(math.radians(90),0,0),major_radius=.80,minor_radius=.012,major_segments=128)
def sph(mt,r,loc,sc=None,seg=40): o=add(M.primitive_uv_sphere_add,mt,sc,radius=r,location=loc,segments=seg,ring_count=seg//2); o.data.shade_smooth(); return o
def cyl(mt,r,d,loc,rot=(0,0,0),v=48,bev=0):
    o=add(M.primitive_cylinder_add,mt,radius=r,depth=d,location=loc,rotation=rot,vertices=v)
    if bev: m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=3
    return o
def tor(mt,R1,r1,loc,rot=(0,0,0)): o=add(M.primitive_torus_add,mt,location=loc,rotation=rot,major_radius=R1,minor_radius=r1,major_segments=72); o.data.shade_smooth(); return o
bulb=mat('bulb',(1,.72,.38),.4,11); cream=mat('cream',(.95,.86,.80),.6); oak=mat('oak',(.55,.30,.15),.5,coat=.2); plum=mat('plum',(.24,.12,.42),.6)
for k in range(17):
    x=-X+.14+k*(2*X-.28)/16; z=2.03-.12*abs(math.sin(math.pi*k/4)); sph(bulb,.03,(x,Yb-.12,z),seg=16)
# round rug: three rings
for r_,z_,c_ in ((1.12,.006,(.93,.48,.68)),(.86,.010,(.98,.84,.88)),(.60,.014,(.60,.46,.90))): cyl(mat('rug%s'%r_,c_,.95),r_,.012,(0,.45,z_),v=96)
DECO=os.environ.get('DECO','1')=='1'; CREAT=os.environ.get('CREAT','1')=='1'; CR={}
if DECO:
    # WINDOW left of the ring: arched frame, night sky, moon, stars, curtains
    wx=-1.62; night=mat('night',(.10,.09,.34),.5,.55)
    vs_=[(-.42,.92),(.42,.92)]+[(.42*math.cos(math.pi*k/40),1.92+.42*math.sin(math.pi*k/40)) for k in range(41)]; pm=bpy.data.meshes.new('pane'); pm.from_pydata([(wx+a_,Yb-.03,b_) for a_,b_ in vs_],[],[tuple(range(len(vs_)))]); pm.materials.append(night); S.collection.objects.link(bpy.data.objects.new('pane',pm))
    for lo,hi in (((wx-.48,Yb-.09,.86),(wx-.42,Yb,1.92)),((wx+.42,Yb-.09,.86),(wx+.48,Yb,1.92)),((wx-.015,Yb-.07,.92),(wx+.015,Yb,2.34)),((wx-.42,Yb-.07,1.42),(wx+.42,Yb,1.45))): box('fr',white,lo,hi,.008)
    ar=tor(white,.45,.032,(wx,Yb-.05,1.92),(math.radians(90),0,0)); bm_=bmesh.new(); bm_.from_mesh(ar.data); bmesh.ops.delete(bm_,geom=[v for v in bm_.verts if v.co.y<-.004],context='VERTS'); bm_.to_mesh(ar.data); bm_.free(); box('sill',white,(wx-.56,Yb-.2,.80),(wx+.56,Yb,.86),.012)
    sph(mat('moon',(1,.93,.72),.6,3.5),.11,(wx+.2,Yb-.05,1.98),(1,.2,1)); starm=mat('st',(1,.95,.8),.5,6)
    for _ in range(16): sph(starm,random.uniform(.005,.011),(wx+random.uniform(-.37,.37),Yb-.035,random.uniform(1.0,2.0)),seg=8)
    def curtain(x0,x1,z0,z1,mt,y=Yb-.13,folds=5):
        n=folds*10; vs=[];fs=[]
        for i in range(n+1):
            for z in (z0,z1): u=i/n; vs.append((x0+(x1-x0)*u,y+.018*math.sin(u*folds*2*math.pi)*(1 if z==z0 else .8),z))
        for i in range(n): fs.append((2*i,2*i+2,2*i+3,2*i+1))
        m=bpy.data.meshes.new('cur'); m.from_pydata(vs,[],fs); m.shade_smooth(); m.materials.append(mt); o=bpy.data.objects.new('cur',m); S.collection.objects.link(o); s_=o.modifiers.new('s','SOLIDIFY'); s_.thickness=.012
    cur=mat('curt',(.98,.62,.70),.95); curtain(wx-.74,wx-.42,.45,2.42,cur); curtain(wx+.42,wx+.70,.45,2.42,cur); cyl(oak,.016,1.7,(wx,Yb-.13,2.43),(0,math.radians(90),0)); [sph(oak,.035,(wx+s_*.86,Yb-.13,2.43)) for s_ in(-1,1)]
    # SHELF right of the ring: books, plant, star lamp
    sx=1.62
    for z_ in (1.12,1.58): box('shelf',oak,(sx-.5,Yb-.24,z_),(sx+.5,Yb,z_+.035),.006)
    x=sx-.46; random.seed(4)
    for k in range(9):
        w_=random.uniform(.035,.06); h_=random.uniform(.20,.29); box('bk',mat('bk%d'%k,random.choice(((.90,.30,.45),(.98,.70,.25),(.30,.62,.72),(.55,.38,.85),(.95,.85,.75),(.35,.70,.45))),.7),(x,Yb-.2,1.155),(x+w_,Yb-.04,1.155+h_),.005); x+=w_+.004
    def star(mt,r,loc,d=.05,rot=(math.radians(90),0,0)):
        vs=[];n=5
        for y_ in(-d/2,d/2):
            for i in range(10): a_=math.pi/2+i*math.pi/5; q=r if i%2==0 else r*.52; vs.append((q*math.cos(a_),q*math.sin(a_),y_))
        fs=[tuple(range(9,-1,-1)),tuple(range(10,20))]+[(i,(i+1)%10,10+(i+1)%10,10+i) for i in range(10)]
        m=bpy.data.meshes.new('star'); m.from_pydata(vs,[],fs); m.materials.append(mt); o=bpy.data.objects.new('star',m); S.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; b_=o.modifiers.new('b','BEVEL'); b_.width=r*.12; b_.segments=4; return o
    star(mat('starlamp',(1,.80,.32),.4,3.5),.13,(sx+.28,Yb-.13,1.29)); 
    pot=cyl(mat('pot',(.93,.52,.42),.6),.075,.13,(sx-.30,Yb-.13,1.68),bev=.012); leaf=mat('leaf',(.18,.52,.30),.55)
    for k in range(13): a_=k*2.4; l_=sph(leaf,.075,(sx-.30+.07*math.cos(a_),Yb-.13+.05*math.sin(a_),1.80+.012*k),(.36,.14,1.0),20); l_.rotation_euler=(math.radians(26*math.sin(a_)),math.radians(38*math.cos(a_)),0)
    for k,(c_,h_) in enumerate((((.98,.76,.30),.16),((.62,.72,.95),.12),((.95,.55,.70),.14))): cyl(mat('cup%d'%k,c_,.35,coat=.4),.035,h_,(sx-.02+.13*k,Yb-.13,1.615+h_/2),bev=.008)
    # wall flags between the lights and ring sides: two round pictures with a star and a note
    for px_,c_ in ((-.98,(.98,.80,.45)),(.99,(.55,.80,.85))):
        pass
    # SPEAKER + BEANBAG + BALLS
    sp=mat('spk',(.30,.18,.52),.45); PX=float(os.environ.get('PX','-.14')); SPK0=set(bpy.data.objects); box('spk',sp,(.62,1.98,0),(1.02,2.36,.70),.035)
    for z,r in((.23,.13),(.51,.085)): cyl(mat('cone',(.05,.04,.08),.5),r,.03,(.82,1.975,z),(math.radians(90),0,0),64); tor(mat('rim',(1,.45,.70),.35),r,.013,(.82,1.96,z),(math.radians(90),0,0)); sph(mat('dome',(1,.55,.75),.4),r*.36,(.82,1.965,z),(1,.5,1))
    for o_ in set(bpy.data.objects)-SPK0: o_.location.x+=PX
    bean=mat('bean',(.98,.66,.14),.95); bean2=mat('bean2',(.96,.52,.10),.95)
    def bag(cx,cy,R_,mt):
        vs=[];fs=[];nu,nv=72,28
        prof=[(0,.0),(.62,.0),(.92,.10),(1.0,.26),(.95,.42),(.80,.56),(.60,.70),(.42,.84),(.24,.96),(.10,1.04),(.05,1.10),(.09,1.16),(0,1.17)]
        for r_,z_ in prof:
            for k in range(nu): a_=2*math.pi*k/nu; w_=1-.05*abs(math.sin(3*a_))**.35*(1 if .1<z_<1.0 else .3) if False else 1-.045*(1-abs(math.sin(3*a_)))**4; back_=1+.16*z_*math.sin(a_); vs.append((cx+R_*r_*w_*math.cos(a_),cy+R_*r_*w_*math.sin(a_)*back_+.10*z_,R_*z_*(1.0+.10*math.sin(a_)*(z_>.3))))
        for i_ in range(len(prof)-1):
            for k in range(nu): fs.append((i_*nu+k,i_*nu+(k+1)%nu,(i_+1)*nu+(k+1)%nu,(i_+1)*nu+k))
        m=bpy.data.meshes.new('bag'); m.from_pydata(vs,[],fs); m.shade_smooth(); m.materials.append(mt); o=bpy.data.objects.new('bag',m); S.collection.objects.link(o); s_=o.modifiers.new('s','SUBSURF'); s_.render_levels=1
    bag(-1.55,1.72,.44,bean); star(mat('bstar',(1,.90,.62),.8),.085,(-1.52,1.30,.24),.02)
    for x,y,r,c in ((1.55,1.55,.22,(.10,.66,.72)),(1.92,1.25,.14,(.98,.76,.18))): sph(mat('ball',c,.3,coat=.5),r,(x,y,r))
    pouf=cyl(mat('pouf',(.55,.42,.88),.95),.23,.24,(-.68,1.72,.12),bev=.05); tor(mat('poufr',(.98,.80,.40),.8),.225,.014,(-.68,1.72,.12))

if CREAT:
    # ---- the creatures: original, each on its own root so it can move ----
    eyeW=mat('cw',(.98,.98,1),.12,coat=1); eyeB=mat('cb',(.012,.01,.02),.06,coat=1); blush=mat('blush',(1,.42,.50),.8); shine=mat('shine',(1,1,1),.2,8)
    def root(n,loc): e=bpy.data.objects.new('CR_'+n,None); S.collection.objects.link(e); e.location=loc; CR[n]=e; return e
    def kid(o,e): bpy.context.view_layer.update(); o.parent=e; o.matrix_parent_inverse=e.matrix_world.inverted(); return o
    def fur(o,c,ln,cnt,seed=1,rad=.9):
        m=bpy.data.materials.new('fur'); nt=m.node_tree; nt.nodes.clear(); h=nt.nodes.new('ShaderNodeBsdfPrincipled'); out=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(h.outputs[0],out.inputs[0]); h.inputs['Base Color'].default_value=(*c,1); h.inputs['Roughness'].default_value=.75; h.inputs['Sheen Weight'].default_value=.3; h.inputs['Emission Color'].default_value=(*c,1); h.inputs['Emission Strength'].default_value=.10; o.data.materials.append(m)
        p=o.modifiers.new('fur','PARTICLE_SYSTEM').particle_system; s=p.settings; s.type='HAIR'; s.count=cnt; s.hair_length=ln; s.material=len(o.data.materials); s.child_type='INTERPOLATED'; s.child_percent=2; s.rendered_child_count=12; s.root_radius=rad; s.tip_radius=.15; s.radius_scale=.0022; s.brownian_factor=.012; s.clump_factor=.25; s.roughness_2=.012; s.length_random=.35; p.seed=seed
    def eyes_(e,n,x,y,z,r,gap,look=(0,0),lid=0):
        for s_ in(-1,1):
            q=kid(sph(eyeW,r,(x+s_*gap,y,z),(1,.72,1.08)),e); q.name=n+'_eye%+d'%s_; q=kid(sph(eyeB,r*.62,(x+s_*gap*.93+look[0]*r,y-r*.45,z+look[1]*r),(1,.62,1.08)),e); q.name=n+'_pup%+d'%s_; q=kid(sph(shine,r*.15,(x+s_*gap*.93+look[0]*r+r*.2,y-r*.84,z+look[1]*r+r*.28),seg=12),e); q.name=n+'_shn%+d'%s_
    def smile(e,x,y,z,w):
        c=bpy.data.curves.new('sm','CURVE'); c.dimensions='3D'; c.bevel_depth=w*.09; c.bevel_resolution=3; sp_=c.splines.new('BEZIER'); sp_.bezier_points.add(2)
        for p,(dx,dz) in zip(sp_.bezier_points,((-w/2,.0),(0,-w*.28),(w/2,.0))): p.co=(x+dx,y+(abs(dx)*.25),z+dz); p.handle_left_type=p.handle_right_type='AUTO'
        c.materials.append(eyeB); o=bpy.data.objects.new('sm',c); S.collection.objects.link(o); kid(o,e)
    # BOP: a round mint fluff ball with little horns and boots, sits on the pouf and dances
    e=root('bop',(-.68,1.72,.25)); mint=mat('mint',(.16,.78,.58),.8); b_=kid(sph(mint,.165,(-.68,1.72,.43),(1,.92,1.0),48),e); fur(b_,(.20,.86,.64),.040,2600,2)
    eyes_(e,'bop',-.68,1.548,.475,.066,.070,(.12,.0)); smile(e,-.68,1.522,.385,.075); [kid(sph(blush,.018,(-.68+s_*.118,1.555,.405),(1,.4,.7),16),e) for s_ in(-1,1)]
    for s_ in(-1,1):
        h=kid(add(M.primitive_cone_add,mat('horn',(1,.78,.40),.5),radius1=.028,radius2=.004,depth=.085,location=(-.68+s_*.085,1.70,.625),rotation=(0,math.radians(18*s_),0),vertices=24),e); kid(sph(mat('boot',(.98,.45,.58),.4,coat=.4),.045,(-.68+s_*.075,1.63,.275),(1,1.35,.75)),e); a=kid(sph(mint,.036,(-.68+s_*.178,1.68,.40),(1,.8,1.5)),e); a.name='bop_arm%+d'%s_
    # PIP: long-eared orange creature peeking from behind the speaker
    e=root('pip',(.82,2.16,.70)); org=mat('org',(1,.36,.08),.8); b_=kid(sph(org,.125,(.82,2.16,.83),(1,.92,1.08),48),e); fur(b_,(1,.40,.10),.024,2600,5)
    for s_ in(-1,1):
        q=kid(sph(org,.05,(.82+s_*.075,2.17,1.05),(.62,.45,2.6),32),e); q.rotation_euler=(0,math.radians(16*s_),0); q.name='pip_ear%+d'%s_; fur(q,(1,.40,.10),.014,700,7+s_); i_=kid(sph(mat('earin',(1,.72,.66),.8),.032,(.82+s_*.078,2.145,1.05),(.55,.3,2.5),24),e); i_.rotation_euler=(0,math.radians(16*s_),0); kid(sph(org,.034,(.82+s_*.075,2.03,.725),(1,1.2,.8)),e)
    eyes_(e,'pip',.82,2.030,.860,.050,.054,(-.15,-.05)); smile(e,.82,2.008,.785,.050); kid(sph(mat('nose',(.75,.22,.30),.4),.014,(.82,2.005,.815)),e); kid(sph(mat('tail',(1,.92,.84),.9),.05,(.93,2.24,.76)),e)
    # LUMI: a little glowing sky-jelly that floats near the lights
    e=root('lumi',(.60,1.25,1.52)); g_=bpy.data.materials.new('lumi'); bs=g_.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value=(.62,.80,1,1); bs.inputs['Roughness'].default_value=.25; bs.inputs['Subsurface Weight'].default_value=.6; bs.inputs['Subsurface Radius'].default_value=(.08,.08,.12); bs.inputs['Emission Color'].default_value=(.45,.68,1,1); bs.inputs['Emission Strength'].default_value=.55
    kid(sph(g_,.095,(.60,1.25,1.56),(1,1,.86),48),e); eyes_(e,'lumi',.60,1.172,1.555,.027,.032,(-.1,-.1)); smile(e,.60,1.158,1.522,.034)
    for s_ in(-1,1): kid(sph(blush,.013,(.60+s_*.060,1.178,1.53),(1,.4,.7),16),e)
    for k in range(6):
        a_=k*math.pi/3; q=kid(sph(g_,.018,(.60+.052*math.cos(a_),1.25+.052*math.sin(a_),1.445),(1,1,3.2),20),e); q.name='lumi_t%d'%k
    kid(tor(mat('halo',(1,.86,.50),.4,5),.05,.006,(.60,1.25,1.69)),e)

    PX=float(os.environ.get('PX','-.14')); CR['pip'].location.x+=PX; CR['lumi'].location.x+=float(os.environ.get('LX','-.10')); bpy.context.view_layer.update()

for n,l,e,s,col in (('K',(-1.5,-3.0,2.3),120,1.3,(1,.93,.85)),('F',(1.9,-3.0,1.4),48,2.0,(.86,.88,1)),('R',(1.3,1.7,2.3),55,.7,(1,.68,.92)),('R2',(-1.4,1.7,2.2),40,.7,(.7,.74,1)),('Top',(0,.6,Zc-.08),75,1.5,(1,.88,.74))):
    d=bpy.data.lights.new(n,'AREA'); d.energy=e; d.size=s; d.color=col; o=bpy.data.objects.new(n,d); S.collection.objects.link(o); o.location=l; aim(o,(0,0,.8) if n!='Top' else (0,.6,0))
w=bpy.data.worlds.new('W'); S.world=w; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(.8,.68,1,1); b.inputs[1].default_value=.25
cam=bpy.data.objects.new('C',bpy.data.cameras.new('C')); S.collection.objects.link(cam); cam.location=(.12,-3.95,.95); cam.data.lens=74; cam.data.sensor_fit='VERTICAL'; cam.data.sensor_height=36; aim(cam,(0,0,.665)); S.camera=cam
CAM_L=cam.location.copy(); CAM_R=cam.rotation_euler.copy()
def shot(close):
    if close: cam.location=(.02,-3.0,1.04); cam.data.lens=104; aim(cam,(-.035,0,.93)); cam.data.dof.focus_distance=2.95
    else: cam.location=CAM_L; cam.rotation_euler=CAM_R; cam.data.lens=74; cam.data.dof.focus_distance=3.9
CLOSE=lambda f: f<=47 or f>=239
cam.data.dof.use_dof=True; cam.data.dof.focus_distance=3.9; cam.data.dof.aperture_fstop=5.0
SC=bpy.data.objects['GEO-ellie_hair_cut.scalp']; SC0=SC.matrix_world.copy(); hb=pb['DEF-Head_Top']; HI=hb.bone.matrix_local.inverted()
EYT=pb['MSTR-TGT-Eyes']; TL,TR=pb['TGT-Eye.L'],pb['TGT-Eye.R']; EL,ER=pb['ROOT-Eye.L'],pb['ROOT-Eye.R']; SP=float(__import__('os').environ.get('SP','17'))
TL0,TR0=TL.matrix_basis.copy(),TR.matrix_basis.copy(); E0=EYT.matrix_basis.copy()
LIM=float(__import__('os').environ.get('LIM','11'))
def eyes():      # look half to the camera, half where the head points; both eyes nearly parallel (no cross-eye)
    EYT.matrix_basis=E0; TL.matrix_basis=TL0; TR.matrix_basis=TR0; bpy.context.view_layer.update()
    c=(EL.head+ER.head)/2; f=((TL.head+TR.head)/2-c).normalized(); g=(cam.location+Vector((0,0,.35))-c).normalized(); an=f.angle(g); k=min(.65*an,math.radians(11-5*max(0,min(1,(math.degrees(an)-17)/12))))/max(an,1e-4); d=f.slerp(g,k).normalized(); globals()['AN']=math.degrees(an); half=(EL.head-ER.head)*.5
    for b,s in ((TL,1),(TR,-1)): m=b.matrix.copy(); m.translation=c+d*2.5+half*s*SP; b.matrix=m
def hair(): eyes(); bpy.context.view_layer.update(); SC.matrix_world=rig.matrix_world@hb.matrix@HI@rig.matrix_world.inverted()@SC0; bpy.context.view_layer.update()
R=S.render; R.engine='CYCLES'; C=S.cycles; C.device='CPU'; C.use_adaptive_sampling=True; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=4; C.diffuse_bounces=3; C.caustics_reflective=C.caustics_refractive=False
R.use_compositing=False; R.use_sequencer=False; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; R.image_settings.media_type='IMAGE'
R.resolution_x,R.resolution_y=720,1280
from bpy_extras import anim_utils
if not S.get('lidfix'):
    ad=rig.animation_data; bag=anim_utils.action_get_channelbag_for_slot(ad.action,ad.action_slot)
    for fc in bag.fcurves:
        if 'ACT-Eyelid_Upper' in fc.data_path and fc.array_index==1:
            for k in fc.keyframe_points: k.co[1]=-k.co[1]; k.handle_left[1]=-k.handle_left[1]; k.handle_right[1]=-k.handle_right[1]
            fc.update()
