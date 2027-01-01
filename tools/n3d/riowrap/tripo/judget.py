"""RIOWRAP: python3 judge.py N : the pictures of round N in $W/out/rN/ (W default /dev/shm/wrap/). Same cameras, look and film as tools/n3d/riohead/judge.py, so the numbers compare.
sheet.jpg = old Rio (c=rio-star) / rio-head / yours (c=rio-wrap) / target at phone size: row 1 the target's 3/4 angle with the target's look posed, row 2 the front with his resting face from the real acting.
close.jpg = eyes and hair twice as large, rio-head / yours / target. film.mp4 = 10 s: blink, look, smile, talk. strip_*.jpg, turn.jpg, shapes.jpg as in rio-head.
Needs `node ../riohead/srv.cjs 8979` running with ROOT = this repo, and the folders of build.py ($W/mw) and of the rio-star dump ($W/m)."""
import json, os, sys, subprocess
from PIL import Image, ImageDraw, ImageFont
R = sys.argv[1]; W = os.environ.get('W', '/dev/shm/wrap/'); O = f'{W}outt/r{R}/'; os.makedirs(O, exist_ok=True); H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); RHD = os.path.join(H, '../riohead')
cam = json.load(open(W + 'mt/head.json'))['cam']; cam.pop('err', None)
try: CAM_RH = json.load(open(W + 'cam_riohead.json')); CAM_RH.pop('err', None)
except OSError: CAM_RH = cam
CAM_NOW = {"at": [0.0337, 1.1191, 0.03], "yaw": -17.77, "pitch": -3.12, "roll": -21.48, "dist": 1.637, "fov": 14}
LOOK = {"smirk": 1, "mouthSmileRight": .45, "cheekSquintRight": .2, "browInnerUp": .5}; GAZE = [-.08, 0]
HOLD = "LIFE.noBlink=1e9;LIFE.mAt=1e9;LIFE.noAway=1e9;"
front = lambda y=1.135, d=1.72: dict(at=[0, y, .03], dist=d, fov=14)
WHO = (('old', 'rio-star', CAM_NOW), ('rh', 'rio-head', CAM_RH), ('yours', 'rio-wrap-t', cam)); J = []
for who, cfg, c in WHO:
    J += [dict(out=f'{O}{who}_q.png', cfg=cfg, size=[384, 406], cam=c, face=LOOK, gaze=GAZE, lod=0, fresh=True, info=1),
          dict(out=f'{O}{who}_f.png', cfg=cfg, size=[384, 406], cam=front(), free=True, lod=0, do=[[0, HOLD + "LIFE.mood('warm')"]], stills=[2.6], pre=1)]
    if who != 'old': J += [dict(out=f'{O}{who}_eye.png', cfg=cfg, size=[768, 300], cam=dict(c, at=[c['at'][0] - .005, c['at'][1] - .012, .06], dist=c['dist'] * .40), face=LOOK, gaze=GAZE, lod=0),
          dict(out=f'{O}{who}_hair.png', cfg=cfg, size=[768, 520], cam=dict(c, at=[c['at'][0] + .02, c['at'][1] + .085, .03], dist=c['dist'] * .62), face=LOOK, gaze=GAZE, lod=0)]
CUES = [[0, 'X'], [.10, 'B'], [.22, 'C'], [.36, 'A'], [.46, 'D'], [.62, 'B'], [.74, 'E'], [.90, 'F'], [1.02, 'A'], [1.12, 'C'], [1.30, 'X'], [1.62, 'G'], [1.74, 'D'], [1.92, 'H'], [2.04, 'E'], [2.20, 'A'], [2.30, 'C'], [2.48, 'B'], [2.6, 'X']]
FILM = [[.5, "LIFE.blink('asked','full')"], [1.6, "LIFE.look('left',1.0)"], [3.4, "LIFE.act('joy',1.8)"], [6.6, f"LIFE.say({{n:'t',d:2.6}},{json.dumps(CUES)})"]]
if not os.environ.get('QUICK'):
    J.append(dict(out=f'{O}film.mp4', cfg='rio-wrap-t', fresh=True, size=[384, 460], cam=front(1.115, 1.6), free=True, lod=0, do=FILM, film=True, fps=30, dur=10, pre=2))
    MO = [('blink', {'eyeBlinkLeft': 1, 'eyeBlinkRight': 1}), ('half blink', {'eyeBlinkLeft': .5, 'eyeBlinkRight': .5}), ('smile', {'smile': 1, 'eyeHappyLeft': .7, 'eyeHappyRight': .7}), ('open smile', {'smileOpen': 1, 'cheekSquintLeft': .6, 'cheekSquintRight': .6}), ('wow', {'wow': 1, 'eyeWideLeft': 1, 'eyeWideRight': 1, 'browInnerUp': .8}), ('M B P', {'viseme_PP': 1}), ('AA', {'viseme_aa': 1}), ('O', {'viseme_O': 1}), ('E', {'viseme_E': 1}), ('F V', {'viseme_FF': 1})]
    for i, (n, fa) in enumerate(MO): J.append(dict(out=f'{O}mo{i}.png', cfg='rio-wrap-t', size=[300, 330], cam=front(1.10, 1.15), face=fa, lod=0))
