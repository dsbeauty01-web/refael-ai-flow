# COOL lines in New Nova's free voice. The recipe of tools/n3d/talk/voice.py and tools/n3d/door/voice/mkref.py: Kokoro af_heart (+1.5 semitones) -> wider melody (WORLD) = the made-up speaker heartW.wav
# -> Chatterbox-turbo ONNX, best of up to 4 takes read back by Whisper -> mp3 + mouth shapes (Rhubarb) -> lines.json {t, d, m}.
#   V=/dev/shm/cool/voice PYTHONPATH=/dev/shm/cool/py python3 tools/n3d/cool/voice.py public/n3d/live/voice-cool [id ...]
# Needs in $V: kokoro-v1.0.int8.onnx, voices-v1.0.bin, wh/ (faster-whisper base.en), rb/ (Rhubarb 1.13); Chatterbox files in /dev/shm/cb. Cost 0.
import sys, os, re, json, difflib, glob, subprocess, numpy as np, soundfile as sf, librosa
H = os.path.dirname(os.path.abspath(__file__)); V = os.environ.get('V', '/dev/shm/cool/voice'); sys.path[:0] = [H + '/../voice']; os.chdir(V)
if not os.path.exists('heartW.wav'):
    import pyworld as pw; from kokoro_onnx import Kokoro
    k = Kokoro('kokoro-v1.0.int8.onnx', 'voices-v1.0.bin'); T = "Oh my gosh, hi! I was waiting for you! Okay, okay, come here. I have the best move to show you, and I really think you're going to love it. Ready? Let's go!"
    a, sr = k.create(T, voice='af_heart', speed=1.05, lang='en-us'); a = librosa.effects.pitch_shift(a.astype(np.float32), sr=sr, n_steps=1.5); sf.write('af_heart.wav', a, sr)
    a, _ = librosa.load('af_heart.wav', sr=24000); a = a.astype(np.float64); f0, sp, ap = pw.wav2world(a, 24000); v = f0 > 0; m = np.median(np.log(f0[v])); f0[v] = np.exp(m + (np.log(f0[v]) - m) * 2.0)
    y = pw.synthesize(f0, sp, ap, 24000); sf.write('heartW.wav', (y / np.abs(y).max() * .85).astype(np.float32), 24000); print('ref made', flush=True)
from tts import TTS; from faster_whisper import WhisperModel
D = os.path.join(H, '../../..', sys.argv[1]) if not os.path.isabs(sys.argv[1]) else sys.argv[1]; only = sys.argv[2:]; os.makedirs(D, exist_ok=True); f = D + '/lines.json'; O = json.load(open(f)) if os.path.exists(f) else {}
L = json.load(open(H + '/lines.json')); W = WhisperModel('wh', device='cpu', compute_type='int8', cpu_threads=2); m = TTS('heartW.wav'); rb = glob.glob('rb/*/rhubarb')[0]; norm = lambda s: ''.join(re.sub(r'[^a-z ]', '', s.lower()).split())
for n, t in L.items():
    if only and n not in only or not only and n in O and O[n]['t'] == t: continue
    best = None
    for seed in range(4):
        a = m.say(t, seed=seed * 7 + len(n) + (31 if only else 0), temp=.9 if seed < 3 else .75, mx=220); a, _ = librosa.effects.trim(a, top_db=36); d = len(a) / 24000; w = len(t.split())
        h = ' '.join(s.text for s in W.transcribe(librosa.resample(a, orig_sr=24000, target_sr=16000), language='en', beam_size=3)[0]).strip(); r = difflib.SequenceMatcher(None, norm(t), norm(h)).ratio()
        f0, v, _ = librosa.pyin(librosa.resample(a, orig_sr=24000, target_sr=12000), fmin=100, fmax=600, sr=12000, frame_length=1024); f0 = f0[v]; ml = float(np.std(12 * np.log2(f0 / np.median(f0)))) if len(f0) > 5 else 0; pt = float(np.median(f0)) if len(f0) > 5 else 80
        sc = min(r, .97) * 2 - max(0, d / w - .46) * .8 - max(0, .2 - d / w) * 2 + min(ml, 5.5) * .09 - abs(12 * np.log2(max(pt, 80) / 228)) * .08
        if best is None or sc > best[0]: best = (sc, a, h, round(r, 2), round(d, 2), round(ml, 1), round(pt))
        if best[3] > .93 and best[5] > 3 and 195 < best[6] < 265: break
    a = best[1].astype(np.float64); a = np.tanh(a * .17 / np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)) * 1.05) / 1.05; a = np.concatenate([a, np.zeros(2400)]); sf.write('p.wav', a, 24000); open('t.txt', 'w').write(t)
    c = subprocess.run([rb, '-f', 'json', '-d', 't.txt', '--extendedShapes', 'GHX', 'p.wav'], capture_output=True, text=True).stdout
    O[n] = dict(t=t, d=round(len(a) / 24000, 2), m=[[round(x['start'], 2), x['value']] for x in json.loads(c)['mouthCues']]); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'p.wav', '-ac', '1', '-b:a', '72k', f'{D}/{n}.mp3']); json.dump(O, open(f, 'w')); print(n, best[2:], flush=True)
print('ALLDONE', flush=True)
