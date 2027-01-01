#!/usr/bin/env python3
"""THE MUSIC OF THE JAM, made from numbers, no samples, free. G major, because the owner's own freeze song (live/freeze3/song.mp3) is in G: his song is not touched, ours goes up to it and takes over from it.
   96 beats a minute until his song, 128 after it. 96 to 128 is a clean join: three sixteenths at 96 (.46875 s) are exactly one beat at 128, so the clap of the last bar already counts his tempo.
   python3 music.py -> public/n3d/live/jam/a.mp3 (groove, loaded first), b.mp3 (wave, Rio, finale) and music.json (where each part lies, seconds after the click)."""
import numpy as np, subprocess, os, json
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '../../../public/n3d/live/jam/'); SR = 44100; rg = np.random.default_rng(4); PI2 = 2*np.pi
T = lambda d: np.arange(int(d*SR))/SR; f = lambda n: 440*2**((n-69)/12)
def env(t, a, r, d): return np.minimum(1, t/a)*np.minimum(1, np.maximum(0, d-t)/r)
def marimba(n, d=.9): t = T(d); return (np.sin(PI2*f(n)*t)*np.exp(-t*6) + .32*np.sin(PI2*f(n)*4*t)*np.exp(-t*22) + .07*np.sin(PI2*f(n)*9.9*t)*np.exp(-t*60))*np.minimum(1, t*600)
def kalimba(n, d=1.6): t = T(d); return (np.sin(PI2*f(n)*t)*np.exp(-t*3.2) + .22*np.sin(PI2*f(n)*2*t)*np.exp(-t*5) + .16*np.sin(PI2*f(n)*5.4*t)*np.exp(-t*26))*np.minimum(1, t*500)
def bell(n, d=2.2): t = T(d); return (np.sin(PI2*f(n)*t)*np.exp(-t*2.6) + .36*np.sin(PI2*f(n)*2.76*t)*np.exp(-t*7) + .14*np.sin(PI2*f(n)*5.4*t)*np.exp(-t*18))*np.minimum(1, t*900)
def pad(ns, d, br=.25): 
    t = T(d); o = 0
    for n in ns:
        for k, det in enumerate((-.0035, 0, .0032)): p = PI2*f(n)*(1+det)*t + k*2.1; o = o + np.sin(p) + br*np.sin(2*p)*.6 + br*.35*np.sin(3*p)
    return o/len(ns)/2.4*env(t, .5, .6, d)*(1+.10*np.sin(PI2*.4*t))
