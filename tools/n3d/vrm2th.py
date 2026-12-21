"""Convert a VRoid VRM 0.x (T-pose, faces -Z, J_Bip bones) into a TalkingHead-ready GLB.
Bone frames are rebuilt to match a Ready Player Me rig (so TalkingHead's absolute pose quaternions
mean the same thing), the model is turned to face +Z, VRoid mouth shapes get viseme names.
usage: python3 vrm2th.py in.vrm rpm_reference.glb out.glb"""
import sys, copy
sys.path.insert(0, __import__('os').path.dirname(__file__))
from glbio import *

src, ref, out = sys.argv[1:4]
j, b = load(src)
rj, rb = load(ref)

MAP = {'J_Bip_C_Hips': 'Hips', 'J_Bip_C_Spine': 'Spine', 'J_Bip_C_Chest': 'Spine1',
       'J_Bip_C_UpperChest': 'Spine2', 'J_Bip_C_Neck': 'Neck', 'J_Bip_C_Head': 'Head'}
for s, S in (('L', 'Left'), ('R', 'Right')):
    MAP.update({f'J_Bip_{s}_Shoulder': f'{S}Shoulder', f'J_Bip_{s}_UpperArm': f'{S}Arm',
                f'J_Bip_{s}_LowerArm': f'{S}ForeArm', f'J_Bip_{s}_Hand': f'{S}Hand',
                f'J_Bip_{s}_UpperLeg': f'{S}UpLeg', f'J_Bip_{s}_LowerLeg': f'{S}Leg',
                f'J_Bip_{s}_Foot': f'{S}Foot', f'J_Bip_{s}_ToeBase': f'{S}ToeBase',
                f'J_Adj_{s}_FaceEye': f'{S}Eye'})
    for f, F in (('Thumb', 'Thumb'), ('Index', 'Index'), ('Middle', 'Middle'), ('Ring', 'Ring'), ('Little', 'Pinky')):
        for k in (1, 2, 3):
            MAP[f'J_Bip_{s}_{f}{k}'] = f'{S}Hand{F}{k}'
# primary child used for a bone's direction
CHILD = {'Hips': 'Spine', 'Spine': 'Spine1', 'Spine1': 'Spine2', 'Spine2': 'Neck', 'Neck': 'Head'}
for S in ('Left', 'Right'):
    CHILD.update({f'{S}Shoulder': f'{S}Arm', f'{S}Arm': f'{S}ForeArm', f'{S}ForeArm': f'{S}Hand',
                  f'{S}Hand': f'{S}HandMiddle1', f'{S}UpLeg': f'{S}Leg', f'{S}Leg': f'{S}Foot',
                  f'{S}Foot': f'{S}ToeBase'})
    for F in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
        CHILD[f'{S}Hand{F}1'] = f'{S}Hand{F}2'; CHILD[f'{S}Hand{F}2'] = f'{S}Hand{F}3'

# ---- reference RPM rest rotations (world) ----
RW, _ = world_mats(rj)
ridx = {n['name']: i for i, n in enumerate(rj['nodes'])}
def rrot(name):
    M = RW[ridx[name]][:3, :3]
    return M / np.linalg.norm(M, axis=0)

# ---- source world transforms ----
W, parent = world_mats(j)
names = [n.get('name', f'n{i}') for i, n in enumerate(j['nodes'])]
FLIP = R.from_euler('y', 180, degrees=True).as_matrix()
F4 = np.eye(4); F4[:3, :3] = FLIP

for i, n in enumerate(j['nodes']):
    if n.get('name') in MAP: n['name'] = MAP[n['name']]
idx = {n['name']: i for i, n in enumerate(j['nodes'])}

joints = set()
for s in j['skins']: joints.update(s['joints'])
bones = set(joints) | {idx[v] for v in MAP.values() if v in idx}

pos = {i: FLIP @ W[i][:3, 3] for i in range(len(j['nodes']))}
Q = {}
hip_anc = set()
_k = idx['Hips']
while _k in parent:
    _k = parent[_k]; hip_anc.add(_k)
