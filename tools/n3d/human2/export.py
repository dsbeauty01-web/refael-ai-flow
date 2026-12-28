import sys; sys.path.insert(0,'/dev/shm/w/build')
from common import *
import numpy as np, bmesh
from mathutils import Matrix, Quaternion
HS, TS, FS, ES, OS_ = S.HumanService, S.TargetService, S.FaceService, S.ExportService, S.ObjectService
SRC = os.environ.get('SRC', '/dev/shm/w/out/design.blend'); OUT = os.environ.get('OUT', '/dev/shm/w/out/h1')
bpy.ops.wm.open_mainfile(filepath=SRC)
src = bpy.data.objects['Human']
col = bpy.data.collections.new('export copy'); bpy.context.scene.collection.children.link(col)
copy = ES.create_character_copy(src, name_suffix='_x', place_in_collection=col)
base = OS_.find_object_of_type_amongst_nearest_relatives(copy)
TS.bake_targets(base)
FS.load_targets(base, load_microsoft_visemes=False, load_meta_visemes=True, load_arkit_faceunits=True)
FS.interpolate_targets(base)
ES.bake_modifiers_remove_helpers(base, bake_masks=True, bake_subdiv=False, remove_helpers=True, also_proxy=True)
rig = base.parent
for o in list(bpy.data.objects):
    if o.name not in col.objects: bpy.data.objects.remove(o)
objs = [o for o in col.objects if o.type == 'MESH']
def sel(o, more=()):
    if bpy.context.object and bpy.context.object.mode != 'OBJECT': bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.select_all(action='DESELECT')
    for m in more: m.select_set(True)
    o.select_set(True); bpy.context.view_layer.objects.active = o
by = lambda s: [o for o in objs if s in o.name][0]
body, eyes, brows, lashes, teeth, tongue, hair, suit, shoes = base, by('low-poly'), by('eyebrow'), by('eyelash'), by('teeth'), by('tongue'), by('hair'), by('casualsuit'), by('shoes')
for o in objs: print('X', o.name, len(o.data.vertices), len(o.data.polygons), [m.type for m in o.modifiers], len(o.data.shape_keys.key_blocks) if o.data.shape_keys else 0)
# ---- bones: Mixamo names without the prefix
for b in rig.data.bones: b.name = b.name.replace('mixamorig:', '')
# ---- a bigger head (the character look): every point by its Head weight, about the head joint; shapes follow
HS_ = float(os.environ.get('HEAD', 1.18)); piv = np.array(rig.matrix_world @ rig.data.bones['Head'].head_local, np.float32)
def gw(o, name):
    gi = o.vertex_groups[name].index if name in o.vertex_groups else -1
    return np.array([max([g.weight for g in v.groups if g.group == gi] or [0]) for v in o.data.vertices], np.float32)
for o in objs:
    sel(o); bpy.ops.object.vertex_group_normalize_all(group_select_mode='BONE_DEFORM', lock_active=False)
for o in objs:
    w = np.clip(sum(gw(o, b_.name) for b_ in [rig.data.bones['Head']] + list(rig.data.bones['Head'].children_recursive)), 0, 1); f = (1 + (HS_ - 1) * w)[:, None]; n = len(w)
    print('HEADW', o.name, round(float(w.mean()), 3), [g.name for g in o.vertex_groups][:8])
    def sc(get, put):
        c = np.empty(n * 3, np.float32); get('co', c); c = (piv + (c.reshape(n, 3) - piv) * f).astype(np.float32); put('co', c.ravel())
    if o.data.shape_keys:
        for k in o.data.shape_keys.key_blocks: sc(k.points.foreach_get, k.points.foreach_set)
    sc(o.data.vertices.foreach_get, o.data.vertices.foreach_set); o.data.update()
