# Rain viseme + face poses, designed from her face controls (Blender Studio "Rain" rig v2, CC-BY 4.0).
# Probed in Blender 3.6 (face looks to -Y): MSTR-Jaw rotX+ opens the jaw; ACT-Lips_Corner.<s> loc z = corner out(+)/in(-),
# loc y = corner up; MSTR-UpperLip/LowerLip loc y = lip up; ACT-Lip_Roll_Lower/Upper rotX+ = lip rolls in;
# MSTR-Mouth loc z+ = whole mouth forward; GRP-Lip_Top.M/Bot.M loc x+ = press back, loc y = up;
# SK-Lip_Puff_Upper/Lower loc y+ = pout; ACT-Eyelid_Upper/Lower loc y = lid up; MSTR-Eyebrow loc y = brow up.
# Lip rules (Rain and Ellie): jaw sets the height and lips set the shape (kept separate so blends add cleanly);
# P/B/M sealed and slightly pressed, jaw shut; F/V lower lip tucked under the top teeth; O/U rounded (corners in,
# lips forward, top up / bottom down), U tighter with less jaw; I/E spread with the top teeth showing, I nearly shut;
# consonants small and mostly jaw so neighbours blend without flapping; silence = exact rest with lips touching.
def C(out=0, up=0, side=None):
    sides = ('L', 'R') if side is None else (side,)
    return {f'ACT-Lips_Corner.{s}': {'loc': (0, up, out)} for s in sides}
def J(a): return {'MSTR-Jaw': {'rot': (a, 0, 0)}}
def M(fwd=0, up_lip=0, lo_lip=0, roll_lo=0, roll_up=0, press=0, oval=0, pout=0):
    d = {}
    if fwd: d['MSTR-Mouth'] = {'loc': (0, 0, fwd)}
    if up_lip: d['MSTR-UpperLip'] = {'loc': (0, up_lip, 0)}
    if lo_lip: d['MSTR-LowerLip'] = {'loc': (0, lo_lip, 0)}
    if roll_lo: d['ACT-Lip_Roll_Lower'] = {'rot': (roll_lo, 0, 0)}
    if roll_up: d['ACT-Lip_Roll_Upper'] = {'rot': (roll_up, 0, 0)}
    if press or oval:
        d['GRP-Lip_Top.M'] = {'loc': (press, oval, 0)}; d['GRP-Lip_Bot.M'] = {'loc': (press, -oval, 0)}
    if pout: d['SK-Lip_Puff_Upper'] = {'loc': (0, pout, 0)}; d['SK-Lip_Puff_Lower'] = {'loc': (0, pout, 0)}
    return d
def L(b, loc): return {b: {'loc': loc}}
def mix(*ds):
    out = {}
    for d in ds:
        for k, v in d.items():
            o = out.setdefault(k, {})
            for t, vec in v.items(): o[t] = tuple(a + b for a, b in zip(o.get(t, (0, 0, 0)), vec))
    return out
