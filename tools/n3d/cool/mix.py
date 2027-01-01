# picture + sound of cool/film.cjs: her lines (files), the music, the engine's small sounds and the games' own synth sounds (made again here with the same numbers as coolkit.js makeSnd)
import json, sys, subprocess, numpy as np, os, glob
D, OUT = sys.argv[1:3]; SR = 44100; R = json.load(open(D + '/r.json')); live = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live'); T0 = R['from']; T = R['n'] / R['fps']; out = np.zeros(int((T + 12) * SR)); cache = {}; rng = np.random.default_rng(3)
def load(f):
    if f not in cache: cache[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
    return cache[f]
files = {}
for d in ['voice-up', R['voice'].strip('./'), 'voice-cool']:
    for f in glob.glob(f'{live}/{d}/*.mp3'): files[os.path.basename(f)[:-4]] = f
def put(a, t, v):
    i = int((t - T0) * SR)
    if i < 0: a = a[-i:]; i = 0
    a = a[:max(0, len(out) - i)]; out[i:i + len(a)] += a * v
def osc(kind, f0, f1, d, v):
    t = np.arange(int(d * SR)) / SR; f = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(f) / SR; w = np.sin(ph) if kind == 'sine' else 2 / np.pi * np.arcsin(np.sin(ph)) if kind == 'triangle' else np.sign(np.sin(ph)) if kind == 'square' else 2 * ((ph / (2 * np.pi)) % 1) - 1; return w * v * (.001 / 1) ** (t / d)
def hiss(d, v, hp): n = int(d * SR); x = rng.uniform(-1, 1, n); x = x - np.convolve(x, np.ones(max(1, int(SR / hp))) / max(1, int(SR / hp)), 'same'); t = np.arange(n) / SR; return x * v * (.001) ** (t / d)
def mixd(*a): n = max(len(x) for x in a); o = np.zeros(n); [o.__setitem__(slice(0, len(x)), o[:len(x)] + x) for x in a]; return o
def ck(k):
    if k == 'boom': return mixd(osc('sine', 150, 40, .2, .95), osc('triangle', 90, 45, .34, .5), hiss(.06, .5, 1200))
    if k == 'snare': return mixd(osc('triangle', 220, 140, .12, .4), hiss(.16, .6, 1800))
    if k == 'tick': return osc('square', 1400, 1400, .04, .16)
    if k == 'tss': return hiss(.09, .2, 6000)
    if k == 'servo': return osc('saw', 240, 330, .09, .1)
    if k == 'beep': return mixd(osc('square', 880, 880, .09, .14), osc('square', 1320, 1320, .12, .1))
    if k == 'down': return osc('saw', 420, 70, .9, .16)
    if k == 'ding': return mixd(osc('sine', 1046, 1046, .3, .3), osc('sine', 1568, 1568, .4, .2))
    if k == 'whoosh': return hiss(.22, .3, 900)
    return np.zeros(1)
def ping(fs, d, k):
    t = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * np.pi * f * np.maximum(0, t - i * .06)) * (t >= i * .06) * np.exp(-np.maximum(0, t - i * .06) * k) for i, f in enumerate(fs)) / len(fs)
ENG = {'tick': (ping([1500], .06, 70), .4), 'win': (ping([660, 880, 1320], .5, 9), .35), 'fin': (ping([660, 880, 1320], .5, 9), .3), 'ice': (ping([3100, 4300], .2, 25), .2)}; song = None; said = {}
def stop(t):
    global song
    if song is not None: a, t0, Ln = song; k = np.arange(int(max(0, t - t0) * SR)) % max(1, int(Ln * SR)); put(a[np.minimum(k, len(a) - 1)], t0, .3); song = None
for t, kind, n, v in sorted(R['snd'], key=lambda e: e[0]):
    v = 1 if v is None else v
    if kind == 'play': stop(t); c = R['song']; song = (load(os.path.join(live, c['file'])), t, c['len'])
    elif kind == 'halt': stop(t)
    elif kind == 'say' and n in files and abs(said.get(n, -9) - t) > .2: said[n] = t; put(load(files[n]), t, 1)
    elif kind == 'snd' and str(n).startswith('ck_'): put(ck(n[3:]), t, float(v))
    elif kind == 'snd' and n in ENG: put(ENG[n][0], t, ENG[n][1] * float(v))
stop(R['now']); out = np.tanh(out[:int(T * SR)] * 1.1) * .9; p = D + '/a.f32'; out.astype(np.float32).tofile(p)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(R['fps']), '-i', D + '/f%05d.jpg', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', p, '-c:v', 'libx264', '-crf', '22', '-pix_fmt', 'yuv420p', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', '-shortest', OUT], check=True); print('ok', OUT, round(T, 1), 's')