# ---- made here by script (own work, CC0): a high ponytail, its tie, a scarf
def sweep(pts, rad, sides=6, flat=1.0, cap=True):
    """a tube along pts; rad(t) -> radius; returns verts, faces, t per vert"""
    pts = [Vector(p) for p in pts]; V_, F_, T_ = [], [], []; n = len(pts); up = Vector((1, 0, 0))
    for i, p in enumerate(pts):
        tg = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized(); a = tg.cross(up).normalized(); b = a.cross(tg).normalized(); t = i / (n - 1); r = rad(t)
        for s_ in range(sides):
            an = 2 * math.pi * s_ / sides; V_.append(p + a * math.cos(an) * r * flat + b * math.sin(an) * r); T_.append(t)
    for i in range(n - 1):
        for s_ in range(sides): F_.append((i * sides + s_, i * sides + (s_ + 1) % sides, (i + 1) * sides + (s_ + 1) % sides, (i + 1) * sides + s_))
    if cap: F_.append(tuple(range(sides - 1, -1, -1))); F_.append(tuple(range((n - 1) * sides, n * sides)))
    return V_, F_, T_
def bez(P, n):
    out = []
    for i in range(n + 1):
        t = i / n; q = [Vector(p) for p in P]
        while len(q) > 1: q = [q[j].lerp(q[j + 1], t) for j in range(len(q) - 1)]
        out.append(q[0])
    return out
def make(name, parts, mat_from, uvf, weights, sway=None):
    me = bpy.data.meshes.new(name); V_, F_, T_ = [], [], []
    for v, f, t in parts: o_ = len(V_); V_ += v; F_ += [tuple(i + o_ for i in q) for q in f]; T_ += t
    me.from_pydata([tuple(v) for v in V_], [], F_); me.update(); ob = bpy.data.objects.new(name, me); col.objects.link(ob)
    for p in me.polygons: p.use_smooth = True
    uv = me.uv_layers.new(name='UVMap')
    for l in me.loops: uv.data[l.index].uv = uvf(T_[l.vertex_index], V_[l.vertex_index])
    me.materials.append(mat_from.material_slots[0].material)
    for g, wf in weights.items():
        vg = ob.vertex_groups.new(name=g)
        for i, v in enumerate(V_):
            w = wf(T_[i], v)
            if w > 0: vg.add([i], w, 'REPLACE')
    if sway:
        at = me.attributes.new('_sway', 'FLOAT', 'POINT'); at.data.foreach_set('value', [sway(T_[i], V_[i]) for i in range(len(V_))])
    md = ob.modifiers.new('Armature', 'ARMATURE'); md.object = rig; ob.parent = rig; return ob
hv = np.array([tuple(v.co) for v in hair.data.vertices]); ztop = hv[:, 2].max(); top = hv[hv[:, 2] > ztop - .03].mean(0); yback = hv[:, 1].max(); print('HAIRTOP', top, ztop, yback)
P0 = Vector((0, top[1] + .045, ztop - .012)); import random; random.seed(4)
core = [P0 + Vector(d) for d in ((0, -.01, -.03), (-.012, .03, .06), (-.075, .085, .085), (-.165, .105, .01), (-.20, .095, -.12), (-.175, .06, -.26))]
parts = []
for i in range(9):
    an = i / 8 * 2 * math.pi; spread = 0 if i == 8 else 1; ln = random.uniform(.82, 1.0); ph = random.uniform(-.3, .3)
    cp = [c.copy() for c in core]
    for j, c in enumerate(cp):
        t = j / 5; r = spread * (.004 + .040 * math.sin(math.pi * min(1, t * 1.15)) ** .8); c.y += math.cos(an + ph * t) * r; c.z += math.sin(an + ph * t) * r * .7; c.x += math.sin(an) * r * .35
        if j == 5: c.x += random.uniform(-.02, .02); c.y += random.uniform(-.02, .02); c.z += (1 - ln) * .12
    w0 = random.uniform(.021, .028) * (1.25 if i == 8 else 1)
    parts.append(sweep(bez(cp, 11), lambda t, w0=w0: w0 * (.35 + .65 * min(1, t / .22)) * max(.04, (1 - t ** 2.2)) ** .7, sides=5, flat=.72))
