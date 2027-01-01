"""RIOWRAP, bought head: python3 shott.py NAME : quick looks at c=rio-wrap-t through the real page paint -> $W/tripo/NAME.jpg (target's angle, front, target; hair close; three sides). Needs `ROOT=$W/root node ../../riohead/srv.cjs 8979`."""
import sys, os, json, subprocess
H_ = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(H_); W = os.environ.get('W', '/dev/shm/wrap/'); name = sys.argv[1]; O = W + 'tripo/' + name + '_'
cam = json.load(open(W + 'mt/head.json'))['cam']; cam.pop('err', None); LOOK = {"smirk": 1, "mouthSmileRight": .45, "cheekSquintRight": .2, "browInnerUp": .5}; GAZE = [-.08, 0]; CFG = os.environ.get('CFG', 'rio-wrap-t')
J = [dict(out=O + 'q.png', cfg=CFG, size=[384, 406], cam=cam, face=LOOK, gaze=GAZE, lod=0, fresh=True), dict(out=O + 'f.png', cfg=CFG, size=[384, 406], cam=dict(at=[0, 1.135, .03], dist=1.72, fov=14), face={}, lod=0),
     dict(out=O + 'h.png', cfg=CFG, size=[768, 520], cam=dict(cam, at=[cam['at'][0] + .02, cam['at'][1] + .085, .03], dist=cam['dist'] * .62), face=LOOK, gaze=GAZE, lod=0)]
for i, (yaw, pitch) in enumerate(((-90, 0), (180, 0), (90, 0), (0, 70))): J.append(dict(out=f'{O}t{i}.png', cfg=CFG, size=[384, 406], cam=dict(at=[0, 1.16, 0], dist=1.75, fov=14, yaw=yaw, pitch=pitch), face={}, lod=0))
json.dump(J, open(O + 'jobs.json', 'w')); r = subprocess.run(['node', os.path.join(UP, '../riohead/shot.cjs'), O + 'jobs.json'], capture_output=True, text=True, env=dict(os.environ, W=W)); print(r.stdout[-800:], r.stderr[-500:])
T = os.path.join(UP, '../riohead/target_closeup.png')
subprocess.run(f"convert \\( {O}q.png {O}f.png \\( {T} -resize 384x406! \\) +append \\) \\( {O}h.png \\( {T} -crop 580x393+60+0 -resize 384x260! -background '#241a40' -gravity center -extent 384x520 \\) +append \\) \\( {O}t0.png {O}t1.png {O}t2.png {O}t3.png +append \\) -append -quality 90 {W}tripo/{name}.jpg", shell=True, check=True); print(W + 'tripo/' + name + '.jpg')
