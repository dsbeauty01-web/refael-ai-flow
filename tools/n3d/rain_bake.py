# Run: blender-3.6 -b rain_rig.blend --python rain_bake.py -- out.glb
#   Rain rig v2 (Blender Studio, CC-BY 4.0): https://studio.blender.org/characters/rain/v2/ (needs its maps/ folder for textures)
# then: optimize_char.sh out.glb ../../public/n3d/rain.glb  (rig fix + sparse + webp + prune) and gltf-transform draco
# Bakes Rain's bone-driven face into TalkingHead morph targets (15 Oculus visemes + ARKit) from poses designed on her
# face controls (rain_poses.py), builds a Mixamo-named skeleton, makes her Nova (pink hair, purple top).
import bpy, re, sys, os, math, mathutils
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rain_poses import POSES, TONGUE, R
OUT = sys.argv[sys.argv.index('--')+1]
SUBF = int(os.environ.get('NOVA_SUB_FACE', '0')); SUBB = int(os.environ.get('NOVA_SUB_BODY', '0'))
rig = bpy.data.objects['RIG-rain']; scn = bpy.context.scene

FACE = ['GEO-rain_head', 'GEO-rain_gums_upper', 'GEO-rain_gums_lower', 'GEO-rain_tongue', 'GEO-rain_eyes',
        'GEO-rain_eye_cornea', 'GEO-rain_eye_dots', 'GEO-rain_eyebrows', 'GEO-rain_eyelashes']
BODY = ['GEO-rain_body', 'GEO-rain_hair_main', 'GEO-rain_hair_ponytail', 'GEO-rain_hair_strand', 'GEO-rain_hairband',
        'GEO-rain_top', 'GEO-rain_jeans', 'GEO-rain_shoes']
for n in FACE + BODY:
    o = bpy.data.objects[n]; o.hide_viewport = False; o.hide_set(False)
    for m in o.modifiers:
        if m.type == 'SUBSURF': m.levels = SUBF if n in FACE else SUBB
        if m.type == 'MIRROR': pass
for o in bpy.data.objects:
    if o.type in ('LATTICE',) : o.hide_viewport = False

def reset():
    for pb in rig.pose.bones:
        pb.location = (0, 0, 0); pb.rotation_quaternion = (1, 0, 0, 0); pb.rotation_euler = (0, 0, 0); pb.scale = (1, 1, 1)
def pose(name=None):
    reset()
    if name:
        for bn, t in POSES[name].items():
            pb = rig.pose.bones[bn]
            if 'loc' in t: pb.location = t['loc']
            if 'rot' in t:
                e = mathutils.Euler(t['rot'])
                if pb.rotation_mode == 'QUATERNION': pb.rotation_quaternion = e.to_quaternion()
                else: pb.rotation_euler = e
        if name in TONGUE:
            for b in ('BB-Tongue1', 'BB-Tongue2', 'BB-Tongue3'):
                if b in rig.pose.bones:
                    pb = rig.pose.bones[b]; pb.rotation_mode = 'XYZ'; pb.rotation_euler = (-TONGUE[name] * 0.5, 0, 0)
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); return dg
def coords(dg, n):
    o = bpy.data.objects[n].evaluated_get(dg); me = o.to_mesh(); k = len(me.vertices)
    co = [0.0] * (3 * k); me.vertices.foreach_get('co', co); o.to_mesh_clear(); return co