def swing(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b)
    v = np.cross(a, b); c = float(np.dot(a, b))
    if np.linalg.norm(v) < 1e-8: return np.eye(3) if c > 0 else R.from_rotvec(np.pi * np.array([0, 0, 1.])).as_matrix()
    return R.from_rotvec(v / np.linalg.norm(v) * np.arccos(np.clip(c, -1, 1))).as_matrix()

for i in range(len(j['nodes'])):
    nm = j['nodes'][i]['name']
    if nm in ridx and nm in set(MAP.values()):
        Rr = rrot(nm)
        if nm in CHILD and CHILD[nm] in idx and CHILD[nm] in ridx:
            dv = pos[idx[CHILD[nm]]] - pos[i]
            dr = RW[ridx[CHILD[nm]]][:3, 3] - RW[ridx[nm]][:3, 3]
            Q[i] = swing(dr, dv) @ Rr
        else:
            Q[i] = Rr
    elif i in bones and i in hip_anc:  # skeleton root above Hips: identity, like RPM's Armature
        Q[i] = np.eye(3)
    elif i in bones:
        Wr = W[i][:3, :3] / np.linalg.norm(W[i][:3, :3], axis=0)
        Q[i] = FLIP @ Wr
    else:  # non-bone helper/group nodes keep their original transform
        Wr = W[i][:3, :3] / np.linalg.norm(W[i][:3, :3], axis=0)
        Q[i] = Wr; pos[i] = W[i][:3, 3]

# rebuild local TRS for every node under a skeleton (all nodes, consistent)
for i, n in enumerate(j['nodes']):
    p = parent.get(i)
    if 'mesh' in n:  # meshes: keep identity, re-parent later
        continue
    Mw = np.eye(4); Mw[:3, :3] = Q[i]; Mw[:3, 3] = pos[i]
    if p is not None and 'mesh' not in j['nodes'][p]:
        Mp = np.eye(4); Mp[:3, :3] = Q[p]; Mp[:3, 3] = pos[p]
        L = np.linalg.inv(Mp) @ Mw
    else:
        L = Mw
    n.pop('matrix', None)
    n['translation'] = [float(x) for x in L[:3, 3]]
    n['rotation'] = [float(x) for x in R.from_matrix(L[:3, :3]).as_quat()]
    n.pop('scale', None)

# inverse bind matrices: at rest every joint skins to FLIP (mesh turned to face +Z)
for s in j['skins']:
    ibm = []
    for ji in s['joints']:
        Mw = np.eye(4); Mw[:3, :3] = Q[ji]; Mw[:3, 3] = pos[ji]
        ibm.append((np.linalg.inv(Mw) @ F4).T.reshape(-1))
    acc_write_inplace(j, b, s['inverseBindMatrices'], np.array(ibm))
    s.pop('skeleton', None)

# single root named Armature holding everything
roots = j['scenes'][0]['nodes']
for i in roots:
    if j['nodes'][i].get('name') == 'Root': j['nodes'][i]['name'] = 'SkelRoot'
j['nodes'].append({'name': 'Armature', 'children': list(roots)})
j['scenes'][0]['nodes'] = [len(j['nodes']) - 1]

# morph target names (three.js reads mesh.extras.targetNames)
REN = {'Fcl_MTH_A': 'viseme_aa', 'Fcl_MTH_I': 'viseme_I', 'Fcl_MTH_U': 'viseme_U', 'Fcl_MTH_E': 'viseme_E',
       'Fcl_MTH_O': 'viseme_O', 'Fcl_EYE_Close_L': 'eyeBlinkLeft', 'Fcl_EYE_Close_R': 'eyeBlinkRight',
       'Fcl_MTH_Fun': 'mouthSmile', 'Fcl_BRW_Surprised': 'browInnerUp'}
for m in j['meshes']:
    tn = None
    for pr in m['primitives']:
        tn = tn or (pr.get('extras') or {}).get('targetNames')
    if tn:
        short = [t.split('_', 4)[-1] if 'Fcl_' not in t else 'Fcl_' + t.split('Fcl_')[1] for t in tn]
        m['extras'] = {'targetNames': [REN.get(t, t) for t in short]}


