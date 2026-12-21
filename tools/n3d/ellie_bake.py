# Run: blender-3.6 -b ellie.blend --python ellie_bake.py -- out.glb   (Ellie .blend: https://studio.blender.org/characters/ellie/v1/, CC-BY 4.0)
# then: python3 nova_rig_fix.py out.glb ../../public/n3d/nova-test.glb rig.glb; npx @gltf-transform/cli sparse + prune
# Blender 3.6: bake Ellie (Sprite Fright, Blender Studio, CC-BY 4.0) into a TalkingHead-ready rig + morph targets.
import bpy, re, sys, mathutils
OUT = sys.argv[sys.argv.index('--')+1]
rig = bpy.data.objects['RIG-Ellie']
scn = bpy.context.scene

FACE = ['GEO-ellie_head','GEO-ellie_teeth_top','GEO-ellie_teeth_btm','GEO-ellie_tongue','GEO-ellie_eyelashes',
        'GEO-ellie_eyebrows','GEO-ellie_eye.L','GEO-ellie_eye.R','GEO-ellie_eye_highlights']
BODY = ['GEO-ellie_body','GEO-ellie_boots','GEO-ellie_earrings','GEO-ellie_hair','GEO-ellie_handkerchief',
        'GEO-ellie_jacket','GEO-ellie_jacket_buttons','GEO-ellie_jacket_pin_1','GEO-ellie_jacket_pin_2',
        'GEO-ellie_jacket_pin_3','GEO-ellie_jacket_pin_4','GEO-ellie_jacket_pin_5','GEO-ellie_scrunchy',
        'GEO-ellie_trousers','GEO-ellie_watch']
SUB1 = {'GEO-ellie_head','GEO-ellie_body',
        'GEO-ellie_teeth_top','GEO-ellie_teeth_btm','GEO-ellie_tongue','GEO-ellie_eye.L','GEO-ellie_eye.R',
        'GEO-ellie_eyebrows','GEO-ellie_eyelashes','GEO-ellie_handkerchief','GEO-ellie_scrunchy'}

col = bpy.data.collections.new('EXPORT_SRC'); scn.collection.children.link(col)
for n in FACE + BODY:
    o = bpy.data.objects[n]
    if o.name not in col.objects: col.objects.link(o)
    o.hide_viewport = False; o.hide_set(False)
    if o.animation_data:
        for d in list(o.animation_data.drivers):
            if d.data_path.endswith('.levels') or (d.data_path.endswith('show_viewport') and 'MASK' not in d.data_path): o.animation_data.drivers.remove(d)
    for m in o.modifiers:
        m.show_viewport = m.type != 'DATA_TRANSFER'
        if m.type == 'SUBSURF':
            _e = __import__('os').environ
            # head, teeth and tongue stay at level 1: at level 0 the teeth's surface-deform binding breaks and they fly out of the mouth
            eyes = n in ('GEO-ellie_eye.L', 'GEO-ellie_eye.R', 'GEO-ellie_eyebrows', 'GEO-ellie_eyelashes')
            m.levels = (int(_e.get('NOVA_SUB_EYES', '1')) if eyes else int(_e.get('NOVA_SUB_FACE', '1')) if n in FACE else int(_e.get('NOVA_SUB_BODY', '1'))) if n in SUB1 else 0
        if m.type == 'MASK': m.show_viewport = False   # keep every part (masks hide skin under clothes per shot)
for o in bpy.data.objects:  # lattices etc must evaluate
    if o.type in ('LATTICE','MESH','CURVE') and o.parent == rig: o.hide_viewport = False

def reset_pose():
    for pb in rig.pose.bones:
        pb.location = (0,0,0); pb.rotation_quaternion = (1,0,0,0); pb.rotation_euler = (0,0,0); pb.scale = (1,1,1)
def apply(name):
    act = bpy.data.actions[name]
    rig.animation_data_create(); rig.animation_data.action = act
    scn.frame_set(int(act.frame_range[0]))
    rig.animation_data.action = None
