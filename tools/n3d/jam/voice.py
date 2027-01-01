#!/usr/bin/env python3
"""THE WORDS OF THE JAM: nothing is recorded new. Lines that Nova and Rio already have (our own recordings in live/voice*) are cut and put behind each other in one file, so a phone asks for one file, not for thirty.
   python3 voice.py -> public/n3d/live/jam/voice.mp3 + voice.json {name: {t: words, d: seconds, at: place in the file, m: mouth cues, who}}. A short click at .1 s is the ruler: every browser unpacks an mp3 with another bit of silence in front."""
import json, os, subprocess, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); L = os.path.join(H, '../../../public/n3d/live/'); SR = 24000
# name: [who, words, (file, from, to), ...]
W = {
 'hey': ['nova', "Hey! What's your name?", ('voice-chat/k_hi', .02, .68), ('voice-fe/n_hi', 1.74, 2.72)],
 'hi2': ['nova', None, ('voice-fe/n_back',)],
 'name': ['nova', 'Ohh, I love that name!', ('voice-door/d_name', 0, 2.06)],
 'noname': ['nova', None, ('voice-fe/n_ok',)],
 'down': ['nova', None, ('voice-fe/n_down',)],
 'nobody': ['nova', None, ('voice-together/gone',)],
 'there': ['nova', None, ('voice-fe/n_there',)],
 'groove': ['nova', None, ('voice-up2/g_jam',)],
 'knees': ['nova', None, ('voice-iso/i_knees',)],
 'chest': ['nova', 'Just the chest.', ('voice-up2/g_c', 0, .98)],
 'shoulders': ['nova', None, ('voice-up2/g_s',)],
 'kneesP': ['nova', None, ('voice-up2/g_kP',)],
 'chestP': ['nova', None, ('voice-up2/g_cP',)],
 'shouldersP': ['nova', None, ('voice-up/u_s2',)],
 'moveP': ['nova', None, ('voice-try/t_dance2',)],
 'stop': ['nova', None, ('voice-fe/z_stop',)],
 'freeze': ['nova', None, ('voice-fe/freeze',)],
 'held': ['nova', None, ('voice-fe/z_p3',)],
 'solid': ['nova', None, ('voice-fe/z_p1',)],
 'still': ['nova', None, ('voice-fe/z_calm',)],
 'like': ['nova', None, ('voice-together/like',)],
 'light': ['nova', 'Come stand next to me.', ('wave3/play', 1.06, 2.31)],
 'whoa': ['nova', None, ('voice-together/whoa',)],
 'same': ['nova', None, ('voice-together/same',)],
 'send': ['nova', None, ('voice-together/send',)],
 'back': ['nova', None, ('wave3/back',)],
 'got': ['nova', None, ('voice-together/got',)],
 'more': ['nova', None, ('voice-together/more',)],
 'big': ['nova', None, ('voice-together/big',)],
 'arm': ['nova', None, ('wave3/h_hand',)],
 'finger': ['nova', None, ('voice-together/finger',)],
 'all': ['nova', None, ('voice-sig/k_pose',)],
 'thanks': ['nova', None, ('voice-together/thanks',)],
 'bye': ['nova', None, ('voice-together/bye',)],
 'rio': ['rio', None, ('riotalk/voice/k_hi',)],
}
def dec(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
J = {d: json.load(open(L + d + '/lines.json')) for d in {p[0].rsplit('/', 1)[0] for v in W.values() for p in v[2:]}}
def src(p):
    d, n = p.rsplit('/', 1); j = J[d][n]; f = L + d + '/' + n + '.mp3'
    if not os.path.exists(f): f = os.path.normpath(L + d + '/' + j['file'])
    return dec(f), j
def loud(x): w = SR // 20; e = [np.mean(x[i:i+w]**2) for i in range(0, len(x) - w, w)]; e = [q for q in e if q > 1e-4]; return float(np.sqrt(np.mean(e)))
out = [np.zeros(int(.1 * SR)), .9 * np.sin(2*np.pi*1000*np.arange(int(.003*SR))/SR), np.zeros(int(.3 * SR))]; at = sum(map(len, out)); R = {}
for k, v in W.items():
    who, t, *P = v; x = []; m = []; o = 0
    for p in P:
        a, j = src(p[0]); u, z = (p[1], p[2]) if len(p) > 1 else (0, len(a) / SR); s = a[int(u*SR):int(z*SR)].copy(); f = int(.012*SR); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
        M = [[q, c] for q, c in j['m'] if u <= q < z]; prev = [c for q, c in j['m'] if q < u]; m += ([[round(o, 2), prev[-1]]] if prev else []) + [[round(o + q - u, 2), c] for q, c in M]; x.append(s); o += len(s)/SR; t = t or j['t']
        if p is not P[-1]: g = .10; x.append(np.zeros(int(g*SR))); m.append([round(o, 2), 'X']); o += g
    x = np.concatenate(x); x = x * min(.118 / loud(x), .95 / np.abs(x).max()); m.append([round(len(x)/SR - .05, 2), 'X']); R[k] = {'who': who, 't': t, 'd': round(len(x)/SR, 3), 'at': round(at/SR, 4), 'm': m}; out += [x, np.zeros(int(.2*SR))]; at += len(x) + int(.2*SR)
y = np.concatenate(out).astype(np.float32); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '64k', L + 'jam/voice.mp3'], input=y.tobytes(), check=True)
q = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', L + 'jam/voice.mp3', '-t', '0.3', '-ac', '1', '-ar', '44100', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); k = np.argmax(np.abs(q) > .5*np.abs(q).max())/44100
for v in R.values(): v['at'] = round(v['at'] - k, 4)
json.dump({'tick': round(k, 5), 'lines': R}, open(L + 'jam/voice.json', 'w'), separators=(',', ':'), ensure_ascii=False); print(len(R), 'lines', round(len(y)/SR, 1), 's', os.path.getsize(L + 'jam/voice.mp3')); print({k: (v['t'], v['d']) for k, v in R.items()})
