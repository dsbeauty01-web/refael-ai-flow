import soundfile as sf,librosa,numpy as np
from kokoro_onnx import Kokoro
k=Kokoro('k.onnx','voices.bin')
T="Oh my gosh, hi! I was waiting for you! Okay, okay, come here. I have the best move to show you, and I really think you're going to love it. Ready? Let's go!"
for v,p in (('af_heart',1.5),('af_bella',1.2)):
    a,sr=k.create(T,voice=v,speed=1.05,lang='en-us'); a=librosa.effects.pitch_shift(a.astype(np.float32),sr=sr,n_steps=p); sf.write(v+'.wav',a,sr); print(v,len(a)/sr)
