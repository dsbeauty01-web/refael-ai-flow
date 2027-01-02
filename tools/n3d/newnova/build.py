"""python3 build.py DUMPDIR OUTDIR : all new parts of New Nova (c=new-nova-room). See README.md"""
import numpy as np, json, sys, os, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); D, O = sys.argv[1].rstrip('/'), sys.argv[2].rstrip('/'); os.makedirs(O, exist_ok=True); I = json.load(open(D+'/info.json')); names = I['names']
import hair as H
base, S, core = H.hair(D, names); out = dict(meshes={}, textures={'strands': O+'/strands.webp'}, texmat={'strands': 'nova_strands'})
# only points that are still used; the core of the new tail joins the same mesh (its colour = one calm strand place of the painted hair picture)
use = np.unique(np.concatenate([b.ravel() for b in base.values()])); new = np.zeros(I['meshes']['Tail']['n'], 'u4'); new[use] = np.arange(len(use)); nu = len(use)
for l, F in base.items(): np.concatenate([new[F], core['F']+nu]).astype('u4').tofile(f'{O}/{l}.F'); out['meshes'][l] = dict(points='Tail', mat='nova_face3mane', at={'TEXCOORD_0': 2, 'COLOR_0': 4, '_TAN': 3})
core['UV'] = np.tile([.385, .47], (len(core['P']), 1)); core['N'] = -core['N'] if 0 else core['N']
for k, t, c, q in (('P', 'f4', 3, 'P'), ('N', 'f4', 3, 'N'), ('TEXCOORD_0', 'f4', 2, 'UV'), ('COLOR_0', 'f4', 4, 'C'), ('J', 'u1', 4, 'J'), ('W', 'f4', 4, 'W'), ('TAN', 'f4', 3, 'T')): np.concatenate([np.fromfile(f'{D}/Tail.{k}', t).reshape(-1, c)[use], core[q].astype(t)]).astype(t).tofile(f'{O}/Tail.'+('_TAN' if k == 'TAN' else k))
for k, n, t in (('P', 'P', 'f4'), ('N', 'N', 'f4'), ('T', '_TAN', 'f4'), ('UV', 'TEXCOORD_0', 'f4'), ('C', 'COLOR_0', 'f4'), ('J', 'J', 'u1'), ('W', 'W', 'f4'), ('F', 'F', 'u4')): S[k].astype(t).tofile(f'{O}/Strands.{n}')
out['meshes']['Strands'] = dict(mat='nova_strands', at={'TEXCOORD_0': 2, 'COLOR_0': 4, '_TAN': 3})
for f in ('cloth', 'face'):
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), f+'.py')): __import__(f).build(D, O, I, out)
json.dump(out, open(O+'/out.json', 'w'))
