# The sound track of tools/n3d/show/film.cjs (lane n51). python3 sound.py s.json out.wav
# Two records, nothing invented: the ENDING's own sound record (ENDS.snd, as tools/n3d/ends/sound.py reads it) and the GAME's own record
# (the engine's LOG: song on / off with its place, every line and sound by name; the Freeze game's own answer sounds by their formulas; the music going down under her voice).
import json, sys, os, subprocess, numpy as np, soundfile as sf
SR = 44100; R = json.load(open(sys.argv[1])); live = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/'); N = int((R['dur'] + 1) * SR); o = np.zeros(N); C = {}; missing = set()
def load(f):
    if f not in C: C[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float) if os.path.exists(f) else np.zeros(0)
    return C[f]
def put(a, t, v=1.0):
    i = int(t * SR)
    if i < 0: a = a[-i:]; i = 0
    if i >= N: return
    a = a[:N - i]; o[i:i + len(a)] += a * v
# ---------- the ending (same as tools/n3d/ends/sound.py) ----------
for V in R['sound']:
    for s in V['snd']:
        t = V['at'] + s['t']
        if s['k'] == 'tone':
            n = int(s['dur'] * SR); x = np.arange(n) / SR; f = s['f'] * (s['f2'] / s['f']) ** (x / s['dur']) if s.get('f2') else np.full(n, float(s['f'])); ph = 2 * np.pi * np.cumsum(f) / SR; ty = s.get('type', 'sine')
            y = np.sin(ph) if ty == 'sine' else 2 / np.pi * np.arcsin(np.sin(ph)) if ty == 'triangle' else np.sign(np.sin(ph)) * .6 if ty == 'square' else (2 * ((ph / (2 * np.pi)) % 1) - 1) * .7
            env = np.minimum(1, x / .012) * (.0008 / 1) ** np.maximum(0, (x - .012) / max(.02, s['dur'] - .012)); put(y * env, t, s['g'])
        elif s['k'] == 'noise':
            n = int(s['dur'] * SR); rg = np.random.default_rng(9); put(rg.uniform(-1, 1, n) * np.exp(-np.arange(n) / n * 6), t, s['g'])
        elif s['k'] in ('file', 'voice') and s.get('f'):
            a = load(live + s['f']).copy()
            if s['k'] == 'file' and s.get('dur'):
                n = int(s['dur'] * SR)
                if len(a) < n and len(a): a = np.tile(a, n // len(a) + 1)
                a = a[:n]; k = int(.35 * SR); a[-k:] *= np.linspace(1, 0, k)
            put(a, t, s.get('g', 1.0) if s['k'] == 'file' else 1.0)
# ---------- the game ----------
P2 = 2 * np.pi
def mk(dur, fn): t = np.arange(int(dur * SR)) / SR; return fn(t)
def bells(t, notes, k, amp): return sum(np.where(t > at, np.sin(P2 * f * (t - at)) * np.exp(-np.maximum(0, t - at) * k) * amp, 0) for f, at in notes)
rg = np.random.default_rng(12345)
SYN = {  # engine.js SYN_ (tone) and freeze3.js sounds(), the same formulas
    'ice': mk(.9, lambda t: bells(t, [(1760, 0), (2637, .05), (3520, .1)], 7, .22)), 'win': mk(1.3, lambda t: bells(t, [(659, 0), (784, .09), (988, .18), (1318, .27)], 5, .22)), 'tick': mk(.16, lambda t: bells(t, [(830, 0), (1660, 0)], 38, .22)),
    'fz_snap': mk(.06, lambda t: rg.uniform(-1, 1, len(t)) * np.exp(-90 * t) * .4 + np.sin(P2 * 1900 * t) * np.exp(-70 * t) * .2),
    'fz_shatter': mk(.32, lambda t: rg.uniform(-1, 1, len(t)) * np.exp(-28 * t) * .22 + bells(t, [(3100, 0), (4300, .02), (5200, .05), (3700, .08), (6100, .11)], 34, .16)),
    'fz_chime': mk(.7, lambda t: np.sin(P2 * 784 * t) * np.minimum(1, t / .01) * np.exp(-5 * t)), 'fz_spark': mk(.5, lambda t: bells(t, [(1568, 0), (2093, .07), (2637, .14), (3136, .21)], 16, .25)) }
for i in range(8): SYN['fz_ding%d' % i] = mk(.4, lambda t, i=i: np.sin(P2 * 1046.5 * 2 ** (i / 12) * t) * np.minimum(1, t / .008) * np.exp(-9 * t))
for G in R.get('game', []):
    at, frm, endT = G['at'], G['from'], G['endT']; vdir = os.path.normpath(os.path.join(live, G['voice'])); sg = G['song'] or {}; songf = os.path.normpath(os.path.join(live, sg.get('file', '../puppet/song.mp3'))); loud = .85 * sg.get('vol', 1)
    # her lines and the game's sounds: what began up to 6 s before the film's first picture still rings into it; the ending's own lines are in its own record
    for e in G['gs']:
        if e['k'] != 'snd' or e['t'] < frm - 6 or e['n'].startswith('end_') or e['n'] in ('song', 'song2'): continue
        n = e['n']
        if n in SYN: a = SYN[n] * (.9 if n.startswith('fz_') else 1)
        else:
            a = load(os.path.join(live, 'fin.mp3') if n == 'fin' else os.path.join(vdir, n + '.mp3'))
            if not len(a): missing.add(n)
        cut = max(0, int((frm - e['t']) * SR)); put(a[cut:], at + max(e['t'], frm), e['g'])
    # the song: every stretch it played, from its own place, as loud as the game had it (songGain) and lower while she talks (under)
    segs = []; cur = None
    for e in G['LOG']:
        if isinstance(e[1], str) and e[1].endswith('+'): cur = [e[0], None, e[2]]; segs.append(cur)
        elif e[1] == 'song-' and cur: cur[1] = e[0]; cur = None
    song = load(songf); ctl = sorted([e for e in G['gs'] if e['k'] in ('under', 'gain')], key=lambda e: e['t'])
    for a0, a1, off in segs:
        a1 = a1 if a1 is not None else frm + R['dur']
        if a1 < frm: continue
        s0 = max(a0, frm); i0 = int((off + s0 - a0) * SR); n = int((a1 - s0) * SR)
        if i0 >= len(song) or n <= 0: continue
        x = song[i0:i0 + n].copy(); tt = s0 + np.arange(len(x)) / SR; under = np.ones(len(x)); gain = np.ones(len(x)); gk = 1.0
        for e in ctl:
            if e['k'] == 'under': under[tt >= e['t']] = e['v']
            elif a0 - .01 <= e['t'] <= a1: gain[tt >= e['t']] = e['v']
        g = under * gain; k = int(.08 * SR); g = np.convolve(np.pad(g, k, mode='edge'), np.ones(k) / k, mode='same')[k:-k] if len(g) > 2 * k else g
        f = int(.03 * SR); x[-f:] *= np.linspace(1, 0, f)[:len(x[-f:])]; put(x * g * loud, at + s0)
pk = np.abs(o).max(); o = np.tanh(o * 1.1) / 1.02 if pk > .0 else o; sf.write(sys.argv[2], o.astype(np.float32), SR); print('peak', round(float(pk), 2), 'not found:', sorted(missing))
