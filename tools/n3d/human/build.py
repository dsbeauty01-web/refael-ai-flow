# Human Nova: MPFB (MakeHuman) girl -> phone-size GLB with 15 visemes + ARKit face shapes. Runs headless: bpy 5.3.1 + MPFB 2.0.18.
# usage: PYTHONPATH=<bpy dir> BLENDER_USER_RESOURCES=<dir with the MPFB extension and asset packs> python3.13 build.py <out dir>
import os, sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'common.py')).read())
import numpy as np, bmesh, math
from mathutils import Matrix, Quaternion, kdtree
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[-1]; os.makedirs(OUT, exist_ok=True)
MT = os.path.join(os.path.dirname(mp.__file__), 'data', 'targets')
S = bpy.context.scene

# ---------- 1. the girl ----------
m = TargetService.get_default_macro_info_dict()
m.update(gender=0.0, age=0.235, muscle=0.4, weight=0.45, proportions=0.7, height=0.5, cupsize=0.0, firmness=0.5)
m['race'] = dict(asian=0.25, caucasian=0.55, african=0.2)
bm = HumanService.create_human(macro_detail_dict=m)
def tg(name, w):
    sec = name.split('-')[0]; sec = name.split('-')[1] if sec in 'lr' else sec; sec = {'eye': 'eyes', 'eyebrows': 'eyebrows'}.get(sec, sec)
    p = os.path.join(MT, sec, name + '.target.gz'); assert os.path.exists(p), p
    TargetService.load_target(bm, p, weight=w, name=name); k = bm.data.shape_keys.key_blocks[name]; k.slider_max = 2; k.value = w
for n, w in (('head-round', .35), ('head-age-decr', .4), ('forehead-scale-vert-decr', .8), ('head-scale-horiz-incr', .6), ('head-scale-vert-incr', .3), ('head-scale-depth-incr', .5),
             ('l-eye-scale-incr', 1.4), ('r-eye-scale-incr', 1.4), ('l-eye-height2-incr', .6), ('r-eye-height2-incr', .6),
             ('nose-scale-horiz-decr', .7), ('nose-scale-vert-decr', .5), ('nose-scale-depth-decr', .6), ('nose-point-up', .5),
             ('chin-width-decr', .7), ('l-cheek-volume-incr', .3), ('r-cheek-volume-incr', .3), ('mouth-scale-horiz-decr', .1), ('mouth-angles-up', .7),
             ('mouth-upperlip-volume-incr', .3), ('mouth-lowerlip-volume-incr', .3),
             ('neck-scale-horiz-decr', .5), ('neck-scale-depth-decr', .4)):
    tg(n, w)
rig = HumanService.add_custom_rig(bm, 'custom.talkinghead')
HumanService.set_character_skin(os.path.join(UD, 'skins/young_caucasian_female/young_caucasian_female.mhmat'), bm, skin_type='GAMEENGINE', material_instances=False)
A = {}
for key, typ, f in (('eyes', 'Eyes', 'eyes/low-poly/low-poly.mhclo'), ('brows', 'Eyebrows', 'eyebrows/eyebrow001/eyebrow001.mhclo'), ('lashes', 'Eyelashes', 'eyelashes/eyelashes01/eyelashes01.mhclo'),
                    ('teeth', 'Teeth', 'teeth/teeth_base/teeth_base.mhclo'), ('tongue', 'Tongue', 'tongue/tongue01/tongue01.mhclo'), ('hair', 'Hair', 'hair/ponytail01/ponytail01.mhclo'),
                    ('hoodie', 'Clothes', 'clothes/elvs_hooded_sweat_jacket1/elvs_hooded_sweat_jacket1.mhclo'), ('shoes', 'Clothes', 'clothes/shoes06/shoes06.mhclo')):
    A[key] = HumanService.add_mhclo_asset(os.path.join(UD, f), bm, asset_type=typ, subdiv_levels=0, material_type='GAMEENGINE')
    print('ADD', key, len(A[key].data.vertices), len(A[key].data.polygons))

# ---------- 2. face shapes (CC0 packs visemes02 + faceunits01), carried over to teeth, tongue, brows, lashes, eyes ----------
TargetService.bake_targets(bm)
FaceService.load_targets(bm, load_microsoft_visemes=False, load_meta_visemes=True, load_arkit_faceunits=True)
FaceService.interpolate_targets(bm)
ExportService.bake_modifiers_remove_helpers(bm, bake_masks=True, bake_subdiv=False, remove_helpers=True, also_proxy=True)
for o in [bm] + list(A.values()):
    for md in list(o.modifiers):
        if md.type != 'ARMATURE': print('drop modifier', o.name, md.type); o.modifiers.remove(md)
for k in ('hair', 'hoodie', 'shoes'):
    if A[k].data.shape_keys: A[k].shape_key_clear()
