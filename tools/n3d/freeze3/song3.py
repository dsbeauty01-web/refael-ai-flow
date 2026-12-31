# The song of Freeze 3 (lane n31, 31 Dec 2026): OUR OWN. Every sound is made from numbers here, no samples, no notes of the old song.
# Taken from the old game's song is only its character, as measured: about 129 beats a minute (here 132, so a hold is exactly 5.5 beats = 2.5 s and the last one 11 = 5.0 s),
# the bright "mixolydian" mood (G with a flat seventh), a fat bouncing bass, shakers that push the off-beats, sections that thin out and slam back.
# THE WHOLE GAME IS IN THE FILE: dance, dip and rising ticks 4 beats before a stop, the cut with an ice crack, the bare beat in the hold, the slam back. So the sound can never drift from the plan.
#   python3 song3.py out.mp3 plan.json
import numpy as np, sys, subprocess, json
from scipy.signal import butter, sosfilt
OUT, PLAN = sys.argv[1], sys.argv[2]; BPM = 132; SR = 44100; C = 60 / BPM; rg = np.random.default_rng(11)
G0 = 52                                       # the real game starts here (beat)
CUTS = [24, 50, 76, 106, 132, 140, 170, 196]; HOLD = 5.5; LAST = 11; ENDB = G0 + 217
plan = dict(bpm=BPM, bps=BPM / 60, show=dict(start=2, cut=14, end=20), tryy=dict(start=24, cut=36, end=41.5), game=G0,
            rounds=[dict(start=G0 + (0 if i == 0 else CUTS[i - 1] + HOLD), cut=G0 + c, end=G0 + c + (LAST if i == 7 else HOLD)) for i, c in enumerate(CUTS)], out=ENDB, first=0)
N = int((ENDB + 3) * C * SR); BUS = {k: np.zeros((N, 2)) for k in ('dr', 'ba', 'ch', 'le', 'fx', 'pa')}
def add(bus, b, x, g, pan=0):
    i = int(round(b * C * SR)); L = BUS[bus]; n = min(len(x), len(L) - i)
    if n > 0 and i >= 0: L[i:i + n, 0] += x[:n] * g * np.sqrt((1 - pan) / 2) * 1.414; L[i:i + n, 1] += x[:n] * g * np.sqrt((1 + pan) / 2) * 1.414
