#!/usr/bin/env python3
"""THE SOUND OF THE FILM, from the page's own log: mix.py DIR OUT.wav   DIR/r.json {band, say, he, from, to}. HE = folder with his words as wav ("can you see me" -> can_you_see_me.wav, he.py). SFX = folder of ../jam/sfxwav.mjs"""
import sys, json, os, subprocess, numpy as np, wave, glob
D, OUT = sys.argv[1:3]; HE = os.environ.get('HE', '/dev/shm/boss-he/'); SFX = os.environ.get('SFX', '/dev/shm/boss-sfx/'); SR = 44100; R = json.load(open(D + '/r.json')); a, b = R['from'], R['to']; N = int((b-a)*SR); bus = np.zeros(N + SR*6); fx = bus.copy(); L = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/')
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
def put(buf, x, t, g=1.):
    i = int(round((t-a)*SR)); s = max(0, -i); i = max(0, i); n = min(len(x)-s, len(buf)-i)
    if n > 0: buf[i:i+n] += x[s:s+n]*(g[s:s+n] if isinstance(g, np.ndarray) else g)
M = json.load(open(L + 'jam/music.json')); mus = rd(L + 'jam/a.mp3'); h = np.abs(mus[:int(SR*.35)]); tick = int(np.argmax(h > h.max()*.5)); BASE, LOOP = 1.6, 16; lay = {n: mus[tick+int(M[n]['at']*SR):][:int(LOOP/BASE*SR)] for n in ('a0', 'a1', 'a2', 'a3')}
ev = R['band']
for e in [q for q in ev if q['op'] == 'play']:
    st = next((q for q in ev if q['op'] == 'stop' and q['t'] >= e['t'] and q['at'] >= e['at'] - .02 and ev.index(q) > ev.index(e)), None); t1 = min(b, st['at'] + st['fade']*4 if st else b); m = int((t1-e['at'])*SR)
    if m <= 0: continue
    x = lay[e['n']]; o = (e['b0'] % LOOP)/BASE*SR + np.arange(m)*e['rate']; y = np.interp(o % len(x), np.arange(len(x)), x); g = np.full(m, float(e['k']))
    for q in [q for q in ev if q['op'] == 'gain' and q['n'] == e['n'] and e['t'] <= q['t'] and (not st or q['t'] <= st['at'])]: i = min(m-1, max(0, int((q['t']-e['at'])*SR))); g[i:] = q['k'] + (g[i]-q['k'])*np.exp(-np.arange(m-i)/SR/max(.004, q['sec']/3))
    if st: i = min(m, max(0, int((st['at']-e['at'])*SR))); g[i:] *= np.exp(-np.arange(m-i)/SR/max(.003, st['fade']/2))
    put(bus, y, e['at'], g)
d = np.ones(len(bus))
for q in [q for q in ev if q['op'] == 'duck']: i = min(len(d)-1, max(0, int((q['t']-a)*SR))); d[i:] = q['k'] + (d[i]-q['k'])*np.exp(-np.arange(len(d)-i)/SR/(.06 if q['k'] < 1 else .25))
bus *= d
V = {}
for f in ['voice/*.mp3', 'voice-live/*.mp3', 'voice-chat/*.mp3', 'boss/chat/*.mp3', 'boss/voice/*.mp3']:
    for p in glob.glob(L + f): V[os.path.basename(p)[:-4]] = p
S = R['say']; cuts = [q['t'] for q in ev if q['op'] == 'cut']
for k, e in enumerate(S):
    if e[1] not in V: print('no sound for', e); continue
    x = rd(V[e[1]]).copy(); x = x/max(.05, np.sqrt(np.mean(x[np.abs(x) > .02]**2)))*.17; end = min([c for c in cuts if e[0] < c < e[0]+e[2]+.1] + ([S[k+1][0]] if k+1 < len(S) else []) + [9e9]) - e[0]
    if end < len(x)/SR: i = int(end*SR); x[i:] *= np.exp(-np.arange(len(x)-i)/SR/.03)
    put(fx, x, e[0])
for e in R['he']:
    p = HE + e[1].replace(' ', '_') + '.wav'
    if os.path.exists(p): x = rd(p); put(fx, x/max(.05, np.sqrt(np.mean(x[np.abs(x) > .02]**2)))*.13, e[2])
    else: print('no words of his:', e[1])
for e in [q for q in ev if q['op'] == 'sfx']:
    p = SFX + e['n'] + '.wav'
    if os.path.exists(p): put(fx, rd(p), e['t'], e['g']*.5)
y = (bus*.62 + fx*1.2)[:N]; pk = np.abs(y).max(); y = np.tanh(y*1.1)*.9; y[-SR//2:] *= np.linspace(1, 0, SR//2); o = wave.open(OUT, 'wb'); o.setparams((1, 2, SR, 0, 'NONE', '')); o.writeframes((np.clip(y, -1, 1)*32767).astype('<i2').tobytes()); o.close(); v = lambda q: round(20*np.log10(np.sqrt(np.mean(q**2))+1e-9), 1); print('sound', round(N/SR, 1), 's, peak before', round(float(pk), 2), 'music dB', v(bus[:N]*.8), 'voices dB', v(fx[:N]))
