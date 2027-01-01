"""RIOWRAP, bought head: python3 buildt.py OUT.glb [PAGE.json]  : Rio's own head wrapped onto the bought head ($W/tripoR of place.py), its painted curls as hair. Uses run A's wrap.py and io.mjs unchanged:
the marks come from place.py (read by eye once, in 3D), the face is posed with the picture's look while it is fitted (so the crooked smile, the squint and the raised brow stay an EXPRESSION and the rest face can close its mouth),
the fit to the 2D picture marks is off (the bought head is the picture in 3D), and the picture camera is the one place.py found."""
import sys, os, json, subprocess, time, numpy as np
H_ = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(H_); sys.path[:0] = [H_, UP, os.path.join(UP, '../riohead')]
W = os.environ.get('W', '/dev/shm/wrap/'); d = W + 'mt'; g = W + 'tripoR'; OUT = sys.argv[1]; IN = os.path.join(UP, '../../../public/n3d/puppet/rio-star.glb'); t = time.time(); AL = json.load(open(g + '/align.json'))
os.environ.setdefault('WRAP', json.dumps(dict(pose=json.loads(os.environ.get("POSE", '{"smirk": 1, "mouthSmileRight": 0.45, "cheekSquintRight": 0.2, "browInnerUp": 0.5, "jawOpen": 0.25}')), eye_open=float(os.environ.get("EYE_OPEN", 1.13)), eye_wide=float(os.environ.get("EYE_WIDE", 1.08)), marks2d=int(os.environ.get('MARKS2D', 0)), iris=float(os.environ.get('IRIS', .49)), yaw=AL['view_yaw']))); os.environ['HAIR'] = 'runb'
import wrap1 as wrap, hairt; sys.modules['hairb'] = hairt
wrap.picks = lambda g_, view='Rfront': {k: np.array(v) for k, v in json.load(open(g + '/marks.json')).items() if k in ('nb', 'tip', 'nR', 'nL', 'mR', 'mL', 'Ro', 'Ri', 'Lo', 'Li')}
subprocess.run(['node', UP + '/io.mjs', 'dump', IN, d], check=True, stdout=subprocess.DEVNULL)
out = wrap.run(d, g)
# the shaved sides and the hairline: Rio's skin carries "how dark from hair" in the blue of its point colours (his old painted cap). It is read new from the bought head's paint: dark where its paint is dark at that place, soft where it fades
from scipy.spatial import cKDTree; from geo import ss
M = np.load(g + '/fullR.npz'); tv = cKDTree(M['V']); P = np.fromfile(d + '/Face.new.pos.f32', np.float32).reshape(-1, 3).astype(float); col = np.fromfile(d + '/Face.col.f32', np.float32).reshape(len(P), -1).astype(float); hp = json.load(open(d + '/head.json'))['pts']['hairline']
dq, jq = tv.query(P, k=12); Cq = M['C'][jq].astype(float); lum = (Cq @ np.array([.3, .59, .11])).mean(1); light = ss(.40, .52, lum) * (dq[:, 0] < .012)      # the bought paint shows clear skin here
newb = col[:, 2] * (1 - light)      # his old dark cap stays where the bought head is dark too, and goes where it shows skin (the forehead under the fringe, the temples): the hairline is the bought head's
newb *= 1 - ss(-.01, .02, P[:, 2]) * ss(.068, .05, np.abs(P[:, 0])) * ss(hp[1] + .06, hp[1] + .04, P[:, 1])      # the forehead up to 2 cm over the hairline is plain skin: the mop covers what lies above, and his old cap left a band there
top = ss(-.01, .02, P[:, 2]) * ss(.068, .05, np.abs(P[:, 0])) * ss(hp[1] + .010, hp[1] + .026, P[:, 1]); newb = np.maximum(newb, top); col[:, 0] *= 1 - .75 * top      # ...and above that line the skull is hair-dark and in shade: a soft dark hairline under the mop, no lit skull edge
dz = -np.load(d + '/scalp_disp.npy'); led = ss(.0008, .004, dz) * 0      # the scalp that was drawn in under the curls is hair-dark and in shade, or its ledge catches the rim light as an orange stripe
col[:, 2] = np.clip(newb, 0, 1); col.astype(np.float32).tofile(d + '/Face.new.col.f32'); out['Face']['col'] = 1
json.dump(out, open(d + '/out.json', 'w'))
if len(sys.argv) > 2: C = json.load(open(sys.argv[2])); C.setdefault('riowrapt', {})['eye'] = out['_extras']['eye']; json.dump(C, open(sys.argv[2], 'w'))
subprocess.run(['node', UP + '/io.mjs', 'write', IN, d, OUT], check=True); print('%.0f s' % (time.time() - t))