def rhodes(ns, d): t = T(d); return sum(np.sin(PI2*f(n)*t + 1.1*np.exp(-t*7)*np.sin(PI2*f(n)*2*t) + .25*np.exp(-t*30)*np.sin(PI2*f(n)*14*t)) for n in ns)/len(ns)*np.exp(-t*1.9)*env(t, .004, .09, d)
def bass(n, d): t = T(d); return np.tanh(1.6*(np.sin(PI2*f(n)*t) + .42*np.sin(2*PI2*f(n)*t)*np.exp(-t*7) + .12*np.sin(3*PI2*f(n)*t)*np.exp(-t*14)))*np.exp(-t*2.2)*env(t, .004, .05, d)*.72
def whistle(n, d): t = T(d); v = 1+.0055*np.sin(PI2*5.3*t)*np.minimum(1, t*4); return (np.sin(PI2*f(n)*np.cumsum(v)/SR)+.14*np.sin(2*PI2*f(n)*np.cumsum(v)/SR)+.022*rg.standard_normal(len(t)))*env(t, .035, .07, d)
def string(n, d): t = T(d); v = 1+.004*np.sin(PI2*5*t)*np.minimum(1, t*2); p = PI2*f(n)*np.cumsum(v)/SR; return sum(np.sin(h*p)/h**1.35 for h in range(1, 7))*env(t, .10, .18, d)*.5
def pluck(n, d=.6, b=5): t = T(d); return sum(np.sin(PI2*f(n)*h*t)/h**1.5*np.exp(-t*(b+3*h)) for h in range(1, 7))*np.minimum(1, t*500)
def clav(n, d=.16): t = T(d); return np.tanh(2*sum(np.sin(PI2*f(n)*h*t)/h**.8*np.exp(-t*(12+5*h)) for h in range(1, 9)))*env(t, .002, .03, d)*.5
def kick(s=1): t = T(.32); return np.sin(PI2*(50*t + 7*(1-np.exp(-t*28))))*np.exp(-t*9)*s + .25*np.exp(-t*220)*rg.standard_normal(len(t))*s*.3
def tom(n): t = T(.5); return np.sin(PI2*(f(n)*t + 5*(1-np.exp(-t*20))))*np.exp(-t*8)
def hp(x, k): return x-np.convolve(x, np.ones(k)/k, 'same')
def shaker(g=1, k=42): t = T(.11); return hp(rg.standard_normal(len(t)), 5)*np.exp(-t*k)*np.minimum(1, t*110)*.16*g
def hat(d=.05): t = T(d+.02); return hp(rg.standard_normal(len(t)), 3)*np.exp(-t/d*3)*.16
def clap(): t = T(.26); n = hp(rg.standard_normal(len(t)), 14); e = sum(np.where(t > a, np.exp(-(t-a)*k), 0)*g for a, k, g in ((0, 120, .6), (.011, 120, .7), (.023, 23, .9))); return n*e*.34
def snap(): t = T(.14); n = hp(rg.standard_normal(len(t)), 9); return (n*np.exp(-t*70)*.3 + np.sin(PI2*1750*t)*np.exp(-t*90)*.22)*np.minimum(1, t*900)
def riser(d): t = T(d); n = hp(rg.standard_normal(len(t)), 7); return n*(t/d)**2.4*.16
# a room around the soft things
ir = (rg.standard_normal((int(1.5*SR), 2))*np.exp(-np.arange(int(1.5*SR))/SR*4.6)[:, None]); ir[:int(.012*SR)] = 0; ir /= np.sqrt((ir**2).sum(0))
def room(x, wet): n = len(x)+len(ir); N = 1 << int(np.ceil(np.log2(n))); y = np.fft.irfft(np.fft.rfft(x, N, axis=0)*np.fft.rfft(ir, N, axis=0), N, axis=0)[:n]; y[:len(x)] = y[:len(x)]*wet + x; y[len(x):] *= wet; return y
class Part:
    def __init__(s, bpm, beats): s.c = 60/bpm; s.L = int(round(beats*s.c*SR)); s.dry = np.zeros((s.L+SR*5, 2)); s.wet = np.zeros((s.L+SR*5, 2))
    def add(s, b, x, g, p=0, w=.3): i = int(round(b*s.c*SR)); q = np.stack([x*np.sqrt((1-p)/2), x*np.sqrt((1+p)/2)], 1)*1.414*g; n = min(len(q), len(s.dry)-i); (s.wet if w else s.dry)[i:i+n] += q[:n]
    def done(s, loop=True, wet=.30):
        y = s.dry.copy(); r = room(s.wet, wet); y[:len(y)] += r[:len(y)]
        if loop: o = y[:s.L].copy(); tail = y[s.L:]; 
        else: return y
        while len(tail): k = min(len(tail), s.L); o[:k] += tail[:k]; tail = tail[k:]
        return o
S = {}
# ---------- 96: evening in the treehouse. G | Em | C | D
CH = [(43, (59, 62, 67, 69)), (40, (59, 62, 64, 67)), (36, (60, 64, 67, 71)), (38, (57, 62, 66, 69))]; sw = .07
p = Part(96, 16)
for b, (lo, ch) in enumerate(CH):
    p.add(b*4, pad(ch, 4*p.c+.5), .20); p.add(b*4, pad([lo+12], 4*p.c+.4, .1), .12)
    for i, (q, n) in enumerate(((0, 0), (1.5, 2), (2.5, 1), (3, 3))): p.add(b*4+q, kalimba(ch[n]+12), .17-.03*(i % 2), (-.5, .4, -.1, .5)[i])
    p.add(b*4+2, bell(ch[3]+24), .035, .6)
S['a0'] = p.done()
p = Part(96, 16)   # knees: the floor
for b in range(4):
    for q in (0, 2): p.add(b*4+q, kick(), .74, 0, 0)
    p.add(b*4+3.5+sw*.5, kick(.6), .5, 0, 0) if b % 2 else None
    for q in (1, 3): p.add(b*4+q, snap(), .62, .12, .2)
    for i in range(8): p.add(b*4+i*.5+(sw if i % 2 else 0), shaker(), (.95 if i % 2 else .55), .35, 0)