print('KEYS', {o.name: (len(o.data.shape_keys.key_blocks) if o.data.shape_keys else 0) for o in [bm] + list(A.values())})
print('BM keys', [k.name for k in bm.data.shape_keys.key_blocks])
# the tongue sits a little back and down, so an open mouth shows a dark mouth and teeth, not a tongue tip
for k in A['tongue'].data.shape_keys.key_blocks:
    for pt in k.data: pt.co.y += .006; pt.co.z -= .003
for v in A['tongue'].data.vertices: v.co.y += .006; v.co.z -= .003

# hoodie is heavy: halve it
def select(o):
    if bpy.context.object and bpy.context.object.mode != 'OBJECT': bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
d = A['hoodie'].modifiers.new('dec', 'DECIMATE'); d.ratio = .42; select(A['hoodie'])
bpy.ops.object.modifier_move_to_index(modifier='dec', index=0); bpy.ops.object.modifier_apply(modifier='dec')
print('hoodie now', len(A['hoodie'].data.polygons))

# ---------- 3. scarf (made here) ----------
bpy.context.view_layer.update()
RW = rig.matrix_world
def bh(n): return RW @ rig.data.bones[n].head_local
def bt(n): return RW @ rig.data.bones[n].tail_local
neck0, neck1 = bh('Neck'), bh('Head'); nc = neck0.lerp(neck1, .30)
W = bm.matrix_world; vs = [W @ v.co for v in bm.data.vertices]; ring = [v for v in vs if abs(v.z - nc.z) < .012 and abs(v.x) < .2]
nr = float(np.median([math.hypot(v.x - nc.x, v.y - nc.y) for v in ring])) * 1.06; print('neck radius', nr, 'at', nc[:]); nc = neck0.lerp(neck1, .10)
sm = bpy.data.meshes.new('scarf'); b = bmesh.new()
bmesh.ops.create_uvsphere(b, u_segments=4, v_segments=4, radius=.001)  # placeholder so uv layer exists
b.clear(); uvl = b.loops.layers.uv.new('UVMap')
NU, NV = 28, 10; R0 = nr * 1.22; r1 = .030
def tor(i, j, wob=1):
    a = 2 * math.pi * i / NU; c = 2 * math.pi * j / NV
    rr = R0 * (1 + .06 * math.sin(3 * a + .5)) ; h = r1 * (1.0 + .18 * math.sin(2 * a + 1))
    x = (rr + r1 * .50 * math.cos(c)) * math.sin(a); y = -(rr * 1.04 + r1 * .50 * math.cos(c)) * math.cos(a); z = h * 1.15 * math.sin(c) + .016 * math.cos(a) + .006 * math.sin(5 * a)
    return Vector((nc.x + x, nc.y + .012 + y, nc.z - .006 + z + .010 * math.sin(a * 2)))
V = [[b.verts.new(tor(i, j)) for j in range(NV)] for i in range(NU)]
for i in range(NU):
    for j in range(NV):
        f = b.faces.new((V[i][j], V[(i + 1) % NU][j], V[(i + 1) % NU][(j + 1) % NV], V[i][(j + 1) % NV]))
        for l, (u, v) in zip(f.loops, ((i / NU, j / NV), ((i + 1) / NU, j / NV), ((i + 1) / NU, (j + 1) / NV), (i / NU, (j + 1) / NV))): l[uvl].uv = (u * 4 % 1 if False else u, v)
# the hanging end: a soft flat band from the knot down the chest
fr = tor(1.5, 0); L = .13; NS = 7; wv = .026
T = []
for s in range(NS + 1):
    t = s / NS; cx = fr.x + .012 + .018 * t; cz = fr.z - .01 - L * t; cy = fr.y - .020 - .006 * math.sin(t * 3.14) + .012 * t; w2 = wv * (1 + .25 * t)
    T.append([b.verts.new((cx - w2, cy + .002, cz)), b.verts.new((cx - w2 * .5, cy - .006, cz)), b.verts.new((cx + w2 * .5, cy - .006, cz)), b.verts.new((cx + w2, cy + .002, cz)), b.verts.new((cx, cy + .008, cz))])
for s in range(NS):
    for q in range(5):
        f = b.faces.new((T[s][q], T[s + 1][q], T[s + 1][(q + 1) % 5], T[s][(q + 1) % 5]))
        for l, (u, v) in zip(f.loops, ((q / 5, s / NS), (q / 5, (s + 1) / NS), ((q + 1) / 5, (s + 1) / NS), ((q + 1) / 5, s / NS))): l[uvl].uv = (u, v)
b.faces.new(T[NS][::-1])
bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(sm); b.free()
for p in sm.polygons: p.use_smooth = True
scarf = bpy.data.objects.new('scarf', sm); S.collection.objects.link(scarf); scarf.parent = rig
for n in ('Neck', 'Spine2'): scarf.vertex_groups.new(name=n)
for v in sm.vertices:
    z = v.co.z; wn = min(1, max(0, (z - (nc.z - .035)) / .05)) * .55
    scarf.vertex_groups['Neck'].add([v.index], wn, 'REPLACE'); scarf.vertex_groups['Spine2'].add([v.index], 1 - wn, 'REPLACE')
