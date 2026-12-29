# The sound of a robot's film, rebuilt from the page's own sound log (result.json of qa/robots.cjs): her lines, the music, the clicks and chimes. python3 mix.py <result.json> <clip.mp4> <out.mp4>
import json, sys, subprocess, numpy as np, os
SR = 44100; live = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live'); R = json.load(open(sys.argv[1])); g = [l for l in R['legs'] if l.get('kind') == 'game'][-1]
cfg = json.load(open(f"{live}/{g['page']}.json")); T = g['end'] + 5; out = np.zeros(int(T * SR)); cache = {}
def load(f):
    if f not in cache: cache[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float) if os.path.exists(f) else None
    return cache[f]
def put(a, t, v):
    i = int(t * SR); a = a[max(0, -i):]; i = max(0, i); a = a[:max(0, len(out) - i)]; out[i:i + len(a)] += a * v
def ping(fs, d, k):
    t = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * np.pi * f * np.maximum(0, t - i * .06)) * (t >= i * .06) * np.exp(-np.maximum(0, t - i * .06) * k) for i, f in enumerate(fs)) / len(fs)
TICK, WIN = ping([1500], .06, 70), ping([660, 880, 1320], .5, 9); song = None
def stop(t):
    global song
    if song: a, t0, off, L = song; n = int((t - t0) * SR); idx = (int(off * SR) + np.arange(n)) % max(1, int(L * SR)); put(a[np.minimum(idx, len(a) - 1)], t0, .42); song = None
off_ = next((t - q[0] for q in g['say'] for t, n, *x in g['sound'] if n == q[1]), 0)   # the page's clock runs a little ahead of the film's
for t, n, *x in [[t - off_, *y] for t, *y in g['sound']]:
    v = x[0] if x and x[0] is not None else 1
    if n in ('song+', 'song2+'): stop(t); c = cfg['song2'] if n[4] == '2' else cfg['song']; a = load(os.path.join(live, c['file'])); song = (a, t, v, c['len']) if a is not None else None; continue
    if n in ('song-', 'song2-'): stop(t); continue
    if n == 'tick': put(TICK, t, v * .5); continue
    if n in ('win', 'fin'): put(WIN, t, v * .4); continue
    for d in (cfg['voice'], './voice-chat/', './voice-wave/', './voice-up/', './voice/'):
        a = load(os.path.join(live, d, n + '.mp3'))
        if a is not None:
            cut = next((c[0] for c in g.get('cuts', []) if c[1] == n and t <= c[0] + .01 < t + len(a) / SR), None); put(a[:int((cut - t + .1) * SR)] if cut else a, t, 1.0); break
stop(T); out = np.tanh(out * 1.1) * .9; p = '/dev/shm/w/tmp/mix.f32'; out.astype(np.float32).tofile(p)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', sys.argv[2]], capture_output=True, text=True).stdout); K = (g['end'] - 2.5) / dur   # the film's pictures are not exactly 1/8 s apart: stretched to the game's own clock
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', sys.argv[2], '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', p, '-map', '0:v', '-map', '1:a', '-vf', f'setpts=PTS*{K:.5f}', '-r', '8', '-c:v', 'libx264', '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '96k', '-shortest', sys.argv[3]], check=True); print('ok', sys.argv[3], round(T, 1))
