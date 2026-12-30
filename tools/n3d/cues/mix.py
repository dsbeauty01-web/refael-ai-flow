# picture + sound of cues/film.cjs. Her lines, the music, the clicks, the small climbing "try" tone (the same tone the page makes)
import json, sys, subprocess, numpy as np, os, glob
D, OUT = sys.argv[1:3]; SR = 44100; R = json.load(open(D + '/r.json')); live = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live'); T0 = R['from']; T = R['n'] / R['fps']; out = np.zeros(int((T + 12) * SR)); pre = 0; cache = {}
def load(f):
    if f not in cache: cache[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
    return cache[f]
files = {}
for d in ['voice-chat', 'voice-wave', 'voice-up', 'voice', 'voice-live', 'voice-wave2', 'voice-fe', 'voice-up2', 'voice-try'] + [R['voice'].strip('./')]:
    for f in glob.glob(f'{live}/{d}/*.mp3'): files[os.path.basename(f)[:-4]] = f
def put(a, t, v):
    i = int((t - T0) * SR)
    if i < 0: a = a[-i:]; i = 0
    a = a[:max(0, len(out) - i)]; out[i:i + len(a)] += a * v
def ping(fs, d, k):
    t = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * np.pi * f * np.maximum(0, t - i * .06)) * (t >= i * .06) * np.exp(-np.maximum(0, t - i * .06) * k) for i, f in enumerate(fs)) / len(fs)
TICK, WIN, ICE = ping([1500], .06, 70), ping([660, 880, 1320], .5, 9), ping([3100, 4300], .2, 25); song = None; n_try = 0; tl = -9
def stop(t):
    global song
    if song is not None: a, t0, L = song; k = np.arange(int(max(0, t - t0) * SR)) % max(1, int(L * SR)); put(a[np.minimum(k, len(a) - 1)], t0, .34); song = None
ev = sorted([[t, n, (x[0] if x and x[0] is not None else 1)] for t, n, *x in R['log']] + [[t, n, g or 1] for t, n, g in R['snds'] if n == 'try_tick' or n.startswith('fz_')], key=lambda e: e[0]); said = {}
for t, n, v in ev:
    if n in ('song+', 'song2+'): stop(t); c = R['src2'] if n[4] == '2' else R['src']; song = (load(os.path.join(live, c['file'])), t, c['len']); continue
    if n in ('song-', 'song2-'): stop(t); continue
    if n == 'tick': put(TICK, t, v * .4)
    elif n in ('win', 'fin'): put(WIN, t, v * .35)
    elif n == 'try_tick':
        n_try = n_try + 1 if t - tl < 4 else 0; tl = t; f = 523.25 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][min(7, n_try)] / 12); x = np.arange(int(.24 * SR)) / SR; put((2 / np.pi * np.arcsin(np.sin(2 * np.pi * f * x)) + np.sin(4 * np.pi * f * x)) * np.minimum(1, x / .012) * np.exp(-x * 20), t, .13)
    elif n.startswith('fz_'): put(ICE, t, .15)
    elif n in files and abs(said.get(n, -9) - t) > .2: said[n] = t; a = load(files[n]); c = next((c[0] + R['dt'] for c in R['cuts'] if c[1] == n and t < c[0] + R['dt'] < t + len(a) / SR), None); put(a[:int((c - t + .1) * SR)] if c else a, t, 1)
stop(R['now']); out = np.tanh(out[:int(T * SR)] * 1.1) * .9; p = D + '/a.f32'; out.astype(np.float32).tofile(p)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(R['fps']), '-i', D + '/f%05d.jpg', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', p, '-c:v', 'libx264', '-crf', '21', '-pix_fmt', 'yuv420p', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', '-shortest', OUT], check=True); print('ok', OUT, round(T, 1), 's')
