# picture + sound of a film of play.cjs. The sounds are the page's own files and the page's own recipe for the small ones, laid where the page played them; the music goes down under her words as in the engine
import json, sys, subprocess, numpy as np, os, glob
D, OUT = sys.argv[1:3]; SR = 44100; R = json.load(open(D + '/r.json')); live = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live'); T0 = R['from']; T = R['n'] / R['fps']; N = int((T + 6) * SR); out = np.zeros((N, 2)); mus = np.zeros((N, 2)); duck = np.ones(N)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).astype(float)
files = {}
for d in ['voice-chat', 'voice-up', 'voice', 'voice-live', 'voice-up2', R['voice'].strip('./')]:
    for f in glob.glob(f'{live}/{d}/*.mp3'): files[os.path.basename(f)[:-4]] = f
def put(dst, a, t, v):
    i = int((t - T0) * SR)
    if i < 0: a = a[-i:]; i = 0
    if a.ndim == 1: a = np.repeat(a[:, None], 2, 1)
    a = a[:max(0, N - i)]; dst[i:i + len(a)] += a * v
P2 = 2 * np.pi; tt = lambda d: np.arange(int(d * SR)) / SR; rg = np.random.default_rng(3)
def small(n):
    if n.startswith('ding'): t = tt(.4); return np.sin(P2 * 1046.5 * 2 ** (int(n[4:]) / 12) * t) * np.minimum(1, t / .008) * np.exp(-9 * t)
    if n == 'chime': t = tt(.7); return np.sin(P2 * 784 * t) * np.exp(-5 * t)
    if n == 'spark': t = tt(.5); return sum(np.where(t > o, np.sin(P2 * f * (t - o)) * np.exp(-16 * np.maximum(0, t - o)) * .25, 0) for f, o in ((1568, 0), (2093, .07), (2637, .14), (3136, .21)))
    if n == 'snap': t = tt(.06); return np.sin(P2 * 1900 * t) * np.exp(-70 * t) * .3
    if n == 'shatter': t = tt(.32); return rg.standard_normal(len(t)) * np.exp(-28 * t) * .22 + sum(np.where(t > o, np.sin(P2 * f * (t - o)) * np.exp(-34 * np.maximum(0, t - o)) * .16, 0) for f, o in ((3100, 0), (4300, .02), (5200, .05), (3700, .08), (6100, .11)))
    return None
plan = json.load(open(live + '/freeze3/plan.json')); subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'song4.mjs'), 'lay', D + '/song.f32', str(SR)], check=True, stdout=subprocess.DEVNULL); song = np.fromfile(D + '/song.f32', np.float32).reshape(-1, 2).astype(float); os.remove(D + '/song.f32')   # exactly what the page plays
cur = None; vol = R['song'].get('vol', 1) * .85
def stop(t):
    global cur
    if cur: o, t0 = cur; a = song[int(o * SR):int((o + t - t0) * SR)].copy(); f = min(len(a), int(.05 * SR)); a[len(a) - f:] *= np.linspace(1, 0, f)[:, None]; put(mus, a, t0, vol); cur = None
seen = {}
for e in sorted(R['log'] + [[x[0] + R['dt'], x[1], 1] for x in R['say']] + [[t, n, g, 's'] for t, n, g in R['snds']], key=lambda e: e[0]):
    t, n = e[0], e[1]; g = e[2] if len(e) > 2 and isinstance(e[2], (int, float)) else 1
    if n == 'song+': stop(t); cur = (e[2] or 0, t); continue
    if n == 'song-': stop(t); continue
    if n.startswith('fz_'):
        a = small(n[3:]);
        if a is not None: put(out, a, t, .9 * g)
        continue
    if n == 'win': t_ = tt(1.0); put(out, sum(np.where(t_ > o, np.sin(P2 * f * (t_ - o)) * np.exp(-5 * np.maximum(0, t_ - o)), 0) for f, o in ((659, 0), (784, .09), (988, .18), (1318, .27))) * .25, t, g); continue
    if n in files and abs(seen.get(n, -9) - t) > .15:
        seen[n] = t; a = load(files[n]); cut = next((c[0] for c in R.get('cutsay', []) if c[1] == n), None); put(out, a, t, .95 * g)
        if n not in ('freeze', 'l_freeze'): i, j = int((t - T0) * SR), int((t - T0 + len(a) / SR) * SR); duck[max(0, i):max(0, j)] = .5
stop(R['now']); k = int(.06 * SR); duck = np.convolve(duck, np.ones(k) / k, 'same'); out = np.tanh((out + mus * duck[:, None])[:int(T * SR)] * 1.0); p = D + '/a.f32'; out.astype(np.float32).tofile(p)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(R['fps']), '-i', D + '/f%05d.jpg', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', p, '-c:v', 'libx264', '-crf', '23', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', OUT], check=True); print('film', OUT, round(T, 1), 's')
