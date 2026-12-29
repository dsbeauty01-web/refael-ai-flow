# python3 voice.py <repo>/public/n3d/live/voice-live [line ...]   in the work folder of the free voice (heartW.wav, wh/, Rhubarb*/, CB models in /dev/shm/cb; tools/n3d/voice/tts.py). Best of up to 5 takes, read back by Whisper, then packed.
import sys, os, re, json, difflib, glob, subprocess, numpy as np, soundfile as sf, librosa
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/../voice']
from tts import TTS; from lines import L; from faster_whisper import WhisperModel
D = sys.argv[1]; only = sys.argv[2:]; os.makedirs(D, exist_ok=True); os.makedirs('raw', exist_ok=True); f = D + '/lines.json'; O = json.load(open(f)) if os.path.exists(f) else {}
W = WhisperModel('wh', device='cpu', compute_type='int8', cpu_threads=2); m = TTS('heartW.wav'); rb = glob.glob('Rhubarb*/rhubarb')[0]; norm = lambda s: ''.join(re.sub(r'[^a-z ]', '', s.lower()).split())
for n, t in L.items():
    if only and n not in only or not only and n in O: continue
    best = None
    for seed in range(5):
        a = m.say(t, seed=seed * 7 + len(n) + (31 if only else 0), temp=.9 if seed < 3 else .75, mx=220); a, _ = librosa.effects.trim(a, top_db=36); d = len(a) / 24000; w = len(t.split())
        h = ' '.join(s.text for s in W.transcribe(librosa.resample(a, orig_sr=24000, target_sr=16000), language='en', beam_size=3)[0]).strip(); r = difflib.SequenceMatcher(None, norm(t), norm(h)).ratio()
        f0, v, _ = librosa.pyin(librosa.resample(a, orig_sr=24000, target_sr=12000), fmin=100, fmax=600, sr=12000, frame_length=1024); f0 = f0[v]; ml = float(np.std(12 * np.log2(f0 / np.median(f0)))) if len(f0) > 5 else 0; pt = float(np.median(f0)) if len(f0) > 5 else 80
        sc = min(r, .97) * 2 - max(0, d / w - .46) * .8 - max(0, .2 - d / w) * 2 + min(ml, 5.5) * .09 - abs(12 * np.log2(max(pt, 80) / 228)) * .08
        if best is None or sc > best[0]: best = (sc, a, h, round(r, 2), round(d, 2), round(ml, 1), round(pt))
        if seed >= 1 and best[3] > .93 and best[5] > 3 and 195 < best[6] < 265: break
    a = best[1].astype(np.float64); a = np.tanh(a * .17 / np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)) * 1.05) / 1.05; a = np.concatenate([a, np.zeros(2400)]); sf.write('p.wav', a, 24000); open('t.txt', 'w').write(t)
    c = subprocess.run([rb, '-f', 'json', '-d', 't.txt', '--extendedShapes', 'GHX', 'p.wav'], capture_output=True, text=True).stdout
    O[n] = dict(t=t, d=round(len(a) / 24000, 2), m=[[round(x['start'], 2), x['value']] for x in json.loads(c)['mouthCues']]); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'p.wav', '-ac', '1', '-b:a', '72k', f'{D}/{n}.mp3']); json.dump(O, open(f, 'w')); print(n, best[2:], flush=True)
print('ALLDONE', flush=True)
