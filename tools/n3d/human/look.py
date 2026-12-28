import bpy, sys, os, math
from mathutils import Vector
D = sys.argv[-2]; MODE = sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=os.path.join(D, 'nova_h.blend'))
S = bpy.context.scene; face = bpy.data.objects['Face']; rig = bpy.data.objects['Armature']
def aim(o, target): o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()
S.world = bpy.data.worlds.new('W'); bg = S.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.55, .5, .7, 1); bg.inputs[1].default_value = .9
for n, loc, watt, size in (('Key', (-1.2, -2.2, 2.2), 110, 2), ('Fill', (2, -2, 1.2), 35, 3), ('Rim', (.6, 2, 2.2), 90, 1)):
    d = bpy.data.lights.new(n, 'AREA'); d.energy = watt; d.size = size; o = bpy.data.objects.new(n, d); S.collection.objects.link(o); o.location = loc; aim(o, (0, 0, 1))
c = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam')); S.collection.objects.link(c); S.camera = c
for m in bpy.data.materials:
    if m.name == 'hn_hairs': m.surface_render_method = 'DITHERED'
def render(path, w, h, samples=24):
    r = S.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    S.cycles.samples = samples; S.cycles.use_denoising = True; S.view_settings.view_transform = 'Standard'
    r.image_settings.media_type = 'IMAGE'; r.image_settings.file_format = 'PNG'; r.filepath = path; bpy.ops.render.render(write_still=True)
hz = (rig.matrix_world @ rig.data.bones['Head'].head_local).z + .075
ks = face.data.shape_keys.key_blocks
if MODE == 'body':
    c.data.lens = 60; c.location = (.5, -4.2, .75); aim(c, (0, 0, .62)); render(D + '/L_full.png', 640, 720)
    c.location = (3.2, -2.6, .9); aim(c, (0, 0, .62)); render(D + '/L_full2.png', 640, 720)
    c.data.lens = 85; c.location = (0, -1.25, hz); aim(c, (0, 0, hz)); render(D + '/L_face.png', 640, 640, 32)
    c.location = (.75, -1.0, hz + .05); aim(c, (0, 0, hz)); render(D + '/L_face2.png', 640, 640, 32)
    c.location = (.0, 1.3, hz + .05); aim(c, (0, 0, hz)); render(D + '/L_back.png', 640, 640, 24)
else:
    c.data.lens = 85; c.location = (.22, -.95, hz - .035); aim(c, (0, 0, hz - .035))
    L = ['Basis', 'viseme_PP', 'viseme_FF', 'viseme_TH', 'viseme_DD', 'viseme_kk', 'viseme_CH', 'viseme_SS', 'viseme_nn', 'viseme_RR', 'viseme_aa', 'viseme_E', 'viseme_I', 'viseme_O', 'viseme_U', 'jawOpen', 'BLINK', 'smileSoft', 'mouthSmile', 'browInnerUp', 'LOOKL', 'mouthFunnel', 'eyeWide', 'mouthOpen']
    for n in L:
        for k in ks: k.value = 0
        if n == 'BLINK': ks['eyeBlinkLeft'].value = ks['eyeBlinkRight'].value = 1
        elif n == 'LOOKL': ks['eyeLookOutLeft'].value = ks['eyeLookInRight'].value = 1
        elif n == 'eyeWide': ks['eyeWideLeft'].value = ks['eyeWideRight'].value = 1
        elif n != 'Basis': ks[n].value = 1
        render(D + '/V_%s.png' % n, 300, 300, 12)
    from PIL import Image, ImageDraw
    Sx = Image.new('RGB', (6 * 300, 4 * 300))
    for i, n in enumerate(L):
        im = Image.open(D + '/V_%s.png' % n); ImageDraw.Draw(im).text((8, 6), n, fill='white'); Sx.paste(im, ((i % 6) * 300, (i // 6) * 300))
    Sx.save(D + '/V_sheet.jpg', quality=88)