import math
BIAS_OUT, BIAS_UP = 6.0, 3.0
def set_tgt(side, yaw_deg, pitch_deg):
    MWr = rig.matrix_world
    tb = rig.pose.bones['TGT-Eye.' + side]; eye = MWr @ rig.pose.bones['DEF-Eye.' + side].head
    tgt = MWr @ tb.bone.head_local; Dd = (tgt - eye).length
    off = mathutils.Vector((math.tan(math.radians(yaw_deg)) * Dd, 0, math.tan(math.radians(pitch_deg)) * Dd))
    tb.location = tb.bone.matrix_local.to_3x3().inverted() @ (MWr.to_3x3().inverted() @ off)
def bias_eyes():
    set_tgt('L', BIAS_OUT, BIAS_UP); set_tgt('R', -BIAS_OUT, BIAS_UP)
def pose(*names):
    reset_pose()
    for n in ('face_default',) + names: apply(n)
    bias_eyes()
    dg = bpy.context.evaluated_depsgraph_get(); dg.update()
    return dg
def coords(dg, name):
    o = bpy.data.objects[name].evaluated_get(dg)
    me = o.to_mesh(); n = len(me.vertices)
    co = [0.0]*(3*n); me.vertices.foreach_get('co', co); o.to_mesh_clear()
    return co

# rest
dg = pose()
rest = {n: coords(dg, n) for n in FACE}
newobjs = {}
for n in FACE + BODY:
    src = bpy.data.objects[n]
    me = bpy.data.meshes.new_from_object(src.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    o = bpy.data.objects.new(n.replace('GEO-','X-'), me)
    o.matrix_world = src.matrix_world.copy()
    for vg in src.vertex_groups: o.vertex_groups.new(name=vg.name)
    for pl in me.polygons: pl.use_smooth = True
    for ca in list(me.color_attributes): me.color_attributes.remove(ca)
    scn.collection.objects.link(o); newobjs[n] = o
print('verts', {k: len(v.data.vertices) for k, v in newobjs.items()})

POSES = {'Aa': ('Mouth_Aa',), 'Ee': ('mouth_Ee',), 'Eh': ('mouth_Eh',), 'Oo': ('mouth_Oo',), 'Uu': ('mouth_Uu',),
         'Sq': ('mouth_squeeze',), 'SmC': ('mouth_smileclosed',), 'SmO': ('mouth_smileopen',),
         'RU': ('RIG.Ellie_UpperLips_RollIn-Out',), 'RL': ('RIG.Ellie_LowerLips_RollIn-Out',),
         'Blink': ('eyemask_closed',), 'Wide': ('eyemask_scared',), 'Conc': ('eyemask_concerned',), 'Ang': ('eyemask_angry',)}
D = {}
for key, acts in POSES.items():
    dg = pose(*acts)
    D[key] = {}
    for n in FACE:
        c = coords(dg, n); r = rest[n]
        if len(c) != len(r): print('TOPO CHANGE', key, n); c = r
        D[key][n] = [a-b for a, b in zip(c, r)]
        # lip-only poses must not move the teeth: Ellie's squeeze/smile poses drag the teeth deformer out through the lips
        if key in ('Sq', 'SmC', 'SmO', 'RU', 'RL') and n in ('GEO-ellie_teeth_top', 'GEO-ellie_teeth_btm', 'GEO-ellie_tongue'):
            D[key][n] = [0.0] * len(r)
    mx = max(max(abs(x) for x in D[key][n]) for n in FACE)
    print('pose', key, 'max delta', round(mx, 4))
# Teeth follow the skull and the jaw only (best practice: lips shape, jaw opens). Ellie's lip poses (Oo, Uu, squeeze)
# also drag her teeth deformers forward through the lips, so: upper teeth never move; lower teeth and tongue take
# only the jaw part of each pose = its projection onto the pure jaw-open motion of the 'Aa' pose.
TOP, LOW = 'GEO-ellie_teeth_top', ('GEO-ellie_teeth_btm', 'GEO-ellie_tongue')
for key in D:
    D[key][TOP] = [0.0] * len(D[key][TOP])
    for n in LOW:
        a = D['Aa'][n]; d = D[key][n]; aa = sum(x*x for x in a)
        k = max(0.0, min(1.0, sum(x*y for x, y in zip(a, d)) / aa)) if aa > 1e-12 else 0.0
        D[key][n] = [k * x for x in a]
    if key in ('Aa', 'Ee', 'Eh', 'Oo', 'Uu'): print('jaw share', key, round(k, 2))
# eye gaze shapes: turn each eye by moving its aim target (TGT-Eye.L/R), so TalkingHead's eye contact works
import math
def gaze(side, yaw_deg, pitch_deg):
    reset_pose(); apply('face_default'); bias_eyes()
    sgn = 1 if side == 'L' else -1
    set_tgt(side, sgn * BIAS_OUT + yaw_deg, BIAS_UP + pitch_deg)
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); return dg
MWr = rig.matrix_world
A = 25
GZ = {'eyeLookOutLeft': ('L', A, 0), 'eyeLookInLeft': ('L', -A, 0), 'eyeLookUpLeft': ('L', 0, A*0.8), 'eyeLookDownLeft': ('L', 0, -A*0.8),
      'eyeLookOutRight': ('R', -A, 0), 'eyeLookInRight': ('R', A, 0), 'eyeLookUpRight': ('R', 0, A*0.8), 'eyeLookDownRight': ('R', 0, -A*0.8)}
