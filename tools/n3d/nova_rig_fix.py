"""Make a MetaPerson (or any Mixamo-named, +Z facing) avatar pose correctly in TalkingHead.

TalkingHead sets each bone's LOCAL rotation from Ready Player Me pose templates, so a rig whose
bone frames differ from RPM's gets bent: Nova's head pitched down and turned, eyes looking down.
This rebuilds every bone's frame to RPM's (swung so the bone still points at its own child),
keeps every joint where it is, and rewrites the inverse bind matrices so the rest shape is
unchanged. Also puts LeftEye/RightEye at the real eye centres (found from the eyeLook shapes),
since TalkingHead uses them for avatar height, framing and gaze.

usage: python3 nova_rig_fix.py in.glb rpm_reference.glb out.glb
"""
import sys
sys.path.insert(0, __import__('os').path.dirname(__file__))
from glbio import *

src, ref, out = sys.argv[1:4]
j, b = load(src)
rj, rb = load(ref)

CHILD = {'Hips': 'Spine', 'Spine': 'Spine1', 'Spine1': 'Spine2', 'Spine2': 'Neck', 'Neck': 'Head'}
for S in ('Left', 'Right'):
    CHILD.update({f'{S}Shoulder': f'{S}Arm', f'{S}Arm': f'{S}ForeArm', f'{S}ForeArm': f'{S}Hand',
                  f'{S}Hand': f'{S}HandMiddle1', f'{S}UpLeg': f'{S}Leg', f'{S}Leg': f'{S}Foot',
                  f'{S}Foot': f'{S}ToeBase'})
    for F in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
        CHILD[f'{S}Hand{F}1'] = f'{S}Hand{F}2'; CHILD[f'{S}Hand{F}2'] = f'{S}Hand{F}3'


def rd(ai):
    """accessor reader that understands sparse accessors"""
    a = j['accessors'][ai]; nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    base = acc_read(j, b, ai).astype(np.float64) if 'bufferView' in a else np.zeros((a['count'], nc))
    if 'sparse' in a:
        s = a['sparse']; cnt = s['count']
        ib = j['bufferViews'][s['indices']['bufferView']]
        dt = {5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[s['indices']['componentType']]
        idx = np.frombuffer(b, dtype=dt, count=cnt, offset=ib.get('byteOffset', 0) + s['indices'].get('byteOffset', 0))
        vb = j['bufferViews'][s['values']['bufferView']]
        vals = np.frombuffer(b, dtype=np.float32, count=cnt * nc,
                             offset=vb.get('byteOffset', 0) + s['values'].get('byteOffset', 0)).reshape(cnt, nc)
        base = base.copy(); base[idx] = vals
    return base


def unit(M):
    return M / np.linalg.norm(M, axis=0)


def swing(a, c):
    a = a / np.linalg.norm(a); c = c / np.linalg.norm(c)
    v = np.cross(a, c); d = float(np.dot(a, c))
    if np.linalg.norm(v) < 1e-8:
        return np.eye(3) if d > 0 else R.from_rotvec(np.pi * np.array([0, 0, 1.])).as_matrix()
    return R.from_rotvec(v / np.linalg.norm(v) * np.arccos(np.clip(d, -1, 1))).as_matrix()


RW, _ = world_mats(rj)
ridx = {n.get('name'): i for i, n in enumerate(rj['nodes'])}
W, parent = world_mats(j)
idx = {n.get('name'): i for i, n in enumerate(j['nodes'])}
joints = list(j['skins'][0]['joints'])

# real eye centres from the eyeLook shapes (vertices that move most when the eye looks up)
mesh_node = next(i for i, n in enumerate(j['nodes']) if 'mesh' in n and 'skin' in n and 'targetNames' in (j['meshes'][n['mesh']].get('extras') or {}))
Mmesh = W[mesh_node]
m = j['meshes'][j['nodes'][mesh_node]['mesh']]; tn = m['extras']['targetNames']
eye_pos = {}
for side, shape in (('LeftEye', 'eyeLookUpLeft'), ('RightEye', 'eyeLookUpRight')):
    pts = []
    for pr in m['primitives']:
        if shape not in tn: continue
        P = rd(pr['attributes']['POSITION']); D = rd(pr['targets'][tn.index(shape)]['POSITION'])
        mag = np.linalg.norm(D, axis=1)
        if mag.max() > 1e-6: pts.append(P[mag > 0.5 * mag.max()])
    if not pts:  # no eyeLook shapes (e.g. a baked Blender rig): the eye bone already sits at the eye centre
        eye_pos[side] = W[idx[side]][:3, 3].copy() if side in idx else None; continue
    c = np.vstack(pts).mean(0)
    eye_pos[side] = (Mmesh @ np.r_[c, 1])[:3]

# new world frames
pos, Q = {}, {}
for i in range(len(j['nodes'])):
    pos[i] = W[i][:3, 3].copy(); Q[i] = unit(W[i][:3, :3])
for i in joints:
    nm = j['nodes'][i]['name']
    if nm not in ridx: continue
    Rr = unit(RW[ridx[nm]][:3, :3])
    if nm in CHILD and CHILD[nm] in idx and CHILD[nm] in ridx:
        dv = W[idx[CHILD[nm]]][:3, 3] - W[i][:3, 3]
        dr = RW[ridx[CHILD[nm]]][:3, 3] - RW[ridx[nm]][:3, 3]
        Q[i] = swing(dr, dv) @ Rr
    else:
        Q[i] = Rr
for side in ('LeftEye', 'RightEye'):
    if side in idx and eye_pos.get(side) is not None:
        i = idx[side]; pos[i] = eye_pos[side]; Q[i] = unit(RW[ridx[side]][:3, :3])

rebuilt = set(joints) | {idx[s] for s in ('LeftEye', 'RightEye') if s in idx}

# local TRS for every rebuilt node (parent frames are already the new ones)
for i in rebuilt:
    n = j['nodes'][i]; p = parent.get(i)
    Mw = np.eye(4); Mw[:3, :3] = Q[i]; Mw[:3, 3] = pos[i]
    if p is not None:
        Mp = np.eye(4); Mp[:3, :3] = Q[p]; Mp[:3, 3] = pos[p]
        if p not in rebuilt:
            Mp = W[p]
        L = np.linalg.inv(Mp) @ Mw
    else:
        L = Mw
    n.pop('matrix', None); n.pop('scale', None)
    n['translation'] = [float(x) for x in L[:3, 3]]
    n['rotation'] = [float(x) for x in R.from_matrix(L[:3, :3]).as_quat()]

# inverse bind matrices: keep each joint's rest skinning identical
s = j['skins'][0]
old = acc_read(j, b, s['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
new = []
for k, ji in enumerate(joints):
    Mw = np.eye(4); Mw[:3, :3] = Q[ji]; Mw[:3, 3] = pos[ji]
    new.append((np.linalg.inv(Mw) @ W[ji] @ old[k]).T.reshape(-1))
acc_write_inplace(j, b, s['inverseBindMatrices'], np.array(new))

save(out, j, b)
print('eyes', {k: np.round(v, 3).tolist() for k, v in eye_pos.items()}, '->', out)
