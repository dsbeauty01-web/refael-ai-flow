"""RIOWRAP, bought head: python3 buildt.py OUT.glb [PAGE.json]  : Rio's own head wrapped onto the bought head ($W/tripoR of place.py), its painted curls as hair. Uses run A's wrap.py and io.mjs unchanged:
the marks come from place.py (read by eye once, in 3D), the face is posed with the picture's look while it is fitted (so the crooked smile, the squint and the raised brow stay an EXPRESSION and the rest face can close its mouth),
the fit to the 2D picture marks is off (the bought head is the picture in 3D), and the picture camera is the one place.py found."""
import sys, os, json, subprocess, time, numpy as np
H_ = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(H_); sys.path[:0] = [H_, UP, os.path.join(UP, '../riohead')]
W = os.environ.get('W', '/dev/shm/wrap/'); d = W + 'mt'; g = W + 'tripoR'; OUT = sys.argv[1]; IN = os.path.join(UP, '../../../public/n3d/puppet/rio-star.glb'); t = time.time(); AL = json.load(open(g + '/align.json'))
os.environ.setdefault('WRAP', json.dumps(dict(pose={"smirk": 1, "mouthSmileRight": .45, "cheekSquintRight": .2, "browInnerUp": .5}, marks2d=int(os.environ.get('MARKS2D', 0)), yaw=AL['view_yaw']))); os.environ['HAIR'] = 'runb'
import wrap, hairt; sys.modules['hairb'] = hairt
wrap.picks = lambda g_, view='Rfront': {k: np.array(v) for k, v in json.load(open(g + '/marks.json')).items() if k in ('nb', 'tip', 'nR', 'nL', 'mR', 'mL', 'Ro', 'Ri', 'Lo', 'Li')}
subprocess.run(['node', UP + '/io.mjs', 'dump', IN, d], check=True, stdout=subprocess.DEVNULL)
out = wrap.run(d, g); json.dump(out, open(d + '/out.json', 'w'))
if len(sys.argv) > 2: C = json.load(open(sys.argv[2])); C.setdefault('riowrapt', {})['eye'] = out['_extras']['eye']; json.dump(C, open(sys.argv[2], 'w'))
subprocess.run(['node', UP + '/io.mjs', 'write', IN, d, OUT], check=True); print('%.0f s' % (time.time() - t))
