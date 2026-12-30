# the sound of clip.cjs. python3 sound.py s.json out.wav ; also prints how loud her voice stands over the music while she talks (dB)
import json, sys, os, subprocess, numpy as np, soundfile as sf
SR = 44100; R = json.load(open(sys.argv[1])); live = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live'); F, T = R['from'], R['dur']; N = int((T + 1) * SR); vo = np.zeros(N); mu = np.zeros(N); fx = np.zeros(N); C = {}; V_ = [1]
def load(f):
    if f not in C: C[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float) if os.path.exists(f) else None
    return C[f]
def put(o, a, t, v):
    i = int((t - F) * SR); a = a[max(0, -i):]; i = max(0, i); a = a[:max(0, N - i)]; o[i:i + len(a)] += a * v
t_ = lambda d: np.arange(int(d * SR)) / SR; rg = np.random.default_rng(1)
def syn(n):
    if n == 'tick': t = t_(.06); return np.sin(2 * np.pi * 1500 * t) * np.exp(-t * 70) * .5
    if n == 'win': t = t_(.5); return sum(np.sin(2 * np.pi * f * np.maximum(0, t - i * .06)) * (t >= i * .06) * np.exp(-np.maximum(0, t - i * .06) * 9) for i, f in enumerate((660, 880, 1320))) / 3
    if n == 'fz_tick': t = t_(.07); return (np.sin(2 * np.pi * 1760 * t) * np.exp(-55 * t)) * .6
    if n in ('fz_crack', 'ice'): t = t_(.09); return rg.standard_normal(len(t)) * np.exp(-60 * t) * .3 + np.sin(2 * np.pi * (2600 - 1700 * t / .09) * t) * np.exp(-45 * t) * .35
    if n == 'fz_shatter': t = t_(.32); return rg.standard_normal(len(t)) * np.exp(-28 * t) * .13 + sum(np.sin(2 * np.pi * f * t) * np.exp(-34 * t) for f in (3100, 4300, 5200)) * .1
    if n.startswith('fz_ding'): t = t_(.4); return np.sin(2 * np.pi * 1046.5 * 2 ** (int(n[7:]) / 12) * t) * np.exp(-9 * t)
    if n == 'fz_chime': t = t_(.7); return np.sin(2 * np.pi * 784 * t) * np.exp(-5 * t)
    if n == 'fz_snap': t = t_(.06); return rg.standard_normal(len(t)) * np.exp(-90 * t) * .25
BED = [(0, 0)]; G = [(0, 1, .05)]; U = [(0, 1)]; song = None
def stop(t):
    global song
    if not song: return
    a, t0, off, L, so = song; n = int((t - t0) * SR); idx = (int(so * SR) + (int((off - so) * SR) + np.arange(n)) % max(1, int(L * SR))); put(mu, a[np.minimum(idx, len(a) - 1)], t0, .85 * V_[0]); song = None
S = R['snd']
for q in S:
    t, n = q[0], q[1]
    if n == 'bed': BED.append((t, q[2])); continue
    if n == 'under': U.append((t, q[2])); continue
    if n == 'gain': G.append((t, q[2], q[3])); continue
    if n == 'song+':
        two = str(q[3]).startswith('song2'); c = R['cfg']['song2'] if two else R['cfg'].get('song') or {'file': '../puppet/song.mp3', 'off': 2, 'len': 16}; a = load(os.path.join(live, c['file'])); stop(t); V_[0] = c.get('vol', 1); song = (a, t, q[2], c['len'], c.get('off', 0)); G.append((t, 1, .001)); continue
    if n == 'song-': stop(t); continue
    if n == 'cut': continue
    if n in ('fin',): a = load(os.path.join(live, 'fin.mp3')); put(fx, a, t, q[2] or 1); continue
    s = syn(n)
    if s is not None: put(fx, s, t, (q[2] or 1) * (.9 if n.startswith('fz') else .6)); continue
    for d in ([k for k, v in (R['cfg'].get('more') or {}).items() if n in v][::-1][:1] or [R['cfg']['voice']]) + ['./voice-live/', './voice-chat/', './voice-up/', './voice-up2/', './voice-wave/', './voice-wave2/', './voice/']:
        a = load(os.path.join(live, d, n + '.mp3'))
        if a is not None: e = next((x[0] for x in S if x[1] == 'cut' and x[2] == n and t <= x[0] < t + len(a) / SR), None); put(vo, a[:int((e - t + .1) * SR)] if e else a, t, 1.15); break
stop(F + T); g = np.ones(N); G.sort(); k = 1.0; j = 0; u = 1.0; ju = 0; ut = 1; st = 512   # the music's loudness follows the page's own wishes (setTargetAtTime)
for i in range(0, N, st):
    t = F + i / SR
    while j < len(G) and G[j][0] <= t: tgt, sec = G[j][1], G[j][2]; j += 1
    k += (tgt - k) * (1 - np.exp(-(st / SR) / max(.001, sec / 3)))
    while ju < len(U) and U[ju][0] <= t: ut = U[ju][1]; ju += 1
    u += (ut - u) * (1 - np.exp(-(st / SR) / (.05 if ut < 1 else .22))); g[i:i + st] = k * u
mu *= g
if len(BED) > 1:
    a = load(os.path.join(live, R['cfg']['bed']['file'])); q = 0.; j = 0; tg = 0; e = np.zeros(N)
    for i in range(0, N, st):
        while j < len(BED) and BED[j][0] <= F + i / SR: tg = BED[j][1]; j += 1
        q += (tg - q) * (1 - np.exp(-(st / SR) / (.35 if tg else .12))); e[i:i + st] = q
    fx += a[np.arange(N) % len(a)] * e
act = np.convolve(np.abs(vo), np.ones(2048) / 2048, 'same') > .03; mact = act & (np.convolve(np.abs(mu), np.ones(4096) / 4096, 'same') > .003); r = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
print('her voice over the music while she talks: %.1f dB; music alone %.1f dB, voice %.1f dB' % (r(vo[mact]) - r(mu[mact]) if mact.any() else 99, r(mu[~act & (np.abs(mu) > 0)]) if (np.abs(mu) > 0).any() else -99, r(vo[act]) if act.any() else -99))
x = np.tanh((vo + mu + fx) * 1.0); sf.write(sys.argv[2], x.astype(np.float32), SR)
