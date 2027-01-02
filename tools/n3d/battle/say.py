"""The pretend player's words for tests and the film, free (Kokoro on this computer, a grown-up voice made higher). V=/dev/shm/v python3 say.py OUTDIR  -> NAME.wav + index.json {name: {t, d}}"""
import json, os, sys, soundfile as sf, librosa, numpy as np
from kokoro_onnx import Kokoro
V = os.environ.get('V', '/dev/shm/v'); O = sys.argv[1]; os.makedirs(O, exist_ok=True); k = Kokoro(V + '/k.onnx', V + '/voices.bin'); R = {}
S = dict(mia="I'm Mia!", yes="Yes! I'm ready!", why="Why is he a robot?", old="How old is Klik?", slower="Slower, please.", again="Again!", help="Help me!", stop="Stop.", goon="Yes, go on.", see="Did you see that?", wrong="That's wrong!", dog="I have a dog and he can dance too.", yeah="Yeah.", no="No.", win="Did I win?", ready="Are you real?", much="You talk too much.", hurts="My arm hurts.", fun="This is fun!", two="What do I do? And who is Klik?", story="Yesterday I was at my grandma's house and we had a very big cake and then my brother fell in the garden.", can="Can you hear me?")
for n, t in S.items():
    a, sr = k.create(t, voice='am_puck', speed=.98, lang='en-us'); a = librosa.effects.pitch_shift(a.astype(np.float32), sr=sr, n_steps=4.5); a, _ = librosa.effects.trim(a, top_db=35); a = a / np.abs(a).max() * .6; sf.write(f'{O}/{n}.wav', a, sr); R[n] = dict(t=t, d=round(len(a) / sr, 2))
json.dump(R, open(O + '/index.json', 'w')); print(len(R))
