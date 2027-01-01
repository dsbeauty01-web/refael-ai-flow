"""Rio's answers (lane n74 RIOTALK) in his own FREE voice: Kokoro am_puck, a little higher, the recipe of tools/n3d/ends/voice.py and riohd/voice.py. Mouth shapes: Rhubarb. Costs nothing, runs on this machine, no account.
  V=/folder PYTHONPATH=/folder/py python3 tools/n3d/riotalk/voice.py [id ...]     $V: kokoro-v1.0.int8.onnx, voices-v1.0.bin, rb/ (Rhubarb 1.13)
lines.json (here) -> public/n3d/live/riotalk/voice/<id>.mp3 + lines.json {id: {t, d, m}}. HEAR=1: a free recogniser (faster-whisper base.en) reads every take back and prints what does not match."""
import json, os, subprocess, sys, glob, re, difflib, numpy as np, soundfile as sf
V = os.environ['V']; H = os.path.dirname(os.path.abspath(__file__)); OUT = H + '/../../../public/n3d/live/riotalk/voice/'; T = os.environ.get('TMPDIR', '/tmp'); os.makedirs(OUT, exist_ok=True); L = json.load(open(H + '/lines.json')); F = OUT + 'lines.json'; R = json.load(open(F)) if os.path.exists(F) else {}; only = sys.argv[1:]
if os.environ.get('HEAR'):
    from faster_whisper import WhisperModel
    W = WhisperModel('base.en', device='cpu', compute_type='int8', cpu_threads=2); n_ = lambda s: re.sub(r'[^a-z]', '', s.lower()); bad = 0
    for i, t in L.items():
        h = ' '.join(s.text for s in W.transcribe(np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', OUT + i + '.mp3', '-f', 'f32le', '-ar', '16000', '-ac', '1', '-'], capture_output=True).stdout, np.float32), language='en', beam_size=3)[0]).strip(); r = difflib.SequenceMatcher(None, n_(t), n_(h)).ratio()
        if r < .9: bad += 1; print('%.2f %-12s %s | heard: %s' % (r, i, t, h))
    print(len(L), 'lines read back,', bad, 'heard differently'); sys.exit()
from kokoro_onnx import Kokoro
K = Kokoro(V + '/kokoro-v1.0.int8.onnx', V + '/voices-v1.0.bin'); rb = glob.glob(V + '/rb/*/rhubarb')[0]; PIT = 1.075; SPD = 1.10
for n, t in L.items():
    if only and n not in only or not only and n in R and R[n]['t'] == t and os.path.exists(OUT + n + '.mp3'): continue
    a, sr = K.create(t, voice='am_puck', speed=SPD / PIT, lang='en-us'); sf.write(T + '/r0.wav', a, sr)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', T + '/r0.wav', '-af', f'asetrate={int(sr * PIT)},aresample={sr},highpass=f=70,treble=g=2:f=5000', T + '/r1.wav'], check=True); a, sr = sf.read(T + '/r1.wav')
    w = np.where(np.abs(a) > .012)[0]; a = a[max(0, w[0] - int(.02 * sr)):w[-1] + int(.14 * sr)]; r = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)); a = np.tanh(a * .18 / r * 1.05) / 1.05; a = np.concatenate([a, np.zeros(int(sr * .06))]); sf.write(T + '/r.wav', a, sr); open(T + '/r.txt', 'w').write(t)
    c = subprocess.run([rb, '-f', 'json', '-d', T + '/r.txt', '--extendedShapes', 'GHX', T + '/r.wav'], capture_output=True, text=True).stdout
    R[n] = dict(t=t, d=round(len(a) / sr, 2), m=[[round(x['start'], 2), x['value']] for x in json.loads(c)['mouthCues']]); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', T + '/r.wav', '-ac', '1', '-b:a', '64k', OUT + n + '.mp3'], check=True); print(n, R[n]['d'], t, flush=True)
R = {k: R[k] for k in L}; json.dump(R, open(F, 'w'), separators=(',', ':'))