S['a1'] = p.done(wet=.16)
p = Part(96, 16)   # chest: bass and warm keys
for b, (lo, ch) in enumerate(CH):
    for q, n, d in ((0, lo, .9), (1.5+sw, lo, .35), (2, lo+7, .8), (3+.5+sw, lo+12 if b % 2 else lo+5, .35)): p.add(b*4+q, bass(n if n > 33 else n+12, d*p.c*1.5), .50, 0, 0)
    for q, d in ((.5+sw, .9), (2.5+sw, 1.2)): p.add(b*4+q, rhodes(ch, d), .34, -.25)
S['a2'] = p.done(wet=.22)
p = Part(96, 16)   # shoulders: the tune
TUNE = [(0, 74, .9), (1, 79, .5), (1.5, 78, .45), (2, 74, 1.5), (4, 71, .9), (5, 74, .5), (5.5, 76, .45), (6, 74, 1.5), (8, 76, .9), (9, 79, .5), (9.5, 83, .45), (10, 81, .9), (11, 79, .8), (12, 78, .9), (13, 76, .5), (13.5, 74, .45), (14, 69, .9), (15, 74, .8)]
for b, n, d in TUNE: o = sw if b % 1 else 0; p.add(b+o, whistle(n, d*p.c), .12, .12); p.add(b+o, marimba(n+12 if n < 76 else n), .15, -.2)
for b in range(4):
    for i, q in enumerate((.5, 1.5, 2.5, 3.5)): p.add(b*4+q+sw, bell(CH[b][1][(i+b) % 4]+24), .045, (-.6, .6)[i % 2])
S['a3'] = p.done(wet=.34)
p = Part(96, 4)    # the last bar: everybody claps in HIS tempo
p.add(0, pad((57, 62, 66, 69, 72), 4*p.c+.1), .24); p.add(0, pad([50], 4*p.c, .1), .13); E_ = 4*p.c
for k in range(5, 0, -1): b = (E_-k*.46875)/p.c; p.add(b, clap(), .62+.05*(5-k), 0, .2); p.add(b, tom(43+2*(5-k)), .26, 0, .2)
for k in (1.5, .5): p.add((E_-k*.46875)/p.c, clap(), .5, .2, .2)
p.add(0, riser(E_), .9, 0, .2)
y = p.done(False, .2)[:p.L]; n = int(.03*SR); y[-n:] *= np.linspace(1, 0, n)[:, None]; S['afill'] = y
# ---------- 128: the wave. G G D G | C G D G, as his song goes
CW = [(43, (59, 62, 67)), (43, (62, 67, 71)), (38, (57, 62, 66)), (43, (59, 62, 67)), (36, (60, 64, 67)), (43, (59, 62, 67)), (38, (57, 62, 66)), (43, (62, 67, 71))]
p = Part(128, 32)
for b, (lo, ch) in enumerate(CW):
    p.add(b*4, pad(ch, 4*p.c+.6, .32), .24); p.add(b*4, pad([lo+12], 4*p.c+.5, .1), .12); p.add(b*4, kick(.8), .62, 0, 0)
    for i in range(8): n = (ch+(ch[0]+12,))[(0, 1, 2, 3, 2, 1, 2, 1)[i]]; p.add(b*4+i*.5, kalimba(n+12), .11 if i % 2 else .14, (-.5+i/7))
    for i in range(4): p.add(b*4+i+.5, shaker(1, 30), .7, .3, 0)
    p.add(b*4+2, snap(), .42, 0, .3)
S['w0'] = p.done(wet=.36)
p = Part(128, 32)
for b, (lo, ch) in enumerate(CW):
    for q, n, d in ((0, lo, 1.3), (1.5, lo, .5), (2.5, lo+7, .5), (3, lo+12, .8)): p.add(b*4+q, bass(n if n > 36 else n+12, d*p.c*1.3), .46, 0, 0)
    A = [ch[0], ch[1], ch[2], ch[0]+12, ch[1]+12, ch[2]+12, ch[0]+24, ch[1]+24]
    for i in range(16): k = i if i < 8 else 15-i; p.add(b*4+i*.25, marimba(A[k], .5), .10+.05*k/7, -.7+1.4*i/15)      # a wave of notes: up through the room, and back
