# picture + sound of film.cjs. The sound is rebuilt from the page's own log (not a recording): music layers, hum, effects, her lines. python3 mix.py DIR OUT.mp4
import json, sys, subprocess, numpy as np, os
D, OUT = sys.argv[1:3]; SR = 44100; R = json.load(open(D + '/r.json')); live = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live'); T0 = R['from']; T = R['n'] / R['fps']; N = int((T + 6) * SR); LN = json.load(open(live + '/voice-together/lines.json')); cache = {}
def load(f):
    if f not in cache: cache[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
    return cache[f]
def put(b, a, t, v):
    i = int((t - T0) * SR)
    if i < 0: a = a[-i:]; i = 0
    a = a[:max(0, N - i)]; b[i:i + len(a)] += a * v
def curve(pts, s):
    g = np.zeros(N)
    for t, k in sorted(pts, key=lambda x: x[0]): g[max(0, int((t - T0) * SR)):] = k
    k = int(s * SR); return np.convolve(np.pad(g, (k, k), 'edge'), np.ones(k) / k, 'same')[k:-k]
fx, vo, mus = np.zeros(N), np.zeros(N), np.zeros(N); L = 20.869565; t = np.arange(N) / SR + T0; log = R['log']; start = next((e[0] for e in log if e[1] == 'm-soft+'), None); stop = 1e9
if start is not None:
    st = {}
    for e in log:
        if e[1] == 'stem': st.setdefault(e[2], []).append((e[0], e[3]))
    for n, pts in [('m-soft', [(start, 1.05)])] + list(st.items()): a = load(f'{live}/wave3/{n}.mp3'); i = (((t - start) % L) * SR).astype(int); mus += np.where((t >= start) & (t < stop), a[np.minimum(i, len(a) - 1)], 0) * curve([(T0 - 1, 0)] + pts, .3) * .8
    mus *= curve([(T0 - 1, 1)] + [(e[0], e[2]) for e in log if e[1] == 'dip'], .2)
h = load(live + '/together/hum.mp3'); d = 2.608696; i = ((.3 + (t - T0) % d) * SR).astype(int); fx += h[np.minimum(i, len(h) - 1)] * curve([(T0 - 1, 0)] + [(e[0], e[2]) for e in log if e[1] == 'hum'], .1) * .5
for e in log:
    if isinstance(e[1], str) and e[1].startswith('tg-'): put(fx, load(f'{live}/together/{e[1][3:]}.mp3'), e[0], e[2])
    elif isinstance(e[1], str) and e[1].startswith('s-'): put(fx, load(f'{live}/wave3/{e[1]}.mp3'), e[0], e[2])
duck = np.ones(N)
for x in R['lines']:
    a, b = max(0, int((x[0] - T0) * SR)), int((x[0] + x[2] - T0) * SR)
    if b > 0: duck[a:max(a, b)] = .36
    put(vo, load(f'{live}/voice-together/{x[1]}.mp3'), x[0], 1.15)
k = int(.12 * SR); duck = np.convolve(np.pad(duck, (k, k), 'edge'), np.ones(k) / k, 'same')[k:-k]; o = np.tanh((mus * duck + fx + vo)[:int(T * SR)] * .9); o.astype(np.float32).tofile(D + '/a.f32')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(R['fps']), '-i', D + '/f%05d.jpg', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', D + '/a.f32', '-c:v', 'libx264', '-crf', '22', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', OUT], check=True); print(OUT, round(T, 1), 's')