# ---- bake a full TalkingHead face: ARKit 52 + 15 Oculus visemes from VroID shapes ----
ARKIT = ['eyeBlinkLeft','eyeLookDownLeft','eyeLookInLeft','eyeLookOutLeft','eyeLookUpLeft','eyeSquintLeft','eyeWideLeft',
 'eyeBlinkRight','eyeLookDownRight','eyeLookInRight','eyeLookOutRight','eyeLookUpRight','eyeSquintRight','eyeWideRight',
 'jawForward','jawLeft','jawRight','jawOpen','mouthClose','mouthFunnel','mouthPucker','mouthLeft','mouthRight',
 'mouthSmileLeft','mouthSmileRight','mouthFrownLeft','mouthFrownRight','mouthDimpleLeft','mouthDimpleRight',
 'mouthStretchLeft','mouthStretchRight','mouthRollLower','mouthRollUpper','mouthShrugLower','mouthShrugUpper',
 'mouthPressLeft','mouthPressRight','mouthLowerDownLeft','mouthLowerDownRight','mouthUpperUpLeft','mouthUpperUpRight',
 'browDownLeft','browDownRight','browInnerUp','browOuterUpLeft','browOuterUpRight','cheekPuff','cheekSquintLeft',
 'cheekSquintRight','noseSneerLeft','noseSneerRight','tongueOut']
VIS = ['viseme_sil','viseme_PP','viseme_FF','viseme_TH','viseme_DD','viseme_kk','viseme_CH','viseme_SS','viseme_nn',
       'viseme_RR','viseme_aa','viseme_E','viseme_I','viseme_O','viseme_U']
RECIPE = {
 'jawOpen': {'viseme_aa': 0.7}, 'mouthFunnel': {'viseme_O': 0.6}, 'mouthPucker': {'viseme_U': 0.7},
 'mouthSmileLeft': {'mouthSmile': 0.6}, 'mouthSmileRight': {'mouthSmile': 0.6},
 'mouthFrownLeft': {'Fcl_MTH_Sorrow': 0.5}, 'mouthFrownRight': {'Fcl_MTH_Sorrow': 0.5},
 'eyeSquintLeft': {'Fcl_EYE_Joy_L': 0.35}, 'eyeSquintRight': {'Fcl_EYE_Joy_R': 0.35},
 'cheekSquintLeft': {'Fcl_EYE_Joy_L': 0.25}, 'cheekSquintRight': {'Fcl_EYE_Joy_R': 0.25},
 'eyeWideLeft': {'Fcl_EYE_Surprised': 0.5}, 'eyeWideRight': {'Fcl_EYE_Surprised': 0.5},
 'browDownLeft': {'Fcl_BRW_Angry': 0.5}, 'browDownRight': {'Fcl_BRW_Angry': 0.5},
 'browOuterUpLeft': {'browInnerUp': 0.5}, 'browOuterUpRight': {'browInnerUp': 0.5},
 'mouthLowerDownLeft': {'viseme_E': 0.3}, 'mouthLowerDownRight': {'viseme_E': 0.3},
 'mouthStretchLeft': {'viseme_I': 0.3}, 'mouthStretchRight': {'viseme_I': 0.3},
 'viseme_PP': {'viseme_U': 0.12}, 'viseme_FF': {'viseme_I': 0.35, 'viseme_U': 0.1},
 'viseme_TH': {'viseme_E': 0.35}, 'viseme_DD': {'viseme_E': 0.45, 'viseme_aa': 0.1},
 'viseme_kk': {'viseme_aa': 0.45}, 'viseme_CH': {'viseme_U': 0.4, 'viseme_I': 0.3},
 'viseme_SS': {'viseme_I': 0.55}, 'viseme_nn': {'viseme_E': 0.3, 'viseme_aa': 0.1}, 'viseme_RR': {'viseme_O': 0.45},
}
GAIN = 1.5  # anime mouths are small; open them more per unit of viseme
for m in j['meshes']:
    names = (m.get('extras') or {}).get('targetNames') or []
    for vn in ('viseme_aa', 'viseme_I', 'viseme_U', 'viseme_E', 'viseme_O'):
        if vn not in names: continue
        k = names.index(vn); done = set()
        for pr in m['primitives']:
            ai = pr['targets'][k]['POSITION']
            if ai in done or 'bufferView' not in j['accessors'][ai] or 'sparse' in j['accessors'][ai]: continue
            done.add(ai); d = acc_read(j, b, ai) * GAIN
            acc_write_inplace(j, b, ai, d)
            j['accessors'][ai]['min'] = [float(x) for x in d.min(0)]; j['accessors'][ai]['max'] = [float(x) for x in d.max(0)]
