# The lines of the start (lane n18, 29 Dec 2026), two voices, one packer. $0 for the recorded voice, 315 ElevenLabs credits for the live one (17 takes, eleven_flash_v2_5, stability .6, similarity .9, voice of the agent).
#   recorded voice: the same free local voice as every other recorded line (Chatterbox-turbo ONNX + heartW.wav, see voice/ and door/voice/); raw/<line>.wav, best of up to 6 takes, read back by Whisper
#   live voice:     el/<line>.mp3, the take that was kept, made with the ElevenLabs speech tool
#   python3 start.py <out folder>      in the folder with raw/ el/ wh/ Rhubarb*/ . Writes mp3 + text, mouth shapes and the marks k (second at which a word is heard) into lines.json
import sys, os, json, subprocess, glob, re, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
L = dict(
    n_hi="Hi, I'm Nova! What's your name?", n_hi2="Hm? Say your name once more!", n_meet="Nice to meet you!", n_back="Hi again! So good to see you!", n_ok="That's okay. Let's dance!",
    n_down="Put the phone down, and step back until I see your knees.", n_there="There you are!", n_stay="Staying close? Then we use chest, shoulders, head.",
    g_today="Today, the up groove. Watch!", g_most="Most people drop down on the beat. We go UP!", g_bend="Bend your knees, and stand tall on the beat. Up!", g_try="Try one with me. Bend, and up!", g_that="That's the up! Now, just the knees.", g_on="Good, let's go on. Just the knees.")
