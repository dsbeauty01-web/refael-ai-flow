"""RIO-HEAD (lane n45): python3 build.py IN.glb OUT.glb   (IN = public/n3d/puppet/rio-star.glb of main)
Reads the packed model (io.mjs), gives him the new head (head.py: form by a smooth warp of the whole head so every face shape is carried over; eyes.py; hair.py) and packs it again.
Work folder: $W (default /dev/shm/rh/). Needs node with @gltf-transform + meshoptimizer, numpy, scipy."""
import sys, os, subprocess, json, time
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
IN, OUT = sys.argv[1:3]; W = os.environ.get('W', '/dev/shm/rh/'); d = W + 'm'; t = time.time()
subprocess.run(['node', H + '/io.mjs', 'dump', IN, d], check=True, stdout=subprocess.DEVNULL)
import head
out = head.run(d)
json.dump(out, open(d + '/out.json', 'w'))
# the page must know where the new eyeballs sit: written into the page config (key riohead.eye)
cf = os.path.join(H, '../../../public/n3d/live/rio-head.json'); C = json.load(open(cf)); C.setdefault('riohead', {})['eye'] = out['_extras']['eye']; json.dump(C, open(cf, 'w'))
subprocess.run(['node', H + '/io.mjs', 'write', IN, d, OUT], check=True); print('%.0f s' % (time.time() - t))
