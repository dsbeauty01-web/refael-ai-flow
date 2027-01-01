# picture + sound of a film of film.cjs: python3 mix.py DIR out.mp4. Nothing invented: the page's own sound records (engine log, her lines, the add-on's own sounds rendered by the add-on's own code, the ending's record)
import json, sys, subprocess, numpy as np, os, glob, base64
D, OUT = sys.argv[1:3]; SR = 44100; R = json.load(open(D + '/r.json')); here = os.path.dirname(os.path.abspath(__file__)); live = here + '/../../../public/n3d/live'; T0 = R['from']; T = R['n'] / R['fps']; N = int((T + 1) * SR); out = np.zeros(N); mus = np.zeros(N)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
def up(a, sr): x = np.arange(int(len(a) * SR / sr)) * sr / SR; return np.interp(x, np.arange(len(a)), a)
W = {k: up(np.frombuffer(base64.b64decode(v), np.float32).astype(float), 24000) for k, v in R['wv'].items()}
def put(dst, a, t, v=1.0):
    i = int((t - T0) * SR)
    if i < 0: a = a[-i:]; i = 0
    if i < N: a = a[:N - i]; dst[i:i + len(a)] += a * v
P2 = 2 * np.pi; tt = lambda d: np.arange(int(d * SR)) / SR; rg = np.random.default_rng(3)
def bells(d, L, k, a): t = tt(d); return sum(np.where(t > o, np.sin(P2 * f * (t - o)) * np.exp(-k * np.maximum(0, t - o)) * a, 0) for f, o in L)
SYN = {'win': bells(1.3, ((659, 0), (784, .09), (988, .18), (1318, .27)), 5, .22), 'ice': bells(.9, ((1760, 0), (2637, .05), (3520, .1)), 7, .22), 'tick': bells(.16, ((830, 0), (1660, 0)), 38, .22), 'fz_chime': bells(.7, ((784, 0),), 5, 1), 'fz_spark': bells(.5, ((1568, 0), (2093, .07), (2637, .14), (3136, .21)), 16, .25), 'fz_snap': rg.uniform(-1, 1, int(.06 * SR)) * np.exp(-90 * tt(.06)) * .4, 'fz_shatter': rg.uniform(-1, 1, int(.32 * SR)) * np.exp(-28 * tt(.32)) * .22 + bells(.32, ((3100, 0), (4300, .02), (5200, .05), (3700, .08), (6100, .11)), 34, .16)}
for i in range(8): SYN['fz_ding%d' % i] = np.sin(P2 * 1046.5 * 2 ** (i / 12) * tt(.4)) * np.minimum(1, tt(.4) / .008) * np.exp(-9 * tt(.4))
files = {}
for d in ['voice-chat', 'voice-up', 'voice', 'voice-live', 'voice-iso', 'voice-try', 'voice-up2', 'voice-fe', 'voice-sig']:
    for f in glob.glob(f'{live}/{d}/*.mp3'): files[os.path.basename(f)[:-4]] = f
files['sg_move'] = live + ('/voice-sig/f_ice.mp3' if R.get('ice') else '/voice/c_be.mp3')
G = R['REC']['g']; cuts = [(g[0], g[2]) for g in G if g[1] == 'cut']; seen = {}; miss = set()
for t, n, g, *s in R['REC']['snd']:
    if n.startswith('end_') or n in ('song', 'song2', 'fin') and n != 'fin': continue
    if abs(seen.get(n, -9) - t) < .15: continue
    seen[n] = t
    if n in SYN: put(out, SYN[n], t, .9 * g); continue
    f = live + '/fin.mp3' if n == 'fin' else files.get(n)
    if not f: miss.add(n); continue
    a = load(f); c = next((c for c, m in cuts if m == n and t < c < t + len(a) / SR), None)
    if c: k = int((c - t + .12) * SR); a = a[:k].copy(); q = min(len(a), int(.1 * SR)); a[-q:] *= np.linspace(1, 0, q)
    put(out, a, t, 1.0 * g)
for e in R['sig']:
    a = W.get(e['n'])
    if a is None: continue
    if e.get('d'): k = int(e['d'] * SR); r = int(max(.05, e.get('r', .25)) * SR); a = a[:k + r].copy(); q = min(r, len(a)); a[-q:] *= np.linspace(1, 0, q) ** 2
    put(out, a, e['t'], e['g'])