for key, (sd, yw, pt) in GZ.items():
    dg = gaze(sd, yw, pt); D[key] = {}
    for n in FACE:
        c = coords(dg, n); r = rest[n]
        D[key][n] = [a-b for a, b in zip(c, r)] if len(c) == len(r) else [0.0]*len(r)
    print('gaze', key, 'max delta', round(max(max(abs(x) for x in D[key][n]) for n in FACE), 4))
reset_pose(); apply('face_default'); bias_eyes(); bpy.context.evaluated_depsgraph_get().update()

def side(n, wantleft):
    o = newobjs[n]; M = o.matrix_world; w = []
    for v in o.data.vertices:
        x = (M @ v.co).x; t = max(0.0, min(1.0, (x + 0.008) / 0.016))
        w.append(t if wantleft else 1 - t)
    return w
R = {  # name: [(pose, weight, sidemask)]
 'viseme_sil': [], 'viseme_aa': [('Aa',1)], 'viseme_E': [('Eh',1)], 'viseme_I': [('Ee',1),('SmC',0.2)],
 'viseme_O': [('Oo',1)], 'viseme_U': [('Uu',1)], 'viseme_PP': [('RU',0.8),('RL',0.8)],
 'viseme_FF': [('RL',1),('Ee',0.25)], 'viseme_TH': [('Eh',0.45),('Aa',0.1)], 'viseme_DD': [('Eh',0.5),('Aa',0.15)],
 'viseme_kk': [('Aa',0.5),('Eh',0.2)], 'viseme_CH': [('Uu',0.45),('Ee',0.35)], 'viseme_SS': [('Ee',0.65)],
 'viseme_nn': [('Eh',0.35),('Aa',0.15)], 'viseme_RR': [('Oo',0.45),('Uu',0.15)],
 'jawOpen': [('Aa',0.85)], 'mouthClose': [('RU',0.5),('RL',0.5)], 'mouthRollUpper': [('RU',1)], 'mouthRollLower': [('RL',1)], 'mouthPressLeft': [('RU',0.4,'L'),('RL',0.4,'L')], 'mouthPressRight': [('RU',0.4,'R'),('RL',0.4,'R')], 'mouthFunnel': [('Oo',0.7)], 'mouthPucker': [('Uu',0.8)],
 'mouthSmileLeft': [('SmC',1,'L')], 'mouthSmileRight': [('SmC',1,'R')],
 'mouthStretchLeft': [('Ee',0.4,'L')], 'mouthStretchRight': [('Ee',0.4,'R')],
 'mouthLowerDownLeft': [('Eh',0.35,'L')], 'mouthLowerDownRight': [('Eh',0.35,'R')],
 'eyeBlinkLeft': [('Blink',1,'L')], 'eyeBlinkRight': [('Blink',1,'R')],
 'eyeWideLeft': [('Wide',0.6,'L')], 'eyeWideRight': [('Wide',0.6,'R')],
 'eyeSquintLeft': [('Ang',0.4,'L')], 'eyeSquintRight': [('Ang',0.4,'R')],
 'browInnerUp': [('Conc',0.7)], 'browDownLeft': [('Ang',0.6,'L')], 'browDownRight': [('Ang',0.6,'R')],
 'mouthOpen': [('Aa',0.7)], 'mouthSmile': [('SmC',1)],
 **{k: [(k, 1)] for k in ('eyeLookOutLeft','eyeLookInLeft','eyeLookUpLeft','eyeLookDownLeft','eyeLookOutRight','eyeLookInRight','eyeLookUpRight','eyeLookDownRight')},
}
ARKIT = ['eyeBlinkLeft','eyeLookDownLeft','eyeLookInLeft','eyeLookOutLeft','eyeLookUpLeft','eyeSquintLeft','eyeWideLeft',
 'eyeBlinkRight','eyeLookDownRight','eyeLookInRight','eyeLookOutRight','eyeLookUpRight','eyeSquintRight','eyeWideRight',
 'jawForward','jawLeft','jawRight','jawOpen','mouthClose','mouthFunnel','mouthPucker','mouthLeft','mouthRight',
 'mouthSmileLeft','mouthSmileRight','mouthFrownLeft','mouthFrownRight','mouthDimpleLeft','mouthDimpleRight',
 'mouthStretchLeft','mouthStretchRight','mouthRollLower','mouthRollUpper','mouthShrugLower','mouthShrugUpper',
 'mouthPressLeft','mouthPressRight','mouthLowerDownLeft','mouthLowerDownRight','mouthUpperUpLeft','mouthUpperUpRight',
 'browDownLeft','browDownRight','browInnerUp','browOuterUpLeft','browOuterUpRight','cheekPuff','cheekSquintLeft',
 'cheekSquintRight','noseSneerLeft','noseSneerRight','tongueOut','mouthOpen','mouthSmile']
