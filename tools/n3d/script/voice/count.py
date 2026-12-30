# The counted words need a take with n clear, separate words at her usual pitch: tries many takes, keeps the best. python3 count.py g_upA:4 g_upC:4 v_up:3 v_lift:3
import sys, numpy as np, soundfile as sf, librosa
from tts import TTS
import importlib.util
src = open('pack.py').read().split('MK = dict')[0].replace("D, WHO = sys.argv[1], sys.argv[2]; os.makedirs(D, exist_ok=True)", "D = '/tmp'"); exec(src)
from lines import L
m = TTS('heartW.wav'); used = {}
for arg in sys.argv[1:]:
    n, k = arg.split(':'); k = int(k); best = None
    for seed in range(14):
        a = m.say(L[n], seed=101 + seed * 13, temp=.8, mx=220); a, _ = librosa.effects.trim(a, top_db=36); s = segs(a, k)
        if not s: continue
        P = []
        for x, y in s:
            f, v, _ = librosa.pyin(librosa.resample(a[int(x * SR):int(y * SR)].astype(np.float32), orig_sr=SR, target_sr=12000), fmin=110, fmax=600, sr=12000, frame_length=1024); f = f[v]; P.append(float(np.median(f)) if len(f) else 0)
        lens = [y - x for x, y in s]; txt = ' '.join(w[0] for w in words(a)); hit = sum(w.startswith(L[n].split()[-1].strip('!.,').lower()[:3]) for w in txt.split())
        sc = -abs(12 * np.log2(max(np.median(P), 60) / 245)) * .25 - max(0, max(lens) - .5) * 4 - np.std(lens) * 2 - abs(hit - k) * .6 - (min(P) < 100) * 2
        print(n, seed, round(sc, 2), [round(p) for p in P], [round(x, 2) for x in lens], txt, flush=True)
        if best is None or sc > best[0]: best = (sc, seed); sf.write(f'raw/{n}.wav', a, SR)
    print('KEPT', n, best, flush=True)
