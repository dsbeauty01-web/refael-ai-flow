"""Her own room picture, finished once by numbers (no new picture, nothing generated): python3 plate.py
plate_w.jpg -> live/touchup/room.webp (Nova), plate_film.jpg -> live/touchup/room-rio.webp (Rio)
Same room, same things, same colours. Blocks of the old jpg smoothed, back wall a hair out of focus, soft glow of the ring and the bulbs, light that falls off to the corners, a faint mirror of the wall in the wooden floor, a few soft far lights, fine grain so the walls show no steps."""
import numpy as np, os
from PIL import Image
from scipy.ndimage import gaussian_filter as G, gaussian_filter1d as G1
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/'); os.makedirs(R + 'live/touchup', exist_ok=True)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
b3 = lambda im, s: np.stack([G(im[..., i], s) for i in range(3)], -1)
def bake(src, dst, k):
    im = np.asarray(Image.open(R + 'puppet/' + src).convert('RGB').resize((1707, 1500), Image.LANCZOS)).astype(np.float32) / 255; H, W = im.shape[:2]; y, x = np.mgrid[0:H, 0:W].astype(np.float32); rng = np.random.default_rng(68)
    # 1. flat walls lose the jpg blocks, edges stay: blend to a blurred picture where nothing happens
    lum = im @ [.3, .59, .11]; bl = b3(im, 5.); act = G(np.abs(lum - G(lum, 5.)), 4.); flat = 1 - ss(.0035, .012, act); im = im * (1 - flat[..., None]) + bl * flat[..., None]
    # 2. the back of the room a hair out of focus (depth), the rug and the floor in front stay sharp
    back = 1 - ss(880, 960, y); im = im * (1 - .8 * back[..., None] * k['soft']) + b3(im, 1.9) * (.8 * back[..., None] * k['soft'])
    # 3. light falls off from the ring to the corners; the ring fills the room round it
    d = np.hypot((x - 877) / 760, (y - 590) / 620); im = im ** (1 + k['fall'] * 1.3 * ss(.5, 1.3, d) * (1 - .75 * ss(860, 1000, y)))[..., None]; im = im * (1 + .05 * k['glow'] * np.exp(-(d / .5) ** 2))[..., None]
    # the plain wall one step deeper (the ring, the bulbs and she stand out), most inside the ring
    wall = (1 - ss(840, 870, y)) * (1 - ss(.86, .95, G(im.min(-1), 3.))) * G(((im[..., 2] > im[..., 1] * 1.06) & (im[..., 0] > im[..., 1] * .98) | (np.hypot(x - 877, y - 590) < 262)).astype(np.float32), 2.); ins = 1 - ss(200, 262, np.hypot(x - 877, y - 590)); im = im ** (1 + k['deep'] * wall * (.55 + .45 * ins))[..., None]
    # 4. glow of what shines
    hot = np.clip((im.min(-1) - .80) / .2, 0, 1)[..., None] * im * ((y < 840)[..., None]); im = 1 - (1 - im) * (1 - np.clip(k['glow'] * (b3(hot, 14) * .30 * np.array([1, .80, .97]) + b3(hot, 60) * .34 * np.array([1, .66, .96])), 0, 1))
    # 5. a few soft far lights on the wall
    for cx, cy, r, c, a in [(596, 196, 34, (1, .84, .74), .10), (716, 236, 20, (1, .76, .90), .10), (1044, 214, 30, (1, .84, .76), .10), (1168, 176, 42, (.84, .84, 1), .085), (1262, 640, 26, (1, .78, .90), .09), (590, 760, 30, (.84, .82, 1), .07), (1330, 720, 40, (1, .84, .76), .07), (940, 160, 24, (.86, .84, 1), .08)]:
        q = np.hypot(x - cx, y - cy) / r; m = (1 - ss(.72, 1.14, q)) * (.75 + .25 * ss(.5, .95, q)) * a * 1.7 * k['far']; im = 1 - (1 - im) * (1 - m[..., None] * np.array(c))
    # 6. the wooden floor mirrors the wall a little, more at a flat angle; the rug does not
    y0 = 893; mir = im[np.clip((2 * y0 - y[:, 0] - 0).astype(int), 0, H - 1)]; mir = np.stack([G1(G1(mir[..., i], 16, 0), 5, 1) for i in range(3)], -1); rug = 1 - ss(.985, 1.01, np.hypot((x - 860) / 513, (y - 1054) / 116)); fl = ss(893, 905, y) * (1 - rug) * (.26 * np.exp(-(y - y0) / 190) + .05) * k['mirror']; brown = ss(.02, .10, im[..., 0] - im[..., 2]); im = im * (1 - .25 * fl * brown)[..., None]; im = 1 - (1 - im) * (1 - np.clip(mir - .30, 0, 1) * (fl * brown * 1.15)[..., None])
    # 7. the ring lies as a soft pink light on the rug's far side; the rug's near side a little darker (form)
    im = 1 - (1 - im) * (1 - (rug * .075 * k['glow'] * np.exp(-((x - 877) / 300) ** 2) * (1 - ss(945, 1060, y)))[..., None] * np.array([1, .72, .95])); im *= (1 - .04 * rug * ss(1070, 1170, y))[..., None]; im *= (1 - .10 * (1 - rug) * np.exp(-((np.hypot((x - 860) / 513, (y - 1060) / 116) - 1) / .05) ** 2) * (y > 1050))[..., None]
    l = (im @ [.3, .59, .11])[..., None]; im = l + (im - l) * k['sat']
    im += (rng.random(im.shape[:2]) - rng.random(im.shape[:2]))[..., None] * .7 / 255
    Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(R + 'live/touchup/' + dst, quality=96, method=6); print(dst, os.path.getsize(R + 'live/touchup/' + dst) // 1024, 'KB')
bake('plate_w.jpg', 'room.webp', dict(soft=1, fall=.20, glow=.75, far=1, mirror=1, sat=1.04, deep=.42))
bake('plate_film.jpg', 'room-rio.webp', dict(soft=.3, fall=.10, glow=.15, far=.8, mirror=.8, sat=1.03, deep=.30))
