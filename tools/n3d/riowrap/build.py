"""RIOWRAP (lane n52): python3 build.py IN.glb OUT.glb GENDIR [PAGE.json]   (IN = public/n3d/puppet/rio-star.glb of main; GENDIR = the aligned generated head)
Work folder: $W (default /dev/shm/wrap/). Needs node with @gltf-transform + meshoptimizer in $W/npm, numpy, scipy."""
import sys, os, subprocess, json, time
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
IN, OUT, GEN = sys.argv[1:4]; W = os.environ.get('W', '/dev/shm/wrap/'); d = W + 'mw'; t = time.time(); env = dict(os.environ, NODE_PATH=W + 'npm/node_modules')
if not os.path.exists(H + '/node_modules'): os.symlink(W + 'npm/node_modules', H + '/node_modules')
subprocess.run(['node', H + '/io.mjs', 'dump', IN, d], check=True, stdout=subprocess.DEVNULL)
import wrap as head
out = head.run(d, GEN); json.dump(out, open(d + '/out.json', 'w'))
if len(sys.argv) > 4: C = json.load(open(sys.argv[4])); C.setdefault('riowrap', {})['eye'] = out['_extras']['eye']; json.dump(C, open(sys.argv[4], 'w'))
subprocess.run(['node', H + '/io.mjs', 'write', IN, d, OUT], check=True); print('%.0f s' % (time.time() - t))
