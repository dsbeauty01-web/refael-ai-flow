#!/usr/bin/env python3
"""THE MUSIC OF WAVE 3, made from numbers, no samples, free: python3 music.py -> public/n3d/live/wave3/*.mp3
   92 beats a minute, 32 beats, C major. m-soft plays from the first second. In the game m-1 comes in (light, bouncy, warm) and every good pass opens one more: m-2 bass and claps, m-3 the tune, m-4 bells, m-5 the happy top."""
import numpy as np, subprocess, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/wave3/'); SR = 44100; BPM = 92; N = 32; C = 60 / BPM; L = int(round(N * C * SR)); rg = np.random.default_rng(4); T = lambda d: np.arange(int(d * SR)) / SR; f = lambda n: 440 * 2 ** ((n - 69) / 12)
CH = [(48, (60, 64, 67)), (43, (59, 62, 67)), (45, (60, 64, 69)), (41, (60, 65, 69)), (48, (60, 64, 67)), (40, (59, 64, 67)), (41, (60, 65, 69)), (43, (59, 62, 67))]
def marimba(n, d=.7): t = T(d); return (np.sin(2*np.pi*f(n)*t)*np.exp(-t*7) + .35*np.sin(2*np.pi*f(n)*4*t)*np.exp(-t*22) + .08*np.sin(2*np.pi*f(n)*9.9*t)*np.exp(-t*60)) * np.minimum(1, t*700)
def bell(n, d=1.6): t = T(d); return (np.sin(2*np.pi*f(n)*t)*np.exp(-t*3.4) + .4*np.sin(2*np.pi*f(n)*2.76*t)*np.exp(-t*8) + .2*np.sin(2*np.pi*f(n)*5.4*t)*np.exp(-t*20)) * np.minimum(1, t*900)
def pad(ns, d): t = T(d); e = np.minimum(1, t*1.6)*np.minimum(1, (d-t)*1.6); return sum(np.sin(2*np.pi*f(n)*t + .6*np.sin(2*np.pi*.7*t)) + .5*np.sin(2*np.pi*f(n)*1.003*t) + .12*np.sin(4*np.pi*f(n)*t) for n in ns)/len(ns)*e
def whistle(n, d): t = T(d); v = 1 + .006*np.sin(2*np.pi*5.4*t)*np.minimum(1, t*4); return (np.sin(2*np.pi*f(n)*np.cumsum(v)/SR) + .16*np.sin(4*np.pi*f(n)*np.cumsum(v)/SR) + .03*rg.standard_normal(len(t)))*np.minimum(1, t*30)*np.minimum(1, (d-t)*16)
def kick(): t = T(.3); return np.sin(2*np.pi*(52*t + 6*(1-np.exp(-t*30))))*np.exp(-t*10)
def bass(n, d=.34): t = T(d); return np.tanh(1.5*(np.sin(2*np.pi*f(n)*t) + .4*np.sin(4*np.pi*f(n)*t)*np.exp(-t*8)))*np.exp(-t*4)*np.minimum(1, t*300)*np.minimum(1, (d-t)*40)
def noise(d, k, hp=2): t = T(d); n = rg.standard_normal(len(t)); 
def shake(g=1): t = T(.09); n = np.diff(np.diff(rg.standard_normal(len(t)), prepend=0), prepend=0); return n*np.exp(-t*45)*np.minimum(1, t*200)*.1*g
def clap(): t = T(.22); n = rg.standard_normal(len(t)); n = n - np.convolve(n, np.ones(12)/12, 'same'); e = sum(np.where(t > a, np.exp(-(t-a)*k), 0)*g for a, k, g in ((0, 120, .6), (.012, 120, .7), (.024, 26, .9))); return n*e*.3
def uke(ns, up=0): o = np.zeros(int(.6*SR)); 
def pluck(n, d=.5): t = T(d); return sum(np.sin(2*np.pi*f(n)*h*t)/h**1.5*np.exp(-t*(5+3*h)) for h in range(1, 6))*np.minimum(1, t*500)
S = {k: np.zeros((L + SR*3, 2)) for k in ('soft', '1', '2', '3', '4', '5')}
def add(k, b, x, g, p=0): i = int(b*C*SR); S[k][i:i+len(x), 0] += x*g*np.sqrt((1-p)/2)*1.4; S[k][i:i+len(x), 1] += x*g*np.sqrt((1+p)/2)*1.4
sw = .06
for bar, (lo, ch) in enumerate(CH):
    b = bar*4; add('soft', b, pad([n for n in ch], 4*C+.5), .16); add('soft', b, pad([lo], 4*C+.4), .12)
    for i, q in enumerate((0, 1.5, 3)): add('soft', b+q, marimba(ch[i]+12), .2, (-.4, .4, 0)[i])
    for i in range(8): add('soft', b+i*.5+(sw if i % 2 else 0), shake(), .28 if i % 2 else .16, .3)
    # 1: bouncy marimba and a soft heart beat
    for i, (q, n) in enumerate(((0, 0), (.5, 1), (1, 2), (1.5, 1), (2, 0), (2.5, 2), (3, 1), (3.5, 2))): add('1', b+q+(sw if i % 2 else 0), marimba(ch[n]+12*(i in (2, 5))), .30, -.35 if i % 2 else .35)
    for q in (0, 1, 2, 3): add('1', b+q, kick(), .52)
    # 2: bass and claps
    for q, n in ((0, lo), (.75, lo), (1.5, lo+7), (2, lo), (2.75, lo+12), (3.5, lo+7)): add('2', b+q, bass(n), .44)
    for q in (1, 3): add('2', b+q, clap(), .8)
    for i in range(4): add('2', b+i+.5+sw, shake(1.6), .8, -.3)
    # 4: bells in between, 5: plucked chords on the off beat
    for i, q in enumerate((.5, 2.5, 3.25)): add('4', b+q, bell(ch[(i+bar) % 3]+24), .13, (.5, -.5, .1)[i])
    for q in (.5, 1.5, 2.5, 3.5):
        for j, n in enumerate(ch): add('5', b+q+sw+j*.012, pluck(n+12), .12, .2)
    add('5', b+3, bell(ch[2]+24), .1); add('5', b+3.5, bell(ch[0]+36), .1)
