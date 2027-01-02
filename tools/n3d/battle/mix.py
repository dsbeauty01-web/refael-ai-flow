#!/usr/bin/env python3
"""THE SOUND OF THE FILM from the page's own log: mix.py DIR OUT.wav. DIR/r.json = {band, says, cuts, kid, from, to}; her lines from live/battle/voice, live/voice-live, live/battle/chat; Klik and the small sounds from DIR/sfx (sfxwav.mjs); music from live/jam/a.mp3; the player's words from WAVS (say.py). The same gains and ducking as battle/band.js and the engine. A friend's beep made by mods/friend.js itself (hello, cheer) is not in the film."""
import sys, json, os, subprocess, re, numpy as np
D, OUT = sys.argv[1:3]; SR = 44100; R = json.load(open(D + '/r.json')); a, b = R['from'], R['to']; N = int((b-a)*SR); L = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/'); WV = os.environ.get('WAVS', '/dev/shm/b/wav')
C = {}
def rd(f):
    if f not in C: C[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
    return C[f]
bus = np.zeros(N + SR*4); fx = bus.copy()
def put(buf, x, t):
    i = int(round((t-a)*SR)); s = max(0, -i); i = max(0, i); n = min(len(x)-s, len(buf)-i)
    if n > 0: buf[i:i+n] += x[s:s+n]
M = json.load(open(L + 'jam/music.json')); mus = rd(L + 'jam/a.mp3'); q = mus[:int(.35*SR)]; tick = np.argmax(np.abs(q) > np.abs(q).max()*.5)/SR; ev = R['band']
for e in [e for e in ev if e['op'] == 'play']:
    t0 = e['at']; st = next((q for q in ev if q['op'] == 'stop' and q['t'] >= e['t'] and q['at'] > t0), None); t1 = min(b+2, st['at'] + st['fade']*4 if st else b+2); K = int((t1-t0)*SR)
    if t1 < a or t0 > b or K <= 0: continue
    o = int((tick + M[e['n']]['at'])*SR); Ln = int(10*SR); idx = (int(e['b0']/1.6*SR) + (np.arange(K)*e['rate']).astype(int)) % Ln; x = mus[np.minimum(o+idx, len(mus)-1)].copy(); g = np.full(K, float(e['k'])); tt = np.arange(K)/SR
    for q in [q for q in ev if q['op'] == 'gain' and q['n'] == e['n'] and e['t'] <= q['t'] < t1]:
        i = max(0, int((q['t']-t0)*SR)); c0 = g[i-1] if i else g[0]
        if i < K: g[i:] = q['k'] + (c0-q['k'])*np.exp(-(tt[i:]-tt[i])/max(.004, q['sec']/3))
    if st: i = max(0, min(K, int((st['at']-t0)*SR))); g[i:] *= np.exp(-np.arange(K-i)/SR/max(.003, st['fade']/2))
    put(bus, x*g, t0)
d = np.ones(len(bus))
for q in [q for q in ev if q['op'] == 'duck']:
    i = max(0, int((q['t']-a)*SR)); c0 = d[i-1] if i else 1
    if i < len(d): d[i:] = q['k'] + (c0-q['k'])*np.exp(-np.arange(len(d)-i)/SR/(.06 if q['k'] < 1 else .25))
bus *= d; miss = set()
def line(n):
    for p in ('battle/voice/', 'voice-live/', 'battle/chat/'):
        if os.path.exists(L + p + n + '.mp3'): return rd(L + p + n + '.mp3')
    miss.add(n); return np.zeros(10)
for t, n, off in R['says']:
    x = line(n)[int(off*SR):].copy(); c = next((q for q in R['cuts'] if q[1] == n and t <= q[0] < t + len(x)/SR), None)
    if c: k = int((c[0]-t)*SR); x[k:] *= np.exp(-np.arange(len(x)-k)/SR/.035)
    put(fx, x*1.15, t)
for e in [q for q in ev if q['op'] == 'sfx']: put(fx, rd(f"{D}/sfx/{e['n']}.wav")*e['g']*.8, e['t'])
I = json.load(open(WV + '/index.json')); W = {re.sub(r'[^a-z ]', '', v['t'].lower()): k for k, v in I.items()}
for end, w, t0 in R['kid']: put(fx, rd(f"{WV}/{W[re.sub(r'[^a-z ]', '', w.lower())]}.wav")*.9, t0)
y = (bus + fx)[:N]; e = np.maximum(np.abs(y), 1e-6); w = int(.004*SR); y = np.tanh(y/np.maximum(1, np.convolve(e, np.ones(w)/w, 'same')/.7)*1.02)*.93; y[-SR//2:] *= np.linspace(1, 0, SR//2)
import wave; o = wave.open(OUT, 'wb'); o.setparams((1, 2, SR, 0, 'NONE', '')); o.writeframes((np.clip(y, -1, 1)*32767).astype('<i2').tobytes()); o.close(); print('sound', round(N/SR, 1), 's', len(R['says']), 'lines', len(R['kid']), 'of his', 'missing', miss)
