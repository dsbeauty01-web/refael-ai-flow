# The music of Freeze and Energy (lane n23, 30 Dec 2026): two loops of 64 beats, every sound made from numbers here. No samples, nothing borrowed: ours.
#   python3 song.py freeze|energy out.mp3
import numpy as np, sys, subprocess
from scipy.signal import butter, sosfilt
which, OUT = sys.argv[1], sys.argv[2]; BPM = {'freeze': 120, 'energy': 126, 'bed': 69}[which]; SR = 44100; C = 60 / BPM; NB = 64; N = int(round(NB * C * SR)); TAIL = SR * 3; rg = np.random.default_rng(5)
BUS = {k: np.zeros((N + TAIL, 2)) for k in ('dr', 'ba', 'ch', 'le')}
def add(bus, b, x, g, pan=0):
    i = int(round(b * C * SR)); L = BUS[bus]; n = min(len(x), len(L) - i)
    if n > 0: L[i:i + n, 0] += x[:n] * g * np.sqrt((1 - pan) / 2) * 1.414; L[i:i + n, 1] += x[:n] * g * np.sqrt((1 + pan) / 2) * 1.414
T = lambda d: np.arange(int(d * SR)) / SR
def filt(x, f, kind='low', o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def saw(f, t, det=0): return sum(np.sin(2 * np.pi * f * (1 + det) * h * t + h * .7) / h for h in range(1, min(28, int(9000 / f)) + 1)) * .6
def kick(): t = T(.34); return np.tanh((np.sin(2 * np.pi * (48 * t + 11.5 * (1 - np.exp(-t * 34)))) * np.exp(-t * 9) * 1.5 + rg.standard_normal(len(t)) * np.exp(-t * 700) * .25))
def clap():
    t = T(.26); n = filt(rg.standard_normal(len(t)), [900, 6500], 'band'); e = sum(np.exp(-np.maximum(0, t - d) * 190) * (t >= d) for d in (0, .011, .021)) * .6 + np.exp(-np.maximum(0, t - .028) * 20) * (t >= .028); return n * e * .8
def hat(d): t = T(d * 3); return filt(rg.standard_normal(len(t)), 7500, 'high') * np.exp(-t / d) * .5
def shaker(): t = T(.09); return filt(rg.standard_normal(len(t)), [4500, 11000], 'band') * np.sin(np.pi * t / t[-1]) ** 2 * .5
def tom(f): t = T(.3); return np.sin(2 * np.pi * (f * t + 5 * (1 - np.exp(-t * 20)))) * np.exp(-t * 11)
def bass(f, d, cut=900): t = T(d * C); e = np.minimum(1, t * 250) * np.exp(-t * 1.6) * np.minimum(1, (t[-1] - t) * 60); x = filt(saw(f, t), cut) * .55 + np.sin(2 * np.pi * f * t) * .9; return np.tanh(x * 1.3) * e
def stab(fs, d, cut=3200, a=.004):
    t = T(d * C + .12); e = np.minimum(1, t / a) * np.exp(-t * 5.5); x = sum(saw(f, t, q) for f in fs for q in (-.0035, .0035)) / len(fs) / 2; return filt(x, cut) * e
def pad(fs, d, cut=1500): t = T(d * C); e = np.minimum(1, t * 2.5) * np.minimum(1, (t[-1] - t) * 5); return filt(sum(saw(f, t, q) for f in fs for q in (-.004, .001, .005)) / len(fs) / 3, cut) * e
def bell(f, k=6): t = T(1.1); return (np.sin(2 * np.pi * f * t + 1.4 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 14)) * np.exp(-t * k) + .25 * np.sin(4 * np.pi * f * t) * np.exp(-t * 10)) * np.minimum(1, t * 400)
def lead(f, d): t = T(d * C + .06); e = np.minimum(1, t * 120) * np.minimum(1, np.maximum(0, t[-1] - t) * 30); v = 1 + .004 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t * 4); ph = np.cumsum(f * v) / SR; return filt(np.sign(np.sin(2 * np.pi * ph)) * .35 + np.sin(2 * np.pi * ph) * .6, 3800) * e
m = lambda n: 440 * 2 ** ((n - 69) / 12); K, CL, SH = kick(), clap(), shaker()
def bar(b, full, fill):
    for q in range(4): add('dr', b + q, K, .92); add('dr', b + q + .5, hat(.055 if q % 2 else .035), .34, .25)
    for q in (1, 3): add('dr', b + q, CL, .62)
    if full:
        for q in range(16): add('dr', b + q * .25, SH, (.10, .22, .15, .26)[q % 4], -.3)
    if fill: [add('dr', b + 3 + k * .25, tom((190, 165, 140, 118)[k]), .5, (-.4, -.1, .2, .4)[k]) for k in range(4)]
