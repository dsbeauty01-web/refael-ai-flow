# The sound track of film.cjs, rebuilt from the ending's own sound record (ENDS.snd). python3 sound.py s.json out.wav
# Same tones (attack 12 ms, then an exponential fall to .0008 over the length), the same noise, the game's own files and her voice files at the same seconds.
import json, sys, os, subprocess, numpy as np, soundfile as sf
SR = 44100; R = json.load(open(sys.argv[1])); live = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/'); N = int((R['dur'] + 1) * SR); o = np.zeros(N); C = {}
def load(f):
    if f not in C: C[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float) if os.path.exists(f) else np.zeros(0)
    return C[f]
def put(a, t, v=1.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    a = a[:N - i]; o[i:i + len(a)] += a * v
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
pk = np.abs(o).max(); o = np.tanh(o * 1.4) / 1.02 if pk > .0 else o; sf.write(sys.argv[2], o.astype(np.float32), SR); print('sound peak', round(float(pk), 2))
