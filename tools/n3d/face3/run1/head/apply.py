"""python3 apply.py IN.glb OUT.glb : New Nova's head wrapped onto the Tripo head (lane n56, stage HEAD of NOVA-WRAP).
IN = public/n3d/puppet/nova-film.glb or the output of another stage. Same points, order, UVs, joints, weights, all 44 shape names.
Runs from the cache in this folder (wrap.npz = her fitted rest skin, skin.webp = the baked face picture) in well under a minute.
Without the cache, or with REFIT=1, the heavy steps run first (raw.py, prep.py, fit.py, rest.py, bake.py; about 4 minutes; they need the raw Tripo head in /dev/shm/nw/raw and align.json).
Needs: node with @gltf-transform/core, extensions, meshoptimizer, sharp (NODE_PATH or $W/npm/node_modules), python3 with numpy, scipy. Work folder: $W/head (default /dev/shm/nw/head)."""
import sys, os, subprocess, json, time, shutil
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
if len(sys.argv) < 3: raise SystemExit(__doc__)
IN, OUT = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]); W = os.environ.get('W', '/dev/shm/nw/'); WH = W + 'head/'; d = WH + 'm/apply'; t = time.time()
if not os.path.exists(IN): raise SystemExit('REFUSED: no such file ' + IN)
os.makedirs(d, exist_ok=True); nm = WH + 'node_modules'
if not os.path.exists(nm):   # a module script finds its packages only in a node_modules folder above it
    src = next((p for p in (os.environ.get('NODE_PATH', '').split(':') + [W + 'npm/node_modules']) if p and os.path.exists(p + '/@gltf-transform/core')), None)
    if not src: raise SystemExit('REFUSED: node packages not found (@gltf-transform/core, meshoptimizer, sharp). Set NODE_PATH.')
    os.symlink(src, nm)
shutil.copy(H + '/io.mjs', WH + 'io.mjs')
for f in os.listdir(d): os.remove(d + '/' + f)
r = subprocess.run(['node', WH + 'io.mjs', 'dump', IN, d], capture_output=True, text=True)
if r.returncode: raise SystemExit('REFUSED: the model could not be read:\n' + r.stderr[-800:])
ex = json.load(open(d + '/meta.json')).get('extras', {})
if ex.get('wraphead') and not os.environ.get('REFIT'): raise SystemExit('REFUSED: this model already has the wrapped head (%s). Give the model before this stage.' % ex['wraphead'])
meta = json.load(open(d + '/meta.json'))['meshes']; need = ['jawOpen', 'smileOpen', 'eyeBlinkLeft', 'eyeBlinkRight', 'mouthSmileLeft', 'mouthSmileRight']
for m in ('Face', 'FaceParts', 'Neck', 'Eyes'):
    if m not in meta: raise SystemExit('REFUSED: the model has no mesh named %s (found: %s)' % (m, ' '.join(meta)))
for m in ('Face', 'FaceParts'):
    miss = [n for n in need if n not in meta[m]['names']]
    if miss or len(meta[m]['names']) != 44: raise SystemExit('REFUSED: %s has %d shapes, 44 are needed (missing: %s). Give the model WITH the face of lane n44.' % (m, len(meta[m]['names']), ' '.join(miss) or 'none of the key ones'))
if meta['Face']['names'] != meta['FaceParts']['names']: raise SystemExit('REFUSED: Face and FaceParts do not carry the same shape names in the same order')
if os.environ.get('REFIT') or not os.path.exists(H + '/wrap.npz') or not (os.path.exists(H + '/skin.webp') or os.environ.get('NOSKIN')):
    if not os.path.exists(W + 'raw/nova-face3-tripo.glb') or not os.path.exists(W + 'align.json'): raise SystemExit('REFUSED: no cache (wrap.npz, skin.webp) and no raw Tripo head in %sraw + align.json to make it from.' % W)
    for s in ('raw.py', 'prep.py', 'fit.py', 'rest.py', 'bake.py'): print('...', s, flush=True); subprocess.run([sys.executable, H + '/' + s, IN], check=True)
import numpy as np, sculpt, build
M = sculpt.Model(d, ['Face', 'FaceParts']); build.build(M, d)
o = json.load(open(d + '/out.json'))
if not os.environ.get('NOSKIN'): o['__skin'] = H + '/skin.webp'
json.dump(o, open(d + '/out.json', 'w'))
r = subprocess.run(['node', WH + 'io.mjs', 'write', IN, d, OUT], capture_output=True, text=True); print(r.stdout.strip())
if r.returncode: raise SystemExit('FAILED while writing:\n' + r.stderr[-800:])
print('head wrapped: %s  %.2f MB (in: %.2f MB)  %.0f s' % (OUT, os.path.getsize(OUT) / 1e6, os.path.getsize(IN) / 1e6, time.time() - t))
