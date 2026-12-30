"""The music of the short lesson, made from numbers (free, no samples): python3 stems.py  -> public/n3d/live/iso/*.mp3
   Wave: 69 a minute, 32 counts, the same drums and bass as wave-song.mp3 (tools/n3d/wave/song.py), so the full song can open on top of it on any count; three notes A C E (they fit all four chords).
   Up:   76 a minute, 16 counts, D minor funk. base = click and shaker; drum, bass, chord, clap, melody = one stem a body part; and the single sounds his lifts play."""
import numpy as np, subprocess, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/iso/'); os.makedirs(OUT, exist_ok=True); SR = 44100; T = lambda d: np.arange(int(d * SR)) / SR; m = lambda n: 440 * 2 ** ((n - 69) / 12)
class Track:
    def __init__(s, bpm, n, seed=3): s.C = 60 / bpm; s.N = int(round(n * s.C * SR)); s.L = np.zeros(s.N + SR * 4); s.R = np.zeros(s.N + SR * 4); s.rg = np.random.default_rng(seed)
    def add(s, t, b, g, p=0): i = int(t * s.C * SR); s.L[i:i + len(b)] += b * g * np.sqrt((1 - p) / 2) * 1.4; s.R[i:i + len(b)] += b * g * np.sqrt((1 + p) / 2) * 1.4
    def loop(s):
        o = []
        for A in (s.L, s.R): B = A[:s.N].copy(); B[:SR * 4 if s.N > SR * 4 else s.N] += A[s.N:s.N + SR * 4][:s.N]; o.append(B)
        return np.stack(o, 1)
def save(n, S, k='96k'):
    S = S if S.ndim == 2 else np.stack([S, S], 1); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', k, OUT + n + '.mp3'], input=S.astype(np.float32).tobytes()); print(n, round(len(S) / SR, 4), 's peak', round(float(np.abs(S).max()), 2))
rg = np.random.default_rng(5)
def mix(*L):
    n = max(map(len, L)); return sum(np.pad(x, (0, n - len(x))) for x in L)
def kick(d=.42, hi=1): t = T(d); return np.tanh(1.6 * np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 26)))) * np.exp(-t * 8)) + hi * (.55 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 190) + .5 * np.sin(2 * np.pi * (420 * t + 6 * (1 - np.exp(-t * 60)))) * np.exp(-t * 34))
def snare(g=.34): t = T(.34); n = rg.standard_normal(len(t)); n = n - np.convolve(n, np.ones(9) / 9, 'same'); return n * np.exp(-t * 17) * g + np.sin(2 * np.pi * 185 * t) * np.exp(-t * 20) * .5
def hat(d=.05): t = T(d * 2); n = rg.standard_normal(len(t)); n = np.diff(np.diff(n, prepend=0), prepend=0); return n * np.exp(-t / d * 2.2) * .10
def sub(f, d): t = T(d); e = np.minimum(1, t * 60) * np.minimum(1, (t[-1] - t) * 14); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .16 * np.sin(6 * np.pi * f * t)) * e
def bell(f, d=1.6, k=3.2): t = T(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * k) + .5 * np.sin(4 * np.pi * f * t) * np.exp(-t * k * 1.8) + .22 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 16) + .1 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 50)) * np.minimum(1, t * 900)
def clap(): 
    o = np.zeros(int(.3 * SR))
    for at, g in ((0, .7), (.011, .8), (.023, 1)): t = T(.3 - at); n = rg.standard_normal(len(t)); n = n - np.convolve(n, np.ones(14) / 14, 'same'); i = int(at * SR); o[i:i + len(t)] += n * np.exp(-t * (26 if g == 1 else 120)) * g * .4
    return o
def stab(fs, d=.34):
    t = T(d); o = 0
    for f in fs: o = o + sum(np.sin(2 * np.pi * f * h * t + h * .7) / h ** 1.35 for h in range(1, 7))
    return o / len(fs) * np.exp(-t * 7) * np.minimum(1, t * 260) * np.minimum(1, (d - t) * 30)