T = lambda d: np.arange(int(d * SR)) / SR
def filt(x, f, kind='low', o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def saw(f, t, det=0): return sum(np.sin(2 * np.pi * f * (1 + det) * h * t + h * .7) / h for h in range(1, min(24, int(9000 / f)) + 1)) * .6
nz = lambda t: rg.standard_normal(len(t)); m = lambda n: 440 * 2 ** ((n - 69) / 12)
def kick(): t = T(.30); return np.tanh(np.sin(2 * np.pi * (50 * t + 10 * (1 - np.exp(-t * 36)))) * np.exp(-t * 9.5) * 1.7 + nz(t) * np.exp(-t * 700) * .25)
def clap(): t = T(.24); n = filt(nz(t), [1000, 7000], 'band'); return n * (sum(np.exp(-np.maximum(0, t - d) * 190) * (t >= d) for d in (0, .010, .020)) * .6 + np.exp(-np.maximum(0, t - .027) * 22) * (t >= .027)) * .85
def snare(v=1): t = T(.16); return (filt(nz(t), [1500, 9000], 'band') * np.exp(-t * 26) * .8 + np.sin(2 * np.pi * 205 * t) * np.exp(-t * 32) * .5) * v
def shaker(): t = T(.075); return filt(nz(t), [5000, 12000], 'band') * np.sin(np.pi * t / t[-1]) ** 2 * .6
def ohat(): t = T(.18); return filt(nz(t), 7800, 'high') * np.exp(-t * 17) * .5
def conga(f): t = T(.24); return np.sin(2 * np.pi * (f * t + 3 * (1 - np.exp(-t * 28)))) * np.exp(-t * 15) + nz(t) * np.exp(-t * 300) * .15
def bass(f, d): t = T(d * C); e = np.minimum(1, t * 300) * np.exp(-t * 2.6) * np.minimum(1, (t[-1] - t) * 70); return np.tanh((filt(saw(f, t), 750) * .55 + np.sin(2 * np.pi * f * t) * 1.05) * 1.35) * e
def marimba(f, k=9): t = T(.5); return (np.sin(2 * np.pi * f * t) * np.exp(-t * k) + .35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 34) + nz(t) * np.exp(-t * 500) * .06) * np.minimum(1, t * 900)
def pan_(f, k=5.5): t = T(.9); return (np.sin(2 * np.pi * f * t + .9 * np.sin(4 * np.pi * f * t) * np.exp(-t * 10)) * np.exp(-t * k) + .32 * np.sin(4 * np.pi * f * 1.003 * t) * np.exp(-t * 7) + .16 * np.sin(6 * np.pi * f * t) * np.exp(-t * 12)) * np.minimum(1, t * 350)
def brass(fs, d, cut=3000): t = T(d * C + .06); e = np.minimum(1, t * 90) * np.minimum(1, np.maximum(0, t[-1] - t) * 28) * (.7 + .3 * np.exp(-t * 9)); return filt(sum(saw(f, t, q) for f in fs for q in (-.004, .004)) / len(fs) / 2, cut) * e
def whistle(f, d): t = T(d * C + .05); e = np.minimum(1, t * 45) * np.minimum(1, np.maximum(0, t[-1] - t) * 25); ph = np.cumsum(f * (1 + .006 * np.sin(2 * np.pi * 6 * t))) / SR; return (np.sin(2 * np.pi * ph) + .12 * np.sin(4 * np.pi * ph)) * e
def riser(n): t = T(n * C); u = t / t[-1]; o = np.zeros(len(t)); w = filt(nz(t), 900, 'high'); ph = np.cumsum(260 * 2 ** (u * 2.2)) / SR; return (w * .30 + np.sin(2 * np.pi * ph) * .22) * u ** 2.2
def boom(): t = T(1.0); return np.tanh(np.sin(2 * np.pi * (38 * t + 9 * (1 - np.exp(-t * 14)))) * np.exp(-t * 4.2) * 1.8)
def crack():                                   # ice: a hard snap, a falling chirp, small splinters after it
    t = T(.55); x = nz(t) * np.exp(-60 * t) * .8 + np.sin(2 * np.pi * (2600 - 1700 * np.minimum(t, .09) / .09) * t) * np.exp(-45 * t) * .4
    for k in range(9): d = .02 + .045 * k + rg.random() * .02; q = t >= d; x[q] += (np.sin(2 * np.pi * (3200 + 2900 * rg.random()) * (t[q] - d)) * .22 + nz(t[q]) * .10) * np.exp(-(t[q] - d) * 75) * (1 - k / 10)
    return x
