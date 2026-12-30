# The same try lines in her LIVE voice (5M9SaChLWlWweuNDT6ax, eleven_flash_v2_5, 630 credits, two batches and one line again, one line a paragraph): cut, evened, mouth by Rhubarb, l_<name>.mp3 + lines.json.
#   python3 live-pack.py <voice-try folder> <rhubarb> <1.mp3> <2.mp3>      ONLY=t_arm python3 live-pack.py <folder> <rhubarb> <3.mp3>   one line again
import sys, json, subprocess, numpy as np, soundfile as sf, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lines import L
from faster_whisper import WhisperModel
D, RB, *F = sys.argv[1:]; W = WhisperModel('wh', device='cpu', compute_type='int8', cpu_threads=2); names = os.environ['ONLY'].split(',') if 'ONLY' in os.environ else list(L); f = D + '/lines-live.json'; O = json.load(open(f)) if 'ONLY' in os.environ else {}; i = 0; SR = 24000
for path in F:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout; A = np.frombuffer(raw, np.float32).astype(np.float64); env = np.convolve(np.abs(A), np.ones(240) / 240, 'same')
    ws = json.load(open(path[:-4] + '.json'))   # [first word starts, last word ends] of every line, as the speech tool gave them
    for q in range(len(ws)):
        n = names[i]; i += 1; t = L[n]; prev = ws[q - 1][1] if q else 0; nxt = ws[q + 1][0] if q + 1 < len(ws) else len(A) / SR; x = [(0, ws[q][0], ws[q][0]), (0, 0, ws[q][1])]
        low = lambda a, b: int(a * SR) + int(np.argmin(env[int(a * SR):max(int(a * SR) + 1, int(b * SR))])); s = low(max(0, prev - .03), x[0][1] + .03) if prev else 0; e = low(x[-1][2] - .03, nxt + .03) if nxt * SR < len(A) else len(A)
        a = A[s:e].copy(); on = np.flatnonzero(np.abs(a) > .015); a = a[max(0, on[0] - 480):on[-1] + 1200]; h = 144; a[:h] *= np.linspace(0, 1, h); a[-h * 4:] *= np.linspace(1, 0, h * 4); r = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)); a = np.tanh(a * .17 / r * 1.05) / 1.05; a = np.concatenate([a, np.zeros(2160)])
        sf.write('pl.wav', a, SR); open('tl.txt', 'w').write(t); c = subprocess.run([RB, '-f', 'json', '-d', 'tl.txt', '--extendedShapes', 'GHX', 'pl.wav'], capture_output=True, text=True).stdout
        O['l_' + n] = dict(t=t, d=round(len(a) / SR, 2), m=[[round(z['start'], 2), z['value']] for z in json.loads(c)['mouthCues']]); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'pl.wav', '-ac', '1', '-b:a', '72k', f'{D}/l_{n}.mp3'], check=True)
        print(n, O['l_' + n]['d'], '|', ' '.join(g.text for g in W.transcribe(__import__('librosa').load('pl.wav', sr=16000)[0].astype(np.float32), language='en', beam_size=3)[0]).strip(), flush=True)
json.dump(O, open(f, 'w')); print('ALLDONE', len(O))
