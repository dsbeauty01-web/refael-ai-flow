# New lines of the fix lane (27 Dec 2026, night), in her same voice: the free local pipeline (Chatterbox-turbo ONNX, speaker heartW.wav, best of up to 6 takes,
# every take read back by Whisper, Rhubarb mouth shapes). Lines go into the folder named with each line; the other lines there are not touched.
#   cd <work folder with heartW.wav, wh/, Rhubarb*/>;  CB=<model folder>/ python3 voice.py <repo>/public/n3d/live [line ...]
import time, re, os, sys, json, difflib, glob, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../voice'))
import tts as _t
_t.D = os.environ.get('CB', '/dev/shm/vd/cb/')
from tts import TTS, np, sf, librosa
from faster_whisper import WhisperModel
# name: (folder under public/n3d/live, words)
LL = dict(
    a_end0=("voice", "Okay okay! Next time, you show me a move!"),
    f_dance1=("voice", "Ooh, dance with me first! Then we freeze."),
    f_dance2=("voice", "Wiggle with me first, then freeze like a statue!"),
    w_finger=("voice", "No camera, so slide your finger across the screen. That makes the wave!"),
    u_sFingerF=("voice-up", "No camera, so slide your finger to dance. Hold it still to freeze!"),
    u_sFingerE=("voice-up", "No camera, so slide your finger, big and fast, to fill the light!"),
)
ROOT, only = sys.argv[1], sys.argv[2:]; L = {n: v[1] for n, v in LL.items()}

os.makedirs('raw', exist_ok=True); W = WhisperModel(os.environ.get('WH', 'wh'), device='cpu', compute_type='int8', cpu_threads=2); m = TTS('heartW.wav'); norm = lambda s: re.sub(r'[^a-z ]', '', s.lower()).split()
def mel(a):
    b = librosa.resample(a, orig_sr=24000, target_sr=12000); f, v, _ = librosa.pyin(b, fmin=100, fmax=600, sr=12000, frame_length=1024); f = f[v]
    return (float(np.std(12 * np.log2(f / np.median(f)))), float(np.median(f))) if len(f) > 5 else (0, 0)
log = json.load(open('log.json')) if os.path.exists('log.json') else {}
for n, t in L.items():
    if only and n not in only: continue
    if not only and n in log and os.path.exists(f'raw/{n}.wav'): print('kept take', n, log[n], flush=True); continue   # a take from an earlier run: only packed again
    best = None
    for seed in range(6):
        q = time.time(); a = m.say(t, seed=seed * 7 + len(n), temp=.9 if seed < 3 else .75, mx=260); a, _ = librosa.effects.trim(a, top_db=36); d = len(a) / 24000; w = len(t.split())
        h = ' '.join(s.text for s in W.transcribe(librosa.resample(a, orig_sr=24000, target_sr=16000), language='en', beam_size=3)[0]); r = difflib.SequenceMatcher(None, ''.join(norm(t)), ''.join(norm(h))).ratio(); rate = d / w
        # the same words, read back by Whisper, count most
        ex = norm(t) == norm(h); ml, pt = mel(a); sc = min(r, .97) * 2 + (.5 if ex else 0) - max(0, rate - .46) * .8 - max(0, .2 - rate) * 2 + min(ml, 5.5) * .09 - abs(12 * np.log2(max(pt, 80) / 228)) * .08
        if best is None or sc > best[0]: best = (float(sc), seed, round(r, 2) if not ex else 1.0, round(d, 2), round(ml, 1), round(pt), h.strip()); sf.write(f'raw/{n}.wav', a, 24000)
        if seed >= 1 and best[2] == 1.0 and best[4] > 3.3 and 200 < best[5] < 262: break
    log[n] = best; json.dump(log, open('log.json', 'w')); print(n, best, round(time.time() - q, 1), flush=True)
# pack: even loudness, mp3, mouth shapes; then read the FINAL mp3 back once more
rb = glob.glob('Rhubarb*/rhubarb')[0]; OO = {}
for n, t in L.items():
    if not os.path.exists(f'raw/{n}.wav') or only and n not in only: continue
    OUT = ROOT + '/' + LL[n][0]; f = OUT + '/lines.json'; O = OO.setdefault(f, json.load(open(f)))
    a, sr = sf.read(f'raw/{n}.wav'); r = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)); a = np.tanh(a * .17 / r * 1.05) / 1.05; a = np.concatenate([a, np.zeros(int(sr * .12))]); sf.write('p.wav', a, sr); open('t.txt', 'w').write(t)
    c = subprocess.run([rb, '-f', 'json', '-d', 't.txt', '--extendedShapes', 'GHX', 'p.wav'], capture_output=True, text=True).stdout
    O[n] = dict(t=t, d=round(len(a) / sr, 2), m=[[round(x['start'], 2), x['value']] for x in json.loads(c)['mouthCues']]); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'p.wav', '-ac', '1', '-b:a', '72k', f'{OUT}/{n}.mp3'])
    b, _ = librosa.load(f'{OUT}/{n}.mp3', sr=16000); h = ' '.join(s.text for s in W.transcribe(b, language='en', beam_size=3, condition_on_previous_text=False)[0]).strip(); print('READ BACK', n, '|', t, '|', h, '| match', round(difflib.SequenceMatcher(None, ''.join(norm(t)), ''.join(norm(h))).ratio(), 2), flush=True)
for f, O in OO.items(): json.dump(O, open(f, 'w')); print('ALLDONE', len(O), 'lines in', f, flush=True)
