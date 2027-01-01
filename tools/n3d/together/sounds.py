# The page's own small sounds, made in code (no samples): python3 sounds.py OUTDIR
import numpy as np, subprocess, sys
SR = 44100; O = sys.argv[1]; rng = np.random.default_rng(4)
def t(d): return np.arange(int(d * SR)) / SR
def bell(f, d, k=5): x = t(d); return (np.sin(2*np.pi*f*x) + .35*np.sin(2*np.pi*f*2.01*x) * np.exp(-x*3) + .12*np.sin(2*np.pi*f*3.98*x)*np.exp(-x*8)) * np.exp(-x*k)
def put(b, a, at, v=1): i = int(at*SR); a = a[:max(0, len(b)-i)]; b[i:i+len(a)] += a*v
def sweep(f0, f1, d): x = t(d); f = f0*(f1/f0)**(x/d); return np.sin(2*np.pi*np.cumsum(f)/SR)
def noise(d, lo, hi): n = np.fft.rfft(rng.standard_normal(int(d*SR))); f = np.fft.rfftfreq(int(d*SR), 1/SR); n[(f < lo) | (f > hi)] = 0; a = np.fft.irfft(n, int(d*SR)); return a/np.abs(a).max()
def env(n, a, r): e = np.ones(n); A, R = int(a*SR), int(r*SR); e[:A] = np.linspace(0, 1, A)**1.5; e[-R:] *= np.linspace(1, 0, R)**1.5; return e
def save(n, b, g=.6):
    b = b/np.abs(b).max()*g; b.astype(np.float32).tofile('/dev/shm/w/tmp/x.f32'); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '/dev/shm/w/tmp/x.f32', '-b:a', '96k', f'{O}/{n}.mp3'], check=True)
P = [523.25, 587.33, 698.46, 783.99, 880, 1046.5, 1174.66, 1396.9, 1567.98, 1760, 2093]
b = np.zeros(int(2.5*SR))                                       # line: a light is drawn: small bells climb, air under them
for i in range(22): put(b, bell(P[i//2] * (1 if i % 2 else 1.5), .7, 7), .03 + i*.088, .10 + .012*i)
put(b, noise(2.2, 3000, 9000) * np.linspace(0, 1, int(2.2*SR))**2 * env(int(2.2*SR), .2, .2), 0, .06); save('line', b, .42)
b = np.zeros(int(1.9*SR)); n = int(1.3*SR)                         # melt: the room goes away
put(b, noise(1.3, 200, 2600) * env(n, .55, .7), 0, .5); put(b, sweep(180, 720, 1.2) * env(int(1.2*SR), .5, .6), .05, .16)
for i, f in enumerate([1046.5, 1318.5, 1568, 2093]): put(b, bell(f, 1, 4), .75 + i*.06, .2)
save('melt', b, .5)
b = np.zeros(int(1.5*SR)); x = t(.5); put(b, np.sin(2*np.pi*(46*x + 26*(1-np.exp(-x*16))/16*2)) * np.exp(-x*8), 0, 1)   # land: he stands in her world
for i, f in enumerate([523.25, 659.26, 783.99, 1046.5]): put(b, bell(f, 1.2, 3.2), .03 + i*.045, .24)
save('land', b, .62)
d = 32/ (92/60) / 16; d = 2.608696; x = t(d); w = .5 + .5*np.cos(2*np.pi*x*(8/d)); b = (np.sin(2*np.pi*round(440*d)/d*x) + .5*np.sin(2*np.pi*round(659.26*d)/d*x) + .22*np.sin(2*np.pi*round(880*d)/d*x)) * (.55 + .45*w); save('hum', np.concatenate([b, b]), .2)   # hum: a loop, 4 beats
b = np.zeros(int(4.2*SR)); n = int(3.2*SR)                         # sky: the last wave fills the sky
put(b, noise(3.2, 400, 7000) * env(n, 1., 1.9), 0, .22)
for i in range(26): put(b, bell(P[i % 11] * (2 if i > 10 else 1), 1.4, 3), .1 + i*.07, .16)
for f in [130.8, 261.6, 329.6, 392, 523.25]: put(b, np.sin(2*np.pi*f*t(3.8)) * env(int(3.8*SR), .5, 2.4), 0, .14)
save('sky', b, .62)
b = np.zeros(int(.5*SR)); put(b, sweep(500, 1500, .3) * env(int(.3*SR), .05, .2), 0, .5); put(b, noise(.3, 1500, 6000)*env(int(.3*SR), .08, .2), 0, .2); save('jump', b, .35)
b = np.zeros(int(.9*SR)); put(b, bell(783.99, .8, 6), 0, .5); put(b, bell(1174.66, .8, 6), .07, .45); put(b, bell(1567.98, .7, 7), .14, .3); save('catch', b, .5)
