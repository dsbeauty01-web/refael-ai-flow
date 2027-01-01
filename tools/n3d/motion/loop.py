"""MOTION, round 9: the closed loop. The QA films the character and reads it with the same tracker as the film. What is still off, joint by joint and picture by picture, is fed back as a correction of the retarget's targets.
python3 loop.py CHAR TAG clip ..   reads $SRC/clip.qa.npz (film) and $QA/TAG/CHAR-clip.c.qa.npz (character as filmed in round TAG), adds to $W/CHAR/mo/clip.corr.npz (read by retarget.py when LOOPK > 0).
Only the slow part of the miss is fed back (median of 5 pictures, then a soft blur of GS pictures): the tracker's own shake from picture to picture must not get into the clip, and the film's stops come from the film's points as before.
arm [N, side, (elbow, wrist), xy]: metres of the character in the picture (y down), from the shoulder.   hip [N, xy]: metres, how far the hips must move against the ankles.   ank [N, foot, xy]: metres in the picture, each ankle from the hips after the hips' share.   foot [N, foot, (heel, toe)]: metres higher.   head, chest [N, xy]: metres in the picture (nose from the middle of the shoulders, shoulders from the hips).   hand [N, hand, 4 fingers]: tip-to-knuckle ratio, more = more open.   Gain: env GAIN (default .7)."""
import sys, os, json, numpy as np
from scipy.ndimage import gaussian_filter1d as gf, median_filter as mf
from qa import body, places, landing, nrm
W = os.environ.get('W', '/dev/shm/m/w'); QA = os.environ.get('QA', '/dev/shm/m/qa'); SRC = os.environ.get('SRC', W + '/src'); GAIN = float(os.environ.get('GAIN', '.7')); GS = float(os.environ.get('GS', '2'))
char, tag = sys.argv[1:3]
RS = json.load(open(f'{W}/{char}/m/rest.json')); P0 = {k: np.array(v['p']) for k, v in RS.items()}; ln = lambda a, b: float(np.linalg.norm(P0[a] - P0[b]))
ARM = [ln(S + 'Arm', S + 'ForeArm') + ln(S + 'ForeArm', S + 'Hand') for S in ('Left', 'Right')]; LEG = [ln(S + 'UpLeg', S + 'Leg') + ln(S + 'Leg', S + 'Foot') for S in ('Left', 'Right')]
HEADM = float(os.environ.get('HEADM', '.17')); SWM = ln('LeftArm', 'RightArm'); TOR = float(np.linalg.norm((P0['LeftArm'] + P0['RightArm']) / 2 - (P0['LeftUpLeg'] + P0['RightUpLeg']) / 2))
slow = lambda r: gf(mf(r, (5,) + (1,) * (r.ndim - 1)), GS, axis=0, mode='nearest')
for n in sys.argv[3:]:
    Kf, Kc = np.load(f'{SRC}/{n}.qa.npz'), np.load(f'{QA}/{tag}/{char}-{n}.c.qa.npz'); N = min(len(Kf['k']), len(Kc['k'])); bf, bc = body(Kf['k'][:N]), body(Kc['k'][:N]); Pf, Pc = places(bf, bf), places(bc, bf); sw = 1.; arm = np.zeros((N, 2, 2, 2)); out = f'{W}/{char}/mo/{n}.corr.npz'
    lf, lc = landing(bf, bf), landing(bc, bf); seen = np.clip((np.minimum(bf['c'], bc['c']) - .3) / .3, 0, 1)
    for s in (0, 1):
        ka = bf['arm'][s] / bf['sw']; kt = bf['torso'] / bf['sw']                       # film arm and trunk in shoulder widths: turns the QA's numbers back into parts of an arm or a trunk
        re = (Pf[:, s] - Pc[:, s]) / ka * ARM[s]; rw = (Pf[:, 2 + s] - Pc[:, 2 + s]) / ka * ARM[s]; rl = (lf[:, s] - lc[:, s]) / kt * TOR
        a, b = gf(nrm(Pf[:, 2 + s] - Pc[:, 2 + s]), 3), gf(nrm(lf[:, s] - lc[:, s]), 3); k = np.clip((a - b) / (.25 * (a + b) + 1e-6) + .5, 0, 1)[:, None]      # the QA counts a wrist as right when the arm's shape OR the place on the body is right: follow the nearer one
        arm[:, s, 0] = slow(re * seen[:, [5 + s]] * seen[:, [7 + s]]); arm[:, s, 1] = slow((rw * (1 - k) + rl * k) * seen[:, [5 + s]] * seen[:, [9 + s]])
    lg = [(Pf[:, 6 + s] - Pc[:, 6 + s]) / (bf['leg'][s] / bf['sw']) * LEG[s] for s in (0, 1)]; hip = slow(-(lg[0] + lg[1]) / 2 * np.minimum(seen[:, [15]], seen[:, [16]]))      # ankles from the hips, both legs: the hips move the other way
    foot = np.zeros((N, 2, 2)); hand = np.zeros((N, 2, 4)); fast = lambda r: gf(mf(r, (3,) + (1,) * (r.ndim - 1)), 1., axis=0, mode='nearest')
    for f, (h, t) in enumerate(((19, 17), (22, 20))):                                    # heel and toe: how high above its own lowest place, as the QA's contact measure reads it; in the character's metres
        for q, k in enumerate((h, t)): u = [(np.percentile(b['xy'][:, k, 1], 92) - b['xy'][:, k, 1]) / b['sw'] for b in (bf, bc)]; foot[:, f, q] = fast(np.clip((u[0] - u[1]) * SWM, -.08, .08) * seen[:, k])
    for s, h in enumerate((91, 112)):                                                    # fingers: tip against knuckle from the wrist, per finger, as the QA's hand measure reads it
        R_ = [np.stack([nrm(b['xy'][:, h + t] - b['xy'][:, h]) / (nrm(b['xy'][:, h + k] - b['xy'][:, h]) + 1e-6) for t, k in ((8, 5), (12, 9), (16, 13), (20, 17))], 1) for b in (bf, bc)]; ok = ((bf['c'][:, h:h + 21].mean(1) > .45) & (bc['c'][:, h:h + 21].mean(1) > .45))[:, None]
        hand[:, s] = slow(np.clip(R_[0] - R_[1], -1, 1) * ok)
    ok_ = lambda *k: np.min([seen[:, [q]] for q in k], 0); head = slow((Pf[:, 8] - Pc[:, 8]) / (bf['head'] / bf['sw']) * HEADM * ok_(0, 5, 6)); chest = slow((Pf[:, 11] - Pc[:, 11]) / (bf['torso'] / bf['sw']) * TOR * ok_(5, 6, 11, 12))     # nose from the middle of the shoulders, shoulders from the hips
    ank = np.stack([slow((lg[f] - (lg[0] + lg[1]) / 2) * np.minimum(seen[:, [15]], seen[:, [16]])) for f in (0, 1)], 1)      # each ankle from the hips, what is left after the hips' share: the stance (one foot ahead, feet apart)
    d = dict(arm=arm * GAIN, hip=hip * GAIN, foot=foot * GAIN, hand=hand * GAIN, head=head * GAIN, chest=chest * GAIN, ank=ank * GAIN, rounds=1)
    if os.path.exists(out): o = np.load(out); d = dict(arm=o['arm'][:N] + d['arm'], hip=o['hip'][:N] + d['hip'], foot=o['foot'][:N] + d['foot'], hand=o['hand'][:N] + d['hand'], head=(o['head'][:N] if 'head' in o else 0) + d['head'], chest=(o['chest'][:N] if 'chest' in o else 0) + d['chest'], ank=(o['ank'][:N] if 'ank' in o else 0) + d['ank'], rounds=int(o['rounds']) + 1)
    np.savez(out, **d); print(n, char, 'round', d['rounds'], '| correction now, mean cm: elbow', (nrm(d['arm'][:, :, 0]).mean() * 100).round(1), 'wrist', (nrm(d['arm'][:, :, 1]).mean() * 100).round(1), 'hips', (nrm(d['hip']).mean() * 100).round(1), 'head', (nrm(d['head']).mean() * 100).round(1), 'chest', (nrm(d['chest']).mean() * 100).round(1), 'ankles', (nrm(d['ank']).mean() * 100).round(1), 'feet', (np.abs(d['foot']).mean() * 100).round(1), 'finger ratio', np.abs(d['hand']).mean().round(2), '| last miss fed back, cm: wrist', (nrm(arm[:, :, 1]).mean() * 100).round(1), 'hips', (nrm(hip).mean() * 100).round(1))