S['w1'] = p.done(wet=.28)
p = Part(128, 32); TW = [(0, 79, 1.9), (2, 83, 1), (3, 86, 1), (4, 86, 1.5), (5.5, 83, .5), (6, 79, 1.9), (8, 81, 1.9), (10, 78, 1), (11, 81, 1), (12, 83, 3.4), (16, 84, 1.9), (18, 88, 1), (19, 86, 1), (20, 86, 1.5), (21.5, 83, .5), (22, 79, 1.9), (24, 81, 1.5), (25.5, 78, .5), (26, 74, 1), (27, 81, 1), (28, 79, 3.4)]
for b in range(8):
    for q in (1, 2.5, 3.5) if b % 2 else (1.5, 3): p.add(b*4+q, kick(.8), .62, 0, 0)
    for q in (1, 3): p.add(b*4+q, clap(), .60, 0, .2)
    for i in range(16): p.add(b*4+i*.25, hat(.09 if i % 4 == 2 else .035), .85 if i % 4 == 2 else .4, -.25, 0)
for b, n, d in TW: p.add(b, string(n-12, d*p.c), .085, .25); p.add(b, whistle(n, d*p.c*.96), .085, -.1); p.add(b, bell(n+12), .03, .5)
S['w2'] = p.done(wet=.30)
p = Part(128, 32)   # Rio's colour: clavinet and toms, short and cool
for b, (lo, ch) in enumerate(CW):
    for i, q in enumerate((0, .75, 1.5, 2.25, 2.75, 3.5)): p.add(b*4+q, clav((lo+12, ch[1], ch[2], lo+24, ch[1]+12, ch[2])[i]), .30, -.35, .2)
    for q, n in ((1.75, 50), (3.25, 47), (3.75, 43)) if b % 2 else ((2.75, 47),): p.add(b*4+q, tom(n), .34, .3, .2)
S['w3'] = p.done(wet=.16)
# ---------- the finale: 16 beats all together, 4 up, the HIT and a held breath of 4, 12 beats the wave runs through everybody, one warm chord
p = Part(128, 52); CF = [(43, (59, 62, 67, 71)), (38, (57, 62, 66, 69)), (36, (60, 64, 67, 72)), (38, (57, 62, 66, 69)), (38, (60, 62, 66, 69))]
TF = [(0, 79, .5), (.5, 83, .5), (1, 86, 1), (2, 83, .5), (2.5, 79, .5), (3, 83, 1), (4, 81, .5), (4.5, 78, .5), (5, 81, 1), (6, 86, 1.5), (7.5, 81, .5), (8, 84, .5), (8.5, 88, .5), (9, 91, 1), (10, 88, .5), (10.5, 84, .5), (11, 88, 1), (12, 86, .5), (12.5, 83, .5), (13, 81, .5), (13.5, 78, .5), (14, 81, 1), (15, 86, 1), (16, 86, 1), (17, 88, 1), (18, 90, 1), (19, 93, .9)]
for b, (lo, ch) in enumerate(CF):
    q0 = b*4; p.add(q0, pad(ch, 4*p.c+(.5 if b < 4 else -.02), .4), .20)
    if b < 4:
        for q in (0, 1, 2, 3): p.add(q0+q, kick(), .74, 0, 0)
        for q in (1, 3): p.add(q0+q, clap(), .72, 0, .2)
        for q, n, d in ((0, lo, .6), (.75, lo, .3), (1.5, lo+12, .5), (2.5, lo+7, .4), (3, lo+12, .4), (3.5, lo, .4)): p.add(q0+q, bass(n if n > 36 else n+12, d*p.c*1.4), .50, 0, 0)
    else:
        for i in range(16): p.add(q0+i*.25, clap(), .16+.034*i, (-.3, .3)[i % 2], .2)
        for i in range(4): p.add(q0+i, kick(), .74, 0, 0); p.add(q0+i, tom(43+2*i), .34, 0, .2)
        p.add(q0, riser(4*p.c), 1.1, 0, .2)
    for i in range(8): p.add(q0+i*.5+.0, hat(.10 if i % 2 else .035), .9 if i % 2 else .4, .25, 0)
    for q in (.5, 1.5, 2.5, 3.5): p.add(q0+q, rhodes([n+12 for n in ch[:3]], .3), .24, -.35)
