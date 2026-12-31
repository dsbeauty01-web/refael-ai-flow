# What really left the page (rt.cjs wav=1) against his song with his stops (song4.mjs lay laid.f32): python3 hear4.py rt/out.f32 rt/out.json laid.f32 plan.json
# For every stop that was played: is it the plan's sound at that place, is the time between the stops right to the sample, is anything of the song left in the stop, is the song there twice, how loud is it, how far is her voice above it
import numpy as np, sys, json, subprocess, re
from scipy.signal import fftconvolve
o = json.load(open(sys.argv[2])); sr = o['sr']; y = np.fromfile(sys.argv[1], np.float32); q = np.fromfile(sys.argv[3], np.float32).reshape(-1, 2)[:, 0]; p = json.load(open(sys.argv[4])); B = 60 / p['bpm'] * sr; 
if sr != 48000: from scipy.signal import resample_poly; from math import gcd; g_ = gcd(48000, sr); y = resample_poly(y, 48000 // g_, sr // g_).astype(np.float32); sr = 48000; B = 60 / p['bpm'] * sr
ST = [('show', p['show']['cut'], p['show']['quiet']), ('try', p['tryy']['cut'], p['tryy']['end'])] + [(str(i + 1), r['cut'], r['end']) for i, r in enumerate(p['rounds'])]; cs = np.concatenate([[0], np.cumsum(y.astype(np.float64) ** 2)]); last = None; bad = 0
for nm, c, e in ST:
    a = int(round(c * B)); s = q[a - int(3 * B) if nm != '6' else a - int(1.5 * B):a + int(4 * B)]; off = a - (a - int(3 * B) if nm != '6' else a - int(1.5 * B)); r = fftconvolve(y, s[::-1], 'valid'); en = np.sqrt((cs[len(s):] - cs[:-len(s)])[:len(r)] * (s ** 2).sum()) + 1e-6; en = np.maximum(en, .05 * np.median(en)); n = r / en; i = int(np.argmax(n)); 
    if n[i] < .5: print(nm.rjust(4), 'not played in this recording', round(float(n[i]), 2)); continue
    at = i + off; g = float(r[i] / (s ** 2).sum()); hole = np.concatenate([y[int(at + m * B + .205 * sr):int(at + m * B + .228 * sr)] for m in range(2, int(e - c) - (0 if e - c < 7 else 6))]); h = 20 * np.log10(np.sqrt((hole ** 2).mean()) + 1e-6); gap = ''
    if last and nm not in ('show', 'try', '1'): d = at - last[1] - (c - last[0]) * B; gap = f'from the stop before {d / sr * 1000:+.1f} ms'; bad += abs(d) > sr * .02
    n2 = n.copy(); n2[max(0, i - 2000):i + 2000] = 0; w = slice(max(0, i - int(1.2 * B)), i + int(1.2 * B)); twice = float(n2[w].max()); print(nm.rjust(4), f'at {at / sr:.2f} s: same sound {n[i]:.2f}, gain {g:.2f}, silence between the bare beats {h:.0f} dB, a second song beside it {twice:.2f}', gap); last = (c, at); bad += h > -34
def lufs(x): r = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode(); return float(re.findall(r'I:\s+(-?[\d.]+)', r)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+)', r)[-1])
print('whole recording', lufs(y), 'LUFS, peak'); sys.exit(bad > 0)
