"""VRM 1.0 (VRoid export, faces +Z) -> the VRM 0.x-like layout vrm2th.py expects:
- names the face morph targets from the VRM1 expression binds (aa->Fcl_MTH_A ...),
- turns the model 180 deg about Y so it faces -Z like VRM 0.x (vrm2th turns it back),
- drops VRMC_* extensions (springs/constraints/mtoon) the browser loader ignores anyway.
usage: python3 vrm1prep.py in.vrm out.vrm"""
import sys, os
sys.path.insert(0, sys.argv[3] if len(sys.argv) > 3 else '.')
from glbio import *
src, out = sys.argv[1:3]
j, b = load(src)
v = j['extensions']['VRMC_vrm']
# densify sparse accessors (VRM 1.0 stores morph targets sparse; the converters read dense data)
def _dense(ai):
    a = j['accessors'][ai]; sp = a['sparse']
    nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    base = acc_read(j, b, ai) if 'bufferView' in a else np.zeros((a['count'], nc), np.float32)
    ib = j['bufferViews'][sp['indices']['bufferView']]; it = {5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[sp['indices']['componentType']]
    idx = np.frombuffer(b, dtype=it, count=sp['count'], offset=ib.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).copy()
    vb = j['bufferViews'][sp['values']['bufferView']]
    val = np.frombuffer(b, dtype=np.float32, count=sp['count'] * nc, offset=vb.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(-1, nc).copy()
    base = base.astype(np.float32).copy(); base[idx.astype(np.int64)] = val
    while len(b) % 4: b.append(0)
    off = len(b); b.extend(base.tobytes())
    j['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': base.nbytes})
    a.pop('sparse'); a['bufferView'] = len(j['bufferViews']) - 1; a.pop('byteOffset', None)
for _i, _a in enumerate(j['accessors']):
    if 'sparse' in _a: _dense(_i)
j['buffers'][0]['byteLength'] = len(b)
EXN = {'aa': 'Fcl_MTH_A', 'ih': 'Fcl_MTH_I', 'ou': 'Fcl_MTH_U', 'ee': 'Fcl_MTH_E', 'oh': 'Fcl_MTH_O',
       'blinkLeft': 'Fcl_EYE_Close_L', 'blinkRight': 'Fcl_EYE_Close_R', 'happy': 'Fcl_MTH_Fun',
       'surprised': 'Fcl_BRW_Surprised', 'sad': 'Fcl_MTH_Sorrow', 'angry': 'Fcl_BRW_Angry'}
names = {}  # (mesh index) -> list
for ex, nm in EXN.items():
    e = v['expressions']['preset'].get(ex)
    if not e: continue
    for bind in e.get('morphTargetBinds', []):
        mi = j['nodes'][bind['node']]['mesh']
        nt = len(j['meshes'][mi]['primitives'][0]['targets'])
        lst = names.setdefault(mi, [f't{k}' for k in range(nt)])
        lst[bind['index']] = nm
# VRoid joy eye shapes (used by vrm2th recipes) are not presets in VRM1; reuse happy's eye part if absent
for mi, lst in names.items():
    for pr in j['meshes'][mi]['primitives']:
        pr.setdefault('extras', {})['targetNames'] = lst
    j['meshes'][mi]['extras'] = {'targetNames': lst}
    print('mesh', j['meshes'][mi]['name'], [n for n in lst if not n.startswith('t')])
# turn 180 about Y: negate x and z of vertex data and node translations, conjugate rotations
FL = np.array([-1, 1, -1], np.float32)
done = set()
for m in j['meshes']:
    for pr in m['primitives']:
        accs = [pr['attributes'].get(a) for a in ('POSITION', 'NORMAL')]
        for t in pr.get('targets', []): accs += [t.get('POSITION'), t.get('NORMAL')]
        for ai in accs:
            if ai is None or ai in done or 'bufferView' not in j['accessors'][ai]: continue
            done.add(ai); d = acc_read(j, b, ai) * FL; acc_write_inplace(j, b, ai, d)
            j['accessors'][ai]['min'] = [float(x) for x in d.min(0)]; j['accessors'][ai]['max'] = [float(x) for x in d.max(0)]
        if 'TANGENT' in pr['attributes']: pr['attributes'].pop('TANGENT')
F = R.from_euler('y', 180, degrees=True)
for n in j['nodes']:
    if 'translation' in n: t = n['translation']; n['translation'] = [-t[0], t[1], -t[2]]
    if 'rotation' in n: n['rotation'] = [float(x) for x in (F * R.from_quat(n['rotation']) * F.inv()).as_quat()]
# skins: inverse bind matrices M -> F M F^-1 (conjugate)
F4 = np.eye(4); F4[:3, :3] = F.as_matrix()
for s in j['skins']:
    ai = s['inverseBindMatrices']
    m = acc_read(j, b, ai).reshape(-1, 4, 4).transpose(0, 2, 1)
    m = np.array([F4 @ x @ F4.T for x in m])
    acc_write_inplace(j, b, ai, m.transpose(0, 2, 1).reshape(-1, 16))
# VRM0-style container so vrm2th's ext-stripping is a no-op; drop VRM1 extras
j['extensions'] = {k: x for k, x in j.get('extensions', {}).items() if not k.startswith('VRMC')}
if not j['extensions']: j.pop('extensions')
j['extensionsUsed'] = [e for e in j.get('extensionsUsed', []) if not e.startswith('VRMC')]
for n in j['nodes']:
    (n.get('extensions') or {}).pop('VRMC_node_constraint', None)
    if 'extensions' in n and not n['extensions']: n.pop('extensions')
for mat in j['materials']:
    (mat.get('extensions') or {}).pop('VRMC_materials_mtoon', None)
    if 'extensions' in mat and not mat['extensions']: mat.pop('extensions')
save(out, j, b)
print('ok', out)