TUNE = [(0, 76, .9), (1, 79, .45), (1.5, 81, .45), (2, 79, 1.4), (4, 74, .9), (5, 79, .45), (5.5, 78, .45), (6, 79, 1.4), (8, 72, .9), (9, 76, .45), (9.5, 79, .45), (10, 81, 1.4), (12, 81, .45), (12.5, 79, .45), (13, 77, .45), (13.5, 76, .45), (14, 77, 1.6),
        (16, 76, .45), (16.5, 79, .45), (17, 84, .9), (18, 83, .45), (18.5, 79, 1.2), (20, 79, .45), (20.5, 76, .45), (21, 79, .9), (22, 83, 1.4), (24, 84, .9), (25, 81, .45), (25.5, 79, .45), (26, 77, 1.4), (28, 79, .45), (28.5, 77, .45), (29, 74, .45), (29.5, 71, .45), (30, 74, 1.5)]
for b, n, d in TUNE: add('3', b, whistle(n, d*C), .11, .1); add('3', b, marimba(n), .16, -.1)
def save(n, s, k='80k'): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', k, OUT+n+'.mp3'], input=s.astype(np.float32).tobytes(), check=True); print(n, round(len(s)/SR, 4), 'peak', round(float(np.abs(s).max()), 2), 'loud', round(float(np.sqrt((s**2).mean())), 3))
for k, s in S.items(): o = s[:L].copy(); o[:SR*3] += s[L:L+SR*3]; save('m-'+k, np.tanh(o*1.1)*.8)
st = lambda x: np.stack([x, x], 1)
def seq(ns, gap, fn, d): o = np.zeros(int((len(ns)*gap+d)*SR)); 
def many(L_, d): 
    o = np.zeros(int(d*SR)+SR)
    for a, x, g in L_: i = int(a*SR); o[i:i+len(x)] += x*g
    return st(np.tanh(o[:int(d*SR)]*np.minimum(1, (d-T(d))*12))*.8)
save('s-1', many([(0, bell(72), .5), (0, marimba(72), .5)], 1.1)); save('s-2', many([(0, bell(76), .5), (0, marimba(76), .5)], 1.1)); save('s-3', many([(0, bell(79), .5), (0, marimba(79), .5)], 1.1))
save('s-jump', many([(i*.035, bell(84+i*2, .5), .22-.02*i) for i in range(6)], .8)); save('s-catch', many([(0, bell(79), .45), (.07, bell(84), .45), (.14, bell(88), .4)], 1.3)); save('s-big', many([(i*.09, bell(n), .42) for i, n in enumerate((72, 76, 79, 84, 88, 91, 96))] + [(0, kick(), .7), (.63, kick(), .7)], 2.6))
