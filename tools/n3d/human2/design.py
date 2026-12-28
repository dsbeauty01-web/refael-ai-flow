import sys; sys.path.insert(0,'/dev/shm/w/build')
from common import *
HS, TS = S.HumanService, S.TargetService
m = TS.get_default_macro_info_dict()
m.update(gender=0.0, age=0.21, muscle=0.4, weight=0.45, height=0.5, proportions=0.65, cupsize=0.0, firmness=0.5)
m['race'] = {'asian': .34, 'caucasian': .46, 'african': .20}
base = HS.create_human(mask_helpers=True, detailed_helpers=True, extra_vertex_groups=True, feet_on_ground=True, scale=0.1, macro_detail_dict=m)
TG = [('head/head-round', .6), ('head/head-age-decr', .35), ('head/head-scale-horiz-incr', .3),
      ('eyes/l-eye-scale-incr', 1.5), ('eyes/r-eye-scale-incr', 1.5), ('eyes/l-eye-height2-incr', .5), ('eyes/r-eye-height2-incr', .5),
      ('eyes/l-eye-trans-down', .3), ('eyes/r-eye-trans-down', .3),
      ('cheek/l-cheek-volume-incr', .45), ('cheek/r-cheek-volume-incr', .45),
      ('nose/nose-scale-horiz-decr', .5), ('nose/nose-scale-vert-decr', .5), ('nose/nose-scale-depth-decr', .5), ('nose/nose-point-up', .4),
      ('chin/chin-height-decr', .4), ('chin/chin-width-decr', .3), ('mouth/mouth-angles-up', .7), ('mouth/mouth-scale-horiz-incr', .2),
      ('mouth/mouth-lowerlip-volume-incr', .3), ('mouth/mouth-upperlip-volume-incr', .3), ('neck/neck-scale-horiz-decr', .4), ('neck/neck-scale-depth-decr', .4),
      ('ears/l-ear-scale-decr', .4), ('ears/r-ear-scale-decr', .4)]
import json
if len(sys.argv) > 1 and sys.argv[-1].endswith('.json'): TG = json.load(open(sys.argv[-1]))
for t, w in TG:
    TS.load_target(base, find('targets/' + t + '.target.gz'), weight=w, name=t.split('/')[1])
HS.add_builtin_rig(base, 'mixamo', import_weights=True)
HS.set_character_skin(find('skins/young_caucasian_female/*.mhmat'), base, skin_type='GAMEENGINE', material_instances=False)
for typ, pat in [('Eyes', 'eyes/low-poly/low-poly.mhclo'), ('Eyebrows', 'eyebrows/eyebrow001/*.mhclo'), ('Eyelashes', 'eyelashes/eyelashes01/*.mhclo'), ('Teeth', 'teeth/teeth_base/*.mhclo'), ('Tongue', 'tongue/tongue01/*.mhclo'),
                 ('Hair', 'hair/culturalibre_hair_06/*.mhclo'), ('Clothes', 'clothes/male_casualsuit05/*.mhclo'), ('Clothes', 'clothes/shoes05/*.mhclo')]:
    HS.add_mhclo_asset(find(pat), base, asset_type=typ, subdiv_levels=0, material_type='GAMEENGINE')
bpy.context.view_layer.update()
hair = [o for o in bpy.data.objects if 'hair_06' in o.name][0]; brow = [o for o in bpy.data.objects if 'eyebrow' in o.name][0]
zb = max(v.co.z for v in brow.data.vertices) + .012; yb = min(v.co.y for v in brow.data.vertices); print('BROW', zb, yb, hair.matrix_world, brow.matrix_world)
for v in hair.data.vertices:
    if v.co.y < yb + .035 and v.co.z < zb and abs(v.co.x) < .075:
        k = min(1, (yb + .035 - v.co.y) / .02); v.co.z = v.co.z + (zb + (v.co.z - zb) * .15 - v.co.z) * k
bpy.ops.wm.save_as_mainfile(filepath='/dev/shm/w/out/design.blend')
import mathutils
top = max((base.matrix_world @ v.co).z for v in [o for o in bpy.data.objects if 'hair_06' in o.name][0].data.vertices); print('TOP', top)
studio(target=(0, 0, top * .5), dist=4.2 * top / 1.2, lens=70, up=.2); cam = bpy.context.scene.camera

for i, loc in enumerate([(.0, -1.1, top - .13), (.75, -.85, top - .1), (1.2, 0, top - .12)]):
    cam.location = loc; aim(cam, (0, -.02, top - .15)); cam.data.lens = 85; render(f'/dev/shm/w/out/d_face{i}.png', 480, 480, 32)