if which == 'freeze':   # a minor, funky: Am7 D9 Fmaj7 E7#9-ish
    CH = [([57, 60, 64, 67], 33), ([54, 60, 64, 66], 38), ([53, 57, 60, 64], 29), ([52, 56, 62, 64], 28)]
    HOOK = [(0, 76, .5), (.75, 79, .5), (1.5, 81, .75), (2.5, 79, .5), (3, 76, .75), (4.5, 74, .5), (5, 76, .5), (5.75, 72, 1), (8, 76, .5), (8.75, 79, .5), (9.5, 81, .75), (10.5, 84, .5), (11, 83, .75), (12.5, 80, .5), (13, 83, .5), (13.75, 76, 1.2)]
    for B in range(16):
        b = B * 4; ch, ro = CH[B % 4]; bar(b, B >= 4, B % 8 == 7)
        for q, o, d in ((0, 0, .7), (.75, 0, .3), (1.5, 12, .3), (2.25, 0, .5), (2.75, 7, .3), (3.5, 10, .4)): add('ba', b + q, bass(m(ro + o), d), .5)
        for q in (.5, 1.75, 2.5, 3.25) if B % 2 else (.5, 1.5, 2.5): add('ch', b + q, stab([m(x + 12) for x in ch], .3), .34, .3 if q > 1.6 else -.3)
        add('ch', b, pad([m(x) for x in ch], 4), .16)
    for r in (1, 3):
        for q, n, d in HOOK: add('le', r * 16 + q, bell(m(n)), .30, -.15); add('le', r * 16 + q + .75, bell(m(n)), .08, .5)
    for q in range(32): add('le', 32 + q * .5, bell(m([69, 72, 76, 79, 81, 79, 76, 72][q % 8]), 11), .11, .45 * (-1) ** q)
elif which == 'bed':    # the floor under the Wave lesson: slow warm chords, a round bass, single bells far apart, no drums (the page's own clicks count the time)
    CH = [([60, 64, 67, 71], 36), ([57, 60, 64, 67], 33), ([53, 57, 60, 64], 29), ([55, 59, 62, 67], 31)]
    for B in range(16):
        b = B * 4; ch, ro = CH[B % 4]; add('ch', b, pad([m(x) for x in ch], 4.6, 900), .9); add('ba', b, bass(m(ro + 12), 1.8, 260), .22); add('ba', b + 2.5, bass(m(ro + 12), .9, 260), .14)
        for q, n in ((.5, 2), (1.75, 3), (3, 1)) if B % 2 else ((1, 3), (2.5, 2)): add('le', b + q, bell(m(ch[n] + 12), 3), .10, (-.4, .4)[int(q) % 2]); add('le', b + q + .75, bell(m(ch[n] + 12), 3), .035, (.4, -.4)[int(q) % 2])
else:                   # brighter: C G Am F, straight and driving, the second half open
    CH = [([60, 64, 67, 71], 36), ([59, 62, 67, 69], 31), ([57, 60, 64, 67], 33), ([57, 60, 65, 69], 29)]
    TUNE = [(0, 79, .5), (.5, 79, .25), (1, 83, .5), (1.5, 84, 1), (3, 83, .5), (3.5, 79, .5), (4, 81, .75), (5, 79, .5), (5.5, 74, 1.2), (8, 76, .5), (8.5, 76, .25), (9, 79, .5), (9.5, 81, 1), (11, 84, .5), (11.5, 83, .5), (12, 81, .75), (13, 84, .5), (13.5, 86, 1.6)]
    for B in range(16):
        b = B * 4; ch, ro = CH[B % 4]; bar(b, B >= 4, B % 4 == 3)
        for q in range(8): add('ba', b + q * .5, bass(m(ro + (12 if q % 2 else 0)), .42, 700 + 60 * B), .46)
        for q in (0, .75, 1.5, 2.5, 3.25): add('ch', b + q, stab([m(x + (12 if B >= 8 else 0)) for x in ch], .28, 2200 + 160 * B), .36, (-.35, .35, -.2, .3, 0)[int(q * 4) % 5])
        add('ch', b, pad([m(x) for x in ch], 4, 1100 + 80 * B), .22)
    for r in (1, 3):
        for q, n, d in TUNE: add('le', r * 16 + q, lead(m(n), d), .21, .1); add('le', r * 16 + q + .5, lead(m(n), d), .05, -.6)
    for q in range(64): add('le', 32 + q * .25, bell(m([72, 76, 79, 83, 84, 83, 79, 76][q % 8] + 0), 16), .07, .6 * (-1) ** q)
t = np.arange(N + TAIL) / SR / C; duck = 1 - .5 * np.exp(-((t % 1) * C) * 11)   # everything breathes with the kick
mix = BUS['dr'] * 1.0 + (BUS['ba'] * .95 + BUS['ch'] * .9) * duck[:, None] + BUS['le'] * (.55 + .45 * duck[:, None]); mix[:TAIL] += mix[N:N + TAIL]; mix = mix[:N]   # the tail comes back at the front: a clean loop
rms = np.sqrt(np.mean(mix ** 2)); mix = np.tanh(mix * (.125 / rms)) * .93; print(which, 'len', N / SR, 'rms', round(float(np.sqrt(np.mean(mix ** 2))), 3), 'peak', round(float(np.abs(mix).max()), 2))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', *(['-ac', '1', '-b:a', '56k'] if which == 'bed' else ['-b:a', '112k']), OUT], input=mix.astype(np.float32).tobytes(), check=True)
