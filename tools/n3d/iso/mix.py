# picture + sound of iso/film.cjs, rebuilt from the page's own log: the base loop, the instruments that open, his and her notes, her lines, the music lower under her voice (as the page does it)
import json, sys, subprocess, numpy as np, os, glob
D, OUT = sys.argv[1:3]; SR = 44100; R = json.load(open(D + '/r.json')); live = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live'); T0 = R['from']; T = R['n'] / R['fps']; N = int((R['now'] - T0 + 6) * SR); fx = np.zeros(N); mus = np.zeros(N); vo = np.zeros(N); duck = np.ones(N); cache = {}
def load(f):
    if f not in cache: cache[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
    return cache[f]
F = {}
for d in ['voice-chat', 'voice-wave', 'voice-up', 'voice', 'voice-live', 'voice-wave2', 'voice-up2', 'voice-try', 'voice-iso', 'iso']:
    for f in glob.glob(f'{live}/{d}/*.mp3'): F[os.path.basename(f)[:-4]] = f
F['fin'] = live + '/fin.mp3'
def put(b, a, t, v):
    i = int((t - T0) * SR)
    if i < 0: a = a[-i:]; i = 0
    a = a[:max(0, N - i)]; b[i:i + len(a)] += a * v
def tone(fs, d, k): t = np.arange(int(d * SR)) / SR; return sum(np.where(t > at, np.sin(2 * np.pi * f * (t - at)) * np.exp(-(t - at) * k) * .22, 0) for f, at in fs)
WIN, TICK = tone([(659, 0), (784, .09), (988, .18), (1318, .27)], 1.3, 5), tone([(830, 0), (1660, 0)], .16, 38); ev = sorted((e for e in R['log'] if isinstance(e[1], str)), key=lambda e: e[0]); said = {}
def curve(pts):  # gain over time, soft steps
    g = np.zeros(N); 
    for t, k in pts: i = max(0, int((t - T0) * SR)); g[i:] = k
    k = int(.03 * SR); return np.convolve(np.pad(g, (k, k), 'edge'), np.ones(k) / k, 'same')[k:-k]
def loop(f, L, t0, off): t = np.arange(N) / SR + T0 - t0; a = load(f); i = ((t + off) % L * SR).astype(int); return np.where(t >= 0, a[np.minimum(i, len(a) - 1)], 0)
LEN = {'w-base': 27.82609, 'u-base': 12.631579}; runs = []; cur = None
for e in ev:
    if e[1].endswith('+'): cur = [e[1][:-1], e[0], None, e[2] or 0, [(e[0], 1)], {}]; runs.append(cur)
    elif e[1] == 'song-' and cur: cur[2] = e[0]
    elif e[1] == 'stem' and cur: cur[5].setdefault(e[2], []).append((e[0], e[3]))
    elif e[1] == 'base' and cur: cur[4].append((e[0], e[2]))
ev += [[t_ + R['dt'], n_, 1] for t_, n_, *_r in R['say']]; ev.sort(key=lambda e: e[0])   # the robots' page is mute: her lines are in the list of what she said
for id_, a, z, off, base, stems in runs:
    z = z or R['now'] + 5
    if id_ == 'u-jam': L = R['song2']['len']; f = F[id_]
    elif id_ in LEN: L = LEN[id_]; f = F[id_]
    else: c = R['song2'] if id_ == 'song2' else R['song']; L = c['len']; f = os.path.join(live, c['file'])
    x = loop(f, L, a, off) * curve([(T0, 0)] + base) * (1.02 if id_ == 'u-jam' else .7)
    for n, pts in stems.items(): x += loop(F[n], L, a, off) * curve([(T0, 0)] + pts) * .68
    t = np.arange(N) / SR + T0; mus += np.where((t >= a) & (t < z), x, 0)
for e in ev:
    t, n = e[0], e[1]; v = e[2] if len(e) > 2 and isinstance(e[2], (int, float)) else 1
    if n == 'tick': put(fx, TICK, t, v)
    elif n == 'win': put(fx, WIN, t, v)
    elif n.startswith(('w-', 'u-1', 'u-fill')) and not n.endswith('+'): put(fx, load(F[n]), t, v)
    elif n in F and n not in LEN and n != 'u-jam' and abs(said.get(n, -9) - t) > .2 and not n.endswith(('+', '-')):
        said[n] = t; a = load(F[n]); c = next((c[0] + R['dt'] for c in R['cuts'] if c[1] == n and t < c[0] + R['dt'] < t + len(a) / SR), None); a = a[:int((c - t + .1) * SR)] if c else a; put(vo, a, t, 1.15); i, j = int((t - T0) * SR), int((t - T0) * SR) + len(a)
        if j > 0: duck[max(0, i):min(N, j)] = .34
k = int(.12 * SR); duck = np.convolve(np.pad(duck, (k, k), 'edge'), np.ones(k) / k, 'same')[k:-k]; o = (mus * duck + fx + vo)[:int(T * SR)]; print('peak before the limiter', round(float(np.abs(o).max()), 2)); o = np.tanh(o * .8); p = D + '/a.f32'; o.astype(np.float32).tofile(p)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(R['fps']), '-i', D + '/f%05d.jpg', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', p, '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', OUT], check=True); print('ok', OUT, round(T, 1), 's')
