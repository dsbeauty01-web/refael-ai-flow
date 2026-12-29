# raw/*.wav (made by voice/batch.py) -> even loudness, the counted words put exactly on the beat, mp3, mouth shapes (Rhubarb), marks "k" = the second at which a word is heard (its vowel).
#   python3 pack.py <out folder> <g|v>      run in the folder with raw/, wh/ (faster-whisper base.en), Rhubarb*/ and lines.py. Also writes the shared s_* lines.
import soundfile as sf, json, subprocess, glob, numpy as np, sys, os, re
from lines import L
from faster_whisper import WhisperModel
import librosa
D, WHO = sys.argv[1], sys.argv[2]; os.makedirs(D, exist_ok=True); rb = glob.glob('Rhubarb*/rhubarb')[0]; W = WhisperModel('wh', device='cpu', compute_type='int8', cpu_threads=2); SR = 24000
f = D + '/lines.json'; O = json.load(open(f)) if os.path.exists(f) else {}
CT = 60 / 76                                                              # Up Groove: one count
VC = 1.15                                                                 # Wave: seconds between two counted words
env = lambda a: np.convolve(np.abs(a), np.ones(480) / 480, 'same')        # 20 ms
def words(a):
    s, _ = W.transcribe(librosa.resample(a.astype(np.float32), orig_sr=SR, target_sr=16000), language='en', beam_size=5, word_timestamps=True)
    return [(re.sub(r'[^a-z]', '', w.word.lower()), w.start, w.end) for x in s for w in x.words]
def vowel(a, t0, t1):                                                     # where the word is heard as a beat: half of its loudest
    i, j = int(max(0, t0) * SR), int(t1 * SR); e = env(a)[i:j]
    return (i + int(np.argmax(e > .5 * e.max()))) / SR
def cut(a, ws):                                                           # cut points = the quietest moment between two words
    e = env(a); c = [0]
    for (_, _, e0), (_, s1, _) in zip(ws, ws[1:]):
        i, j = int(max(0, min(e0, s1) - .10) * SR), int((max(e0, s1) + .10) * SR); c.append((i + int(np.argmin(e[i:j]))) / SR)
    return c + [len(a) / SR]
def segs(a, n):                                                           # n separate short words: by loudness, no listening needed
    e = env(a); best = None
    for th in np.linspace(.02, .3, 40) * e.max():
        on = e > th; k = np.flatnonzero(np.diff(np.concatenate([[0], on.astype(int), [0]]))).reshape(-1, 2); k = [x for x in k if x[1] - x[0] > .07 * SR]
        if len(k) == n: best = [(x[0] / SR, x[1] / SR) for x in k]; break
    return best
def place(parts, at, tail=.12):                                           # parts = [(sound, its beat second)], at = where that beat goes
    n = int((max(t - b + len(p) / SR for (p, b), t in zip(parts, at)) + tail) * SR); o = np.zeros(n)
    for (p, b), t in zip(parts, at):
        i = int((t - b) * SR); p = p.copy(); h = int(.008 * SR); p[:h] *= np.linspace(0, 1, h); p[-h:] *= np.linspace(1, 0, h); off = max(0, -i); p = p[off:]; i = max(0, i); o[i:i + len(p)] += p[:n - i]
    return o
def beat_words(a, n, step, names=None):
    s = segs(a, n)
    if not s: return None
    P = []
    for i, (x, y) in enumerate(s):
        x0 = max(0, x - .03) if i == 0 else max(s[i - 1][1], x - .03); y1 = min(y + .06, s[i + 1][0] if i + 1 < n else len(a) / SR); p = a[int(x0 * SR):int(y1 * SR)]; P.append((p, vowel(a, x0, y1) - x0))
    b0 = P[0][1] + .02; at = [b0 + i * step for i in range(n)]; return place(P, at), {(names[i] if names else 'w%d' % (i + 1)): round(at[i], 3) for i in range(n)}
