#!/usr/bin/env python3
"""HER LIVE VOICE FOR THE 16 LINES OF WAVE 3 (lane n37, 31 Dec 2026).
   Made with the ElevenLabs speech tool like the l_ files: voice of her live agent, eleven_flash_v2_5, the voice's own settings, one line a paragraph.
   python3 voice-pack.py BATCH.mp3 BATCH.json OUT [line ...]     BATCH.json = the words of the speech tool: [[word, start, end], ...]; the lines named (default: all of lines.py NEW, in order) are the paragraphs of the batch
   Cuts at the quietest moment between two lines, opens a small breath where a new thought begins (GAP), same loudness as the l_ files, writes OUT/<line>.mp3 and OUT/<line>.json (length d, word seconds k, mouth m). Then: lines.py put OUT"""
import ast, json, os, re, subprocess, sys, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); SR = 24000
NEW = next(ast.literal_eval(n.value) for n in ast.parse(open(H + '/lines.py').read()).body if isinstance(n, ast.Assign) and n.targets[0].id == 'NEW')
GAP = {'today': {'it': .16}, 'parts': {'wrist': .16, 'elbow': .2, 'shoulder': .2}, 'place': {'so': .08}, 'wrist': {'let': .16}, 'elbow': {'watch': .16}, 'shoulder': {'up': .12}, 'all': {'one': .08}, 'play': {'come': .12}, 'how': {'you': .12}, 'last': {'big': .14}}
LET = dict(a='D', e='C', i='C', o='E', u='F', w='F', q='F', y='B', m='A', b='A', p='A', f='G', v='G', l='H', r='E'); norm = lambda s: re.sub(r"[^a-z']", '', s.lower())
def main():
    mp3, js, out = sys.argv[1:4]; only = sys.argv[4:]; ws = json.load(open(js)); T = {n: t for n, t, _ in NEW}; os.makedirs(out, exist_ok=True); i = 0
    A = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float); env = np.convolve(np.abs(A), np.ones(240) / 240, 'same')
    def low(a, b): p, q = int(max(0, a) * SR), int(min(len(A) / SR, b) * SR); return p + int(np.argmin(env[p:q])) if q > p else p
    for n in only or list(T):
        W = T[n].split(); q = ws[i:i + len(W)]; assert [norm(x[0]) for x in q] == [norm(x) for x in W], (n, q); prev, nxt = ws[i - 1] if i else None, ws[i + len(W)] if i + len(W) < len(ws) else None; i += len(W)
        cut = [low(prev[2] - .05, q[0][1] + .06) if prev else 0] + [low(max(a[2] - .04, (a[1] + a[2]) / 2), min(b[1] + .05, (b[1] + b[2]) / 2)) for a, b in zip(q, q[1:])] + [low(q[-1][2] - .05, nxt[1] + .06) if nxt else len(A)]
        o, pos, at, gaps = [], 0, [], dict(GAP.get(n, {}))
        for j, x in enumerate(q):
            p = A[cut[j]:cut[j + 1]].copy(); g = gaps.pop(norm(x[0]), 0) if j else 0
            if g:   # only where a breath is put in is the sound faded; everywhere else it stays in one piece
                h = int(.012 * SR); o[-1][-h:] *= np.linspace(1, 0, h); p[:h // 3] *= np.linspace(0, 1, h // 3); o.append(np.zeros(int(g * SR))); pos += len(o[-1])
            at.append([pos / SR + max(0, x[1] - cut[j] / SR), x[2] - x[1], x[0]]); o.append(p); pos += len(p)
        a = np.concatenate(o); s = max(0, int(np.argmax(np.abs(a) > .012)) - int(.02 * SR)); a = a[s:]; ee = np.convolve(np.abs(a), np.ones(480) / 480, 'same'); a = a[:int(np.flatnonzero(ee > .006)[-1]) + int(.05 * SR)]; h = int(.004 * SR); a[:h] *= np.linspace(0, 1, h); h = int(.03 * SR); a[-h:] *= np.linspace(1, 0, h)
        a = np.tanh(a * .17 / np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)) * 1.05) / 1.05; a = np.concatenate([a, np.zeros(int(.09 * SR))]); m, k = [[0, 'X']], {}
        for t, d, w in at:
            t = max(0, t - s / SR); L = [c for c in norm(w) if c.isalpha()]; k.setdefault(norm(w), round(t, 3))
            if m[-1][1] == 'X' and len(m) > 1 and t - m[-1][0] < .09: m.pop()   # no shut mouth inside a flowing sentence
            for j, c in enumerate(L):
                y = round(t + d * j / len(L), 2)
                if m[-1][1] != LET.get(c, 'B') and (y - m[-1][0] >= .04 or LET.get(c) == 'A'): m.append([y, LET.get(c, 'B')])
            m.append([round(t + d, 2), 'X'])
        d = round(len(a) / SR, 2); m = [c for c in m if c[0] < d] + [[d, 'X']]; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '72k', f'{out}/{n}.mp3'], input=a.astype(np.float32).tobytes(), check=True); json.dump({'d': d, 'k': k, 'm': m}, open(f'{out}/{n}.json', 'w')); print(n, d, k)
main()
