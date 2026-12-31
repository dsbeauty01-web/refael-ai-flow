# Listening by numbers to what the page plays (node song4.mjs lay out.f32 first): python3 listen4.py laid.f32 plan.json his.mp3
# Compares it with HIS file, sample by sample: is it his song untouched outside the stops, is it gone at a stop, is it back on the beat, any click, any song under the song
import numpy as np, sys, json, subprocess
sr = 48000; y = np.fromfile(sys.argv[1], np.float32).reshape(-1, 2); p = json.load(open(sys.argv[2])); B = 60 / p['bpm'] * sr
h = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[3], '-f', 'f32le', '-ac', '2', '-ar', str(sr), '-'], capture_output=True).stdout, np.float32).reshape(-1, 2)
sh = int(round((.7815) * sr)); H = np.zeros_like(y); n = min(len(h), int((p['out'] + 4) * B) - sh); H[sh:sh + n] = h[:n]
for q in p['parts']: a, f, m = int(round(q['at'] * B)), int(round(q['from'] * B)), int(round(q['n'] * B)); m = min(m, len(y) - a); H[a:a + m] = h[f - sh:f - sh + m]
def ncc(a, b): a = a - a.mean(); b = b - b.mean(); return float((a * b).sum() / np.sqrt((a * a).sum() * (b * b).sum() + 1e-12))
bad = 0; stops = [('show', p['show']['cut'], p['show']['quiet']), ('try', p['tryy']['cut'], p['tryy']['end'])] + [(str(i + 1), r['cut'], r['end']) for i, r in enumerate(p['rounds'])]
for nm, c, e in stops:
    a, b = int(round(c * B)), int(round(e * B)); before = ncc(y[a - int(6 * B):a - int(4.2 * B), 0], H[a - int(6 * B):a - int(4.2 * B), 0]) if nm not in ('6',) else ncc(y[a - int(1.8 * B):a - 200, 0], H[a - int(1.8 * B):a - 200, 0])
    # his song in the stop: the bare beat has a hole between kick and wood (205 to 230 ms after every beat): whatever sounds there is a rest of the music
    hole = np.concatenate([y[int(a + m * B + .205 * sr):int(a + m * B + .230 * sr), 0] for m in range(int(e - c))]); hold = 20 * np.log10(np.sqrt((hole ** 2).mean()) + 1e-9); full = 20 * np.log10(np.sqrt((H[a:b, 0] ** 2).mean())); gate = np.abs(y[a - 144:a, 0]) / (np.abs(H[a - 144:a, 0]) + 1e-3); k = [round(float(gate[:48].mean()), 2), round(float(gate[-24:].mean()), 2)]
    back = ncc(y[b + 50:b + int(1.5 * B), 0], H[b + 50:b + int(1.5 * B), 0]); lagx = np.correlate(y[b:b + 24000, 0], H[b - 480:b + 24480, 0], 'valid'); lag = int(np.argmax(lagx)) - 480
    # click: the biggest single step at the two edges against the biggest steps his own song makes around it
    st = lambda i: np.abs(np.diff(y[i - 300:i + 300, 0])).max(); own = np.abs(np.diff(H[a - 48000:b + 48000, 0])).max(); beat_off = (e % 1, c % 4)
    ok = before > .97 and hold < full - 40 and back > .97 and lag == 0 and beat_off == (0, 0) and st(b) <= own * 1.3; bad += not ok
    print(('ok  ' if ok else 'BAD '), nm.rjust(4), f'beat {c}-{e} = {(c*B/sr):.3f}-{(e*B/sr):.3f} s  same song before {before:.3f}, in the stop {hold:.0f} dB where his song has {full:.0f}, his song 3 ms before the stop x{k[0]}, at the stop x{k[1]}, back: same {back:.3f}, off by {lag} samples, step at the cut {st(a):.2f}, at the return {st(b):.2f}, his own biggest {own:.2f}')
import re
def lufs(i, j): r = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(sr), '-ac', '2', '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=y[int(i * B):int(j * B)].tobytes(), capture_output=True).stderr.decode(); return float(re.findall(r'I:\s+(-?[\d.]+)', r)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+)', r)[-1])
print('loudness of the game', lufs(4, p['out']), ' dances', [lufs(r['start'], r['cut'])[0] for i, r in enumerate(p['rounds']) if i != 5], ' stops', [lufs(r['cut'], r['end'])[0] for r in p['rounds']], ' lesson', lufs(p['show']['start'], p['show']['cut'])[0], lufs(p['tryy']['start'], p['tryy']['cut'])[0]); sys.exit(bad)
