"""The lines of the game endings in the FREE voices the games already use (lane n47). Costs nothing, runs on this machine.
  Rio:  Kokoro am_puck, a little higher (the recipe of tools/n3d/arrive/voice_rio.py).
  Nova: Chatterbox-turbo ONNX with the made-up speaker heartW.wav (the recipe of tools/n3d/voice/tts.py and tools/n3d/door/voice/mkref.py), each take read back by Whisper, best of up to 4.
  V=/dev/shm/n47/voice python3 tools/n3d/ends/voice.py rio|nova [id ...]     needs in $V: kokoro-v1.0.int8.onnx, voices-v1.0.bin, rb/ (Rhubarb 1.13), for nova also cb/ (the model files) and wh/ (faster-whisper tiny.en)
Reads public/n3d/live/ends/lines.json, writes public/n3d/live/ends/voice/<who>/<id>.mp3 and "rec": {who: {id: {t, d, m}}} into lines.json. Nobody has listened to these takes: the owner must."""
import json, os, subprocess, sys, glob, re, difflib, numpy as np, soundfile as sf
V = os.environ.get('V', '/dev/shm/n47/voice'); H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '../../../public/n3d/live/ends/'); who = sys.argv[1]; only = sys.argv[2:]; OUT = P + 'voice/' + who + '/'; os.makedirs(OUT, exist_ok=True); T = os.environ.get('TMPDIR', '/tmp')
L = json.load(open(P + 'lines.json')); rb = glob.glob(V + '/rb/*/rhubarb')[0]; todo = {}
for i, e in L['lines'].items():
    t = e.get(who) or (e.get('nova') if who == 'nova' else None)
    if not t or i in (L.get('use', {}).get(who) or {}): continue
    ks = L.get('each', {}).get(i)
    if ks:
        for k in ks: todo[i + '_' + k] = t.replace('{part}', k).replace('{layer}', k).replace('{beast}', ('five of you' if k == 'crew' else ('a ' if i.startswith('t_') else 'the ') + k))
    elif '{' not in t: todo[i] = t
if who == 'rio':
    from kokoro_onnx import Kokoro
    K = Kokoro(V + '/kokoro-v1.0.int8.onnx', V + '/voices-v1.0.bin'); PIT = 1.075; SPD = 1.10
    def make(t, n):
        a, sr = K.create(t, voice='am_puck', speed=SPD / PIT, lang='en-us'); sf.write(T + '/r0.wav', a, sr)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', T + '/r0.wav', '-af', f'asetrate={int(sr * PIT)},aresample={sr},highpass=f=70,treble=g=2:f=5000', T + '/r1.wav'], check=True); return sf.read(T + '/r1.wav')
else:
    sys.path.insert(0, H + '/../voice'); import librosa, tts; tts.D = V + '/cb/'; tts.S = lambda n: tts.ort.InferenceSession(tts.D + n + '.onnx', tts.so, providers=['CPUExecutionProvider'])
    from faster_whisper import WhisperModel
    M = tts.TTS(V + '/heartW.wav'); W = WhisperModel(V + '/wh', device='cpu', compute_type='int8', cpu_threads=2); norm = lambda s: re.sub(r'[^a-z]', '', s.lower())
    def make(t, n):
        best = None
        for seed in range(4):
            a = M.say(t, seed=seed * 7 + len(n), temp=.9 if seed < 2 else .75, mx=220); a, _ = librosa.effects.trim(a, top_db=36)
            h = ' '.join(s.text for s in W.transcribe(librosa.resample(a, orig_sr=24000, target_sr=16000), language='en', beam_size=3)[0]).strip(); r = difflib.SequenceMatcher(None, norm(t), norm(h)).ratio(); d = len(a) / 24000; ok = r > .92 and d < len(t) / 9 + 1.2
            if best is None or r > best[0]: best = (r, a, h)
            if ok: break
        print('   heard:', best[2], round(best[0], 2), flush=True); return best[1].astype(np.float64), 24000
R = L.setdefault('rec', {}).setdefault(who, {})
for n, t in todo.items():
    if only and n not in only: continue
    if n in R and R[n].get('t') == t and os.path.exists(OUT + n + '.mp3'): continue
    a, sr = make(t, n); w = np.where(np.abs(a) > .012)[0]; a = a[max(0, w[0] - int(.02 * sr)):w[-1] + int(.14 * sr)]
    r = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)); a = np.tanh(a * .18 / r * 1.05) / 1.05; a = np.concatenate([a, np.zeros(int(sr * .06))]); sf.write(T + '/r.wav', a, sr); open(T + '/r.txt', 'w').write(t)
    c = subprocess.run([rb, '-f', 'json', '-d', T + '/r.txt', '--extendedShapes', 'GHX', T + '/r.wav'], capture_output=True, text=True).stdout
    R[n] = dict(t=t, d=round(len(a) / sr, 2), m=[[round(x['start'], 2), x['value']] for x in json.loads(c)['mouthCues']]); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', T + '/r.wav', '-ac', '1', '-b:a', '72k', OUT + n + '.mp3'], check=True); print(n, R[n]['d'], t, flush=True)
    LL = json.load(open(P + 'lines.json')); LL.setdefault('rec', {}).setdefault(who, {})[n] = R[n]; open(P + 'lines.json', 'w').write(json.dumps(LL, indent=1))
print(len(R), 'lines', round(sum(o['d'] for o in R.values()), 1), 's')
