# The VOICES of the robot players, free, made on this computer (Kokoro ONNX; model files from the kokoro-onnx releases, not in this repo).
#   python3 voices.py <model folder> <out folder>      -> <out>/<voice>-<line>.wav (48 kHz mono) and <out>/index.json (seconds of every file)
# Variants are made when a robot speaks (mix.py): quiet (-30 dB), far (room echo + noise), as is.
import sys, json, os, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lines.json')))
k = Kokoro(os.path.join(M, 'kokoro-v1.0.int8.onnx'), os.path.join(M, 'voices-v1.0.bin')); idx = {}
for vn, v in J['voices'].items():
    for ln, text in J['lines'].items():
        f = os.path.join(OUT, f'{vn}-{ln}.wav')
        if not os.path.exists(f):
            a, sr = k.create(text, voice=v['voice'], speed=v['speed'], lang='en-us'); a = a / (np.abs(a).max() + 1e-9) * .6; tmp = f + '.t.wav'; sf.write(tmp, a, sr)
            r = 2 ** (v['pitch'] / 12)   # raise the pitch, keep the length
            af = f'asetrate={int(sr * r)},aresample=48000,atempo={1 / r:.5f}' if v['pitch'] else 'aresample=48000'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ac', '1', '-c:a', 'pcm_s16le', f], check=True); os.remove(tmp)
        idx[f'{vn}-{ln}'] = {'text': text, 'sec': round(sf.info(f).duration, 2)}
json.dump(idx, open(os.path.join(OUT, 'index.json'), 'w'), indent=0); print(len(idx), 'files in', OUT)