def tick(hz): t = T(.07); return (np.sin(2 * np.pi * hz * t) * np.exp(-55 * t) + .5 * np.sin(2 * np.pi * 2.01 * hz * t) * np.exp(-80 * t) + nz(t) * np.exp(-900 * t) * .35) * .75   # the count-in of the old game's own rule: five ticks, each higher
def wood(): t = T(.06); return np.sin(2 * np.pi * 1500 * t) * np.exp(-70 * t)
def crash(): t = T(1.3); return filt(nz(t), [3500, 13000], 'band') * np.exp(-t * 4) * .7
def wash(fs, d, cut): t = T(d * C); e = np.minimum(1, t * 30) * np.minimum(1, (t[-1] - t) * 30); return filt(sum(saw(f, t, q) for f in fs for q in (-.006, -.002, .003, .007)) / len(fs) / 4, cut) * e       # the wide wall of the old song: held bright chords that pump with the kick
def glass(f): t = T(.8); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 16)) * np.exp(-t * 7) * np.minimum(1, t * 500)
def swell(): t = T(3.2); return filt(nz(t), [1200, 9000], 'band') * np.exp(-t * 1.5) * .5                 # the noise that falls after a slam
K, CL, SN, SH, OH, WB, CR = kick(), clap(), snare(), shaker(), ohat(), wood(), crash(); CO = [conga(f) for f in (196, 262, 330)]
CH = [([67, 71, 74], 31), ([65, 69, 72], 29), ([64, 67, 72], 36), ([66, 69, 74], 38)]      # G F C D
HA = [(0, 79, .5), (.75, 79, .25), (1, 76, .5), (1.5, 74, .75), (2.5, 71, .5), (3, 74, .75), (4, 77, .5), (4.75, 77, .25), (5, 76, .5), (5.5, 72, .75), (6.5, 69, .5), (7, 72, .75), (8, 76, .5), (8.5, 79, .5), (9, 84, .75), (10, 83, .5), (10.5, 79, .5), (11, 76, .75), (12, 78, .5), (12.5, 81, .5), (13, 86, .75), (14, 81, .25), (14.5, 78, .5), (15, 74, .75)]
HB = [(0, 74, .5), (.75, 71, .5), (1.5, 67, .5), (2, 71, .5), (2.75, 74, .25), (3, 79, .75), (4, 72, .5), (4.75, 69, .5), (5.5, 65, .5), (6, 69, .5), (6.75, 72, .25), (7, 77, .75), (8, 79, .5), (8.75, 76, .5), (9.5, 72, .5), (10, 76, .5), (11, 84, .75), (12, 81, .25), (12.5, 81, .25), (13, 78, .5), (13.5, 74, .5), (14.5, 78, .25), (14.75, 79, .25), (15, 81, .75)]
HC = [(0, 72, .75), (1, 76, .5), (1.5, 79, 1), (3, 77, .5), (3.5, 76, .5), (4, 74, .75), (5, 76, .5), (5.5, 71, 1.2), (8, 69, .75), (9, 72, .5), (9.5, 77, 1), (11, 76, .5), (11.5, 74, .5), (12, 74, .5), (12.5, 78, .5), (13, 81, .5), (13.5, 86, .5), (14.25, 81, .75), (15.25, 78, .5)]     # the singing one, over C Em F D
CH2 = [([64, 67, 72], 36), ([64, 67, 71], 28), ([65, 69, 72], 29), ([66, 69, 74], 38)]
CH3 = [([64, 69, 72], 33), ([65, 69, 72], 29), ([64, 67, 72], 36), ([67, 71, 74], 31)]     # Am F C G: a darker, driving one
HD = [(0, 81, .25), (.5, 81, .25), (1, 84, .5), (1.75, 81, .5), (2.5, 79, .5), (3.25, 76, .5), (4, 77, .25), (4.5, 77, .25), (5, 81, .5), (5.75, 77, .5), (6.5, 76, .5), (7.25, 72, .5), (8, 76, .25), (8.5, 76, .25), (9, 79, .5), (9.75, 84, .5), (10.5, 83, .5), (11.25, 79, .5), (12, 83, .25), (12.5, 83, .25), (13, 86, .5), (13.75, 83, .5), (14.5, 79, .5), (15.25, 81, .5)]
def sing(f, d):                                # a synth that opens its mouth: "wah"
    t = T(d * C + .08); e = np.minimum(1, t * 40) * np.minimum(1, np.maximum(0, t[-1] - t) * 18); ph = np.cumsum(f * (1 + .007 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t * 5))) / SR; x = sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, min(20, int(8000 / f)) + 1)); o = np.minimum(1, t * 9)
    a = filt(x, [350, 900], 'band') * (1 - .5 * o) + filt(x, [850, 1500], 'band') * (.3 + .9 * o) + filt(x, [2300, 3300], 'band') * .45 * o; return (a + .25 * np.sin(2 * np.pi * ph)) * e
