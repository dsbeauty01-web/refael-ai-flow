# The recorded lines of Freeze and Energy, same free local voice as every other line ($0). In a work folder with heartW.wav, wh/ (faster-whisper base.en), Rhubarb*/, the voice model in /dev/shm/cb (see ../voice/tts.py):
#   python3 voice.py <repo>/public/n3d/live/voice-fe [line ...]      best of up to 6 takes, read back by Whisper; marks k = second of a word
#   EL=<folder with l_<line>.mp3> python3 voice.py <...>              packs the takes of her live voice (made with the ElevenLabs speech tool) as l_<line>
import sys, os, re, json, difflib, glob, subprocess, numpy as np, soundfile as sf, librosa
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/../voice']
from lines import L, MARK; from faster_whisper import WhisperModel
D = sys.argv[1]; only = sys.argv[2:]; os.makedirs(D, exist_ok=True); os.makedirs('raw', exist_ok=True); f = D + '/lines.json'; O = json.load(open(f)) if os.path.exists(f) else {}; SR = 24000
W = WhisperModel('wh', device='cpu', compute_type='int8', cpu_threads=2); rb = glob.glob('Rhubarb*/rhubarb')[0]; norm = lambda s: ''.join(re.sub(r'[^a-z ]', '', s.lower()).split()); EL = os.environ.get('EL')
env = lambda a: np.convolve(np.abs(a), np.ones(480) / 480, 'same')
def hear(a, words=False):
    S = list(W.transcribe(librosa.resample(a.astype(np.float32), orig_sr=SR, target_sr=16000), language='en', beam_size=5, word_timestamps=words)[0])
    return [(re.sub(r'[^a-z]', '', w.word.lower()), w.start, w.end) for s in S for w in s.words] if words else ' '.join(s.text for s in S).strip()
def pack(n, a, t, marks, loud):
    a, _ = librosa.effects.trim(a.astype(np.float64), top_db=38)
    r = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)); a = np.tanh(a * .17 / r * 1.05) / 1.05
    k = {}
    if marks:
        ws = hear(a, True); e = env(a); at = 0
        for m in marks:
            i = next((i for i in range(at, len(ws)) if ws[i][0].startswith(m[:4])), None)
            if i is None: print('  MARK NOT FOUND', n, m, ws); continue
            s, z = int(max(0, ws[i][1]) * SR), int(ws[i][2] * SR); s = max(0, s - int(.03 * SR)); q = e[s:max(z, s + 2400)]; k[m] = round((s + int(np.argmax(q > .5 * q.max()))) / SR, 3); at = i + 1
    a = np.concatenate([a, np.zeros(2400)]); sf.write('p.wav', a, SR); open('t.txt', 'w').write(t)
    c = subprocess.run([rb, '-f', 'json', '-d', 't.txt', '--extendedShapes', 'GHX', 'p.wav'], capture_output=True, text=True).stdout
    O[n] = dict(t=t, d=round(len(a) / SR, 2), m=[[round(x['start'], 2), x['value']] for x in json.loads(c)['mouthCues']]); O[n].update(k=k) if k else None
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'p.wav', '-ac', '1', '-b:a', '72k', f'{D}/{n}.mp3']); json.dump(O, open(f, 'w')); return k
if EL:
    MARK['freeze'] = []
    for n, t in {**L, 'freeze': 'Freeze!'}.items():   # the recorded "Freeze!" is an older file of the same voice (live/voice)
        p = f'{EL}/l_{n}.mp3'
        if not os.path.exists(p) or only and n not in only: continue
        a, _ = librosa.load(p, sr=SR); k = pack('l_' + n, a, t, MARK[n], True); print('l_' + n, O['l_' + n]['d'], k, '|', hear(librosa.load(f'{D}/l_{n}.mp3', sr=SR)[0]), flush=True)
    sys.exit()
from tts import TTS; m = TTS('heartW.wav')
for n, t in L.items():
    if only and n not in only or not only and n in O: continue
    best = None
    for seed in range(6):
        a = m.say(t, seed=seed * 7 + len(n) + (31 if only else 0), temp=.9 if seed < 3 else .75, mx=220); a, _ = librosa.effects.trim(a, top_db=36); d = len(a) / SR; w = len(t.split())
        h = hear(a); r = difflib.SequenceMatcher(None, norm(t), norm(h)).ratio()
        f0, v, _ = librosa.pyin(librosa.resample(a, orig_sr=SR, target_sr=12000), fmin=100, fmax=600, sr=12000, frame_length=1024); f0 = f0[v]; ml = float(np.std(12 * np.log2(f0 / np.median(f0)))) if len(f0) > 5 else 0; pt = float(np.median(f0)) if len(f0) > 5 else 80
        sc = min(r, .97) * 2 - max(0, d / w - .5) * .8 - max(0, .2 - d / w) * 2 + min(ml, 5.5) * .09 - abs(12 * np.log2(max(pt, 80) / 228)) * .08
        if best is None or sc > best[0]: best = (sc, a, h, round(r, 2), round(d, 2), round(ml, 1), round(pt))
        if seed >= 1 and best[3] > .93 and best[5] > 2.4 and 195 < best[6] < 265: break
    k = pack(n, best[1], t, MARK[n], True); print(n, best[2:], k, flush=True)
print('ALLDONE', flush=True)