for i, (yaw, pitch) in enumerate(((-90, 0), (180, 0), (90, 0), (-140, 25), (0, 65), (35, 5))): J.append(dict(out=f'{O}turn{i}.png', cfg='rio-wrap-t', size=[384, 406], cam=dict(at=[0, 1.14, 0], dist=1.75, fov=14, yaw=yaw, pitch=pitch), face={}, lod=0))
jf = O + 'jobs.json'; json.dump(J, open(jf, 'w')); r = subprocess.run(['node', RHD + '/shot.cjs', jf], capture_output=True, text=True, env=dict(os.environ, W=W)); print(r.stdout[-900:], r.stderr[-700:])
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22); F2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
except OSError: F = F2 = ImageFont.load_default()
T = Image.open(RHD + '/target_closeup.png').convert('RGB'); Tw = T.resize((384, 406), Image.LANCZOS); im = lambda f: Image.open(O + f).convert('RGB')
S = Image.new('RGB', (392 * 4 - 8, 40 + 406 * 2 + 8 + 26), '#241a40'); d = ImageDraw.Draw(S)
for k, t in enumerate(('Old Rio (rio-star)', 'rio-head', 'Yours (rio-wrap)', 'Target picture')): d.text((k * 392 + 192, 20), t, fill='white', font=F, anchor='mm')
for k, (who, _, _) in enumerate(WHO): S.paste(im(who + '_q.png'), (k * 392, 40)); S.paste(im(who + '_f.png'), (k * 392, 454))
S.paste(Tw, (3 * 392, 40)); d.text((3 * 392 + 192, 454 + 203), 'no front picture\nof the target exists', fill='#b9a6dc', font=F2, anchor='mm', align='center')
d.text((8, 40 + 406 * 2 + 12), "Row 1: the target's angle, its look posed on the models. Row 2: front, his own resting face from the live acting.", fill='#b9a6dc', font=F2); S.save(O + 'sheet.jpg', quality=93)
te = T.crop((95, 255, 495, 411)).resize((768, 300), Image.LANCZOS); th = T.crop((60, 0, 640, 393)).resize((768, 520), Image.LANCZOS); C = Image.new('RGB', (776 * 3 - 8, 300 + 520 + 8), '#241a40')
for k, who in enumerate(('rh', 'yours')): C.paste(im(who + '_eye.png'), (776 * k, 0)); C.paste(im(who + '_hair.png'), (776 * k, 308))
C.paste(te, (1552, 0)); C.paste(th, (1552, 308)); C.save(O + 'close.jpg', quality=92)
subprocess.run(f"montage {' '.join(O + f'turn{i}.png' for i in range(6))} -tile 3x -geometry +2+2 -quality 90 {O}turn.jpg", shell=True, check=True)
if not os.environ.get('QUICK'):
    lab = ' '.join(f"-label '{n}' {O}mo{i}.png" for i, (n, _) in enumerate(MO)); subprocess.run(f"montage -background '#241a40' -fill white -pointsize 17 {lab} -tile 5x -geometry +2+2 -quality 92 {O}shapes.jpg", shell=True, check=True)
    for nm, t0, n, st in (('blink', .43, 12, 1), ('look', 1.5, 12, 2), ('smile', 3.3, 12, 5), ('talk', 6.5, 14, 6)):
        sel = '+'.join(f'eq(n\\,{int(t0 * 30) + i * st})' for i in range(n)); subprocess.run(f"ffmpeg -v error -y -i {O}film.mp4 -vf \"select='{sel}',crop=300:330:42:40,scale=200:-1,tile={(n + 1) // 2}x2\" -frames:v 1 -q:v 3 {O}strip_{nm}.jpg", shell=True, check=True)
for f in os.listdir(O):
    if f.startswith(('turn', 'mo')) and f.endswith('.png'): os.remove(O + f)
print('round', R, 'in', O)