def bar(b, q, o, up=0):                        # one bar. o: how much is on: kick, clap, shake, conga, bass, mar, brass, hookA, hookB, whis
    ch, ro = {2: CH2, 3: CH3}.get(o.get('ch'), CH)[q % 4]; ch = [x + up for x in ch]; ro += up
    if o.get('kick'): [add('dr', b + i, K, .95 * o['kick']) for i in range(4)]
    if o.get('clap'): [add('dr', b + i, CL, .62 * o['clap']) for i in (1, 3)]; add('dr', b + 3.75, SN, .22 * o['clap'], .2)
    if o.get('shake'): [add('dr', b + i * .25, SH, (.13, .30, .16, .34)[i % 4] * o['shake'], -.35) for i in range(16)]; [add('dr', b + i + .5, OH, .30 * o['shake'], .3) for i in range(4)]
    if o.get('conga'): [add('dr', b + p, CO[k], .34 * o['conga'], (-.4, .1, .45)[k]) for p, k in ((.5, 1), (.75, 2), (1.5, 0), (2.25, 1), (2.5, 2), (3.25, 0), (3.5, 1))]
    if o.get('bass'): [add('ba', b + p, bass(m(ro + s), d), .58 * o['bass']) for p, s, d in ((0, 0, .6), (.75, 0, .3), (1.5, 12, .35), (2.25, 0, .3), (2.5, 7, .4), (3.25, 10, .3), (3.5, 12, .4))]
    if o.get('wash'): add('pa', b, wash([m(x) for x in ch] + [m(ch[1] + 12), m(ch[0] - 12)], 4, 1500 + 2600 * o['wash']), .50 * o['wash'])
    if o.get('drive'): [add('ba', b + p, bass(m(ro + 12), .3), .22 * o['drive']) for p in (.5, 1, 1.75, 2, 3, 3.75)]
    if o.get('glass'): [add('le', b + p, glass(m(ch[k % 3] + 24 + 12 * (k > 2))), .13 * o['glass'], (-.6, .6)[i % 2]) for i, (p, k) in enumerate(((0, 0), (.5, 1), (1.5, 2), (2, 3), (2.75, 2), (3.25, 4)))]
    if o.get('mar'): [add('ch', b + p, marimba(m(ch[i % 3] + 12 * (i % 2))), .20 * o['mar'], (-.5, 0, .5)[i % 3]) for i, p in enumerate((.5, .75, 1.25, 1.5, 2.25, 2.5, 3.0, 3.5, 3.75))]
    if o.get('brass'): [add('ch', b + p, brass([m(x) for x in ch] + [m(ch[0] - 12)], d), .34 * o['brass'], .12) for p, d in (((0, .35), (.75, .25), (1.5, .6)) if q % 2 == 0 else ((0, .35), (1.5, .3), (2.5, .3), (3.25, .3)))]
    for key, H, f, g, pn in (('A', HA, pan_, .30, -.12), ('B', HB, pan_, .30, .12), ('W', HA, None, .13, .25), ('Bb', HB, 'br', .30, -.05), ('S', HC, 'si', .30, .05), ('D', HD, pan_, .30, .1), ('Db', HD, 'br', .26, -.1)):
        if o.get(key):
            for p, n, d in H:
                if q % 4 * 4 <= p < q % 4 * 4 + 4:
                    pos = b + p - q % 4 * 4; x = whistle(m(n + 12 + up), d) if f is None else brass([m(n - 12 + up), m(n + up)], d, 2600) if f == 'br' else sing(m(n + up), d) if f == 'si' else f(m(n + up)); add('le', pos, x, g * o[key], pn)
                    if f is pan_: add('le', pos + .75, x, g * .22 * o[key], -pn * 4)