scarf.modifiers.new('Armature', 'ARMATURE').object = rig
A['scarf'] = scarf


# ---------- 3b. chunky fringe and a high ponytail (made here), on top of the MakeHuman hair ----------
from mathutils.bvhtree import BVHTree
dg = bpy.context.evaluated_depsgraph_get(); bv = BVHTree.FromObject(bm, dg)
hv = [v for v in vs if v.z > bh('Head').z + .05]; HC = Vector((0, sum(v.y for v in hv) / len(hv), (max(v.z for v in hv) + bh('Head').z + .05) / 2)); print('head centre', HC[:], 'top', max(v.z for v in hv))
def skull(az, el, out=.0):
    """a point on the head: az 0 = front, + = her left; el = up from level, degrees; out = metres off the skin"""
    a, e = math.radians(az), math.radians(el); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    hit = bv.ray_cast(HC + d * .5, -d)[0]; return (hit if hit else HC + d * .1) + d * out
def lock(b, pts, rad, flat=.45, sides=6, v0=0, v1=1, ucol=(0, 1)):
    """a tapered curved strand along pts; rad = radius at each point; flat = thickness against width"""
    rings = []; n = len(pts)
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized(); o = (p - HC).normalized(); side = t.cross(o).normalized(); o = side.cross(t).normalized()
        rings.append([b.verts.new(p + side * (rad[i] * math.cos(2 * math.pi * k / sides)) + o * (rad[i] * flat * math.sin(2 * math.pi * k / sides))) for k in range(sides)])
    uvl = b.loops.layers.uv.verify()
    for i in range(n - 1):
        for k in range(sides):
            f = b.faces.new((rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k])); u0 = ucol[0] + (ucol[1] - ucol[0]) * k / sides; u1 = ucol[0] + (ucol[1] - ucol[0]) * (k + 1) / sides; a0 = v0 + (v1 - v0) * i / (n - 1); a1 = v0 + (v1 - v0) * (i + 1) / (n - 1)
            for l, uv in zip(f.loops, ((u0, a0), (u1, a0), (u1, a1), (u0, a1))): l[uvl].uv = uv
    for ring, rev in ((rings[0], True), (rings[-1], False)):
        f = b.faces.new(ring[::-1] if rev else ring)
        for l in f.loops: l[uvl].uv = (sum(ucol) / 2, v0 if rev else v1)
    return rings
def bez(P, n):
    out = []
    for i in range(n):
        t = i / (n - 1); Q = [p.copy() for p in P]
        while len(Q) > 1: Q = [Q[j].lerp(Q[j + 1], t) for j in range(len(Q) - 1)]
        out.append(Q[0])
    return out
b = bmesh.new(); eye_el = math.degrees(math.asin(max(-1, min(1, (bh('LeftEye').z - HC.z) / .09)))); print('eye elevation', eye_el)
# fringe: locks from the top front, swept to her right, ending above the brows
FR = [(-52, 30, 6, .9), (-36, 24, 2, 1.0), (-20, 22, -6, 1.1), (-4, 22, -14, 1.15), (12, 24, -22, 1.1), (27, 28, -30, 1.0), (42, 34, -40, .9), (56, 40, -52, .8)]
for j, (az1, el1, az0, k) in enumerate(FR):
    P = [skull(az0 * .5, 80, .010), skull((az0 + az1) / 2 * .8, 62, .020), skull(az1 * .95, (el1 + 55) / 2, .018), skull(az1, el1, .011)]
    pts = bez(P, 8); lock(b, pts, [.016 * k * (1 - .0 * i) * (1.15 - (i / 7) ** 2 * .95) for i in range(8)], .42, 6, 0, 1, (0, .5) if j % 2 else (.5, 1))
# side locks in front of the ears
for sx in (-1, 1):
    P = [skull(sx * 50, 62, .012), skull(sx * 68, 40, .017), skull(sx * 74, 12, .016), skull(sx * 70, -22, .012)]
    lock(b, bez(P, 8), [.014 * (1.1 - (i / 7) ** 2 * .9) for i in range(8)], .45, 6, 0, 1, (0, .5))
nfr = len(b.verts)
# ponytail: from the crown, up and back, then down
S0 = skull(180, 58, -.004); up = Vector((0, 0, 1)); bk = Vector((0, 1, 0))
P = [S0, S0 + bk * .035 + up * .050, S0 + bk * .105 + up * .060, S0 + bk * .150 - up * .010, S0 + bk * .150 - up * .110, S0 + bk * .118 - up * .200]
tp = bez(P, 12); trad = [.017, .020, .027, .033, .036, .036, .034, .031, .026, .020, .013, .005]
lock(b, tp, trad, .80, 10, 0, 1, (0, 1))
ntail = len(b.verts)
# the hair tie
tie = bez(P, 12)[1]; tdir = (tp[2] - tp[0]).normalized(); ta = tdir.orthogonal().normalized(); tb = tdir.cross(ta)
ring = [[b.verts.new(tie + (ta * math.cos(2 * math.pi * i / 10) + tb * math.sin(2 * math.pi * i / 10)) * (.026 + .007 * math.cos(2 * math.pi * k / 6)) + tdir * .007 * math.sin(2 * math.pi * k / 6)) for k in range(6)] for i in range(10)]
uvl = b.loops.layers.uv.verify()
for i in range(10):
    for k in range(6):
        f = b.faces.new((ring[i][k], ring[(i + 1) % 10][k], ring[(i + 1) % 10][(k + 1) % 6], ring[i][(k + 1) % 6]))
        for l in f.loops: l[uvl].uv = (2.5, .5)     # marks the tie: mapped to the scarf colour below