for b, n, d in TF: p.add(b, whistle(n, d*p.c*.95), .10, -.1); p.add(b, marimba(n, .6), .17, .2); p.add(b, string(n-12, d*p.c), .07, .35)
# the hit
p.add(20, kick(1.2), .95, 0, .3); p.add(20, tom(38), .5, 0, .3); p.add(20, clap(), .8, 0, .3)
for n in (43, 55, 62, 67, 71, 74): p.add(20, pluck(n, 1.6, 2), .17, 0, .4)
for i in range(7): p.add(21+i*.42, bell((91, 86, 95, 83, 90, 86, 98)[i]), .035, (-.7, .7)[i % 2])      # a held breath: only the air glitters
# the wave through everybody: three runs, each wider
for r, (q0, ch, lo) in enumerate(((24, (55, 59, 62, 67), 43), (28, (55, 60, 64, 67), 48), (32, (54, 57, 62, 66), 50))):
    A = [n+12*o for o in range(4) for n in ch][: 13+r]; p.add(q0, pad([n+12 for n in ch], 4*p.c+.5, .4), .20+.03*r); p.add(q0, pad([lo], 4*p.c+.4, .15), .17); p.add(q0, kick(), .7, 0, .2)
    for i, n in enumerate(A): p.add(q0+3.2*i/len(A), kalimba(n+12, 2), .17, -.8+1.6*i/len(A)); p.add(q0+3.2*i/len(A), pluck(n+12, .8, 3), .07, -.8+1.6*i/len(A))
    for i in range(8): p.add(q0+i*.5, shaker(1, 30), .6+.2*r, .3, 0)
    for q in (2,): p.add(q0+q, clap(), .5, 0, .3)
p.add(32, riser(4*p.c), .7, 0, .2)
for n in (43, 55, 59, 62, 67, 71, 74, 79): p.add(36, pad([n], 9*p.c, .3), .09); p.add(36+(n-43)*.012, kalimba(n+12, 3), .15, (n-61)/30)
p.add(36, kick(1.1), .9, 0, .3); p.add(36, clap(), .55, 0, .4)
for i, n in enumerate((79, 83, 86, 91, 95, 98)): p.add(36.5+i*.5, bell(n, 3), .06, (-.6, .6)[i % 2])
y = p.done(False, .34); n = int(1.6*SR); y = y[:int(46*p.c*SR)]; y[-n:] *= np.linspace(1, 0, n)[:, None]; S['f'] = y
LV = dict(a0=.105, a1=.11, a2=.11, a3=.085, afill=.15, w0=.12, w1=.11, w2=.115, w3=.07, f=.19)   # how loud each part is (middle loudness)
M = {}
def save(name, keys):
    o = [np.zeros((int(.1*SR), 2)), np.repeat(.9*np.sin(PI2*1000*T(.003))[:, None], 2, 1), np.zeros((int(.3*SR), 2))]; t = sum(map(len, o))
    for k in keys:
        x = S[k]; x = x*LV[k]/np.sqrt(np.mean(x**2)); x = np.tanh(x*1.1)/1.1; g = int(.15*SR); pre = x[-g:] if k != 'f' and k != 'afill' else np.zeros((g, 2)); post = x[:g] if k != 'f' and k != 'afill' else np.zeros((g, 2))
        o += [pre, x, post]; M[k] = {'f': name, 'at': round((t+g)/SR-.1, 5), 'd': round(len(x)/SR, 5), 'pk': round(float(np.abs(x).max()), 2)}; t += len(x)+2*g      # the loop goes on a little before and after its edges: a browser that is a few samples off hears no click
    y = np.concatenate(o); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '96k', OUT+name+'.mp3'], input=y.astype(np.float32).tobytes(), check=True); print(name, round(len(y)/SR, 1), 's', os.path.getsize(OUT+name+'.mp3'))
save('a', ['a0', 'a1', 'a2', 'a3', 'afill']); save('b', ['w0', 'w1', 'w2', 'w3', 'f']); 
for n in 'ab':   # where the tick is found in the finished file: first sample over half of the loudest in the first .3 s (live/jam/band.js does the same)
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', OUT+n+'.mp3', '-t', '0.3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); k = np.argmax(np.abs(y) > .5*np.abs(y).max())/SR; print(n, 'tick at', k)
    for q in M.values():
        if q['f'] == n: q['at'] = round(q['at']+.1-k, 5)
json.dump(M, open(OUT+'music.json', 'w')); print(M)
if os.environ.get('WAV'):
    import wave
    for k, x in S.items(): x = x*LV[k]/np.sqrt(np.mean(x**2)); w = wave.open(os.environ['WAV']+k+'.wav', 'wb'); w.setparams((2, 2, SR, 0, 'NONE', '')); w.writeframes((np.clip(x, -1, 1)*32767).astype('<i2').tobytes()); w.close()
