# Spoken lines of the magic game (public/n3d/live/magic/voice), 30 Dec 2026. Free and local, no service is called.
#   cd <work folder>;  python3 voice.py <repo>/public/n3d/live/magic/voice l|g [line ...]
#   l = cut the LIVE-voice takes el/a.wav, el/b.wav by lines.json {name: [text, a|b, start, end]}   ->  l_<name>.mp3
#   g = the same texts in her RECORDED voice: Chatterbox-turbo ONNX with the made-up speaker heartW.wav, best of up to 5 takes  ->  g_<name>.mp3
# Work folder: lines.json, el/, wh/ (faster-whisper small.en), Rhubarb*/ (1.13); for g also heartW.wav (made by tools/n3d/door/voice/mkref.py from Kokoro k.onnx + voices.bin)
# and the model files in /dev/shm/cb (huggingface ResembleAI/chatterbox-turbo-ONNX: tokenizer.json, speech_encoder_q4, embed_tokens_fp16, language_model_q4, conditional_decoder_fp16).
# SEED=<number> with line names gives other takes. Every line is read back by Whisper; numbers go to log_l.json / log_g.json. Scoring and loudness are those of tools/n3d/talk/voice.py.
import sys, os, re, json, difflib, glob, subprocess, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../voice'); D, mode, only = sys.argv[1], sys.argv[2], sys.argv[3:]; SR = 24000
os.makedirs(D, exist_ok=True); f = D + '/lines.json'; O = json.load(open(f)) if os.path.exists(f) else {}; lf = f'log_{mode}.json'; LOG = json.load(open(lf)) if os.path.exists(lf) else {}
L = json.load(open('lines.json')); W = WhisperModel('wh', device='cpu', compute_type='int8', cpu_threads=2); rb = glob.glob('Rhubarb*/rhubarb')[0]; norm = lambda s: re.sub(r'[^a-z]', '', s.lower().replace('5', 'five'))
def look(a, t):
    h = ' '.join(s.text for s in W.transcribe(librosa.resample(a, orig_sr=SR, target_sr=16000), language='en', beam_size=3)[0]).strip(); r = difflib.SequenceMatcher(None, norm(t), norm(h)).ratio()
    f0, v, _ = librosa.pyin(librosa.resample(a, orig_sr=SR, target_sr=12000), fmin=100, fmax=600, sr=12000, frame_length=1024); f0 = f0[v]; ok = len(f0) > 5
    return h, r, len(a) / SR, float(np.std(12 * np.log2(f0 / np.median(f0)))) if ok else 0, float(np.median(f0)) if ok else 80
def quiet(x, t, lo, hi):   # quietest 20 ms near t, searched from t-lo to t+hi
    i0 = max(0, int((t - lo) * SR)); i1 = min(len(x), int((t + hi) * SR)); n = 480; e = np.convolve(x[i0:i1] ** 2, np.ones(n) / n, 'same'); return i0 + int(np.argmin(e))
def cut(n):
    t, k, s, e = L[n]; x, _ = sf.read(f'el/{k}.wav', dtype='float32'); i = 0 if s <= .01 else quiet(x, s, .12, .06); j = quiet(x, e, .06, .16); a = x[i:j]
    p = np.sqrt(np.convolve(a ** 2, np.ones(240) / 240, 'same')); w = np.where(p > p.max() * 10 ** (-40 / 20))[0]; edge = [round(20 * np.log10(max(q, 1e-6) / p.max())) for q in (p[120], p[-120])]
    return a[max(0, w[0] - 360):w[-1] + 960], edge   # 15 ms before, 40 ms after the sound
def take(n):
    t = L[n][0]; best = None
    for seed in range(5):
        a = tts.say(t.replace('BIG', 'big'), seed=seed * 7 + len(n) + (int(os.environ.get('SEED', 31)) if only else 0), temp=.9 if seed < 3 else .75, mx=220); a, _ = librosa.effects.trim(a, top_db=36); h, r, d, ml, pt = look(a, t); w = len(t.split())
        sc = min(r, .97) * 2 - max(0, d / w - .46) * .8 - max(0, .2 - d / w) * 2 + min(ml, 5.5) * .09 - abs(12 * np.log2(max(pt, 80) / 228)) * .08
        if best is None or sc > best[0]: best = (sc, a, r, ml, pt)
        if seed >= 1 and best[2] > .93 and best[3] > 3 and 195 < best[4] < 265: break
    return best[1], [seed + 1]
if mode == 'g': from tts import TTS; tts = TTS('heartW.wav')
for n in L:
    key = f'{mode}_{n}'; t = L[n][0]
    if only and n not in only or not only and key in O: continue
    a, extra = cut(n) if mode == 'l' else take(n); h, r, d, ml, pt = look(a, t)
    a = a.astype(np.float64); a = np.tanh(a * .17 / np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)) * 1.05) / 1.05; k = 120; a[:k] *= np.linspace(0, 1, k); a[-k:] *= np.linspace(1, 0, k); a = np.concatenate([a, np.zeros(2400)])
    sf.write('p.wav', a, SR); open('t.txt', 'w').write(t); c = subprocess.run([rb, '-f', 'json', '-d', 't.txt', '--extendedShapes', 'GHX', 'p.wav'], capture_output=True, text=True, check=True).stdout
    O[key] = dict(t=t, d=round(len(a) / SR, 2), m=[[round(x['start'], 2), x['value']] for x in json.loads(c)['mouthCues']])
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'p.wav', '-ac', '1', '-b:a', '72k', f'{D}/{key}.mp3'], check=True)
    json.dump(O, open(f + '.tmp', 'w')); os.replace(f + '.tmp', f); LOG[key] = dict(heard=h, match=round(r, 2), sec=O[key]['d'], melody=round(ml, 1), pitch=round(pt), x=extra); json.dump(LOG, open(lf, 'w'), indent=0); print(key, LOG[key], flush=True)
print('ALLDONE', flush=True)