def dip(b, q, up=0, soft=1):                   # the four beats before a stop: the drums drop out, the roll and the ticks climb, the melody dips
    ch, ro = CH[q % 4]
    for i in range(4): add('ch', b + i, marimba(m(ch[i % 3] + 12 + up)), .16 * soft); add('ch', b + i + .5, marimba(m(ch[(i + 1) % 3] + 12 + up)), .13 * soft)
    add('ba', b, bass(m(ro + up), 1.6), .42 * soft); add('fx', b, riser(3.8), .62 * soft)
    for i in np.r_[np.arange(0, 2, .5), np.arange(2, 3.75, .25)]: add('dr', b + i, SN, (.12 + .32 * i / 4) * soft, .1)
    for d, hz in ((-4, 1400), (-3, 1570), (-2, 1760), (-1, 1980), (-.5, 2220)): add('fx', b + 4 + d, tick(hz), .62)
MUTE = []                                      # (cut, end): the melody side is silent here
def cut(b, n, big=1):
    MUTE.append((b, b + n)); add('fx', b, boom(), .75 * big); add('fx', b, crack(), .8)
    for i in range(int(n + .01)): BUSH.append((b + i, K, .60)); BUSH.append((b + i + .5, WB, .30))
def slam(b, up=0, big=1, q=0):                 # half a beat of pick-up, then everything on the one
    ch = [x + up for x in CH[3][0]]; add('ch', b, brass([m(x) for x in ch] + [m(ch[0] - 12)], .4), .5 * big); add('dr', b, SN, .5 * big); add('dr', b + .25, SN, .55 * big); add('dr', b + .5, CR, .30 * big, .2)
BUSH = []; GROW = []                                                                       # the game grows: every round a little fuller than the one before
soft = dict(clap=.4, shake=.5, mar=.7, bass=.6, wash=.25, glass=.6); S = 2                                       # she shows it: soft
bar(S, 0, {**soft, 'A': .55, 'kick': .35}); bar(S + 4, 1, {**soft, 'A': .55, 'kick': .35}); bar(S + 8, 2, {**soft, 'A': .6, 'kick': .4}); cut(14, 6, .45)
bar(24, 0, {**soft, 'kick': .55, 'A': .6}); bar(28, 1, {**soft, 'kick': .55, 'A': .6}); dip(32, 3, soft=.7); cut(36, 5.5, .55); slam(41.5, big=.5)   # the try together: a little fuller
for i, q in enumerate((0, 1)): bar(42 + 4 * i, q, dict(shake=.5, mar=.6, bass=.55, clap=.4, kick=.5, wash=.3, glass=.8))                                                  # "now the real game": light, and a climb
add('fx', 48, riser(4), .5); [add('dr', 50 + i * .25, SN, .12 + .04 * i) for i in range(8)]
full = dict(kick=1, clap=1, shake=1, bass=1, mar=.7, wash=.8, drive=1)
ROUND = [({**full, 'A': 1, 'brass': .5}, 5, 0), ({**full, 'A': 1, 'conga': 1, 'brass': .8, 'W': .5}, 4, 0), ({**full, 'S': 1, 'ch': 2, 'glass': .7, 'mar': .4}, 4, 0), ({**full, 'B': 1, 'Bb': .9, 'ch': 3, 'conga': 1.3, 'mar': .3, 'wash': .5}, 5, 0),
         ({**full, 'D': 1, 'ch': 3, 'conga': .8, 'drive': 1.6}, 4, 0), None, ({**full, 'S': 1.1, 'ch': 2, 'conga': 1, 'brass': .8, 'W': .0, 'glass': .9}, 5, 2), ({**full, 'A': 1, 'W': 1, 'brass': 1, 'conga': 1, 'glass': .8, 'drive': 1.5, 'Db': 0}, 4, 2)]   # every round its own tune, own chords or own band; the last one has everybody