bmesh.ops.recalc_face_normals(b, faces=b.faces); hm = bpy.data.meshes.new('fringe'); b.to_mesh(hm); b.free()
for p in hm.polygons: p.use_smooth = True
hm.uv_layers[0].name = bm.data.uv_layers.active.name
fringe = bpy.data.objects.new('fringe', hm); S.collection.objects.link(fringe); fringe.parent = rig
# the MakeHuman hair keeps its scalp part; its own flat tail goes (the new ponytail takes its place)
ho_ = A['hair']; sk_kd = kdtree.KDTree(len(vs))
for i, v in enumerate(vs): sk_kd.insert(v, i)
sk_kd.balance(); bmh = bmesh.new(); bmh.from_mesh(ho_.data); far = [v for v in bmh.verts if sk_kd.find(ho_.matrix_world @ v.co)[2] > .028]
print('hair verts cut', len(far), 'of', len(bmh.verts)); bmesh.ops.delete(bmh, geom=far, context='VERTS'); bmh.to_mesh(ho_.data); bmh.free()
# three tail bones (the add-on lets them swing)
select(rig); bpy.ops.object.mode_set(mode='EDIT'); eb = rig.data.edit_bones; RI = RW.inverted(); cut = [tp[1], tp[5], tp[8], tp[11]]; prev = eb['Head']
for i in range(3):
    nb = eb.new('Tail%d' % (i + 1)); nb.head = RI @ cut[i]; nb.tail = RI @ cut[i + 1]; nb.parent = prev; nb.use_connect = False; nb.use_deform = True; prev = nb
bpy.ops.object.mode_set(mode='OBJECT'); bpy.context.view_layer.update()
for n in ('Head', 'Tail1', 'Tail2', 'Tail3'): fringe.vertex_groups.new(name=n)
for v in hm.vertices:
    if v.index < nfr or v.index >= ntail: fringe.vertex_groups['Head' if v.index < nfr else 'Tail1'].add([v.index], 1, 'REPLACE'); continue
    r = (v.index - nfr) // 10; r = min(r, 11); t = r / 11 * 3.0      # ring index along the tail -> bone
    if r <= 1: fringe.vertex_groups['Head'].add([v.index], 1 - r * .5, 'REPLACE'); fringe.vertex_groups['Tail1'].add([v.index], r * .5, 'REPLACE'); continue
    seg = [(1, 5), (5, 8), (8, 11)]; w = {}
    for bi, (a, c) in enumerate(seg):
        if a <= r <= c: w['Tail%d' % (bi + 1)] = 1
    if r in (5, 8): w = {'Tail%d' % (1 if r == 5 else 2): .5, 'Tail%d' % (2 if r == 5 else 3): .5}
    for n, x in w.items(): fringe.vertex_groups[n].add([v.index], x, 'REPLACE')
fringe.modifiers.new('Armature', 'ARMATURE').object = rig; A['fringe'] = fringe

# ---------- 4. T-pose as the rest pose (the game's moves are stored against a T-pose), keeping every face shape ----------
bpy.context.view_layer.update()
select(rig); bpy.ops.object.mode_set(mode='POSE')
def swing(name, child, target):
    pb = rig.pose.bones[name]; bpy.context.view_layer.update()
    a = (RW @ pb.matrix).translation; c = (RW @ rig.pose.bones[child].matrix).translation; d = (c - a).normalized()
    q = d.rotation_difference(Vector(target).normalized()); Rm = Matrix.Translation(a) @ q.to_matrix().to_4x4() @ Matrix.Translation(-a)
    pb.matrix = RW.inverted() @ Rm @ RW @ pb.matrix; bpy.context.view_layer.update()
def twist(name, axis, ang):
    pb = rig.pose.bones[name]; bpy.context.view_layer.update(); a = (RW @ pb.matrix).translation
    Rm = Matrix.Translation(a) @ Quaternion(Vector(axis), ang).to_matrix().to_4x4() @ Matrix.Translation(-a); pb.matrix = RW.inverted() @ Rm @ RW @ pb.matrix; bpy.context.view_layer.update()
