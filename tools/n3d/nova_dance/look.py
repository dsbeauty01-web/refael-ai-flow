S0=None
bpy.ops.wm.open_mainfile(filepath='/dev/shm/dl/ellie.blend',use_scripts=False)
S=bpy.context.scene; rig=bpy.data.objects['RIG-Ellie']; P0=rig.pose.bones['Properties_Character_Ellie']
P0['Hairstyle']=1; P0['Quality']=1; P0['Particle Hair']=1
HO=bpy.data.objects['GEO-ellie_hair_cut']
for g in list(HO.vertex_groups):
    if g.name.startswith('DEF-') and g.name!='DEF-Head_Top': HO.vertex_groups.remove(g)
HO.vertex_groups['DEF-Head_Top'].add(range(len(HO.data.vertices)),1.0,'REPLACE')
def tint(name,dark,light,gain):
    m=bpy.data.materials.get(name)
    if not m: print('no',name); return
    t=m.node_tree; n=0
    for nd in list(t.nodes):
        if nd.type.startswith('BSDF') or (nd.type=='GROUP' and any(o.type=='SHADER' for o in nd.outputs)):
            for s in nd.inputs:
                if s.type=='RGBA' and s.name.lower() in('base color','color','color root','color tip','hair color','color 1','color 2','diffuse') :
                    bw=t.nodes.new('ShaderNodeRGBToBW'); mu=t.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=gain; mu.use_clamp=True; r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*dark,1); r.color_ramp.elements[1].color=(*light,1)
                    if s.is_linked: t.links.new(s.links[0].from_socket,bw.inputs[0])
                    else: bw.inputs[0].default_value=s.default_value
                    t.links.new(bw.outputs[0],mu.inputs[0]); t.links.new(mu.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],s); n+=1
    print('tint',name,n,[ (g.name,[i.name for i in g.inputs if i.type=='RGBA']) for g in t.nodes if g.type=='GROUP' and any(o.type=='SHADER' for o in g.outputs)] if n==0 else '')
for h in ('ellie.hair_mesh','ellie.hair_particles','ellie.hair','ellie.head_hair'): tint(h,(1,.36,.55),(1,.7,.82),11)
tint('ellie.eyebrows',(.35,.05,.12),(.6,.12,.25),4)
tint('ellie.denim',(.13,.03,.33),(.5,.24,.9),1.6); tint('ellie.denim_inside',(.4,.25,.7),(.75,.6,1),1)
tint('ellie.shorts',(.012,.014,.03),(.06,.07,.13),1.5); tint('ellie.handkerchief',(.9,.45,.02),(1,.72,.12),2)
tint('ellie.shoes_leather',(.35,.18,.75),(.85,.7,1),4)
for o in bpy.data.objects:
    if 'fannypack' in o.name.lower() or 'jacket_pin' in o.name: [o.driver_remove(p) for p in ('hide_render','hide_viewport')]; o.hide_render=True; o.hide_viewport=True
    if o.type in('LIGHT','CAMERA'): o.hide_render=True
for m in bpy.data.objects['GEO-ellie_trousers'].modifiers:
    if m.type=='VERTEX_WEIGHT_MIX': pass