def add_f32(arr):
    arr = np.ascontiguousarray(arr, dtype=np.float32)
    while len(b) % 4: b.append(0)
    off = len(b); b.extend(arr.tobytes())
    j['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': arr.nbytes})
    a = {'bufferView': len(j['bufferViews']) - 1, 'componentType': 5126, 'count': int(arr.shape[0]), 'type': 'VEC3',
         'min': [float(x) for x in arr.min(0)], 'max': [float(x) for x in arr.max(0)]}
    j['accessors'].append(a); return len(j['accessors']) - 1
def zero_acc(count):
    j['accessors'].append({'componentType': 5126, 'count': count, 'type': 'VEC3', 'min': [0, 0, 0], 'max': [0, 0, 0]})
    return len(j['accessors']) - 1
for m in j['meshes']:
    names = (m.get('extras') or {}).get('targetNames')
    if not names: continue
    want = [n for n in ARKIT + VIS if n not in names]
    for pr in m['primitives']:
        cnt = j['accessors'][pr['attributes']['POSITION']]['count']
        zp = zn = None
        for n in want:
            t = {}
            for attr in ('POSITION', 'NORMAL'):
                if attr not in pr['targets'][0]: continue
                rec = RECIPE.get(n)
                if rec:
                    acc = np.zeros((cnt, 3), np.float32)
                    for k, w in rec.items():
                        if k not in names: continue  # VRM 1.0 exports carry fewer named shapes
                        src_t = pr['targets'][names.index(k)]
                        if attr not in src_t: continue
                        acc += w * acc_read(j, b, src_t[attr])
                    if np.abs(acc).max() > 0:
                        t[attr] = add_f32(acc); continue
                if attr == 'POSITION':
                    zp = zp if zp is not None else zero_acc(cnt); t[attr] = zp
                else:
                    zn = zn if zn is not None else zero_acc(cnt); t[attr] = zn
            pr['targets'].append(t)
    m['extras']['targetNames'] = names + want
    for pr in m['primitives']: pr.pop('extras', None)
    m['weights'] = [0.0] * len(m['extras']['targetNames'])
j['buffers'][0]['byteLength'] = len(b)

# strip VRM extension, plain PBR look
j.get('extensions', {}).pop('VRM', None)
if not j.get('extensions'): j.pop('extensions', None)
j['extensionsUsed'] = [e for e in j.get('extensionsUsed', []) if e != 'VRM']
for mat in j.get('materials', []):
    pbr = mat.setdefault('pbrMetallicRoughness', {})
    pbr['metallicFactor'] = 0.0; pbr['roughnessFactor'] = 0.9
if len(sys.argv) > 4 and sys.argv[4] == 'pink':  # Nova look: pink hair, soft brows
    for mat in j['materials']:
        if 'Tops' in mat['name'] and len(sys.argv) > 5 and sys.argv[5] == 'purple':  # Nova's purple top
            mat['pbrMetallicRoughness']['baseColorFactor'] = [0.62, 0.42, 0.95, 1]
        if mat['name'].endswith('_HAIR') or mat['name'].endswith('_HAIR_01'):
            mat['pbrMetallicRoughness']['baseColorFactor'] = [1.0, 0.52, 0.74, 1]
        if 'FaceBrow' in mat['name']:
            mat['pbrMetallicRoughness']['baseColorFactor'] = [0.62, 0.32, 0.45, 1]
save(out, j, b)
print('ok', out, 'morph meshes:', [(m['name'], len(m['extras']['targetNames'])) for m in j['meshes'] if 'extras' in m])
