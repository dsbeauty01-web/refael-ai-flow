#!/usr/bin/env python3
"""THE SOUND OF THE FILM, built from the page's own log: mix.py DIR OUT.wav   DIR has r.json {band: BAND.log, snd: LOG, from, to}; WAV = folder with the parts (music.py WAV=...), song.wav (laysong.mjs) and sfx/*.wav (sfxwav.mjs). Same gains, same ducking, same limiter idea as live/jam/band.js and the engine."""
import sys, json, os, subprocess, numpy as np, wave
D, OUT = sys.argv[1:3]; W = os.environ.get('WAV', '/dev/shm/jam/wav/'); SR = 44100; R = json.load(open(D + '/r.json')); a, b = R['from'], R['to']; N = int((b-a)*SR); bus = np.zeros((N + SR*4, 2)); fx = bus.copy(); L = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/')
def rd(f): w = wave.open(f); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float)/32768; x = x.reshape(-1, w.getnchannels()); x = np.repeat(x, 2, 1) if x.shape[1] == 1 else x; r = w.getframerate(); return x if r == SR else np.stack([np.interp(np.arange(int(len(x)*SR/r))*r/SR, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
C = {}; get = lambda n: C.setdefault(n, rd(n)); V = json.load(open(L + 'jam/voice.json')); v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', L + 'jam/voice.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
ev = R['band']; end = {}
def put(buf, x, t, g=1):
    i = int(round((t-a)*SR)); s = max(0, -i); i = max(0, i); n = min(len(x)-s, len(buf)-i)
    if n > 0: buf[i:i+n] += (x[s:s+n]*(g[s:s+n, None] if isinstance(g, np.ndarray) else g))
plays = [e for e in ev if e['op'] == 'play']
for k, e in enumerate(plays):
    n = e['n']; t0 = e['at']; st = next((q for q in ev if q['op'] == 'stop' and q['n'] == n and q['at'] >= t0 - .01 and q['t'] >= e['t']), None); t1 = min(b + 3, st['at'] + st['fade']*4 if st else b + 3)
    if t1 < a or t0 > b: continue
    x = get(W + n + '.wav'); M = int((t1-t0)*SR); 
    if M <= 0: continue
    o = int(round(e['b0']/e['bps']*SR)); idx = o + np.arange(M)
    if e['loop']: Ln = int(round(e['loop']/e['bps']*SR)); y = x[idx % Ln]
    else: y = np.zeros((M, 2)); ok = idx < len(x); y[ok] = x[idx[ok]]
    g = np.full(M, float(e['k'])); tt = t0 + np.arange(M)/SR
    for q in [q for q in ev if q['op'] == 'gain' and q['n'] == n and e['t'] <= q['t'] and (not st or q['at'] <= st['at'])]: i = max(0, int((q['at']-t0)*SR)); 
    cur = float(e['k']); last = 0
    for q in [q for q in ev if q['op'] == 'gain' and q['n'] == n and q['t'] >= e['t'] - 1e-6 and (not st or q['t'] <= st['t'])]:
        i = min(M, max(0, int((q['at']-t0)*SR))); c0 = g[i-1] if i else cur; g[i:] = q['k'] + (c0-q['k'])*np.exp(-(tt[i:]-tt[i] if i < M else 0)/max(.004, q['sec']/3)) if i < M else g[i:]
    if st: i = min(M, max(0, int((st['at']-t0)*SR))); g[i:] *= np.exp(-(np.arange(M-i)/SR)/max(.003, st['fade']/2))
    put(bus, y, t0, g)
# the music goes down under her words
d = np.ones(len(bus)); DU = [q for q in ev if q['op'] == 'duck']; cur = 1.; tt = a + np.arange(len(d))/SR
for q in DU: i = min(len(d), max(0, int((q['t']-a)*SR))); c0 = d[i-1] if i else cur; tc = .05 if q['k'] < 1 else .22; d[i:] = q['k'] + (c0-q['k'])*np.exp(-(np.arange(len(d)-i)/SR)/tc)
bus *= d[:, None]
cuts = [q for q in ev if q['op'] == 'cut']
for e in [q for q in ev if q['op'] == 'say']:
    l = V['lines'][e['n']]; i = int((V['tick']+l['at'])*SR); x = np.repeat(v[i:i+int(l['d']*SR), None], 2, 1).copy(); c = next((q for q in cuts if q['n'] == e['n'] and e['at'] <= q['t'] < e['at']+l['d']), None)
    if c: k = int((c['t']-e['at'])*SR); x[k:] *= np.exp(-np.arange(len(x)-k)/SR/.035)[:, None]
    put(fx, x, e['at'], 1.15*e.get('g', 1))
for e in [q for q in ev if q['op'] == 'sfx']: put(fx, get(W + 'sfx/' + e['n'] + '.wav'), e['at'], e['g']*.9)
y = (bus + fx)[:N]; pk = np.abs(y).max(); e = np.maximum(np.abs(y).max(1), 1e-6)
# a soft limiter: nothing over -1 dB
w = int(.004*SR); from_ = np.maximum(1, np.convolve(e, np.ones(w)/w, 'same')/.75); y = np.tanh(y/from_[:, None]*1.02)*.93
y[-SR//2:] *= np.linspace(1, 0, SR//2)[:, None]; o = wave.open(OUT, 'wb'); o.setparams((2, 2, SR, 0, 'NONE', '')); o.writeframes((np.clip(y, -1, 1)*32767).astype('<i2').tobytes()); o.close(); print('sound', round(N/SR, 1), 's, peak before', round(float(pk), 2), 'lines', len([1 for q in ev if q['op'] == 'say']))
