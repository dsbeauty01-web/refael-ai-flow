"""the friends' dance room as one soft picture (own model, no borrowed parts): PYTHONPATH=bl python3 studio_room.py out.png [samples]"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from common import *
import random; random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
def mat(n,c,rough=.7,em=0):
    m=bpy.data.materials.new(n); b=m.node_tree.nodes['Principled BSDF']; c=[(int(c[i:i+2],16)/255)**2.2 for i in(1,3,5)]; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough
    if em: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=em
    return m
def fin(o,m,bev=0):
    o.data.materials.append(m); o.data.shade_smooth() if bev is None else None
    if bev: d=o.modifiers.new('b','BEVEL'); d.width=bev; d.segments=4
    return o
def box(x,y,z,w,d,h,m,bev=.015): bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2)); o=bpy.context.object; o.scale=(w,d,h); bpy.ops.object.transform_apply(scale=True); return fin(o,m,bev)
def cyl(x,y,z,r,h,m,rot=(0,0,0),bev=.006): bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(x,y,z),rotation=rot,vertices=64); return fin(bpy.context.object,m,bev)
def ball(x,y,z,r,m,sc=(1,1,1)): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=32,ring_count=16); o=bpy.context.object; o.scale=sc; return fin(o,m,None)
MINT,WOOD,CREAM,YEL,PINK,ORA,DARK,VIO,GRN,SKY=mat('mint','#8cc7ae',.9),mat('wood','#e2b184',.45),mat('cream','#fff1da'),mat('yel','#f8cc3c',.35),mat('pink','#ea86ac'),mat('ora','#ef7d3a'),mat('dark','#3a3346',.5),mat('vio','#8d7bd6'),mat('green','#4f9d6c',.6),mat('sky','#74b8cf',.4)
GLOW=mat('glow','#ffc878',.5,5); NEON=mat('neon','#ffcf4a',.5,2.6); WIN=mat('win','#ffe9c0',.5,.95)
box(0,2.70,-.02,12,.1,5,MINT,0); box(0,0,-.06,12,6,.05,WOOD,0); box(0,2.62,0,12,.06,.16,CREAM,.01); box(0,2.63,1.02,12,.03,.035,CREAM,.008)
for i in range(60): box(-6+i*.2,.5,-.0102,.004,5,.0008,mat('gap','#b98a62') if i==0 else bpy.data.materials['gap'],0)
cyl(0,.9,.006,1.75,.014,CREAM); cyl(0,.9,.010,1.55,.014,PINK); cyl(0,.9,.014,1.32,.014,mat('mint2','#bfe3cf'))
def speaker(x,y,h,m):
    box(x,y,0,.42,.36,h,m,.035); n=2 if h>.8 else 1
    for k in range(n): z=h*(.30 if k==0 else .72); r=.155 if k==0 else .10; cyl(x,y-.185,z,r,.03,DARK,(math.pi/2,0,0)); cyl(x,y-.195,z,r*.78,.03,CREAM,(math.pi/2,0,0)); ball(x,y-.205,z,r*.34,DARK,(1,.5,1))
speaker(-.66,2.25,1.02,YEL); speaker(-1.12,2.28,.62,ORA); speaker(1.72,2.25,1.02,SKY)
# plant, shelf with records and books, lamp, neon star, window
cyl(-1.62,2.38,.13,.13,.26,CREAM)
for i in range(16): a=i*2.4; ball(-1.62+.16*math.cos(a)*(.4+i/16),2.38+.10*math.sin(a),.42+.030*i,.10,GRN,(.75,.35,1.5)).rotation_euler=(.5*math.sin(a),.8*math.cos(a),a)
box(.80,2.46,.88,1.0,.26,.035,CREAM); x=.38; cols=[PINK,YEL,SKY,ORA,VIO,CREAM,GRN]
for i in range(9): w=random.uniform(.035,.06); h=random.uniform(.18,.27); box(x+w/2,2.46,.916,w*.92,.19,h,cols[i%7],.005); x+=w
cyl(1.10,2.44,1.06,.135,.012,DARK,(math.pi/2-.2,0,0)); cyl(1.10,2.432,1.06,.045,.014,ORA,(math.pi/2-.2,0,0))
box(.82,2.40,0,.95,.36,.44,VIO,.03); 
for k in(.60,1.04): cyl(k,2.21,.22,.03,.02,YEL,(math.pi/2,0,0))
ball(1.12,2.36,.56,.12,NEON)
def star(x,z,R):
    c=bpy.data.curves.new('st','CURVE'); c.dimensions='3D'; c.bevel_depth=.014; p=c.splines.new('POLY'); p.points.add(9); p.use_cyclic_u=True
    for i in range(10): r=R if i%2==0 else R*.5; a=math.pi/2+i*math.pi/5; p.points[i].co=(x+r*math.cos(a),2.58,z+r*math.sin(a),1)
    o=bpy.data.objects.new('st',c); s.collection.objects.link(o); c.materials.append(NEON)
star(.60,1.52,.17)
cyl(-1.42,2.64,1.66,.44,.05,CREAM,(math.pi/2,0,0)); cyl(-1.42,2.61,1.66,.385,.05,WIN,(math.pi/2,0,0)); box(-1.42,2.575,1.24,.03,.02,.84,CREAM,.004); box(-1.42,2.575,1.645,.8,.02,.03,CREAM,.004)
for i in range(33): x=-4+i*.25; t=(x+4.6)%1.6/1.6; ball(x,2.40,1.98-.24*4*t*(1-t),.022,GLOW)          # string of lights
for x,m in((-3.1,VIO),(-2.6,PINK),(3.0,YEL),(3.55,PINK)): box(x,2.62,1.3,.36,.02,.5,CREAM,.004); box(x,2.605,1.35,.28,.02,.40,m,.004)
box(3.2,2.25,0,1.3,.6,.42,PINK,.10); box(3.2,2.48,.3,1.3,.2,.5,PINK,.09); ball(-2.75,2.1,.26,.36,VIO,(1.1,1,.75))
light('sun',(-4,-3,4.2),190,2.2,(0,2,.6),(1,.88,.72)); light('fill',(4,-2.5,3),75,3,(0,2,.8),(.82,.92,1)); light('wash',(0,1.2,3.6),9,2.5,(0,2.6,1.2),(1,.95,.88))
w=bpy.data.worlds.new('w'); s.world=w; w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.9,.86,1); w.node_tree.nodes['Background'].inputs[1].default_value=.30
c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); s.collection.objects.link(c); c.location=(0,-1.62,.86); c.rotation_euler=(math.pi/2,0,0); s.camera=c; d=c.data; d.sensor_width=36; d.lens=36/(8/3.82); d.shift_y=(1.25-.86)/8; d.dof.use_dof=True; d.dof.focus_distance=1.7; d.dof.aperture_fstop=d.lens/1000/.085*1. ; d.clip_start=.01
S=int(sys.argv[2]) if len(sys.argv)>2 else 64
import common; r=s.render; common.render(sys.argv[1],2048 if S>20 else 1024,1152 if S>20 else 576,S,'Standard')