MARK = dict(today=['watch'], most=['drop', 'up'], bend=['bend', 'stand', 'up'], one=['bend', 'up'])
HEAR = {('g_most', 'drop'): .59, ('l_most', 'drop'): .57}                     # looked up in the sound itself: there is no quiet moment between "people" and "drop", so the automatic cut took "people"
if __name__ == '__main__':
    D = sys.argv[1]; SR = 24000; CT = 60 / 76; rb = glob.glob('Rhubarb*/rhubarb')[0]; W = WhisperModel('wh', device='cpu', compute_type='int8', cpu_threads=2); f = D + '/lines.json'; O = json.load(open(f))
    env = lambda a: np.convolve(np.abs(a), np.ones(480) / 480, 'same')
    def words(a): return [(re.sub(r'[^a-z]', '', w.word.lower()), w.start, w.end) for x in W.transcribe(librosa.resample(a.astype(np.float32), orig_sr=SR, target_sr=16000), language='en', beam_size=5, word_timestamps=True)[0] for w in x.words]
    def vowel(a, t0, t1): i, j = int(max(0, t0) * SR), int(t1 * SR); e = env(a)[i:j]; return (i + int(np.argmax(e > .5 * e.max()))) / SR
    def cuts(a, ws):
        e = env(a); c = [0]
        for (_, _, e0), (_, s1, _) in zip(ws, ws[1:]): i, j = int(max(0, min(e0, s1) - .10) * SR), int((max(e0, s1) + .10) * SR); c.append((i + int(np.argmin(e[i:j]))) / SR)
        return c + [len(a) / SR]
    def at(ws, w, last=True): I = [i for i, x in enumerate(ws) if x[0].startswith(w)]; return I[-1 if last else 0] if I else None
    def gap(a, t, sec):                                                    # sec > 0: a pause at t; sec < 0: as much of the quiet around t is taken out
        i = int(t * SR)
        if sec >= 0: return np.concatenate([a[:i], np.zeros(int(sec * SR)), a[i:]])
        h = int(-sec * SR / 2); x, y = a[:max(0, i - h)].copy(), a[i + h:].copy(); n = min(120, len(x), len(y)); x[-n:] *= np.linspace(1, 0, n); y[:n] *= np.linspace(0, 1, n); return np.concatenate([x, y])
    def put(n, a, t, marks, loud):
        if loud: r = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)); a = np.tanh(a * .17 / r * 1.05) / 1.05
        a, _ = librosa.effects.trim(a, top_db=38); base = n[2:]; k = {}
        if base in ('up',) or n == 'l_up':
            s = []; e = env(a)
            for th in np.linspace(.02, .4, 60) * e.max():
                q = np.flatnonzero(np.diff(np.concatenate([[0], (e > th).astype(int), [0]]))).reshape(-1, 2); q = [x for x in q if x[1] - x[0] > .06 * SR]
                if len(q) == 4: s = [(x[0] / SR, x[1] / SR) for x in q]; break
            assert s, 'four words not found'; o = np.zeros(int((.1 + 3 * CT + .5) * SR)); b0 = None
            for i, (x, y) in enumerate(s):
                x0 = max(0, x - .03) if not i else max(s[i - 1][1], x - .03); y1 = min(y + .07, s[i + 1][0] if i < 3 else len(a) / SR); p = a[int(x0 * SR):int(y1 * SR)].copy(); v = vowel(a, x0, y1) - x0; b0 = v + .02 if b0 is None else b0; h = int(.008 * SR); p[:h] *= np.linspace(0, 1, h); p[-h:] *= np.linspace(1, 0, h); j = int((b0 + i * CT - v) * SR); o[j:j + len(p)] += p; k['w%d' % (i + 1)] = round(b0 + i * CT, 3)
            a = o
        else:
            for rnd in range(2):
                ws = words(a); c = cuts(a, ws); k = {}
                for m in marks:
                    i = at(ws, m) if m == 'up' else at(ws, m, False)
                    if i is None and m == 'up': i = at(ws, 'u')
                    if i is None: raise SystemExit(f'{n}: word {m} not found in {ws}')
                    k[m] = round(vowel(a, HEAR[(n, m)], HEAR[(n, m)] + .16) if (n, m) in HEAR else vowel(a, c[i], c[i + 1]), 3)
                if rnd or base != 'most': break
                d = k['up'] - k['drop']; want = round(d / CT) * CT; i = at(ws, 'we'); a = gap(a, c[i], want - d); print('  drop to up', round(d, 2), '->', round(want, 2))   # both words on a click
        if base == 'one' and k['up'] - k['bend'] < .95:              # time to bend and time to rise: a small breath before "and"
            ws = words(a); i = at(ws, 'and'); c = cuts(a, ws); d = .95 - (k['up'] - k['bend']); a = gap(a, c[i], d); k['up'] = round(k['up'] + d, 3)
        a = np.concatenate([a, np.zeros(int(SR * .10))]); sf.write('p.wav', a, SR); open('t.txt', 'w').write(t); c = subprocess.run([rb, '-f', 'json', '-d', 't.txt', '--extendedShapes', 'GHX', 'p.wav'], capture_output=True, text=True).stdout
        O[n] = dict(t=t, d=round(len(a) / SR, 2), m=[[round(q['start'], 2), q['value']] for q in json.loads(c)['mouthCues']]); O[n].update(k=k) if k else None
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'p.wav', '-ac', '1', '-b:a', '72k', f'{D}/{n}.mp3']); b, _ = librosa.load(f'{D}/{n}.mp3', sr=16000); h = ' '.join(s.text for s in W.transcribe(b, language='en', beam_size=3)[0]).strip(); print(n, O[n]['d'], k, '|', h, [(w, round(x, 2)) for w, x, _ in words(a)] if k else '', flush=True); return a
    def tail_from(a, w): ws = words(a); c = cuts(a, ws); return a[int(c[at(ws, w, False)] * SR):]
    SAY = {**L, 'g_bend': 'Bend your knees... and stand tall on the beat. Up!', 'g_try': 'Try one with me.', 'n_down': 'Put the phone down and step back until I see your knees.'}
    only = sys.argv[2:]
    for who, pre in (('raw', ''), ('el', 'l')):
        for n in L:
            if only and n not in only: continue
            q = n if not pre else 'l_' + n[2:]; p = f'raw/{n}.wav' if not pre else f'el/{q}.mp3'
            if not os.path.exists(p): continue
            a, _ = librosa.load(p, sr=SR); full = a.astype(np.float64)
            if n == 'g_try': ws = words(full); a = full[:int(cuts(full, ws)[at(ws, 'bend', False)] * SR)]   # one take, two files: "Try one with me." and "Bend... and up!"
            put(q, a.astype(np.float64), SAY[n], MARK.get(n[2:], []), not pre)
            if n == 'g_try': put('l_one' if pre else 'g_one', tail_from(full, 'bend'), 'Bend... and up!', MARK['one'], not pre)
    if os.path.exists('el/l_up.mp3') and (not only or 'l_up' in only): a, _ = librosa.load('el/l_up.mp3', sr=SR); put('l_up', a.astype(np.float64), 'Up, up, up, up!', [], False)
    json.dump(O, open(f, 'w'))