for i, c in enumerate(CUTS):
    c += G0; n = LAST if i == 7 else HOLD
    if i == 5: slam(c - 2.5); bar(c - 2, 0, {**full, 'A': 1, 'brass': 1}); cut(c, n)       # the trick: two beats, no warning. What rings over the cut is muted below
    else:
        o, nb, up = ROUND[i]; s = c - 4 - nb * 4
        if i: slam(s - .5, up)
        else: add('dr', s, CR, .3)
        GROW.append((s - .5, c, (.72, .82, .84, .90, .93, 0, 1.0, 1.08)[i]))
        for k in range(nb): bar(s + 4 * k, k, ({**dict(kick=1, shake=.5, bass=.9, wash=.35, glass=1, mar=.5), 'A': .7} if i == 0 and k < 2 else {**dict(kick=.9, clap=1.1, shake=1.2, bass=1, conga=1.8, ch=3)} if i == 3 and k < 2 else o), up)   # two sections begin thin, with the glass bells, and then open up
        add('fx', s, swell(), .55)
        if i in (0, 3): add('fx', s + 4, riser(4), .5); add('fx', s + 8, swell(), .5); add('dr', s + 8, CR, .35)
        dip(c - 4, 3, up); cut(c, n, 1.1 if i == 7 else 1)
e = G0 + CUTS[7] + LAST; slam(e - .0, 2); e += .0                                          # the end: slam back, one last happy run, one last chord
bar(e + .5, 0, {**ROUND[7][0]}, 2); bar(e + 4.5, 3, {**ROUND[7][0]}, 2); add('ch', e + 8.5, brass([m(x) for x in (57, 69, 73, 76, 81)], 1.6), .55); add('dr', e + 8.5, K, 1); add('dr', e + 8.5, CR, .5); add('le', e + 8.5, pan_(m(93), 3), .3)
t = np.arange(N) / SR / C; gate = np.ones(N)                                                # everything that belongs to the dance is cut dead in a hold (3 ms), the boom, the crack and the bare beat go on
for a, b in MUTE:
    i, j, f = int(a * C * SR), int(b * C * SR), int(.003 * SR); gate[i:j] = 0; gate[i - f:i] = np.linspace(1, 0, f)
for a, b, g in GROW: gate[int(a * C * SR):int(b * C * SR)] *= g
gate = gate[:, None]; inh = 1 - gate[:, 0]; duck = 1 - .42 * np.exp(-((t % 1) * C) * 12) * (gate[:, 0] > .5)
pump = 1 - .85 * np.exp(-((t % 1) * C) * 7.5)
mix = (BUS['dr'] + (BUS['ba'] * .95 + BUS['ch']) * duck[:, None] + BUS['pa'] * pump[:, None] + BUS['le'] * (.6 + .4 * duck[:, None])) * gate + BUS['fx'] * .8
BUS['dr'][:] = 0
for b, x, g in BUSH: add('dr', b, x, g)
mix += BUS['dr']; full_ = mix[int((G0 + 4) * C * SR):int((G0 + 20) * C * SR)]; rms = 1.12 * np.sqrt(np.mean(full_ ** 2)); mix = np.tanh(mix * (.25 / rms)) * .92
mix[-int(SR * 1.2):] *= np.linspace(1, 0, int(SR * 1.2))[:, None]
plan['first'] = 2                                                                         # the first sound of the file stands on this beat: the page measures it and takes the delay of the mp3 out
plan['first_s'] = round(int(np.argmax(np.abs(mix[:, 0]) > .02)) / SR, 5)
print('beats', ENDB, 'game s', round((plan['rounds'][-1]['end'] - G0) * C, 2), 'to the end', round((ENDB - G0) * C, 2), 'file', round(N / SR, 1), 'peak', round(float(np.abs(mix).max()), 2)); json.dump(plan, open(PLAN, 'w'))
if len(sys.argv) > 3: import scipy.io.wavfile as w; w.write(sys.argv[3], SR, (mix * 32000).astype(np.int16))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '96k', OUT], input=mix.astype(np.float32).tobytes(), check=True)