dg = pose()
rest = {n: coords(dg, n) for n in FACE}
newobjs = {}
for n in FACE + BODY:
    src = bpy.data.objects[n]
    me = bpy.data.meshes.new_from_object(src.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    o = bpy.data.objects.new(n.replace('GEO-', 'X-'), me); o.matrix_world = src.matrix_world.copy()
    for vg in src.vertex_groups: o.vertex_groups.new(name=vg.name)
    for pl in me.polygons: pl.use_smooth = True
    for ca in list(me.color_attributes): me.color_attributes.remove(ca)
    while len(me.uv_layers) > 1: me.uv_layers.remove(me.uv_layers[-1])
    scn.collection.objects.link(o); newobjs[n] = o
print('verts', {k: len(v.data.vertices) for k, v in newobjs.items()})

D = {}
for p in POSES:
    dg = pose(p); D[p] = {}
    for n in FACE:
        c = coords(dg, n); r = rest[n]
        D[p][n] = [a - b for a, b in zip(c, r)] if len(c) == len(r) else [0.0] * len(r)
    print('pose', p, 'max', round(max(max((abs(x) for x in D[p][n]), default=0) for n in FACE), 4))
pose()
# rule 8: teeth follow the skull and jaw only. Upper gums never move; lower gums and
# tongue keep only their share of the pure jaw-open motion (lip poses drag them forward
# otherwise). The tongue keeps its own motion on TH/DD/nn (tip shows).
JAWREF = 'jawOpen' if 'jawOpen' in D else 'aa'
for key in D:
    if 'GEO-rain_gums_upper' in D[key]: D[key]['GEO-rain_gums_upper'] = [0.0] * len(D[key]['GEO-rain_gums_upper'])
    for n in ('GEO-rain_gums_lower', 'GEO-rain_tongue'):
        if n not in D[key] or (n == 'GEO-rain_tongue' and key in TONGUE): continue
        a = D[JAWREF][n]; d = D[key][n]; aa = sum(x*x for x in a)
        k = max(0.0, min(1.0, sum(x*y for x, y in zip(a, d)) / aa)) if aa > 1e-12 else 0.0
        D[key][n] = [k * x for x in a]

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
    base = [0.0] * (3 * len(o.data.vertices)); o.data.vertices.foreach_get('co', base)
    if len(base) != len(rest[n]): print('LEN MISMATCH', n, len(base)//3, len(rest[n])//3)
    for kn in VIS + ARKIT:
        acc = list(base)
        for p, w in R.get(kn, []):
            d = D[p][n]
            if len(d) != len(acc): continue
            for i in range(len(acc)): acc[i] += w * d[i]
        sk = o.shape_key_add(name=kn, from_mix=False); sk.data.foreach_set('co', acc)

# ---------- humanoid armature (Mixamo/RPM names) ----------
B = {b.name: b for b in rig.data.bones}; MW = rig.matrix_world
def H(n): return MW @ B[n].head_local
def T(n): return MW @ B[n].tail_local
_hip = (H('DEF-Thigh1.L') + H('DEF-Thigh1.R')) / 2; _hip.z = min(_hip.z + 0.02, H('DEF-Spine1').z - 0.03)
SK = {'Hips': (_hip, H('DEF-Spine1'), None), 'Spine': (H('DEF-Spine1'), T('DEF-Spine1'), 'Hips'),
      'Spine1': (H('DEF-Spine2'), T('DEF-Spine2'), 'Spine'), 'Spine2': (H('DEF-Spine3'), T('DEF-Spine3'), 'Spine1'),
      'Neck': (H('DEF-Neck'), T('DEF-Neck'), 'Spine2'), 'Head': (H('DEF-Head'), T('DEF-Head'), 'Neck'),
      'HeadTop_End': (T('DEF-Head'), T('DEF-Head') + mathutils.Vector((0, 0, 0.05)), 'Head')}
for s, S in (('L', 'Left'), ('R', 'Right')):
    SK[S+'Eye'] = (H('DEF-Eye.'+s), T('DEF-Eye.'+s), 'Head')
    SK[S+'Shoulder'] = (H('DEF-Clavicle.'+s), T('DEF-Clavicle.'+s), 'Spine2')
    SK[S+'Arm'] = (H('DEF-Upperarm1.'+s), T('DEF-Upperarm2.'+s), S+'Shoulder')
    SK[S+'ForeArm'] = (H('DEF-Forearm1.'+s), T('DEF-Forearm2.'+s), S+'Arm')
    SK[S+'Hand'] = (H('DEF-Hand.'+s), T('DEF-Hand.'+s), S+'ForeArm')
    for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
        names = [f'DEF-{f}{k}.{s}' for k in (1, 2, 3, 4) if f'DEF-{f}{k}.{s}' in B]
        for k, bn in enumerate(names[:3], 1):
            SK[f'{S}Hand{f}{k}'] = (H(bn), T(bn), f'{S}Hand' if k == 1 else f'{S}Hand{f}{k-1}')
        if names:
            last = names[-1] if len(names) > 3 else names[-1]
            SK[f'{S}Hand{f}4'] = (T(last), T(last) + (T(last) - H(last)) * 0.6, f'{S}Hand{f}{min(3, len(names))}')
    SK[S+'UpLeg'] = (H('DEF-Thigh1.'+s), T('DEF-Thigh2.'+s), 'Hips')
    SK[S+'Leg'] = (H('DEF-Shin1.'+s), T('DEF-Shin2.'+s), S+'UpLeg')
    SK[S+'Foot'] = (H('DEF-Foot.'+s), T('DEF-Foot.'+s), S+'Leg')
    SK[S+'ToeBase'] = (H('DEF-Toe.'+s), T('DEF-Toe.'+s), S+'Foot')
    SK[S+'Toe_End'] = (T('DEF-Toe.'+s), T('DEF-Toe.'+s) + (T('DEF-Toe.'+s) - H('DEF-Toe.'+s)) * 0.5, S+'ToeBase')

def target(g):
    m = re.match(r'DEF-(?:COR-)?(?:HLP-)?(.+?)(?:\.([LR]))?(?:\.\d+)?$', g)
    if not m: return None
    b, s = m.group(1), m.group(2); S = {'L': 'Left', 'R': 'Right'}.get(s, '')
    if b.startswith('EyeDot') or b == 'Eye': return S + 'Eye'
    fm = re.match(r'(Thumb|Index|Middle|Ring|Pinky)_?(\d)', b)
    if fm: k = min(3, int(fm.group(2))); return f'{S}Hand{fm.group(1)}{k}'
    if b.startswith('Hand'): return S + 'Hand'
    if b.startswith('Clavicle'): return S + 'Shoulder'
    if b.startswith('Upperarm'): return S + 'Arm'
    if b.startswith('Forearm') or b.startswith('Elbow'): return S + 'ForeArm'
    if b.startswith('Thigh'): return S + 'UpLeg'
    if b.startswith('Shin'): return S + 'Leg'
    if b == 'Foot': return S + 'Foot'
    if b == 'Toe': return S + 'ToeBase'
    if b in ('Pelvis',): return 'Hips'
    if b == 'Spine1': return 'Spine'
    if b == 'Spine2': return 'Spine1'
    if b.startswith('Spine3') or b.startswith('Scarf'): return 'Spine2'
    if b == 'Neck': return 'Neck'
    return 'Head'   # face, hair, ponytail: the face moves by morph targets

arm_d = bpy.data.armatures.new('Armature'); arm = bpy.data.objects.new('Armature', arm_d)
scn.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT'); eb = {}
for name, (h, t, p) in SK.items():
    e = arm_d.edit_bones.new(name); e.head = h; e.tail = t if (t - h).length > 1e-4 else h + mathutils.Vector((0, 0, 0.02)); eb[name] = e
for name, (h, t, p) in SK.items():
    if p: eb[name].parent = eb[p]
bpy.ops.object.mode_set(mode='OBJECT')

for n, o in newobjs.items():
    me = o.data; names = [vg.name for vg in o.vertex_groups]; acc = [dict() for _ in me.vertices]
    for v in me.vertices:
        a = acc[v.index]
        for g in v.groups:
            if g.weight <= 0 or g.group >= len(names): continue
            t = target(names[g.group])
            if t: a[t] = a.get(t, 0) + g.weight
    for vg in list(o.vertex_groups): o.vertex_groups.remove(vg)
    groups = {}
    for i, a in enumerate(acc):
        if n in ('GEO-rain_eyes', 'GEO-rain_eye_cornea', 'GEO-rain_eye_dots'):
            x = (o.matrix_world @ me.vertices[i].co).x; a = {('LeftEye' if x > 0 else 'RightEye'): 1.0}
        if not a: a = {'Head' if n in FACE else 'Hips': 1.0}
        s = sum(a.values())
        for t, w in sorted(a.items(), key=lambda kv: -kv[1])[:4]:
            if t not in groups: groups[t] = o.vertex_groups.new(name=t)
            groups[t].add([i], w / s, 'REPLACE')
    o.parent = arm; o.matrix_parent_inverse = arm.matrix_world.inverted()
    md = o.modifiers.new('Armature', 'ARMATURE'); md.object = arm

# ---------- materials: flat stylized colours, Nova pink hair + purple top ----------
MAPS = os.path.join(os.path.dirname(bpy.data.filepath), 'maps')
def img(fn):
    p = os.path.join(MAPS, fn)
    return bpy.data.images.load(p) if os.path.exists(p) else None
def flat(name, rgba, rough=0.7, image=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value = rgba; bs.inputs['Roughness'].default_value = rough; bs.inputs['Specular'].default_value = 0.25
    if image:
        tx = m.node_tree.nodes.new('ShaderNodeTexImage'); tx.image = image
        m.node_tree.links.new(tx.outputs['Color'], bs.inputs['Base Color'])
    return m
PINK = (0.92, 0.34, 0.58, 1); PURPLE = (0.42, 0.22, 0.85, 1)
SKIN = (0.86, 0.6, 0.47, 1)
head_img = img('TEX-rain_head_diffuse.png')
def pick(objname, src):
    sn = (src.name if src else '').lower(); on = objname.lower()
    if 'hairband' in on: return flat('nova_hairband', (1.0, 0.85, 0.25, 1), 0.6)
    if 'hair' in on: return flat('nova_hair', PINK, 0.55)
    if 'eyebrow' in on: return flat('nova_brows', (0.55, 0.22, 0.36, 1), 0.8)
    if 'eyelash' in on: return flat('nova_lash', (0.12, 0.06, 0.08, 1), 0.8)
    if 'eye_dots' in on: return flat('nova_highlight', (1, 1, 1, 1), 0.1)
    if 'cornea' in on: return None
    if 'eyes' in on: return flat('nova_eye', (1, 1, 1, 1), 0.2, img('TEX-rain_eyes_diffuse.png'))
    if 'tongue' in on: return flat('nova_tongue', (0.85, 0.3, 0.35, 1), 0.4)
    if 'gums' in on: return flat('nova_teeth', (0.97, 0.95, 0.92, 1), 0.3) if ('teeth' in sn or 'tooth' in sn) else flat('nova_gums', (0.8, 0.35, 0.38, 1), 0.5)
    if 'head' in on:
        # flat skin: the texture's UV layer did not survive the export (head rendered black)
        return flat('nova_mouth', (0.45, 0.12, 0.16, 1), 0.7) if any(w in sn for w in ('mouth', 'inner', 'throat')) else flat('nova_skin', SKIN, 0.6)
    if 'top' in on: return flat('nova_top', PURPLE, 0.8)
    if 'jeans' in on: return flat('nova_jeans', (0.18, 0.18, 0.24, 1), 0.85)
    if 'shoes' in on: return flat('nova_shoes', (0.97, 0.75, 0.85, 1), 0.6)
    if 'body' in on: return flat('nova_skin', SKIN, 0.6)
    return flat('x_' + (src.name if src else on), tuple(src.diffuse_color) if src else (0.8, 0.8, 0.8, 1), 0.7)
for n, o in newobjs.items():
    if 'cornea' in n:
        continue
    for i, ms in enumerate(o.material_slots):
        m = pick(n, ms.material)
        if m: o.material_slots[i].material = m
# the clear cornea is a glass shell: drop it (three.js would draw it opaque)
bpy.data.objects.remove(newobjs.pop('GEO-rain_eye_cornea'))
FACE = [n for n in FACE if n in newobjs]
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