def fbass(f, d=.3): t = T(d); return np.tanh(2.2 * (np.sin(2 * np.pi * f * t) + .6 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9) + .7 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9) + .5 * np.sin(12 * np.pi * f * t) * np.exp(-t * 14) + .3 * np.sin(20 * np.pi * f * t) * np.exp(-t * 20))) * np.exp(-t * 4) * np.minimum(1, t * 400) * np.minimum(1, (d - t) * 40)
# ---------- WAVE
w = Track(69, 32)
for b, ro in enumerate([33, 29, 36, 31] * 2):
    s = b * 4; w.add(s, sub(m(ro), 1.6 * w.C), .34); w.add(s + 2.5, sub(m(ro), 1.2 * w.C), .28); w.add(s, kick(), .8); w.add(s + (1.75 if b % 2 else 1.5), kick(), .5); w.add(s + 2, snare(), .72); w.add(s + 1, snare(.5), .2); w.add(s + 3, snare(.5), .26)
    for k in range(8): w.add(s + k * .5, hat(.05 if k % 4 != 3 else .13), 2.4 if k % 2 == 0 else 3.4, .25)
    for k in range(4): w.add(s + k, hat(.02), 3.6, -.2)
S = w.loop(); save('w-base', np.tanh(S / np.abs(S).max() * 1.5) * .62)
for i, n in enumerate((69, 72, 76)):
    b = mix(bell(m(n)), .45 * bell(m(n + 12), 1.2, 4)); save(f'w-{i + 1}', np.tanh(b * .9) * .72, '80k')
b = np.zeros(int(3 * SR))
for at, n, g in ((0, 69, .8), (.13, 72, .8), (.26, 76, .9), (.42, 81, 1)): x = mix(bell(m(n), 2), .4 * bell(m(n + 12), 1.4, 4)); i = int(at * SR); b[i:i + len(x)] += x * g
save('w-win', np.tanh(b * .7) * .7, '80k')
# ---------- UP
def up(seed): return Track(76, 16, seed)
P = {k: up(i) for i, k in enumerate(('base', 'drum', 'bass', 'chord', 'clap', 'mel'))}
for c in range(16):
    P['base'].add(c, hat(.03) * 2.2, .9)
    for k, g in ((.25, .35), (.5, .75), (.75, .45)): P['base'].add(c + k + (.03 if k in (.25, .75) else 0), hat(.04), g, .3 if k == .5 else -.25)
    P['base'].add(c, np.sin(2 * np.pi * 1180 * T(.05)) * np.exp(-T(.05) * 70), .28)
    P['drum'].add(c, kick(), .85)
    if c % 4 == 3: P['drum'].add(c + .5, kick(.3), .45)
    if c % 8 == 6: P['drum'].add(c + .75, kick(.25), .4)
    P['clap'].add(c, hat(.09), .5, .2)
    if c % 2 == 1: P['clap'].add(c, clap(), .9)
    if c % 8 == 7: P['clap'].add(c + .75, clap(), .4)
D, F, G, A, C_ = 38, 41, 43, 45, 48
for bar in range(4):
    r = D if bar % 2 == 0 else G; s = bar * 4
    for at, n, g, d in ((0, r, 1, .34), (.75, r + 12, .55, .14), (1.5, r, .8, .2), (2, r, .9, .3), (2.53, r + 10, .6, .16), (3, r + 12, .7, .2), (3.5, r + (7 if bar % 2 == 0 else -2), .75, .22)): P['bass'].add(s + at, fbass(m(n), d * 1.4), .5 * g)
    ch = [62, 65, 69, 72] if bar % 2 == 0 else [59, 65, 67, 74]
    for at, g in ((0, 1), (1.53, .6), (2, .85), (3.5, .55)): P['chord'].add(s + at, stab([m(x) for x in ch]), .3 * g, .15)