# the song, every stretch from its own place, with the game's own loudness and the ducking under her voice
S = R['song'] or {}; vol = .85 * S.get('vol', 1)
if R['freeze']:
    subprocess.run(['node', here + '/../freeze3/song4.mjs', 'lay', D + '/song.f32', str(SR)], check=True, stdout=subprocess.DEVNULL); song = np.fromfile(D + '/song.f32', np.float32).reshape(-1, 2).mean(1).astype(float)
elif 'click' in W: song = W['click']; vol = .85 * .8
else: song = load(os.path.join(live, S['file']))
def autom(ev, t, v0, tau):
    y = np.empty(len(t)); cur = v0; i = 0; ev = sorted(ev)
    for j, (te, v, *k) in enumerate(ev + [(1e9, 0)]):
        e = np.searchsorted(t, te); seg = t[i:e]
        if len(seg):
            if j: pt, pv, *pk = ev[j - 1]; y[i:e] = pv + (cur - pv) * np.exp(-np.maximum(0, seg - pt) / (pk[0] if pk else tau)); cur = y[e - 1]
            else: y[i:e] = cur
        i = max(i, e)
    return y
segs = []; cur = None
for e in R['LOG']:
    if isinstance(e[1], str) and e[1].endswith('+'): cur = [e[0], None, e[2] or 0]; segs.append(cur)
    elif e[1] == 'song-' and cur: cur[1] = e[0]; cur = None
under = [(g[0], g[2]) for g in G if g[1] == 'under']; gain = [(g[0], g[2]) for g in G if g[1] == 'gain']
def stretch(a, t0, t1, off, loop):
    s0 = max(t0, T0); n = int((min(t1, T0 + T + .5) - s0) * SR)
    if n <= 0: return None, None, None
    ix = (int((off + s0 - t0) * SR) + np.arange(n)) % len(a) if loop else np.minimum(int((off + s0 - t0) * SR) + np.arange(n), len(a) - 1); x = a[ix].copy(); f = min(n, int(.03 * SR)); x[-f:] *= np.linspace(1, 0, f); return x, s0 + np.arange(n) / SR, s0
for t0, t1, off in segs:
    x, t, s0 = stretch(song, t0, t1 if t1 is not None else R['now'], off, not R['freeze'])
    if x is None: continue
    put(mus, x * autom([g for g in gain if g[0] >= t0 - .01], t, 1, .03) * autom(under, t, 1, .06), s0, vol)
A = R['auto']; st = [a for a in A if a[1] == 'start']; 
for a in st:
    t1 = next((b[0] for b in A if b[1] == 'stop' and b[0] > a[0]), R['now'])
    for p in ('knees', 'chest', 'shoulders', 'head'):
        ev = [(b[0], b[2], max(.004, b[3])) for b in A if b[1] == p and a[0] <= b[0] <= t1]
        if ev and p in W:
            x, t, s0 = stretch(W[p], a[0], t1, 0, True)
            if x is not None: put(mus, x * autom(ev, t, 0, .03) * (.45 + .55 * autom(under, t, 1, .06)), s0, .62)
for s in R['ends']:
    t = R['endAt'] + s['t']
    if s['k'] == 'tone': n = tt(s['dur']); f = np.full(len(n), float(s['f'])) if not s.get('f2') else s['f'] * (s['f2'] / s['f']) ** (n / s['dur']); put(out, np.sin(P2 * np.cumsum(f) / SR) * np.minimum(1, n / .012) * .0008 ** np.maximum(0, (n - .012) / max(.02, s['dur'] - .012)), t, s['g'])
    elif s['k'] in ('file', 'voice') and s.get('f'): a = load(live + '/' + s['f']); a = a[:int(s['dur'] * SR)] if s['k'] == 'file' and s.get('dur') else a; put(out, a, t, s.get('g', 1) if s['k'] == 'file' else 1)
o = (out + mus)[:int(T * SR)]; pk = np.abs(o).max(); o = np.tanh(o * .95); o.astype(np.float32).tofile(D + '/a.f32'); print('peak', round(float(pk), 2), 'not found', sorted(miss))
# loudness by half second, for a judge who cannot hear
L = [round(float(20 * np.log10(np.sqrt(np.mean(o[i:i + SR // 2] ** 2)) + 1e-5)), 1) for i in range(0, len(o), SR // 2)]; json.dump(L, open(OUT[:-4] + '.loud.json', 'w'))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(R['fps']), '-i', D + '/f%05d.jpg', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', D + '/a.f32', '-c:v', 'libx264', '-crf', '22', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', OUT], check=True)
