import bpy, sys, os, math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
import importlib
mp = importlib.import_module('bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services import HumanService, TargetService, LocationService, ObjectService, AssetService, ExportService, FaceService, LogService
UD = LocationService.get_user_data()
def aim(o, target): o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()
def studio(target=(0, 0, 1), dist=6, lens=60, cam=None):
    s = bpy.context.scene; s.world = s.world or bpy.data.worlds.new('World')
    bg = s.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.8, .8, .85, 1); bg.inputs[1].default_value = .5
    for n, loc, watt, size in (('Key', (-3, -3, 4), 350, 2), ('Fill', (3, -3, 2), 120, 3), ('Rim', (1, 3, 3.5), 300, 1)):
        d = bpy.data.lights.new(n, 'AREA'); d.energy = watt; d.size = size
        o = bpy.data.objects.new(n, d); s.collection.objects.link(o); o.location = Vector(loc)*(dist/6)+Vector((0,0,target[2]-1)); aim(o, target)
    c = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam')); s.collection.objects.link(c)
    c.location = cam or (dist * .2, -dist, target[2] + .1); c.data.lens = lens; aim(c, target); s.camera = c; return c
def render(path, w=720, h=960, samples=32):
    s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    s.cycles.samples = samples; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .05
    s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.view_settings.view_transform = 'Standard'
    r.image_settings.media_type = 'IMAGE'; r.image_settings.file_format = 'PNG'; r.filepath = path; bpy.ops.render.render(write_still=True)