H = [(0, 74), (.5, 77), (1, 79), (1.75, 81), (2.5, 79), (3, 77), (3.5, 74), (4, 72), (4.75, 74), (6, 77), (6.5, 79), (7, 74)]
for rep in (0, 8):
    for at, n in H: P['mel'].add(rep + at, bell(m(n), 1, 5), .34, .1); P['mel'].add(rep + at + .75, bell(m(n), .8, 6), .1, -.4)
GN = {'bass': 1.9, 'chord': 2.4, 'mel': 1.5, 'drum': .95, 'clap': .85, 'base': 2.4}; L = {k: p.loop() * GN[k] for k, p in P.items()}; tot = sum(L.values()); g = .86 / np.abs(tot).max()
for k, S in L.items(): save('u-' + k, np.tanh(S * g * 1.25))
one = {'drum': kick(), 'bass': fbass(m(D), .5) * .7 + fbass(m(D + 12), .5) * .6, 'chord': stab([m(x) for x in (62, 65, 69, 72)], .6) * .9, 'clap': clap() * 1.5}
for k, b in one.items(): save('u-1' + k, np.tanh(b * 1.1) * .85, '80k')
for i, n in enumerate((74, 77, 79, 81)): save(f'u-1mel{i + 1}', np.tanh(mix(bell(m(n), 1.2, 4), .3 * bell(m(n + 12), .9, 6))) * .7, '80k')
C = 60 / 76; b = np.zeros(int(2.4 * C * SR) + SR)
for i, at in enumerate((0, .5, .75, 1, 1.25, 1.5, 1.625, 1.75, 1.875)): x = snare(.4) * (.45 + .06 * i); k = int(at * C * SR); b[k:k + len(x)] += x
save('u-fill', np.tanh(b * 1.2)[:int(2.05 * C * SR)] * .75, '80k')
# ---------- the two full songs, the same music, brighter: over 400 Hz is what a phone speaker plays
for src, dst, L in (('wave-song.mp3', 'w-song', 27.82609), ('uppulse-jam.mp3', 'u-jam', 19.2)):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', OUT + '../' + src, '-af', 'highpass=f=38,bass=g=-3:f=110,equalizer=f=900:t=q:w=1:g=9,treble=g=13:f=1900', '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2)[:int(round(L * SR))]
    # a bright layer of our own on top, so the big moment is fuller than the lesson: bells in the song's four chords (Wave), shaker, claps and a tambourine (Up, 100 a minute)
    K = Track(69 if dst == 'w-song' else 100, 32, 11)
    for c in range(32):
        for k in (0, .25, .5, .75): K.add(c + k, hat(.05), (2.2 if k in (0, .5) else 1.5), .35 if k else -.3)
        if c % 2 == 1: K.add(c, clap(), .5 if dst == 'w-song' else .85); K.add(c, hat(.2), 1.6, .2)
        if dst == 'w-song':
            ch = [(69, 72, 76, 79), (69, 72, 77, 76), (67, 72, 76, 79), (67, 71, 74, 79)][c // 4 % 4]
            for j, k in enumerate((0, .5)): K.add(c + k, bell(m(ch[(c * 2 + j) % 4] + 12), 1, 5), .3, .5 * (-1) ** j)
    k_ = K.loop(); a = a / np.abs(a).max() + k_ / np.abs(k_).max() * .55
    if dst == 'u-jam':   # the head melody of the lesson, five notes lower in the song's own key (A minor), on top of the whole dance: what he built is what he hears
        M_ = Track(100, 32, 12)
        for rep in range(0, 32, 8):
            for at, n in H:
                for d, g_ in ((0, 1), (.5, .3)): M_.add(rep + at + d, mix(bell(m(n - 5), 1.1, 4), .55 * bell(m(n + 7), .9, 6)), g_, .12 if not d else -.4)
        q = M_.loop(); a = a / np.abs(a).max() + q / np.abs(q).max() * .8
    save(dst, np.tanh(a / np.abs(a).max() * 2.9) * .56, '112k')
