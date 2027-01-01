"""NOVA-WRAP, step C (run B): the clothes colours of the generated body on New Nova.   python3 tools/n3d/novawrap/body/apply.py IN.glb OUT.glb      (a few seconds, no graphics card)
IN = public/n3d/puppet/nova-film.glb, or the output of the hair and head stages (any order: this stage touches only three cloth pictures, A_color2, B_color2 and B_normal, no mesh, no bone, no weight, no UV).
What it does: puts the finished pictures data/tex_A_color2.webp (jacket, top, scarf) and data/tex_B_color2.webp (trousers, shoes, small parts) and data/tex_B_normal.webp (her own trouser folds, made calmer on the navy cloth) into the model. They were made once by make.sh from the raw generated body (not in the repo).
It stops if IN has no such pictures or if the UVs are not the ones the pictures were baked for (a short sum over Jacket and Trousers, data/made_for.json).
Needs: W (work folder, default /dev/shm/nw/) with npm/node_modules (@gltf-transform/core, extensions, functions, meshoptimizer, sharp)."""
import subprocess, sys, os, shutil, json
H = os.path.dirname(os.path.abspath(__file__)); W = os.environ.get('W', '/dev/shm/nw/')
if len(sys.argv) < 3: sys.exit(__doc__)
IN, OUT = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
for f in ('build', 'uvsum'): shutil.copy(f'{H}/{f}.mjs', f'{W}/npm/wb_{f}.mjs')
r = subprocess.run(['node', 'wb_uvsum.mjs', IN], cwd=W + '/npm', capture_output=True, text=True)
if r.returncode: sys.exit('STOPPED: could not read ' + IN + '\n' + r.stderr[-400:])
have = json.loads(r.stdout.splitlines()[-1]); want = json.load(open(H + '/data/made_for.json'))
def differs(k):
    a, b = want[k], have.get(k)
    if not isinstance(a, dict): return a != b
    if not b: return True
    # packing again rounds UVs (a few points change their grid cell), and a later stage may take a small piece OUT of a mesh (the face3 lane removes her old hair band from Trousers): fewer points are fine, new or moved ones are not
    more = sum(max(0, y - x) for x, y in zip(a['hist'], b['hist'])); less = sum(max(0, x - y) for x, y in zip(a['hist'], b['hist']))
    return more > .03 * a['points'] or less > .10 * a['points'] or b['area'] > a['area'] + .002 or b['area'] < a['area'] * .95
bad = [k for k in want if differs(k)]
if bad: sys.exit('STOPPED: the base differs from what the pictures were baked for: ' + ', '.join(bad) + ' (run make.sh again on this base)')
r = subprocess.run(['node', 'wb_build.mjs', IN, OUT, H + '/data'], cwd=W + '/npm', capture_output=True, text=True)
print('-- build:', '\n   '.join((r.stdout + r.stderr).splitlines()[-6:]), flush=True)
if r.returncode: sys.exit('STOPPED at: build')
print('written', OUT)
