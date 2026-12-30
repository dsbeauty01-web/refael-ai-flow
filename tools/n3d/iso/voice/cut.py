"""Short lines for the short lesson (lane n27-iso): cut out of her longer recorded lines, both voices, so the voice stays the same and nothing is paid.
   python3 cut.py  -> public/n3d/live/voice-iso/*.mp3 + lines.json. A cut is made in the longest rest after the last kept word; it prints how quiet the cut place is."""
import json, subprocess, numpy as np, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../public/n3d/live/'); SR = 44100
W, U = 'voice-wave2', 'voice-up2'
# new name: (folder, recorded line, live line, words kept, [earliest, latest] second of the cut in each voice, (start words cut away?))
L = {'i_wrist': (W, 'v_1', 'Just the wrist.'), 'i_elbow': (W, 'v_2', 'Now just the elbow.'), 'i_shoulder': (W, 'v_3', 'Just the shoulder.'), 'i_all': (W, 'v_4', 'Now all in one.'), 'i_catch': (W, 'v_6', 'Catch my wave!'),
     'i_knees': (U, 'g_k', 'Just the knees.'), 'i_hips': (U, 'g_h', 'Now the hips.'), 'i_ribs': (U, 'g_c', 'Just the chest.'), 'i_shoulders': (U, 'g_s', 'Shoulders to your ears.'), 'i_head': (U, 'g_d', 'Last one, the head.'), 'i_allup': (U, 'g_all', 'Now all of it.'), 'i_groove': (U, 'g_jam', 'Groove with me!'),
     'i_other': (W, 'v_other', 'Other arm!'), 'i_hand': (W, 'v_5', 'Hand to hand!'), 'i_tog': (W, 's_tog', "Let's do it together!")}
WHOLE = {'i_shoulders', 'i_other', 'i_hand', 'i_tog'}; NEXT = {'v_1': 'three', 'v_2': 'lifting', 'v_3': 'ear', 'v_4': 'wrist', 'v_6': 'send', 'g_k': 'bend', 'g_h': 'push', 'g_c': 'breath', 'g_d': 'chin', 'g_all': 'knees'}
rd = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
out = {}; os.makedirs(R + 'voice-iso', exist_ok=True)
for new, (d, src, text) in L.items():
    J = json.load(open(R + d + '/lines.json'))
    for live in (0, 1):
        n = src if not live else 'l_' + (src if d == W else src[2:]); l = J[n]; a = rd(R + d + '/' + n + '.mp3'); h = SR // 100; e = np.array([np.sqrt(np.mean(a[i:i + 2 * h] ** 2)) for i in range(0, len(a) - 2 * h, h)]); ref = np.percentile(e, 90); s = 0; z = len(a)
        if new == 'i_groove':  # the second half: after the rest behind "Music!"
            q = e[int(25):int(l['d'] * 60)]; i = int(np.argmin(np.convolve(q, np.ones(6) / 6, 'same'))) + 25; s = i * h
        elif new not in WHOLE:
            k = l['k'].get(NEXT[src]); lo, hi = 45, int(k * 100) - 2; q = np.convolve(e, np.ones(5) / 5, 'same')[lo:hi]; m = q.min(); rest = np.where(q <= max(m * 1.6, ref * .035))[0]; runs = np.split(rest, np.where(np.diff(rest) > 1)[0] + 1); r = max(runs, key=len); z = (lo + r[0] + min(6, len(r))) * h
        b = a[s:z].copy(); f = int(.012 * SR); b[:f] *= np.linspace(0, 1, f); f = int(.05 * SR); b[-f:] *= np.linspace(1, 0, f)
        # silence at both ends away
        ab = np.abs(b) > ref * .06; i0 = max(0, int(np.argmax(ab)) - int(.03 * SR)); i1 = min(len(b), len(b) - int(np.argmax(ab[::-1])) + int(.06 * SR)); b = b[i0:i1]; off = (s + i0) / SR; D = len(b) / SR
        m = [[round(max(0, t - off), 2), c] for t, c in l['m'] if off - .08 < t < off + D - .03]; m = ([[0, 'X']] if not m or m[0][0] > .02 else []) + m + [[round(D - .02, 2), 'X']]
        nm = ('l_' if live else '') + new; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '96k', R + 'voice-iso/' + nm + '.mp3'], input=b.astype(np.float32).tobytes())
        cut = e[min(len(e) - 1, z // h - 1)] / ref if new not in WHOLE and new != 'i_groove' else 0; out[nm] = {'t': text, 'd': round(D, 2), 'm': m}; print(f'{nm:14} {D:.2f} s  level at the cut {cut:.3f}  {text}')
json.dump(out, open(R + 'voice-iso/lines.json', 'w'), separators=(',', ':'))
