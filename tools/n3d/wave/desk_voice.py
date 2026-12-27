# Desk-play lines of the Wave game (wd_*), in her same voice: the free local pipeline of tools/n3d/voice and tools/n3d/door/voice
# (Chatterbox-turbo ONNX with the made-up speaker heartW.wav, best of up to 6 takes, each take read back by Whisper, Rhubarb mouth shapes).
#   cd <work folder with heartW.wav, wh/ (faster-whisper base.en), Rhubarb*/, raw/>;  CB=/dev/shm/vd/cb/ python3 desk_voice.py <repo>/public/n3d/live/voice-wave [line ...]
# Out: <folder>/wd_*.mp3 and the wd_* entries in <folder>/lines.json (the other lines there are not touched); log.json = score, take, read-back match, seconds, melody, pitch, what Whisper heard.
import time, re, os, sys, json, difflib, glob, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../voice'))
import tts as _t
_t.D = os.environ.get('CB', '/dev/shm/vd/cb/')
from tts import TTS, np, sf, librosa
from faster_whisper import WhisperModel
L = dict(
    wd_desk="Ooh, you're close! Let's do the small wave. Elbow by your side, hand up.",
    wd_arm="Keep your elbow by your side, and your hand up.",
    wd_wrist="First, your wrist. Let your hand tip over, and back.",
)
OUT, only = sys.argv[1], sys.argv[2:]
os.makedirs('raw', exist_ok=True); W = WhisperModel('wh', device='cpu', compute_type='int8', cpu_threads=2); m = TTS('heartW.wav'); norm = lambda s: re.sub(r'[^a-z ]', '', s.lower()).split()
def mel(a):
    b = librosa.resample(a, orig_sr=24000, target_sr=12000); f, v, _ = librosa.pyin(b, fmin=100, fmax=600, sr=12000, frame_length=1024); f = f[v]
    return (float(np.std(12 * np.log2(f / np.median(f)))), float(np.median(f))) if len(f) > 5 else (0, 0)
log = json.load(open('log.json')) if os.path.exists('log.json') else {}
for n, t in L.items():
    if only and n not in only: continue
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
rb = glob.glob('Rhubarb*/rhubarb')[0]; f = OUT + '/lines.json'; O = json.load(open(f)) if os.path.exists(f) else {}
for n, t in L.items():
    if not os.path.exists(f'raw/{n}.wav'): continue
    a, sr = sf.read(f'raw/{n}.wav'); r = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)); a = np.tanh(a * .17 / r * 1.05) / 1.05; a = np.concatenate([a, np.zeros(int(sr * .12))]); sf.write('p.wav', a, sr); open('t.txt', 'w').write(t)
    c = subprocess.run([rb, '-f', 'json', '-d', 't.txt', '--extendedShapes', 'GHX', 'p.wav'], capture_output=True, text=True).stdout
    O[n] = dict(t=t, d=round(len(a) / sr, 2), m=[[round(x['start'], 2), x['value']] for x in json.loads(c)['mouthCues']]); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'p.wav', '-ac', '1', '-b:a', '72k', f'{OUT}/{n}.mp3'])
    b, _ = librosa.load(f'{OUT}/{n}.mp3', sr=16000); h = ' '.join(s.text for s in W.transcribe(b, language='en', beam_size=3, condition_on_previous_text=False)[0]).strip(); print('READ BACK', n, '|', t, '|', h, '| match', round(difflib.SequenceMatcher(None, ''.join(norm(t)), ''.join(norm(h))).ratio(), 2), flush=True)
json.dump(O, open(f, 'w')); print('ALLDONE', len(O), 'lines in', f, flush=True)
