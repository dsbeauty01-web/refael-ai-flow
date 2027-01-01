# picture + sound of road.cjs, rebuilt from the pages' own logs (not a recording). python3 road_mix.py DIR OUT.mp4
import json, sys, os, subprocess, glob, numpy as np
D, OUT = sys.argv[1:3]; SR = 44100; R = json.load(open(D + '/r.json')); HERE = os.path.dirname(os.path.abspath(__file__)); live = os.path.normpath(HERE + '/../../../public/n3d/live'); T = R['n'] / R['fps']; N = int((T + 3) * SR); cache = {}; idx = {}
for f in glob.glob(live + '/**/*.mp3', recursive=True): idx.setdefault(os.path.basename(f)[:-4], []).append(f)
def load(f):
    if f not in cache: cache[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
    return cache[f]
def even(a):   # the same as glue.js: every line to one loudness
    w = int(SR * .05); k = len(a) // w
    if not k: return a
    e = (a[:k * w].reshape(k, w) ** 2).mean(1); e = e[e > 1e-4]
    return a if not len(e) else a * min(np.clip(.118 / np.sqrt(e.mean()), .6, 1.8), .97 / max(.01, np.abs(a).max()))
def find(n, cfg):
    v = os.path.normpath(live + '/' + (cfg.get('voice') or 'voice').replace('./', '')) + '/' + n + '.mp3'
    if os.path.exists(v): return v
    if n.startswith('w3_'): q = json.load(open(live + '/wave3/lines.json')).get(n[3:], {}); return os.path.normpath(live + '/wave3/' + q['file']) if q.get('file') else None
    if n == 'g_back': return live + '/voice-fe/n_back.mp3'
    if n.startswith('wait_') or n.startswith('pf_') or n.startswith('end_'): return None
    c = idx.get(n); return sorted(c, key=lambda f: ('rio' in f, len(f)))[0] if c else None
def tones(fs, d, k): t = np.arange(int(d * SR)) / SR; o = np.zeros(len(t)); [o.__iadd__(np.where(t >= s, np.sin(2 * np.pi * f * (t - s)) * np.exp(-np.maximum(0, t - s) * k), 0)) for f, s in fs]; return o * .22
SYN = {'win': tones([(659, 0), (784, .09), (988, .18), (1318, .27)], 1.3, 5), 'fin': tones([(523, 0), (659, .1), (784, .2), (1046, .3)], 1.5, 4), 'ice': tones([(1760, 0), (2637, .05), (3520, .1)], .9, 7), 'tick': tones([(830, 0), (1660, 0)], .16, 38)}
mus, fx, vo = np.zeros(N), np.zeros(N), np.zeros(N); duck = np.ones(N); miss = set()
def cutin(b, a, t0, t, v, lo, hi):   # sound a starts at page time t; the filmed window is page time t0.., film samples lo..hi
    i = lo + int((t - t0) * SR)
    if i < lo: a = a[lo - i:]; i = lo
    a = a[:max(0, hi - i)]
    if len(a): b[i:i + len(a)] += a * v
for s in R['segs']:
    r = s['r']; lo = int(s['f0'] / R['fps'] * SR); hi = lo + int(s['n'] / R['fps'] * SR); t0 = s['now']; t1 = t0 + s['n'] / R['fps']; cfg = r['cfg']; LG = [e for e in r['log'] if isinstance(e[1], str)]
    songs = [e for e in LG if e[1].endswith('+')]; stops = [e[0] for e in LG if e[1] == 'song-']; stems = {}
    for e in LG:
        if e[1] == 'stem': stems.setdefault(e[2], []).append((e[0], e[3]))
    for e in songs:
        end = min([x for x in stops if x > e[0]] + [1e9]); nm = e[1][:-1]
        if end < t0 or e[0] > t1: continue
        sg = cfg.get('song2') if nm == 'u-jam' else cfg.get('song'); f = idx[nm][0] if nm in idx else os.path.normpath(live + '/' + sg['file'].replace('./', '')) if sg else None
        L = 20.869565 if nm == 'm-soft' else (sg or {}).get('len', 20); v0 = 1.05 * .8 if nm == 'm-soft' else (sg or {}).get('vol', .8) or .8
        for name, pts in [(nm, [(0, 1)])] + [(k, v) for k, v in stems.items() if k in idx]:
            a = load(idx[name][0] if name in idx else f); t = np.arange(hi - lo) / SR + t0; p = ((t - e[0] + (e[2] if len(e) > 2 and isinstance(e[2], (int, float)) else 0)) % L * SR).astype(int); g = np.zeros(len(t))
            for tt, k in sorted(pts): g[t >= tt] = k
            mus[lo:hi] += np.where((t >= e[0]) & (t < end), a[np.minimum(p, len(a) - 1)], 0) * g * v0 * .85
    for e in LG:
        n = e[1]
        if n.endswith('+') or n in ('song-', 'stem') or e[0] < t0 - 6 or e[0] > t1: continue
        g = e[2] if len(e) > 2 and isinstance(e[2], (int, float)) else 1
        if n in SYN: cutin(fx, SYN[n], t0, e[0], g, lo, hi); continue
        f = find(n, cfg)
        if not f: miss.add(n); continue
        voice = g == 1.15; a = even(load(f)) if voice else load(f); cutin(vo if voice else fx, a, t0, e[0], g, lo, hi)
        if voice: i, j = lo + int((e[0] - t0) * SR), lo + int((e[0] - t0) * SR) + len(a); duck[max(lo, i):min(hi, max(lo, j))] = .34
    if r.get('t0') is not None and 'ending' in s['tag'] or s['tag'] == 'bye':
        for q in r['snd']:
            t = r['t0'] + q['t']
            if q['k'] == 'tone':
                x = np.arange(int(q['dur'] * SR)) / SR; f = q['f'] * (q['f2'] / q['f']) ** (x / q['dur']) if q.get('f2') else np.full(len(x), float(q['f'])); ph = 2 * np.pi * np.cumsum(f) / SR; ty = q.get('type'); y = np.sin(ph) if ty == 'sine' else 2 / np.pi * np.arcsin(np.sin(ph)) if ty == 'triangle' else np.sign(np.sin(ph)) * .6; cutin(fx, y * np.minimum(1, x / .012) * .0008 ** np.maximum(0, (x - .012) / max(.02, q['dur'] - .012)), t0, t, q['g'], lo, hi)
            elif q['k'] == 'noise': m = int(q['dur'] * SR); cutin(fx, np.random.default_rng(9).uniform(-1, 1, m) * np.exp(-np.arange(m) / m * 6), t0, t, q['g'], lo, hi)
            elif q.get('f'):
                a = load(os.path.normpath(live + '/' + q['f'])); v = q['k'] == 'voice'
                if v: a = even(a); i = lo + int((t - t0) * SR); duck[max(lo, i):min(hi, max(lo, i + len(a)))] = .34; cutin(vo, a, t0, t, 1.15, lo, hi)
                else: m = int(min(q.get('dur') or 99, t1 - t + 1) * SR); a = np.tile(a, m // max(1, len(a)) + 1)[:m] if len(a) else a; cutin(mus, a, t0, t, q['g'], lo, hi)
    k = int(.03 * SR)
    for b in (mus, fx, vo): b[lo:lo + k] *= np.linspace(0, 1, k); b[max(lo, hi - k):hi] *= np.linspace(1, 0, hi - max(lo, hi - k))
k = int(.12 * SR); duck = np.convolve(np.pad(duck, (k, k), 'edge'), np.ones(k) / k, 'same')[k:-k]; o = np.tanh((mus * duck + fx + vo)[:int(T * SR)] * .85); o.astype(np.float32).tofile(D + '/a.f32'); print('no file for', sorted(miss))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(R['fps']), '-i', D + '/%05d.jpg', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', D + '/a.f32', '-c:v', 'libx264', '-crf', '25', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', '-shortest', OUT], check=True); print(OUT, round(T, 1), 's', os.path.getsize(OUT) // 1024, 'KB')
