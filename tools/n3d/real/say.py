# free words for the films and tests (kokoro, on this computer): python3 say.py wav <folder> <name> "<words>" [voice]  = one sentence of his for laptop.cjs · python3 say.py her <folder> <run.json ...> = every line the stand-in said, for MOCK_VOICE
import sys, json, hashlib, os, subprocess, numpy as np
from kokoro_onnx import Kokoro
K = os.environ.get('KOKORO', '/dev/shm/kok'); m = [f for f in os.listdir(K) if f.endswith('.onnx')][0]; v = [f for f in os.listdir(K) if 'voices' in f][0]; k = Kokoro(f'{K}/{m}', f'{K}/{v}')
def pcm(t, voice, speed=1.0):
    a, sr = k.create(t, voice=voice, speed=speed); q = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-f', 's16le', '-ar', '16000', '-'], input=a.astype(np.float32).tobytes(), capture_output=True).stdout; return q
D = sys.argv[2]; os.makedirs(D, exist_ok=True)
if sys.argv[1] == 'wav':
    n, t = sys.argv[3:5]; b = pcm(t, sys.argv[5] if len(sys.argv) > 5 else 'am_michael'); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', '16000', '-ac', '1', '-i', '-', f'{D}/{n}.wav'], input=b); p = D + '/index.json'; j = json.load(open(p)) if os.path.exists(p) else {}; j[n] = {'t': t, 'sec': round(len(b) / 32000, 2)}; json.dump(j, open(p, 'w'), indent=0); print(n, j[n])
else:
    T = {e['text'] for f in sys.argv[3:] for e in json.load(open(f))['mock'] if e.get('type') == 'say'}
    for t in sorted(T):
        f = f"{D}/{hashlib.sha1(t.encode()).hexdigest()[:12]}.pcm"
        if not os.path.exists(f): open(f, 'wb').write(pcm(t, 'af_heart', 1.08)); print(t)