def list_on_beat(a, lead, names, step):                                   # "Five parts: knees, hips, ...": the start as spoken, then one word on every beat
    ws = words(a); c = cut(a, ws); idx = [next((i for i, w in enumerate(ws) if w[0].startswith(n[:4])), None) for n in names]
    if None in idx: print('  words not found', ws); return None
    P, at = [], []; i0 = idx[0]
    v0 = vowel(a, c[i0], c[i0 + 1]); P.append((a[:int(c[i0 + 1] * SR)], v0)); at.append(v0)
    for q, i in enumerate(idx[1:], 1): P.append((a[int(c[i] * SR):int(c[i + 1] * SR)], vowel(a, c[i], c[i + 1]) - c[i])); at.append(v0 + q * step)
    return place(P, at), {n: round(t, 3) for n, t in zip(names, at)}
def pause(a, before, sec, marks):                                         # put a pause in front of a word
    ws = words(a); c = cut(a, ws); i = next(i for i, w in enumerate(ws) if w[0] == before and i > 0); a = np.concatenate([a[:int(c[i] * SR)], np.zeros(int(sec * SR)), a[int(c[i] * SR):]]); return a, mark(a, marks)
def mark(a, names):
    ws = words(a); c = cut(a, ws); k = {}
    for n in names:
        i = next((i for i in range(len(ws) - 1, -1, -1) if ws[i][0].startswith(n)), None)
        if i is None: print('  mark not found', n, ws); continue
        k[n] = round(vowel(a, c[i], c[i + 1]), 3)
    return k
MK = dict(g_hi=['watch'], g_hi0=['watch'], g_h=['push'], g_c=['breath'], g_s=['to', 'ears'], g_d=['chin', 'up'], g_all=['knees', 'head'], v_hi=['watch'], v_hi0=['watch'], v_1=['wrist', 'three'], v_2=['elbow', 'lifting', 'bucket'], v_3=['shoulder', 'ear'], v_6=['catch', 'wave', 'send', 'back'])
only = sys.argv[3:]
for n, t in L.items():
    if not (n.startswith(WHO + '_') or n.startswith('s_')) or not os.path.exists(f'raw/{n}.wav') or only and n not in only: continue
    a, sr = sf.read(f'raw/{n}.wav'); assert sr == SR; r = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)); a = np.tanh(a * .17 / r * 1.05) / 1.05; k = None; x = None
    if n.startswith('g_up'): x = beat_words(a, 5 if n == 'g_upB' else 4, CT) if n != 'g_upB' else None
    if n == 'g_upB':                                                      # "And up! Up! Up! Up!": the first "and" is the breath before the beat
        s = segs(a, 4); x = beat_words(a, 4, CT)
    if n == 'g_five': x = list_on_beat(a, 0, ['knees', 'hips', 'chest', 'shoulders', 'head'], CT)
    if n in ('v_up', 'v_lift'): x = beat_words(a, 3, VC)
    if n in ('v_joints', 'v_4'): x = list_on_beat(a, 0, ['wrist', 'elbow', 'shoulder'], VC * .9)
    if n == 'g_k': x = pause(a, 'and', .55, ['bend', 'up'])
    if x: a, k = x
    elif re.match(r'g_up|g_five|v_up|v_lift|v_joints|v_4', n): print('!! not placed on the beat, left out:', n); continue
    if k is None and n in MK: k = mark(a, MK[n])
    a = np.concatenate([a, np.zeros(int(SR * .10))]); sf.write('p.wav', a, SR); open('t.txt', 'w').write(t)
    c = subprocess.run([rb, '-f', 'json', '-d', 't.txt', '--extendedShapes', 'GHX', 'p.wav'], capture_output=True, text=True).stdout
    O[n] = dict(t={'g_five': 'Five parts: knees, hips, chest, shoulders, head!', 'g_k': 'Just the knees. Bend... and up!'}.get(n, t), d=round(len(a) / SR, 2), m=[[round(q['start'], 2), q['value']] for q in json.loads(c)['mouthCues']])
    if k: O[n]['k'] = k
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'p.wav', '-ac', '1', '-b:a', '72k', f'{D}/{n}.mp3']); print(n, O[n]['d'], k or '')
json.dump(O, open(f, 'w')); print(D, len(O), 'lines')
