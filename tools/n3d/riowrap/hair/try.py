"""RIOWRAP hair (run B): python3 try.py NAME [gen|runb]  : only the hair is built again on the wrapped head that build.py left in $W/mw (20 s instead of 3 minutes), packed to $W/root/public/n3d/puppet/rio-wrap.glb, and looked at through the real page paint.
Pictures: $W/hair/NAME.jpg = the target's angle, the front, the hair close up, four sides, and the target. Needs `ROOT=$W/root node ../../riohead/srv.cjs 8979` and $W/m (dump of rio-star.glb), $W/head50 (the generated head, picks unzipped)."""
import sys, os, json, subprocess, time, numpy as np
H_ = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(H_); sys.path[:0] = [H_, UP, os.path.join(UP, '../riohead')]
W = os.environ.get('W', '/dev/shm/wrap/'); d = W + 'mw'; g = W + 'head50'; name = sys.argv[1]; which = sys.argv[2] if len(sys.argv) > 2 else 'runb'; t0 = time.time()
from geo import *; import head as RH, wrap
H = RH.Head(d); hj = json.load(open(d + '/head.json')); F = H.m['Face']; F['P'] = np.fromfile(d + '/Face.new.pos.f32', np.float32).reshape(-1, 3).astype(float); H.pts = {k: np.array(v) for k, v in hj['pts'].items()}; c = hj['cam']; H.cam = c
G = wrap.gen_load(g); Nf = normals(F['P'], H.I, H.iv)
if which == 'gen': import genhair as B
else: import hairb as B
HR, info = B.build(H, G, g, Nf, c)
for n in ('Hair', 'HairMid', 'HairFar', 'Wisps'): save(d, n, **HR[n])
os.makedirs(W + 'hair', exist_ok=True); glb = W + 'root/public/n3d/puppet/rio-wrap.glb'
r = subprocess.run(['node', UP + '/io.mjs', 'write', os.path.join(UP, '../../../public/n3d/puppet/rio-star.glb'), d, glb], capture_output=True, text=True); print(r.stdout.strip().splitlines()[-1][:400], r.stderr[-300:]); print('built in %.0f s' % (time.time() - t0))
if os.environ.get('NOSHOT'): sys.exit()
O = W + 'hair/' + name + '_'; cam = dict(c); cam.pop('err', None); LOOK = {"smirk": 1, "mouthSmileRight": .45, "cheekSquintRight": .2, "browInnerUp": .5}; GAZE = [-.08, 0]
J = [dict(out=O + 'q.png', cfg='rio-wrap', size=[384, 406], cam=cam, face=LOOK, gaze=GAZE, lod=0, fresh=True), dict(out=O + 'f.png', cfg='rio-wrap', size=[384, 406], cam=dict(at=[0, 1.135, .03], dist=1.72, fov=14), face={}, lod=0),
     dict(out=O + 'h.png', cfg='rio-wrap', size=[768, 520], cam=dict(cam, at=[cam['at'][0] + .02, cam['at'][1] + .085, .03], dist=cam['dist'] * .62), face=LOOK, gaze=GAZE, lod=0)]
for i, (yaw, pitch) in enumerate(((-90, 0), (180, 0), (90, 0), (0, 65))): J.append(dict(out=f'{O}t{i}.png', cfg='rio-wrap', size=[384, 406], cam=dict(at=[0, 1.16, 0], dist=1.75, fov=14, yaw=yaw, pitch=pitch), face={}, lod=0))
json.dump(J, open(O + 'jobs.json', 'w')); r = subprocess.run(['node', os.path.join(UP, '../riohead/shot.cjs'), O + 'jobs.json'], capture_output=True, text=True, env=dict(os.environ, W=W)); print(r.stdout[-500:], r.stderr[-500:])
T = os.path.join(UP, '../riohead/target_closeup.png')
subprocess.run(f"convert \\( {O}q.png {O}f.png \\( {T} -resize 384x406! \\) +append \\) \\( {O}h.png \\( {T} -crop 580x393+60+0 -resize 384x260! -background '#241a40' -gravity center -extent 384x520 \\) +append \\) \\( {O}t0.png {O}t1.png {O}t2.png +append \\) -append -quality 90 {W}hair/{name}.jpg", shell=True, check=True); print('picture', W + 'hair/' + name + '.jpg', '%.0f s' % (time.time() - t0))
