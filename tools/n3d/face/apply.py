"""python3 apply.py rio|nova IN.glb OUT.glb : the whole face job on whatever base model exists. Reads the packed model (io.mjs), sculpts base repairs and all face shapes (chars.py), writes and packs it again.
Needs: node with @gltf-transform + meshoptimizer (NODE_PATH), numpy, scipy. Work folder: $W (default /dev/shm/face/)."""
import sys, os, subprocess, json, time
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import sculpt, chars
who, IN, OUT = sys.argv[1:4]; W = os.environ.get('W', '/dev/shm/face/'); d = f'{W}m/{who}'; t = time.time()
subprocess.run(['node', H + '/io.mjs', 'dump', IN, d], check=True, stdout=subprocess.DEVNULL)
M = sculpt.Model(d, chars.PARTS[who]); base, shapes, order = getattr(chars, who)(M)
sculpt.write(M, d, base, shapes, order); subprocess.run(['node', H + '/io.mjs', 'write', IN, d, OUT], check=True); print(who, len(order), 'shapes', '%.0f s' % (time.time() - t))