for sd, sx in (('Left', 1), ('Right', -1)):
    swing(sd + 'Arm', sd + 'ForeArm', (sx, 0, 0)); swing(sd + 'ForeArm', sd + 'Hand', (sx, 0, 0)); swing(sd + 'Hand', sd + 'HandMiddle1', (sx, 0, 0))
    # palm down: the thumb root must sit on the front side (-Y)
    bpy.context.view_layer.update(); h = (RW @ rig.pose.bones[sd + 'Hand'].matrix).translation; mid = (RW @ rig.pose.bones[sd + 'HandMiddle1'].matrix).translation; idx = (RW @ rig.pose.bones[sd + 'HandIndex1'].matrix).translation; pk = (RW @ rig.pose.bones[sd + 'HandPinky1'].matrix).translation
    acr = idx - pk; ang = math.atan2(acr.z, -acr.y)   # knuckle line index-pinky should be level, index in front
    print(sd, 'hand roll (deg)', round(math.degrees(ang), 1))
    twist(sd + 'ForeArm', (1, 0, 0), -ang * .5); twist(sd + 'Hand', (1, 0, 0), -ang * .5)
    for fg in ('Index', 'Middle', 'Ring', 'Pinky'):
        for i in (1, 2, 3): swing(sd + 'Hand' + fg + str(i), sd + 'Hand' + fg + str(i + 1), (sx, 0, 0))
    swing(sd + 'UpLeg', sd + 'Leg', (0, 0, -1)); swing(sd + 'Leg', sd + 'Foot', (0, 0, -1))
bpy.ops.object.mode_set(mode='OBJECT'); bpy.context.view_layer.update()
def eval_co(o):
    dg = bpy.context.evaluated_depsgraph_get(); me = o.evaluated_get(dg).to_mesh(); co = np.empty(len(me.vertices) * 3, dtype=np.float32); me.vertices.foreach_get('co', co); o.evaluated_get(dg).to_mesh_clear(); return co
for o in [bm] + list(A.values()):
    assert [md.type for md in o.modifiers] == ['ARMATURE'], (o.name, [md.type for md in o.modifiers])
    if o.data.shape_keys:
        ks = o.data.shape_keys.key_blocks; o.show_only_shape_key = False
        for k in ks: k.value = 0
        res = {}
        for k in ks:
            if k != ks[0]: k.value = 1
            bpy.context.view_layer.update(); res[k.name] = eval_co(o); k.value = 0
        assert len(res[ks[0].name]) == len(o.data.vertices) * 3
        for k in ks: k.data.foreach_set('co', res[k.name])
        o.data.vertices.foreach_set('co', res[ks[0].name])
    else:
        co = eval_co(o); assert len(co) == len(o.data.vertices) * 3; o.data.vertices.foreach_set('co', co)
    o.data.update()
select(rig); bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.select_all(action='SELECT'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
bpy.context.view_layer.update()

# ---------- 5. size: hips at the height of today's Nova ----------
hip = bh('Hips').z; SC = .66 / hip; print('hips', hip, 'scale', SC)
rig.scale = (SC, SC, SC); bpy.context.view_layer.update()
for o in [bm] + list(A.values()):
    select(o); bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
for o in [rig, bm] + list(A.values()):
    select(o); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in [bm] + list(A.values()): o.parent = rig
bpy.context.view_layer.update(); RW = rig.matrix_world
print('after scale: hips', bh('Hips')[:], 'head', bh('Head')[:], 'height', max((bm.matrix_world @ v.co).z for v in bm.data.vertices))

# ---------- 6. textures: three 1024 pictures ----------
def src(o):
    for n in o.material_slots[0].material.node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image: return bpy.path.abspath(n.image.filepath)
def ramp(im, lo, hi, gamma=1.0, lo_p=2, hi_p=98):
    g = np.asarray(im.convert('L'), dtype=np.float32) / 255; a, b_ = np.percentile(g, lo_p), np.percentile(g, hi_p); g = np.clip((g - a) / max(1e-4, b_ - a), 0, 1) ** gamma
    out = np.array(lo, dtype=np.float32) + (np.array(hi, dtype=np.float32) - np.array(lo, dtype=np.float32)) * g[..., None]; return Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8), 'RGB')