pony = make('Pony', parts, hair, lambda t, v: (.5 + .2 * math.sin(v.x * 40), .25 + .5 * t), {'Head': lambda t, v: 1}, sway=lambda t, v: max(0, t - .12) ** 1.3 * 2.6)
cb = bez(core, 24); tc = cb[3]; tt = (cb[4] - cb[2]).normalized(); ta = tt.cross(Vector((1, 0, 0))).normalized(); tb = ta.cross(tt).normalized()
tie = make('Tie', [sweep([tc + (ta * math.cos(a_) + tb * math.sin(a_)) * .024 for a_ in [i / 14 * 2 * math.pi for i in range(15)]], lambda t: .010, sides=6, cap=False)], suit, lambda t, v: (0, 0), {'Head': lambda t, v: 1})
# scarf: a soft ring round the neck and one end hanging on the chest
bn = {b.name: rig.matrix_world @ b.head_local for b in rig.data.bones}; nk = bn['Neck'].lerp(bn['Head'], .25); print('NECK', nk, bn['Head'], bn['Spine2'])
bv = np.array([tuple(v.co) for v in body.data.vertices]); ring_z = nk.z; sl = bv[np.abs(bv[:, 2] - ring_z) < .012]; sl = sl[np.abs(sl[:, 0]) < .08]; cx, cy = 0, (sl[:, 1].max() + sl[:, 1].min()) / 2; rx = (sl[:, 0].max() - sl[:, 0].min()) / 2 + .016; ry = (sl[:, 1].max() - sl[:, 1].min()) / 2 + .016; print('NECKSLICE', len(sl), rx, ry, cy)
ringp = [Vector((cx + math.sin(a) * rx, cy - math.cos(a) * ry, ring_z - .012 * math.cos(a) + .004 * math.sin(3 * a))) for a in [i / 28 * 2 * math.pi for i in range(29)]]
ring = sweep(ringp, lambda t: .021 + .003 * math.sin(t * 2 * math.pi * 3), sides=8, flat=.8, cap=False)
k0 = ringp[2]; endp = bez([k0 + Vector((0, -.014, .0)), k0 + Vector((.012, -.04, -.03)), k0 + Vector((.022, -.05, -.085)), k0 + Vector((.016, -.05, -.125))], 8)
end = sweep(endp, lambda t: .024 * (1 - .15 * t), sides=6, flat=.4)
knot = sweep(bez([k0 + Vector((-.02, -.014, .012)), k0 + Vector((0, -.028, .0)), k0 + Vector((.02, -.014, -.014))], 4), lambda t: .017 * (.6 + .4 * math.sin(math.pi * t)), sides=6, flat=.9)
from mathutils.kdtree import KDTree
src_w = [(o, KDTree(len(o.data.vertices))) for o in (suit, body)]
for o, kd in src_w:
    for i, v in enumerate(o.data.vertices): kd.insert(v.co, i)
    kd.balance()
scarf = make('Scarf', [ring, end, knot], suit, lambda t, v: (0, 0), {})
for i, v in enumerate(scarf.data.vertices):
    best = min(((kd.find(v.co), o) for o, kd in src_w), key=lambda r: r[0][2]); (co, idx, d), o = best
    for g in o.data.vertices[idx].groups:
        nm = o.vertex_groups[g.group].name
        if nm == 'Head': nm = 'Neck'
        (scarf.vertex_groups.get(nm) or scarf.vertex_groups.new(name=nm)).add([i], g.weight, 'ADD')
EXTRA = [pony, tie, scarf]; objs += EXTRA
# ---- T-pose: arms straight out, baked into every mesh and made the rest pose
sel(rig); bpy.ops.object.mode_set(mode='POSE')
def align(name, child, d):
    pb, ch = rig.pose.bones[name], rig.pose.bones[child]
    cur = (ch.head - pb.head).normalized(); R = cur.rotation_difference(Vector(d)).to_matrix().to_4x4(); T = Matrix.Translation(pb.head)
    pb.matrix = T @ R @ T.inverted() @ pb.matrix; bpy.context.view_layer.update()