VIS = ['viseme_sil','viseme_PP','viseme_FF','viseme_TH','viseme_DD','viseme_kk','viseme_CH','viseme_SS','viseme_nn',
       'viseme_RR','viseme_aa','viseme_E','viseme_I','viseme_O','viseme_U']
for n in FACE:
    o = newobjs[n]; o.shape_key_add(name='Basis', from_mix=False)
    base = [0.0]*(3*len(o.data.vertices)); o.data.vertices.foreach_get('co', base)
    masks = {'L': side(n, True), 'R': side(n, False)}
    for kn in VIS + ARKIT:
        acc = list(base)
        for ent in R.get(kn, []):
            p, w = ent[0], ent[1]; m = masks[ent[2]] if len(ent) > 2 else None
            d = D[p][n]
            if m is None:
                for i in range(len(acc)): acc[i] += w*d[i]
            else:
                for i in range(len(acc)): acc[i] += w*m[i//3]*d[i]
        sk = o.shape_key_add(name=kn, from_mix=False); sk.data.foreach_set('co', acc)

# ---------- humanoid armature ----------
B = {b.name: b for b in rig.data.bones}; MW = rig.matrix_world
def H(n): return MW @ B[n].head_local
def T(n): return MW @ B[n].tail_local
SK = {'Hips': (H('DEF-Hip_Center'), H('DEF-Spine'), None), 'Spine': (H('DEF-Spine'), T('DEF-Spine'), 'Hips'),
      'Spine1': (H('DEF-Belly'), T('DEF-Belly'), 'Spine'), 'Spine2': (H('DEF-Chest'), T('DEF-Chest'), 'Spine1'),
      'Neck': (H('DEF-Neck'), T('DEF-Neck'), 'Spine2'), 'Head': (H('DEF-Head'), T('DEF-Head_Top'), 'Neck'),
      'HeadTop_End': (T('DEF-Head_Top'), T('DEF-Head_Top') + mathutils.Vector((0,0,0.05)), 'Head')}
for s, S in (('L','Left'), ('R','Right')):
    SK[S+'Eye'] = (H('DEF-Eye.'+s), T('DEF-Eye.'+s), 'Head')
    SK[S+'Shoulder'] = (H('DEF-Shoulder.'+s), T('DEF-Shoulder.'+s), 'Spine2')
    SK[S+'Arm'] = (H('DEF-UpperArm1.'+s), T('DEF-UpperArm2.'+s), S+'Shoulder')
    SK[S+'ForeArm'] = (H('DEF-Forearm1.'+s), T('DEF-Forearm2.'+s), S+'Arm')
    SK[S+'Hand'] = (H('DEF-Wrist.'+s), T('DEF-Wrist.'+s), S+'ForeArm')
    for f in ('Thumb','Index','Middle','Ring','Pinky'):
        for k in (1,2,3):
            bn = f'DEF-Finger_{f}{k}.{s}'
            if bn in B: SK[f'{S}Hand{f}{k}'] = (H(bn), T(bn), f'{S}Hand' if k == 1 else f'{S}Hand{f}{k-1}')
        bn = f'DEF-Finger_{f}3.{s}'
        if bn in B: SK[f'{S}Hand{f}4'] = (T(bn), T(bn) + (T(bn)-H(bn))*0.6, f'{S}Hand{f}3')
    SK[S+'UpLeg'] = (H('DEF-Thigh1.'+s), T('DEF-Thigh2.'+s), 'Hips')
    SK[S+'Leg'] = (H('DEF-Knee1.'+s), T('DEF-Knee2.'+s), S+'UpLeg')
    SK[S+'Foot'] = (H('DEF-Foot.'+s), T('DEF-Foot.'+s), S+'Leg')
    SK[S+'ToeBase'] = (H('DEF-Toes.'+s), T('DEF-Toes.'+s), S+'Foot')
    SK[S+'Toe_End'] = (T('DEF-Toes.'+s), T('DEF-Toes.'+s) + (T('DEF-Toes.'+s)-H('DEF-Toes.'+s))*0.5, S+'ToeBase')

def target(g):
    m = re.match(r'DEF-(.+?)(?:\.([LR]))?$', g)
    if not m: return None
    b, s = m.group(1), m.group(2); S = {'L':'Left','R':'Right'}.get(s, '')
    if b.startswith('Eye_Highlight') or b == 'Eye': return S+'Eye'
    fm = re.match(r'Finger_(Thumb|Index|Middle|Ring|Pinky)(\d)', b)
    if fm: return f'{S}Hand{fm.group(1)}{fm.group(2)}'
    if b.startswith('Finger_') or b == 'Wrist': return S+'Hand'
    if b in ('Shoulder','Collar_Back','Scarf'): return S+'Shoulder'
    if b.startswith('UpperArm') or b == 'Sleeve1': return S+'Arm'
    if b.startswith('Forearm') or b.startswith('Sleeve'): return S+'ForeArm'
    if b == 'Watch': return 'LeftForeArm'
    if b.startswith('Thigh'): return S+'UpLeg'
    if b.startswith('Knee'): return S+'Leg'
    if b == 'Foot': return S+'Foot'
    if b == 'Toes': return S+'ToeBase'
    if b in ('Hip_Center','Hips') or b.startswith('FannyPack'): return 'Hips'
    if b == 'Spine': return 'Spine'
    if b == 'Belly': return 'Spine1'
    if b in ('Chest','Button1','Button2') or b.startswith('Pin') or b.startswith('Handkerchief'): return 'Spine2'
    if b == 'Neck': return 'Neck'
    return 'Head'   # every face, hair, ponytail bone: the face moves by morph targets

arm_d = bpy.data.armatures.new('Armature'); arm = bpy.data.objects.new('Armature', arm_d)
scn.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT')
eb = {}
for name, (h, t, p) in SK.items():
    e = arm_d.edit_bones.new(name); e.head = h; e.tail = t if (t-h).length > 1e-4 else h + mathutils.Vector((0,0,0.02))
    eb[name] = e
for name, (h, t, p) in SK.items():
    if p: eb[name].parent = eb[p]
bpy.ops.object.mode_set(mode='OBJECT')

DEFAULT = lambda n: ('LeftEye' if n.endswith('.L') else 'RightEye') if 'eye.' in n else ('Head' if n in FACE else 'Hips')
for n, o in newobjs.items():
    me = o.data; names = [vg.name for vg in o.vertex_groups]
    acc = [dict() for _ in me.vertices]
    for v in me.vertices:
        a = acc[v.index]
        for g in v.groups:
            if g.weight <= 0 or g.group >= len(names): continue
            t = target(names[g.group])
            if t: a[t] = a.get(t, 0) + g.weight
    for vg in list(o.vertex_groups): o.vertex_groups.remove(vg)
    groups = {}
    for i, a in enumerate(acc):
        if not a: a = {DEFAULT(n): 1.0}
        if n in ('GEO-ellie_eye.L','GEO-ellie_eye.R','GEO-ellie_eye_highlights'):
            x = (o.matrix_world @ me.vertices[i].co).x
            a = {('LeftEye' if x > 0 else 'RightEye'): 1.0}
        s = sum(a.values())
        for t, w in sorted(a.items(), key=lambda kv: -kv[1])[:4]:
            if t not in groups: groups[t] = o.vertex_groups.new(name=t)
            groups[t].add([i], w / s, 'REPLACE')
    o.parent = arm; o.matrix_parent_inverse = arm.matrix_world.inverted()
    md = o.modifiers.new('Armature', 'ARMATURE'); md.object = arm

# ---------- materials: flat stylized colours, Nova pink hair + purple top ----------
def flat(name, rgba, rough=0.7, img=None, uv=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value = rgba; bs.inputs['Roughness'].default_value = rough
    bs.inputs['Specular'].default_value = 0.25
    if img:
        tx = m.node_tree.nodes.new('ShaderNodeTexImage'); tx.image = bpy.data.images[img]
        m.node_tree.links.new(tx.outputs['Color'], bs.inputs['Base Color'])
    return m
PINK = (0.92, 0.34, 0.58, 1); PURPLE = (0.42, 0.22, 0.85, 1)
COLORS = {'ellie.hair_mesh': flat('nova_hair', PINK, 0.55), 'ellie.denim': flat('nova_top', PURPLE, 0.8),
          'ellie.denim_inside': flat('nova_top_in', (0.30,0.15,0.62,1), 0.8),
          'ellie.head': flat('nova_head', (1,1,1,1), 0.6, 'ellie.head'), 'ellie.head_lips': flat('nova_lips', (0.85,0.45,0.42,1), 0.5),
          'ellie.skin': flat('nova_skin', (1,1,1,1), 0.6, 'ellie.skin'), 'ellie.head_hair': flat('nova_hairline', PINK, 0.6),
          'ellie.eyebrows': flat('nova_brows', (0.55,0.22,0.36,1), 0.8), 'ellie.eyes': flat('nova_eyewhite', (0.95,0.95,0.95,1), 0.2),
          'ellie.eyes_pupils': flat('nova_iris', (0.12,0.07,0.05,1), 0.15), 'ellie.highlights': flat('nova_highlight', (1,1,1,1), 0.1),
          'ellie.teeth': flat('nova_teeth', (0.97,0.95,0.92,1), 0.3), 'ellie.gums': flat('nova_gums', (0.8,0.35,0.38,1), 0.5),
          'ellie.tongue': flat('nova_tongue', (0.85,0.3,0.35,1), 0.4), 'ellie.mouth_inner': flat('nova_mouth', (0.3,0.05,0.06,1), 0.6),
          'ellie.scrunchie': flat('nova_scrunchie', (1.0,0.85,0.25,1), 0.7)}
for o in newobjs.values():
    for i, ms in enumerate(o.material_slots):
        src = ms.material
        if not src: continue
        m = COLORS.get(src.name)
        if not m:
            m = flat('x_' + src.name, tuple(src.diffuse_color), 0.7); COLORS[src.name] = m
        o.material_slots[i].material = m

# join: one face mesh (morphs) + one body mesh
def join(names, out):
    bpy.ops.object.select_all(action='DESELECT')
    for n in names: newobjs[n].select_set(True)
    bpy.context.view_layer.objects.active = newobjs[names[0]]
    bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = out; o.data.name = out; return o
face = join(FACE, 'NovaFace'); body = join(BODY, 'NovaBody')
print('final verts face', len(face.data.vertices), 'body', len(body.data.vertices), 'keys', len(face.data.shape_keys.key_blocks))
bpy.ops.object.select_all(action='DESELECT')
for o in (arm, face, body): o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=False,
                          export_morph=True, export_morph_normal=False, export_skins=True, export_animations=False,
                          export_def_bones=False, export_yup=True, export_colors=False, export_image_format='JPEG', export_jpeg_quality=85)
print('EXPORTED', OUT)
