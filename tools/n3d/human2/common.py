import bpy, os, sys, math, glob
from mathutils import Vector
os.environ.setdefault('TMPDIR','/dev/shm/w/tmp')
import addon_utils
addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
import importlib
mp = importlib.import_module('bl_ext.user_default.mpfb')
S = importlib.import_module('bl_ext.user_default.mpfb.services')
D = '/dev/shm/w/bluser/extensions/.user/user_default/mpfb/data'
SYS = '/dev/shm/w/bluser/extensions/user_default/mpfb/data'
def find(pat):
    r = glob.glob(D + '/' + pat) or glob.glob(SYS + '/' + pat)
    assert r, pat
    return r[0]
def aim(o, target): o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()
def studio(target=(0, 0, 1), dist=6, lens=60, side=.2, up=.6):
    s = bpy.context.scene; s.world = s.world or bpy.data.worlds.new('World')
    bg = s.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.8, .8, .85, 1); bg.inputs[1].default_value = .5
    k = dist / 6
    for n, loc, watt, size in (('Key', (-3*k, -3*k, target[2]+3*k), 350*k*k, 2*k), ('Fill', (3*k, -3*k, target[2]+1*k), 110*k*k, 3*k), ('Rim', (1*k, 3*k, target[2]+2.5*k), 300*k*k, 1*k)):
        d = bpy.data.lights.new(n, 'AREA'); d.energy = watt; d.size = size
        o = bpy.data.objects.new(n, d); s.collection.objects.link(o); o.location = loc; aim(o, target)
    c = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam')); s.collection.objects.link(c)
    c.location = (dist * side, -dist, target[2] + up); c.data.lens = lens; aim(c, target); s.camera = c; return c
def render(path, w=720, h=960, samples=32):
    s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    s.cycles.samples = samples; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .05
    s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.view_settings.view_transform = 'Standard'
    r.image_settings.media_type = 'IMAGE'; r.image_settings.file_format = 'PNG'; r.filepath = path; bpy.ops.render.render(write_still=True)