POSES = {
 'aa': mix(J(0.26), C(-0.002)),
 'E':  mix(J(0.14), C(0.006), M(up_lip=0.0015)),
 'I':  mix(J(0.06), C(0.009, 0.002), M(up_lip=0.002, lo_lip=-0.001)),
 'O':  mix(J(0.13), C(-0.012), M(fwd=0.005, pout=0.003, oval=0.0015)),
 'U':  mix(J(0.04), C(-0.018), M(fwd=0.008, pout=0.005, oval=0.0)),
 'PP': M(press=0.0015, roll_up=0.12, roll_lo=0.12, lo_lip=0.0015),
 'FF': mix(J(0.07), C(0.003), M(roll_lo=0.6, lo_lip=0.002, up_lip=0.0035)),
 'TH': mix(J(0.09), C(0.002), M(up_lip=0.001)),
 'DD': mix(J(0.09), C(0.003)),
 'kk': mix(J(0.13), C(0.002)),
 'CH': mix(J(0.06), C(-0.012), M(fwd=0.009, pout=0.005, up_lip=0.0015)),
 'SS': mix(J(0.025), C(0.006), M(up_lip=0.0015, lo_lip=-0.001)),
 'nn': mix(J(0.07), C(0.002)),
 'RR': mix(J(0.06), C(-0.012), M(fwd=0.006, pout=0.003, oval=0.002)),
 'jawOpen': J(0.30), 'mouthClose': M(lo_lip=0.004, up_lip=-0.002),
 'funnel': mix(C(-0.017), M(fwd=0.008, pout=0.004, oval=0.004)), 'pucker': mix(C(-0.024), M(fwd=0.013, pout=0.007)),
 'smileL': C(0.004, 0.007, 'L'), 'smileR': C(0.004, 0.007, 'R'),
 'stretchL': C(0.007, 0, 'L'), 'stretchR': C(0.007, 0, 'R'),
 'frownL': C(0.001, -0.005, 'L'), 'frownR': C(0.001, -0.005, 'R'),
 'lowerDown': M(lo_lip=-0.004), 'upperUp': M(up_lip=0.003),
 'blinkL': mix(L('ACT-Eyelid_Upper.L', (0, -0.0175, 0)), L('ACT-Eyelid_Lower.L', (0, 0.004, 0))),
 'blinkR': mix(L('ACT-Eyelid_Upper.R', (0, -0.0175, 0)), L('ACT-Eyelid_Lower.R', (0, 0.004, 0))),
 'wideL': L('ACT-Eyelid_Upper.L', (0, 0.004, 0)), 'wideR': L('ACT-Eyelid_Upper.R', (0, 0.004, 0)),
 'squintL': L('ACT-Eyelid_Lower.L', (0, 0.005, 0)), 'squintR': L('ACT-Eyelid_Lower.R', (0, 0.005, 0)),
 'browUpL': L('MSTR-Eyebrow.L', (0, 0.006, 0)), 'browUpR': L('MSTR-Eyebrow.R', (0, 0.006, 0)),
 'browDownL': L('MSTR-Eyebrow.L', (0, -0.005, 0)), 'browDownR': L('MSTR-Eyebrow.R', (0, -0.005, 0)),
 'cheekL': L('ACT-Cheek_Outer.L', (0, 0.006, 0)), 'cheekR': L('ACT-Cheek_Outer.R', (0, 0.006, 0)),
 'sneerL': L('ACT-Sneer.L', (0, 0.006, 0)), 'sneerR': L('ACT-Sneer.R', (0, 0.006, 0)),
}
TONGUE = {'TH': 0.35, 'DD': 0.2, 'nn': 0.2}
# target name -> [(pose, weight)]
R = {'viseme_sil': [], 'viseme_aa': [('aa', 1)], 'viseme_E': [('E', 1)], 'viseme_I': [('I', 1)], 'viseme_O': [('O', 1)],
     'viseme_U': [('U', 1)], 'viseme_PP': [('PP', 1)], 'viseme_FF': [('FF', 1)], 'viseme_TH': [('TH', 1)],
     'viseme_DD': [('DD', 1)], 'viseme_kk': [('kk', 1)], 'viseme_CH': [('CH', 1)], 'viseme_SS': [('SS', 1)],
     'viseme_nn': [('nn', 1)], 'viseme_RR': [('RR', 1)],
     'jawOpen': [('jawOpen', 1)], 'mouthClose': [('mouthClose', 1)], 'mouthFunnel': [('funnel', 1)], 'mouthPucker': [('pucker', 1)],
     'mouthSmileLeft': [('smileL', 1)], 'mouthSmileRight': [('smileR', 1)], 'mouthStretchLeft': [('stretchL', 1)], 'mouthStretchRight': [('stretchR', 1)],
     'mouthFrownLeft': [('frownL', 1)], 'mouthFrownRight': [('frownR', 1)], 'mouthLowerDownLeft': [('lowerDown', 0.5)], 'mouthLowerDownRight': [('lowerDown', 0.5)],
     'mouthUpperUpLeft': [('upperUp', 0.5)], 'mouthUpperUpRight': [('upperUp', 0.5)], 'mouthPressLeft': [('PP', 0.5)], 'mouthPressRight': [('PP', 0.5)],
     'mouthRollLower': [('FF', 0.6)], 'mouthRollUpper': [('PP', 0.6)],
     'eyeBlinkLeft': [('blinkL', 1)], 'eyeBlinkRight': [('blinkR', 1)], 'eyeWideLeft': [('wideL', 1)], 'eyeWideRight': [('wideR', 1)],
     'eyeSquintLeft': [('squintL', 1)], 'eyeSquintRight': [('squintR', 1)], 'browInnerUp': [('browUpL', 0.5), ('browUpR', 0.5)],
     'browOuterUpLeft': [('browUpL', 1)], 'browOuterUpRight': [('browUpR', 1)], 'browDownLeft': [('browDownL', 1)], 'browDownRight': [('browDownR', 1)],
     'cheekSquintLeft': [('cheekL', 1)], 'cheekSquintRight': [('cheekR', 1)], 'noseSneerLeft': [('sneerL', 1)], 'noseSneerRight': [('sneerR', 1)],
     'mouthOpen': [('jawOpen', 0.7)], 'mouthSmile': [('smileL', 1), ('smileR', 1)]}