for s, x in (('Left', 1), ('Right', -1)):
    align(s + 'Arm', s + 'ForeArm', (x, 0, 0)); align(s + 'ForeArm', s + 'Hand', (x, 0, 0)); align(s + 'Hand', s + 'HandMiddle1', (x, 0, 0))
bpy.ops.object.mode_set(mode='OBJECT')
def posed(o):
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); me = o.evaluated_get(dg).to_mesh()
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); o.evaluated_get(dg).to_mesh_clear(); return co
for o in objs:
    assert [m.type for m in o.modifiers] == ['ARMATURE'], (o.name, [m.type for m in o.modifiers])
    o.modifiers[0].use_deform_preserve_volume = False
    ks = o.data.shape_keys.key_blocks if o.data.shape_keys else None
    if ks:
        if o.data.shape_keys.animation_data: o.data.shape_keys.animation_data_clear()
        for k in ks: k.value = 0; k.mute = False
        o.show_only_shape_key = False; res = {}
        for i, k in enumerate(ks):
            if i: k.value = 1
            res[k.name] = posed(o); assert len(res[k.name]) == len(o.data.vertices) * 3, o.name
            if i: k.value = 0
        for k in ks: k.points.foreach_set('co', res[k.name])
        o.data.vertices.foreach_set('co', res[ks[0].name])
    else:
        o.data.vertices.foreach_set('co', posed(o))
    o.data.update()
sel(rig); bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
# ---- mouth and eyes that follow
def keyarr(o, k): c = np.empty(len(o.data.vertices) * 3, np.float32); o.data.shape_keys.key_blocks[k].points.foreach_get('co', c); return c.reshape(-1, 3)
def keyset(o, k, a): o.data.shape_keys.key_blocks[k].points.foreach_set('co', a.astype(np.float32).ravel())
# tongue: goes down with the lower teeth in every shape (it stayed up and looked stuck out), and rests a little lower and further back
tb = keyarr(teeth, 'Basis'); low = tb[:, 2] < np.median(tb[:, 2]); gb = keyarr(tongue, 'Basis'); rest = np.array([0, .004, -.0035], np.float32)
for k in teeth.data.shape_keys.key_blocks[1:]:
    d = (keyarr(teeth, k.name) - tb)[low].mean(0)
    if k.name not in tongue.data.shape_keys.key_blocks: tongue.shape_key_add(name=k.name, from_mix=False)
    own = keyarr(tongue, k.name) - gb; keyset(tongue, k.name, gb + rest + d + (own - own.mean(0)) * (1 if k.name in ('viseme_TH', 'viseme_nn', 'viseme_DD', 'tongueOut') else .4))
for k in tongue.data.shape_keys.key_blocks[1:]:
    if k.name not in teeth.data.shape_keys.key_blocks: keyset(tongue, k.name, keyarr(tongue, k.name) + rest)
keyset(tongue, 'Basis', gb + rest); tongue.data.vertices.foreach_set('co', (gb + rest).ravel())
# eyeballs: the look shapes turn the ball itself (the pack moves only the lids)
eb = keyarr(eyes, 'Basis')
for S_, m in (('Left', eb[:, 0] > 0), ('Right', eb[:, 0] < 0)):
    c = eb[m].mean(0); sx = 1 if S_ == 'Left' else -1
    for nm, ax, ang in (('Out', 'z', sx * 24), ('In', 'z', -sx * 24), ('Up', 'x', 20), ('Down', 'x', -22)):
        R = Matrix.Rotation(math.radians(ang), 3, 'Z' if ax == 'z' else 'X'); R = np.array(R, np.float32); k = 'eyeLook' + nm + S_
        if k not in eyes.data.shape_keys.key_blocks: eyes.shape_key_add(name=k, from_mix=False)
        a = eb.copy(); a[m] = (eb[m] - c) @ R.T + c; keyset(eyes, k, a)
