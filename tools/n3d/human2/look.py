import sys; sys.path.insert(0,'/dev/shm/w/build')
from common import *
from PIL import Image
src = sys.argv[1]; out = sys.argv[2]
bpy.ops.wm.open_mainfile(filepath=src)
for o in list(bpy.data.objects):
    if o.type in ('LIGHT', 'CAMERA'): bpy.data.objects.remove(o)
H = 1.36
studio(target=(0, 0, .68), dist=4.6, lens=70, up=.2); cam = bpy.context.scene.camera
views = [('full', (.9, -4.4, .9), (0, 0, .68), 70, (420, 700)), ('face', (.0, -1.25, 1.2), (0, -.02, 1.2), 85, (420, 420)), ('q', (.8, -.95, 1.22), (0, 0, 1.18), 85, (420, 420)), ('back', (1.0, .9, 1.25), (0, 0, 1.15), 85, (420, 420)), ('side', (1.3, 0, 1.2), (0, 0, 1.17), 85, (420, 420))]
ims = []
for n, loc, tg, lens, sz in views:
    cam.location = loc; cam.data.lens = lens; aim(cam, tg); f = f'{out}_{n}.png'; render(f, sz[0], sz[1], 24); ims.append(Image.open(f).convert('RGB'))
sh = Image.new('RGB', (420 * 3, 700 + 420), 'white'); sh.paste(ims[0], (0, 0)); sh.paste(ims[1], (420, 0)); sh.paste(ims[2], (840, 0)); sh.paste(ims[3], (420, 420)); sh.paste(ims[4], (840, 420)); sh.save(out + '_sheet.png')
