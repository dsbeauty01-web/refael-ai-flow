"""Rio's lines of the arrival and the ending in his FREE voice (Kokoro am_puck, a little higher, the recipe of tools/n3d/riohd/voice.py) with mouth shapes (Rhubarb). Costs nothing.
  V=/dev/shm/magic/voice PYTHONPATH=$V/py python3 tools/n3d/arrive/voice_rio.py      (needs kokoro-onnx, the two model files and rhubarb in $V; see riohd/README.md)
Reads public/n3d/live/arrive/lines.json, writes public/n3d/live/arrive/voice/rio/<id>.mp3 and the lengths and mouth cues into lines.json under "rec": {"rio": {id: {d, m}}}.
Lines with a number (2 to 99) are NOT made: 400 files. They stay silent stand-ins until somebody decides they are worth the space."""
import json, os, subprocess, sys, numpy as np, soundfile as sf
V = os.environ.get('V', '/dev/shm/magic/voice'); H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '../../../public/n3d/live/arrive/'); OUT = P + 'voice/rio/'; os.makedirs(OUT, exist_ok=True); T = os.environ.get('TMPDIR', '/tmp')
from kokoro_onnx import Kokoro
K = Kokoro(V + '/kokoro-v1.0.int8.onnx', V + '/voices-v1.0.bin'); L = json.load(open(P + 'lines.json')); rb = V + '/rb/Rhubarb-Lip-Sync-1.13.0-Linux/rhubarb'; PIT = 1.075; SPD = 1.10
todo = {}
for i, e in L['lines'].items():
    for n, p in enumerate(e.get('rio') or e['nova']):
        if not (p.get('use') and 'rio' in e): todo[i + (str(n + 1) if n else '')] = p['t']
for i, f in L['facts'].items():
    for which, pre in (('end', 'b_true_'), ('last', 'a_last_')):
        t = f[which]
        if '{n}' in t: continue
        for k in (f.get('each') or ['']): todo[pre + i + ('_' + k if k else '')] = t.replace('{part}', k)
R = L.setdefault('rec', {}).setdefault('rio', {})
for n in list(R):
    if n not in todo: R.pop(n); os.path.exists(OUT + n + '.mp3') and os.remove(OUT + n + '.mp3')
for n, t in todo.items():
    if n in R and R[n].get('t') == t and os.path.exists(OUT + n + '.mp3'): continue
    a, sr = K.create(t, voice='am_puck', speed=SPD / PIT, lang='en-us'); sf.write(T + '/r0.wav', a, sr)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', T + '/r0.wav', '-af', f'asetrate={int(sr * PIT)},aresample={sr},highpass=f=70,treble=g=2:f=5000', T + '/r1.wav'], check=True); a, sr = sf.read(T + '/r1.wav'); w = np.where(np.abs(a) > .012)[0]; a = a[max(0, w[0] - int(.02 * sr)):w[-1] + int(.14 * sr)]
    r = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)); a = np.tanh(a * .18 / r * 1.05) / 1.05; a = np.concatenate([a, np.zeros(int(sr * .06))]); sf.write(T + '/r.wav', a, sr); open(T + '/r.txt', 'w').write(t)
    c = subprocess.run([rb, '-f', 'json', '-d', T + '/r.txt', '--extendedShapes', 'GHX', T + '/r.wav'], capture_output=True, text=True).stdout
    R[n] = dict(t=t, d=round(len(a) / sr, 2), m=[[round(x['start'], 2), x['value']] for x in json.loads(c)['mouthCues']]); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', T + '/r.wav', '-ac', '1', '-b:a', '72k', OUT + n + '.mp3'], check=True); print(n, R[n]['d'], t, flush=True)
s = json.dumps(L, indent=1); open(P + 'lines.json', 'w').write(s); print(len(R), 'lines', round(sum(o['d'] for o in R.values()), 1), 's')
