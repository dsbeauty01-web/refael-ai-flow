"""Nova's new lines for Boss of the Dance, in the free voice of her recorded lines (Chatterbox-turbo ONNX, MIT, on this computer, the made-up speaker of tools/n3d/door/voice/mkref.py). No account, no key, costs nothing.
  V=/dev/shm/v python3 voice.py [id ...]   $V: cb/ wh/ rb/ heartW.wav. Every take is read back by Whisper, best of 4; mouth shapes from Rhubarb. Writes public/n3d/live/boss/voice/. Nobody has listened to these takes by ear."""
import json, os, subprocess, sys, glob, re, difflib, numpy as np, soundfile as sf, librosa
V = os.environ.get('V', '/dev/shm/v'); H = os.path.dirname(os.path.abspath(__file__)); OUT = H + '/../../../public/n3d/live/boss/voice/'; os.makedirs(OUT, exist_ok=True); L = json.load(open(H + '/lines.json')); rb = glob.glob(V + '/rb/*/rhubarb')[0]; T = V
sys.path.insert(0, H + '/../voice'); import tts; tts.D = V + '/cb/'; tts.S = lambda n: tts.ort.InferenceSession(tts.D + n.replace('conditional_decoder_fp16', 'conditional_decoder_q4') + '.onnx', tts.so, providers=['CPUExecutionProvider'])
from faster_whisper import WhisperModel
M = tts.TTS(V + '/heartW.wav'); W = WhisperModel(V + '/wh', device='cpu', compute_type='int8', cpu_threads=2); norm = lambda s: re.sub(r'[^a-z]', '', s.lower()); F = OUT + 'new.json'; R = json.load(open(F)) if os.path.exists(F) else {}
for n, t in L.items():
    if sys.argv[1:] and n not in sys.argv[1:] or n in R and R[n]['t'] == t and not sys.argv[1:]: continue
    best = None
    for seed in range(4):
        a = M.say(t, seed=seed * 7 + len(n) + len(t) + (50 if sys.argv[1:] else 0), temp=.9 if seed < 2 else .75, mx=190); a, _ = librosa.effects.trim(a, top_db=36); h = ' '.join(s.text for s in W.transcribe(librosa.resample(a, orig_sr=24000, target_sr=16000), language='en', beam_size=3)[0]).strip(); r = difflib.SequenceMatcher(None, norm(t), norm(h)).ratio(); d = len(a) / 24000
        if d > len(t) / 10 + 1: r -= .2
        if best is None or r > best[0]: best = (r, a, h)
        if r > .94: break
    sr = 24000; a = best[1].astype(np.float64); w = np.where(np.abs(a) > .012)[0]; a = a[max(0, w[0] - 480):w[-1] + 3360]; r = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)); a = np.tanh(a * .18 / r * 1.05) / 1.05; a = np.concatenate([a, np.zeros(1440)]); sf.write(T + '/r.wav', a, sr); open(T + '/r.txt', 'w').write(t)
    c = subprocess.run([rb, '-f', 'json', '-d', T + '/r.txt', '--extendedShapes', 'GHX', T + '/r.wav'], capture_output=True, text=True).stdout; R[n] = dict(t=t, d=round(len(a) / sr, 2), m=[[round(x['start'], 2), x['value']] for x in json.loads(c)['mouthCues']])
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', T + '/r.wav', '-ac', '1', '-b:a', '64k', OUT + n + '.mp3'], check=True); json.dump(R, open(F, 'w')); print(n, R[n]['d'], '|', t, '| heard:', best[2], round(best[0], 2), flush=True)
print('ALLDONE', flush=True)