# cloth atlas: tile = (x, y, w, h) in pixels from the top left
TC = dict(hoodie=(0, 0, 640, 640), shoes=(640, 0, 384, 384), eyes=(640, 384, 384, 384), teeth=(0, 640, 384, 384), tongue=(384, 640, 256, 256), scarf=(640, 768, 384, 128), legs=(640, 896, 128, 128), cap=(768, 896, 128, 128), lock=(896, 896, 128, 128))
TH = dict(hair=(0, 0, 1024, 768), brows=(0, 768, 512, 256), lashes=(512, 768, 512, 256))
cloth = Image.new('RGB', (1024, 1024), (90, 60, 120)); hairs = Image.new('RGBA', (1024, 1024), (240, 130, 180, 0))
def put(dst, im, t): dst.paste(im.resize((t[2], t[3]), Image.LANCZOS), (t[0], t[1]))
# hoodie: purple from the cloth's own light and dark
ho = Image.open(src(A['hoodie'])).convert('RGB'); hg = np.asarray(ho.convert('L'), dtype=np.float32) / 255; hg = np.where(hg > .6, .25, hg)   # the white background of the picture is not cloth
put(cloth, ramp(Image.fromarray((hg * 255).astype(np.uint8)), (.40, .22, .66), (.80, .60, 1.0), .75), TC['hoodie'])
# shoes: maker's mark and label painted out, then white and pink
sh = Image.open(src(A['shoes'])).convert('RGB'); dr = ImageDraw.Draw(sh)
dr.rectangle((440, 790, 560, 870), fill=sh.getpixel((600, 840))); dr.rectangle((450, 380, 590, 470), fill=sh.getpixel((330, 400)))
sh = sh.filter(ImageFilter.GaussianBlur(2)); sa = np.asarray(sh, dtype=np.float32) / 255; lum = sa.mean(-1); blue = (sa[..., 2] - sa[..., 0]) > .08
o_ = np.where(blue[..., None], np.array((.95, .40, .65)) * (.55 + lum[..., None] * 1.6), np.clip(sa * 1.15 + .08, 0, 1)); o_[lum < .06] = (.16, .12, .2)
put(cloth, Image.fromarray((np.clip(o_, 0, 1) * 255).astype(np.uint8)), TC['shoes'])
# eyes: bigger iris and pupil, a catch light
ey = Image.open(src(A['eyes'])).convert('RGB'); E = ey.copy(); ea = np.asarray(ey, dtype=np.float32); red = (ea[..., 0] - ea[..., 2]) > 60; ys, xs = np.nonzero(red)
left = xs < 512
for sel in (left, ~left):
    cx, cy = xs[sel].mean(), ys[sel].mean(); r = math.sqrt(sel.sum() / math.pi); print('iris', cx, cy, r)
    k = 1.30; box = (int(cx - r * 1.15), int(cy - r * 1.15), int(cx + r * 1.15), int(cy + r * 1.15)); ir = ey.crop(box); ir = ir.resize((int(ir.width * k), int(ir.height * k)), Image.LANCZOS)
    ia = np.asarray(ir, dtype=np.float32) / 255; g = ia.mean(-1, keepdims=True); yy, xx = np.mgrid[0:ir.height, 0:ir.width]; rad = np.hypot(xx - ir.width / 2, yy - ir.height / 2) / (r * k)
    col = np.where(rad[..., None] < .42, np.array((.03, .02, .03)), np.array((.62, .38, .20)) * (.5 + g * 1.9) * (1.12 - .45 * rad[..., None]))   # warm brown, dark rim
    col = np.where((rad[..., None] > .93) & (rad[..., None] < 1.04), col * .45, col); ir2 = Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8))
    mk = Image.fromarray((np.clip((1.04 - rad) * 30, 0, 1) * 255).astype(np.uint8)); E.paste(ir2, (int(cx - ir.width / 2), int(cy - ir.height / 2)), mk)
    d2 = ImageDraw.Draw(E); d2.ellipse((cx - r * .50, cy - r * .62, cx - r * .12, cy - r * .24), fill=(255, 255, 255)); d2.ellipse((cx + r * .22, cy + r * .28, cx + r * .38, cy + r * .44), fill=(235, 235, 240))
