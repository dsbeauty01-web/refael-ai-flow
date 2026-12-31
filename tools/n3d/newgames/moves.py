"""The owner's filmed moves, fitted to New Nova's own skeleton (live/real.bin, tools/n3d/realbody), in the format the games read (69 numbers a row, 16 rows a beat).
   python3 tools/n3d/newgames/moves.py   writes live/nn/moves.bin + .json. Nothing is smoothed or changed: the first beat of a 12-beat piece only melts out of its own 13th beat, so it can go round."""
import json, numpy as np
L = 'public/n3d/live/'; R = np.fromfile(L + 'real.bin', np.int16) / 16000; M = json.load(open(L + 'real.json'))
HIPS, FOOT = np.array([0, .7083, .0077]), None
REST = json.load(open('tools/n3d/newgames/rest.json')); HIPS = np.array(REST['Hips']); FT = [np.array(REST['LeftFoot']), np.array(REST['RightFoot'])]
MAP = [0, 1, 2, 3, 4, 5, 7, 8, 9, 11, 12, 13, 16, 19]
def qm(a, b): x, y, z, w = a.T; X, Y, Z, W = b.T; return np.stack([w*X+x*W+y*Z-z*Y, w*Y-x*Z+y*W+z*X, w*Z+x*Y-y*X+z*W, w*W-x*X-y*Y-z*Z], 1)
def rot(q, v): u = q[:, :3]; w = q[:, 3:]; v = np.tile(v, (len(q), 1)); return v + 2*np.cross(u, np.cross(u, v) + w*v)
inv = lambda q: q * [-1, -1, -1, 1]
def conv(r):
    o = np.zeros((len(r), 69)); q = r[:, :80].reshape(-1, 20, 4)
    for j, k in enumerate(MAP): o[:, j*4] = q[:, k, 3]; o[:, j*4+1:j*4+4] = q[:, k, :3]
    o[:, 56:59] = r[:, 80:83] - HIPS
    for s in (0, 1):
        o[:, 59+3*s:62+3*s] = r[:, 83+3*s:86+3*s] - FT[s] * [0, 1, 1]
        c = r[:, 91+5*s:96+5*s]; o[:, 65+s] = c[:, 1:].mean(1)
        d = -1 if s else 1; sh = qm(inv(q[:, 3]), q[:, 10 if s else 6]); a = rot(sh, np.array([d, 0, 0])); up = np.clip(rot(q[:, 11 if s else 7], np.array([d, 0, 0]))[:, 1], -.4, 1)
        o[:, 67+s] = np.arctan2(a[:, 1], a[:, 0]*d) - .34*up
    return o
def smooth(k): return k*k*(3-2*k)
def turn12(o, n=192, m=16):
    a = o[:n].copy(); k = smooth(np.arange(m)/m)[:, None]; e = o[n:n+m].copy()
    for j in range(14): s = np.sign((e[:, j*4:j*4+4]*a[:m, j*4:j*4+4]).sum(1, keepdims=True)); e[:, j*4:j*4+4] *= s
    a[:m] = e*(1-k) + a[:m]*k; return a
out, J, at = [], {}, 0
for n in ['hype', 'hypeM', 'base', 'baseM', 'step', 'stepM', 'step2', 'step2M']:
    m = M[n]; o = conv(R[m['o']:m['o']+m['n']*109].reshape(-1, 109)); o = turn12(o) if n[:4] == 'hype' else o
    J[n] = dict(o=at, n=len(o), spb=16, beats=len(o)//16, loop=True); at += o.size; out.append(o); print(n, len(o), 'shoulder lift', o[:, 67:69].min().round(2), o[:, 67:69].max().round(2), 'hips', o[:, 57].min().round(3), o[:, 57].max().round(3))
np.clip(np.round(np.concatenate(out)*16000), -32767, 32767).astype(np.int16).tofile(L + 'nn/moves.bin'); json.dump(J, open(L + 'nn/moves.json', 'w'))
