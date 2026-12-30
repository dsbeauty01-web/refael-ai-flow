# picture + sound of a film run: python3 film.py <folder of laptop.cjs film=1> <out.mp4> [wav folder]. The sound of every page of the visit, his recorded sentences, on one clock.
import json, sys, glob, subprocess, os, numpy as np
D, OUT = sys.argv[1], sys.argv[2]; W = sys.argv[3] if len(sys.argv) > 3 else '/dev/shm/n20/wav'; SR = 44100; R = json.load(open(D + '/run.json')); vid = max(glob.glob(D + '/*.webm'), key=lambda f: 0 if '/snd-' in f else os.path.getsize(f))
dur = float(subprocess.run(['ffmpeg', '-i', vid, '-f', 'null', '-'], capture_output=True, text=True).stderr.rsplit('time=', 1)[1].split()[0].split(':')[2]) + 60 * int(subprocess.run(['ffmpeg', '-i', vid, '-f', 'null', '-'], capture_output=True, text=True).stderr.rsplit('time=', 1)[1].split()[0].split(':')[1])
out = np.zeros(int((dur + 2) * SR)); skip = max(0, (R['tTap'] - R['v0']) / 1000 - 1.5)
# the recorder leaves quiet stretches out of the file: they are put back by the time stamps, or every later word slides forward
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', 'aresample=async=1:first_pts=0', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
def put(a, t, v):
    i = int(t * SR)
    if i < 0: a = a[-i:]; i = 0
    a = a[:max(0, len(out) - i)]; out[i:i + len(a)] += a * v
for k, r in R['recs'].items(): put(rd(f'{D}/snd-{k}.webm'), (r['t'] - R['v0']) / 1000, 1.0)
for s in R['said']:
    f = f"{W}/{s['n']}.wav"
    if s.get('t') and os.path.exists(f): put(rd(f), (s['t'] - R['v0']) / 1000, .9)
out = np.tanh(out * 1.1) * .9; p = D + '/mix.f32'; out.astype(np.float32).tofile(p)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(skip), '-i', vid, '-ss', str(skip), '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', p, '-map', '0:v', '-map', '1:a', '-r', '20', '-c:v', 'libx264', '-crf', '27', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '96k', '-shortest', OUT], check=True); print('ok', OUT, round(dur - skip, 1), 's')