# lashes: the lower row is taken off (it read as dark bags under a child's eyes)
ecz = {1: eb[eb[:, 0] > 0].mean(0)[2], -1: eb[eb[:, 0] < 0].mean(0)[2]}
bm = bmesh.new(); bm.from_mesh(lashes.data); dead = [f for f in bm.faces if f.calc_center_median().z < ecz[1 if f.calc_center_median().x > 0 else -1] - .001]
print('LOWER LASH faces', len(dead), 'of', len(bm.faces)); bmesh.ops.delete(bm, geom=dead, context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(lashes.data); bm.free()
# ---- extra face shapes the engine already asks for
def combo(o, name, parts):
    ks = o.data.shape_keys.key_blocks; n = len(o.data.vertices); b = np.empty(n * 3, np.float32); ks[0].points.foreach_get('co', b); out = b.copy()
    for p, w in parts:
        if p in ks: c = np.empty(n * 3, np.float32); ks[p].points.foreach_get('co', c); out += (c - b) * w
    k = o.shape_key_add(name=name, from_mix=False); k.points.foreach_set('co', out)
FACE = [body, eyes, brows, lashes, teeth, tongue]
for o in FACE:
    if not o.data.shape_keys: o.shape_key_add(name='Basis', from_mix=False)
    combo(o, 'smileSoft', [('mouthSmileLeft', .8), ('mouthSmileRight', .8), ('cheekSquintLeft', .3), ('cheekSquintRight', .3), ('mouthDimpleLeft', .2), ('mouthDimpleRight', .2)])
    combo(o, 'mouthOpen', [('jawOpen', .45), ('mouthSmileLeft', .5), ('mouthSmileRight', .5)])
# ---- split the body: the part that the face shapes move (with the whole head) keeps the shapes, the rest loses them
me = body.data; n = len(me.vertices); ks = me.shape_keys.key_blocks; b0 = np.empty(n * 3, np.float32); ks[0].points.foreach_get('co', b0); mv = np.zeros(n)
for k in ks[1:]:
    c = np.empty(n * 3, np.float32); k.points.foreach_get('co', c); mv = np.maximum(mv, np.abs((c - b0).reshape(n, 3)).max(1))
hw = np.clip(sum(gw(body, b_.name) for b_ in [rig.data.bones['Head']] + list(rig.data.bones['Head'].children_recursive)), 0, 1)
facev = (mv > 2e-5) | (hw > .05); print('face verts', facev.sum(), 'of', n, 'moved', (mv > 2e-5).sum())
me.normals_split_custom_set_from_vertices([tuple(v.normal) for v in me.vertices])
for p in me.polygons: p.select = bool(any(facev[i] for i in p.vertices))
sel(body); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE'); bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT')
head = [o for o in bpy.context.selected_objects if o != body][0]; head.name = 'HeadPart'
for o in (body, suit, shoes, hair):
    if o.data.shape_keys: sel(o); bpy.ops.object.shape_key_remove(all=True)
