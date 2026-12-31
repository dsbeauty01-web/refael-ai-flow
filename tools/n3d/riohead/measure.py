"""RIO-HEAD: python3 measure.py : the ratios of the target picture (from the marks) beside the head of main and the new head, each seen by the camera that fits it to the same marks, with the target's look posed (smirk). Needs $W/m from build.py.
Also the overlap of the hair outline (needs srv.cjs running): the new hair as the real page paints it against target_hair_mask.png."""
import json, os, sys, subprocess
import numpy as np
from PIL import Image, ImageDraw
H_ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H_)
from geo import *; import marks as K, head
W = os.environ.get('W', '/dev/shm/rh/'); d = W + 'm'; SC = 384 / 1398.; dd = lambda a, b: float(np.linalg.norm(np.asarray(a, float) - np.asarray(b, float)))
def target():
    R, L = K.EYE_R, K.EYE_L; o = {}; nas = (np.array(R['up'][-1]) + np.array(L['up'][-1])) / 2; chin = np.array((520, 1150.)); fw = dd((237, 850), (820, 850)); ew = dd(R['up'][0], R['up'][-1])
    o['near eye width / face width'] = ew / fw; o['far eye width / face width'] = dd(L['up'][0], L['up'][-1]) / fw; o['eye height / eye width'] = dd((495, 652), (490, 741)) / ew; o['iris / eye width'] = 88 / ew; o['gap between eyes / eye width'] = dd(R['up'][-1], L['up'][-1]) / ew
    o['nose width / face width'] = dd((523, 848), (673, 887)) / fw; o['mouth width / face width'] = dd(K.MOUTH['cR'], K.MOUTH['cL']) / fw; o['face height (eye line to chin) / face width'] = dd(nas, chin) / fw; o['forehead share (hairline to eye line, of hairline to chin)'] = dd(nas, (650, 482)) / (dd(nas, (650, 482)) + dd(nas, chin)); o['ear length / face width'] = dd((183, 585), (205, 835)) / fw; return o
def model(Hd, c, ball, iris, look):
    F = Hd.m['Face']; P = Hd.expr(look); ix = Hd.ix; pr = lambda x: project(np.asarray(x, float), c); o = {}; P0 = F['P']
    keep = (Hd.hw > .55) & (P0[:, 1] > .99) & ~((np.abs(P0[:, 0]) > .078) & (P0[:, 2] < .04)); U = pr(P); im = Image.new('L', (384, 406), 0); dr = ImageDraw.Draw(im)
    for t in Hd.I[keep[Hd.I].all(1)]: dr.polygon([tuple(U[k]) for k in t], fill=255)
    xs = np.where(np.array(im)[int(round(850 * SC))] > 0)[0]; fw = float(xs.max() - xs.min()); ro, ri, lo, li = [pr(P[ix[k]]) for k in ('Ro', 'Ri', 'Lo', 'Li')]; ew = dd(ro, ri); l = ix['Rloop']; ul = pr(P[l]); ax = nm(ri - ro); perp = np.array([-ax[1], ax[0]]); hgt = float(np.ptp((ul - ro) @ perp))
    o['near eye width / face width'] = ew / fw; o['far eye width / face width'] = dd(lo, li) / fw; o['eye height / eye width'] = hgt / ew; o['iris / eye width'] = 2 * ball * iris * ((406 / 2) / np.tan(np.radians(7)) / c['dist']) / ew; o['gap between eyes / eye width'] = dd(ri, li) / ew
    o['nose width / face width'] = dd(pr(P[ix['nR']]), pr(P[ix['nL']])) / fw; o['mouth width / face width'] = dd(pr(P[ix['mR']]), pr(P[ix['mL']])) / fw; nas = (ri + li) / 2; chin = pr(P[ix['chin']]); hl = pr(Hd.pts['hairline']); o['face height (eye line to chin) / face width'] = dd(nas, chin) / fw; o['forehead share (hairline to eye line, of hairline to chin)'] = dd(nas, hl) / (dd(nas, hl) + dd(nas, chin)); o['ear length / face width'] = dd(pr(P[ix['earTR']]), pr(P[ix['earBR']])) / fw; return o
LOOK = {'smirk': 1, 'mouthSmileRight': .45}
old = head.Head(d); c0 = old.camfit(-17.77); r_old = model(old, c0, .030538, .3663 * 1.09, LOOK)
new = head.Head(d); hj = json.load(open(d + '/head.json'))
for n in ('Face', 'Mouth'):
    m = new.m[n]; m['P'] = np.fromfile(f'{d}/{n}.new.pos.f32', np.float32).reshape(-1, 3).astype(float); m['T'] = np.fromfile(f'{d}/{n}.new.tpos.f32', np.float32).reshape(len(m['names']), -1, 3).astype(float)
new.pts['hairline'] = np.array(hj['pts']['hairline']); cf = json.load(open(H_ + '/../../../public/n3d/live/rio-head.json'))['riohead']['eye']; c1 = hj['cam']; c1.pop('err', None); r_new = model(new, c1, cf['r'], cf['iris'], LOOK); t = target(); rows = []
print('%-62s %7s %7s %7s %7s %7s' % ('ratio', 'target', 'main', 'off %', 'new', 'off %'))
for k in t: rows.append((k, t[k], r_old[k], (r_old[k] / t[k] - 1) * 100, r_new[k], (r_new[k] / t[k] - 1) * 100)); print('%-62s %7.3f %7.3f %+7.1f %7.3f %+7.1f' % rows[-1])
out = dict(rows=rows, cam_main=c0, cam_new=c1)
try:
    J = [dict(out=W + 'tmp/hm1.png', cfg='rio-head', size=[384, 406], cam=c1, face=LOOK, lod=0, bg=0x00ff00), dict(out=W + 'tmp/hm0.png', cfg='rio-head', size=[384, 406], cam=c1, face=LOOK, lod=0, bg=0x00ff00, hide=['Hair', 'HairMid', 'HairFar', 'Wisps'], fresh=True)]; json.dump(J, open(W + 'tmp/hm.json', 'w')); subprocess.run(['node', H_ + '/shot.cjs', W + 'tmp/hm.json'], check=True, capture_output=True, env=dict(os.environ, W=W))
    a = np.array(Image.open(W + 'tmp/hm1.png').convert('RGB')).astype(int); b = np.array(Image.open(W + 'tmp/hm0.png').convert('RGB')).astype(int); M = np.abs(a - b).sum(2) > 40; T = np.array(Image.open(H_ + '/target_hair_mask.png').resize((384, 406), Image.BILINEAR)) > 127; out['hair_overlap'] = float((M & T).sum() / (M | T).sum()); print('hair outline: overlap with the target (shared area / joined area) %.3f' % out['hair_overlap'])
    o = np.zeros((406, 384, 3), np.uint8); o[T] = [255, 0, 255]; o[M, 1] = 255; Image.fromarray(o).save(W + 'tmp/hair_overlap.png')
except Exception as e: print('hair overlap not measured:', e)
json.dump(out, open(d + '/measure.json', 'w'))