E = Image.fromarray(np.clip(np.asarray(E, dtype=np.float32) * 1.06 + 6, 0, 255).astype(np.uint8)); put(cloth, E, TC['eyes'])
put(cloth, Image.open(src(A['teeth'])).convert('RGB'), TC['teeth']); tg_ = np.asarray(Image.open(src(A['tongue'])).convert('RGB'), dtype=np.float32) * np.array((.42, .27, .30)); put(cloth, Image.fromarray(tg_.astype(np.uint8)), TC['tongue'])
sc = Image.new('RGB', (384, 128), (255, 205, 50)); d3 = ImageDraw.Draw(sc)
for x in range(0, 384, 6): d3.line((x, 0, x, 128), fill=(238, 180, 30), width=2)
for y in range(0, 128, 32): d3.line((0, y, 384, y), fill=(250, 190, 40), width=1)
cloth.paste(sc, TC['scarf'][:2]); lg = Image.new('RGB', (128, 128), (52, 40, 92)); cloth.paste(lg, TC['legs'][:2]); cloth.paste(Image.new('RGB', (128, 128), (214, 84, 150)), TC['cap'][:2])
lk = np.zeros((128, 128, 3), dtype=np.float32); yy, xx = np.mgrid[0:128, 0:128]; tt = yy / 127.0; rng = np.random.default_rng(3); streak = np.repeat(rng.random(43), 3)[:128][None, :] * .10 - .05
for c_, (a_, b_) in enumerate(((.80, .99), (.28, .58), (.55, .80))): lk[..., c_] = a_ + (b_ - a_) * (tt ** .8) + streak
cloth.paste(Image.fromarray((np.clip(lk, 0, 1) * 255).astype(np.uint8)), TC['lock'][:2])
# hair: pink, keeping the painted strands
hi = Image.open(src(A['hair'])).convert('RGBA'); hr = ramp(hi.convert('RGB'), (.74, .16, .45), (1.0, .66, .84), .75, 30, 99.5).convert('RGBA'); hr.putalpha(hi.getchannel('A')); put(hairs, hr, TH['hair'])
br = Image.open(src(A['brows'])).convert('RGBA'); b2 = Image.new('RGBA', br.size, (96, 44, 62, 0)); b2.putalpha(br.getchannel('A').point(lambda v: min(255, int(v * 1.5)))); put(hairs, b2, TH['brows'])
la = Image.open(src(A['lashes'])).convert('RGBA'); l2 = Image.new('RGBA', la.size, (40, 22, 34, 0)); al = la.getchannel('A').filter(ImageFilter.GaussianBlur(5)).point(lambda v: min(255, int(v * 2.6))); al.paste(0, (0, la.height // 2, la.width, la.height))   # one clean dark upper lash line; the lower lashes go (they were dots on a phone)
l2.putalpha(al); put(hairs, l2, TH['lashes'])
# skin: warm, a little lighter and smoother (stylised)
sk = Image.open(src(bm)).convert('RGB').resize((1024, 1024), Image.LANCZOS); sa = np.asarray(sk, dtype=np.float32) / 255; sb = np.asarray(sk.filter(ImageFilter.GaussianBlur(3)), dtype=np.float32) / 255
sa = sa * .45 + sb * .55; sa = np.clip(sa * np.array((1.04, .99, .95)) + np.array((.02, .0, -.005)), 0, 1); skin = Image.fromarray((sa * 255).astype(np.uint8))
for nm, im in (('hn_body', skin), ('hn_cloth', cloth), ('hn_hairs', hairs)): im.save(os.path.join(OUT, nm + '.png'))
def remap(o, t):
    uv = o.data.uv_layers.active.data; n = len(uv); a = np.empty(n * 2, dtype=np.float32); uv.foreach_get('uv', a); a = a.reshape(n, 2)
    print('uv range', o.name, a.min(0).round(3), a.max(0).round(3)); a = np.clip(a, .002, .998)
    a[:, 0] = (t[0] + a[:, 0] * t[2]) / 1024; a[:, 1] = 1 - (t[1] + (1 - a[:, 1]) * t[3]) / 1024; uv.foreach_set('uv', a.ravel())
for k in ('hoodie', 'shoes', 'eyes', 'teeth', 'tongue', 'scarf'): remap(A[k], TC[k])
fu = A['fringe'].data.uv_layers.active.data
for l in fu:
    if l.uv[0] > 2: l.uv = ((TC['scarf'][0] + 4) / 1024, 1 - (TC['scarf'][1] + 4) / 1024)
    else: t = TC['lock']; u, v = min(.98, max(.02, l.uv[0])), min(.98, max(.02, l.uv[1])); l.uv = ((t[0] + u * t[2]) / 1024, 1 - (t[1] + v * t[3]) / 1024)
for k in ('hair', 'brows', 'lashes'): remap(A[k], TH[k])
def mat(name, rough, alpha=False):
    mt = bpy.data.materials.new(name); nt = mt.node_tree; bs = nt.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = rough; bs.inputs['Metallic'].default_value = 0
    tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = bpy.data.images.load(os.path.join(OUT, name + '.png')); nt.links.new(tx.outputs['Color'], bs.inputs['Base Color'])
    if alpha: nt.links.new(tx.outputs['Alpha'], bs.inputs['Alpha'])
    return mt
MB, MC, MH = mat('hn_body', .55), mat('hn_cloth', .75), mat('hn_hairs', .5, True)
def setmat(o, mt):
    o.data.materials.clear(); o.data.materials.append(mt)
setmat(bm, MB)
for k in ('hoodie', 'shoes', 'eyes', 'teeth', 'tongue', 'scarf', 'fringe'): setmat(A[k], MC)
for k in ('hair', 'brows', 'lashes'): setmat(A[k], MH)
# leggings: the leg faces of the body use the plain legging colour of the cloth picture
bm.data.materials.append(MC); bpy.context.view_layer.update()
crotch = (bh('LeftUpLeg').z + bh('Hips').z) / 2 + .03; uvd = bm.data.uv_layers.active.data; tl = TC['legs']; nleg = 0
for p in bm.data.polygons:
    if all((bm.data.vertices[v].co.z < crotch and abs(bm.data.vertices[v].co.x) < .16) for v in p.vertices):
        p.material_index = 1; nleg += 1
        for li in p.loop_indices: uvd[li].uv = ((tl[0] + 64) / 1024, 1 - (tl[1] + 64) / 1024)
print('legging faces', nleg, 'crotch', crotch)
# the scalp under the hair is hair-coloured (the hair cards are thin: skin would shine through)
hk = kdtree.KDTree(len(A['hair'].data.vertices)); hw = A['hair'].matrix_world
for i, v in enumerate(A['hair'].data.vertices): hk.insert(hw @ v.co, i)
hk.balance(); tc = TC['cap']; ncap = 0; earz = bh('Head').z + (bt('Head').z - bh('Head').z) * .42
near = [hk.find(bm.matrix_world @ v.co)[2] < .011 and v.co.z > earz for v in bm.data.vertices]
for p in bm.data.polygons:
    if all(near[v] for v in p.vertices):
        p.material_index = 1; ncap += 1
        for li in p.loop_indices: uvd[li].uv = ((tc[0] + 64) / 1024, 1 - (tc[1] + 64) / 1024)
print('cap faces', ncap, 'above', earz)

# ---------- 7. split the body: head (carries the face shapes) and the rest (none) ----------
ks = bm.data.shape_keys.key_blocks; nv = len(bm.data.vertices); base = np.empty(nv * 3, dtype=np.float32); ks[0].data.foreach_get('co', base); mv = np.zeros(nv, dtype=bool)
for k in ks[1:]:
    c = np.empty(nv * 3, dtype=np.float32); k.data.foreach_get('co', c); mv |= (np.abs(c - base).reshape(nv, 3).max(1) > 2e-5)
print('moving verts', int(mv.sum()), 'of', nv)
adj = [[] for _ in range(nv)]
for e in bm.data.edges: a, b_ = e.vertices; adj[a].append(b_); adj[b_].append(a)
reg = mv.copy()
for _ in range(3):
    nx = reg.copy()
    for i in np.nonzero(reg)[0]:
        for j in adj[i]: nx[j] = True
    reg = nx
headz = bh('Neck').z; z = base.reshape(nv, 3)[:, 2]; reg |= z > bh('Head').z; reg &= z > bh('Neck').z - .02
print('head region verts', int(reg.sum()), 'lowest', z[reg].min(), 'neck', headz)
orig_n = [(bm.matrix_world @ v.co, v.normal.copy()) for v in bm.data.vertices]
select(bm); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
for p in bm.data.polygons: p.select = all(reg[v] for v in p.vertices)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT')
head = [o for o in bpy.context.selected_objects if o != bm][0]; body = bm; head.name = 'headskin'; body.name = 'bodyskin'; body.shape_key_clear()
print('head', len(head.data.vertices), 'body', len(body.data.vertices))
kd = kdtree.KDTree(len(orig_n))
for i, (c, n) in enumerate(orig_n): kd.insert(c, i)
kd.balance()
def fixn(o):
    ns = [orig_n[kd.find(o.matrix_world @ v.co)[1]][1] for v in o.data.vertices]; o.data.normals_split_custom_set_from_vertices(ns)
fixn(head); fixn(body)

# ---------- 8. two meshes: Face (shapes) and Body (none) ----------
def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); objs[0].name = name; objs[0].data.name = name; return objs[0]
for o in (A['eyes'], A['teeth'], A['tongue'], A['brows'], A['lashes']): print('keys of', o.name, len(o.data.shape_keys.key_blocks) if o.data.shape_keys else 0)
face = join([head, A['eyes'], A['teeth'], A['tongue'], A['brows'], A['lashes']], 'Face')
bodyo = join([body, A['hoodie'], A['shoes'], A['scarf'], A['hair'], A['fringe']], 'Body')
fk = face.data.shape_keys.key_blocks; print('FACE keys', len(fk), 'verts', len(face.data.vertices), 'tris', sum(len(p.vertices) - 2 for p in face.data.polygons))
print('BODY verts', len(bodyo.data.vertices), 'tris', sum(len(p.vertices) - 2 for p in bodyo.data.polygons), 'mats', [s.material.name for s in bodyo.material_slots], [s.material.name for s in face.material_slots])
def mix(name, parts):
    for k in fk: k.value = 0
    for n, w in parts.items(): fk[n].slider_max = 2; fk[n].value = w
    select(face); k = face.shape_key_add(name=name, from_mix=True)
    for k2 in fk: k2.value = 0
mix('mouthOpen', {'jawOpen': .55}); mix('mouthSmile', {'mouthSmileLeft': .6, 'mouthSmileRight': .6})
mix('smileSoft', {'mouthSmileLeft': .56, 'mouthSmileRight': .56, 'cheekSquintLeft': .3, 'cheekSquintRight': .3})
for o in (face, bodyo):
    select(o); bpy.ops.object.vertex_group_limit_total(limit=4); bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    for p in o.data.polygons: p.use_smooth = True
rig.name = 'Armature'; rig.data.name = 'Armature'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'nova_h.blend'))

# ---------- 9. GLB ----------
bpy.ops.object.select_all(action='DESELECT')
for o in (rig, face, bodyo): o.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'nova_h_raw.glb'), export_format='GLB', export_yup=True, export_skins=True, export_morph=True, export_morph_normal=False, export_morph_tangent=False,
    export_animations=False, export_def_bones=False, export_influence_nb=4, use_selection=True, export_image_format='AUTO', export_tangents=False, export_normals=True)
print('DONE')