# ---- eyes: the see-through front shell of the low-poly eye is taken off (its picture part is empty), the eye is drawn solid
bm = bmesh.new(); bm.from_mesh(eyes.data); uvl = bm.loops.layers.uv.active
dead = [f for f in bm.faces if sum(l[uvl].uv[0] for l in f.loops) / len(f.loops) > .8 and sum(l[uvl].uv[1] for l in f.loops) / len(f.loops) < .2]
print('EYE shell faces', len(dead), 'of', len(bm.faces)); bmesh.ops.delete(bm, geom=dead, context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(eyes.data); bm.free()
# ---- materials: names the engine understands, no normal maps
def mat(o, name, alpha=None, rough=None):
    m = o.material_slots[0].material; m.name = name; bs = [x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'][0]
    for inp in ('Normal',):
        for l in list(bs.inputs[inp].links): m.node_tree.links.remove(l)
    if alpha is False:
        for l in list(bs.inputs['Alpha'].links): m.node_tree.links.remove(l)
        bs.inputs['Alpha'].default_value = 1
    if rough is not None:
        for l in list(bs.inputs['Roughness'].links): m.node_tree.links.remove(l)
        bs.inputs['Roughness'].default_value = rough
    for l in list(bs.inputs['Metallic'].links): m.node_tree.links.remove(l)
    bs.inputs['Metallic'].default_value = 0
    print('MAT', name, [(x.type, x.image.name if x.type == 'TEX_IMAGE' and x.image else '') for x in m.node_tree.nodes])
    return m
mat(head, 'h_body', False, .55); mat(eyes, 'h_eyes', False, .1); mat(brows, 'h_brow'); mat(lashes, 'h_lash'); mat(teeth, 'h_teeth', False, .35); mat(tongue, 'h_tongue', False, .4)
mat(hair, 'h_hairs', False, .45); mat(suit, 'h_cloth', False, .8); mat(shoes, 'h_shoes', False, .7)
# ---- pictures: purple jacket, yellow for scarf and tie, lighter pink hair, warm smooth skin with ONLY head, neck and hands kept
from PIL import Image, ImageDraw, ImageFilter
import matplotlib.colors as mc
TX = OUT + '_tex'; os.makedirs(TX, exist_ok=True)
def img_of(name): return [x for x in bpy.data.materials[name].node_tree.nodes if x.type == 'TEX_IMAGE' and x.image][0].image
def uvmask(o_list, matname, size, grow=6):
    m = Image.new('L', (size, size), 0); d = ImageDraw.Draw(m)
    for o in o_list:
        uv = o.data.uv_layers.active.data
        for p in o.data.polygons:
            if o.material_slots[p.material_index].material.name != matname: continue
            pts = [(uv[l].uv[0] * size, (1 - uv[l].uv[1]) * size) for l in p.loop_indices]; d.polygon(pts, fill=255)
    return m.filter(ImageFilter.MaxFilter(2 * grow + 1)) if grow else m
def swap(name, pil):
    im = img_of(name); f = TX + '/' + name + '.png'; pil.save(f); new = bpy.data.images.load(f); new.name = name
    for x in bpy.data.materials[name].node_tree.nodes:
        if x.type == 'TEX_IMAGE' and x.image == im: x.image = new
# jacket
im = Image.open(bpy.path.abspath(img_of('h_cloth').filepath)).convert('RGB').resize((1024, 1024), Image.LANCZOS); a = np.asarray(im).astype(np.float32) / 255; h = mc.rgb_to_hsv(a); H, S_, V_ = h[..., 0] * 360, h[..., 1], h[..., 2]
jk = (V_ > .06) & (((H > 50) & (H < 175) & (S_ < .45)) | ((S_ < .07) & (V_ < .55))); h[..., 0][jk] = 268 / 360; h[..., 1][jk] = .50; h[..., 2][jk] = np.clip(V_[jk] * 1.8 + .05, 0, 1)
cl = Image.fromarray((mc.hsv_to_rgb(h) * 255).astype(np.uint8)); used = np.asarray(uvmask([suit], 'h_cloth', 1024, 10)) > 0
free = None
for y in range(8, 1024 - 72, 8):
    for x in range(8, 1024 - 72, 8):
        if not used[y:y + 64, x:x + 64].any(): free = (x, y); break
    if free: break
print('YELLOW PATCH', free); ImageDraw.Draw(cl).rectangle([free[0], free[1], free[0] + 63, free[1] + 63], fill=(255, 205, 50)); swap('h_cloth', cl)
yuv = ((free[0] + 32) / 1024, 1 - (free[1] + 32) / 1024)
for o in (tie, scarf):
    for d in o.data.uv_layers.active.data: d.uv = yuv
# hair: a lighter, happier pink
hp = np.asarray(Image.open(bpy.path.abspath(img_of('h_hairs').filepath)).convert('RGB').resize((512, 512))).astype(np.float32) / 255; hh = mc.rgb_to_hsv(hp); hh[..., 0] = 332 / 360; hh[..., 1] = np.clip(hh[..., 1] * .78, 0, 1); hh[..., 2] = np.clip(hh[..., 2] * 1.22 + .06, 0, 1); swap('h_hairs', Image.fromarray((mc.hsv_to_rgb(hh) * 255).astype(np.uint8)))
# skin
sk = Image.open(bpy.path.abspath(img_of('h_body').filepath)).convert('RGB').resize((1024, 1024), Image.LANCZOS); soft = sk.filter(ImageFilter.GaussianBlur(5)); sk = Image.blend(sk, soft, .55)
sa = np.asarray(sk).astype(np.float32) / 255; sa = np.clip(sa * np.array([1.05, .985, .93]) + np.array([.015, 0, 0]), 0, 1)
keep = np.asarray(uvmask([head, body], 'h_body', 1024, 8)).astype(np.float32)[..., None] / 255; flat = np.array([.86, .68, .58], np.float32)
swap('h_body', Image.fromarray(((sa * keep + flat * (1 - keep)) * 255).astype(np.uint8)))
EYE = os.environ.get('EYE', 'brownlight'); ey = Image.open(find('eyes/materials/' + EYE + '_eye.png')).convert('RGB'); ea = np.asarray(ey).astype(np.float32); Hh, Ww = ea.shape[:2]; yy, xx = np.mgrid[0:Hh, 0:Ww].astype(np.float32); sxm, sym = xx.copy(), yy.copy(); IR = float(os.environ.get('IRIS', 1.32))
from scipy.ndimage import map_coordinates
for cx_, cy_ in ((.2925, .7025), (.705, .295)):
    dx, dy = xx - cx_ * Ww, yy - cy_ * Hh; r = np.hypot(dx, dy); Ri, Rb = .118 * Ww, .27 * Ww; rs = np.where(r < Ri * IR, r / IR, Ri + (r - Ri * IR) * (Rb - Ri) / (Rb - Ri * IR)); kk = np.where((r < Rb) & (r > 1e-3), rs / np.maximum(r, 1e-3), 1); sxm = np.where(r < Rb, cx_ * Ww + dx * kk, sxm); sym = np.where(r < Rb, cy_ * Hh + dy * kk, sym)
ey = Image.fromarray(np.stack([map_coordinates(ea[..., c_], [sym, sxm], order=1) for c_ in range(3)], -1).astype(np.uint8)); swap('h_eyes', ey)
# ---- two meshes
sel(head, [eyes, brows, lashes, teeth, tongue]); bpy.ops.object.join(); head.name = 'HFace'; head.data.name = 'HFace'
sel(body, [suit, shoes, hair] + EXTRA); bpy.ops.object.join(); body.name = 'HBody'; body.data.name = 'HBody'
for k in head.data.shape_keys.key_blocks: k.value = 0
rig.name = 'Armature'
for o in (head, body):
    sel(o); bpy.ops.object.vertex_group_limit_total(limit=4); bpy.ops.object.vertex_group_normalize_all(lock_active=False)
bpy.context.view_layer.update()
zs = [(rig.matrix_world @ b.head_local).z for b in rig.data.bones]; print('BONES', {b.name: tuple(round(x, 3) for x in (rig.matrix_world @ b.head_local)) for b in rig.data.bones if b.name in ('Hips', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase')})
print('KEYS', len(head.data.shape_keys.key_blocks), [k.name for k in head.data.shape_keys.key_blocks])
print('TRIS', sum(len(p.vertices) - 2 for p in head.data.polygons), sum(len(p.vertices) - 2 for p in body.data.polygons))
bpy.ops.wm.save_as_mainfile(filepath=OUT + '.blend')
bpy.ops.object.select_all(action='DESELECT')
for o in (rig, head, body): o.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.export_scene.gltf(filepath=OUT + '_raw.glb', export_format='GLB', export_yup=True, export_skins=True, export_morph=True, export_morph_normal=False, export_animations=False,
    export_attributes=True, use_selection=True, export_tangents=False, export_apply=False)
