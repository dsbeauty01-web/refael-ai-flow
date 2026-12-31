# picture + sound of film.cjs, rebuilt from the page's own log (not a recording): the soft loop, the layers that open, his and her sounds, her recorded lines; a stand-in line is silent, as on the page. python3 mix3.py DIR OUT.mp4
import json, sys, subprocess, numpy as np, os
D, OUT = sys.argv[1:3]; SR = 44100; R = json.load(open(D + '/r.json')); live = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live'); T0 = R['from']; T = R['n'] / R['fps']; N = int((T + 6) * SR); LN = json.load(open(live + '/wave3/lines.json')); cache = {}
def load(f):
    if f not in cache: cache[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
    return cache[f]
def put(b, a, t, v):
    i = int((t - T0) * SR)
    if i < 0: a = a[-i:]; i = 0
    a = a[:max(0, N - i)]; b[i:i + len(a)] += a * v
def curve(pts, s=.3):
    g = np.zeros(N); c = 0; 
    for t, k in sorted(pts): g[max(0, int((t - T0) * SR)):] = k
    k = int(s * SR); return np.convolve(np.pad(g, (k, k), 'edge'), np.ones(k) / k, 'same')[k:-k]
fx, vo, mus = np.zeros(N), np.zeros(N), np.zeros(N); L = 20.8696; duck = np.ones(N); t = np.arange(N) / SR + T0; start = next((e[0] for e in R['log'] if e[1] == 'm-soft+'), None); stop = next((e[0] for e in R['log'] if e[1] == 'song-' and start and e[0] > start + 5), 1e9)
if start is not None:
    st = {}
    for e in R['log']:
        if e[1] == 'stem': st.setdefault(e[2], []).append((e[0], e[3]))
    for n, pts in [('m-soft', [(start, 1.05)])] + list(st.items()): a = load(f'{live}/wave3/{n}.mp3'); i = (((t - start) % L) * SR).astype(int); mus += np.where((t >= start) & (t < stop), a[np.minimum(i, len(a) - 1)], 0) * curve([(T0 - 1, 0)] + pts) * .8
tick = np.sin(2 * np.pi * 830 * np.arange(int(.16 * SR)) / SR) * np.exp(-np.arange(int(.16 * SR)) / SR * 38) * .22
for e in R['log']:
    if e[1] == 'tick': put(fx, tick, e[0], e[2])
    elif isinstance(e[1], str) and e[1].startswith('s-'): put(fx, load(f'{live}/wave3/{e[1]}.mp3'), e[0], e[2])
for x in R['lines']:
    q = LN[x[1]]; i, j = max(0, int((x[0] - T0) * SR)), int((x[0] + q['d'] - T0) * SR)
    if j > 0: duck[i:max(i, j)] = .34
    if not q.get('silent'): put(vo, load(os.path.normpath(live + '/wave3/' + q['file'])), x[0], 1.15)
k = int(.12 * SR); duck = np.convolve(np.pad(duck, (k, k), 'edge'), np.ones(k) / k, 'same')[k:-k]; o = np.tanh((mus * duck + fx + vo)[:int(T * SR)] * .9); o.astype(np.float32).tofile(D + '/a.f32')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(R['fps']), '-i', D + '/f%05d.jpg', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', D + '/a.f32', '-c:v', 'libx264', '-crf', '24', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', OUT], check=True); print(OUT, round(T, 1), 's')
