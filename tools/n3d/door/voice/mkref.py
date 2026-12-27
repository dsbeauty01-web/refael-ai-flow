# the made-up speaker of voice-up: tools/n3d/voice/ref.py (Kokoro af_heart, +1.5) then ref2.py widen x2.0
import soundfile as sf,librosa,numpy as np,sys
sys.path.insert(0,'/dev/shm/vd/py')
import pyworld as pw
from kokoro_onnx import Kokoro
k=Kokoro('k.onnx','voices.bin')
T="Oh my gosh, hi! I was waiting for you! Okay, okay, come here. I have the best move to show you, and I really think you're going to love it. Ready? Let's go!"
a,sr=k.create(T,voice='af_heart',speed=1.05,lang='en-us'); a=librosa.effects.pitch_shift(a.astype(np.float32),sr=sr,n_steps=1.5); sf.write('af_heart.wav',a,sr); print(len(a)/sr,sr)
a,_=librosa.load('af_heart.wav',sr=24000); a=a.astype(np.float64); f0,sp,ap=pw.wav2world(a,24000); v=f0>0; m=np.median(np.log(f0[v])); f0[v]=np.exp(m+(np.log(f0[v])-m)*2.0)
y=pw.synthesize(f0,sp,ap,24000); sf.write('heartW.wav',(y/np.abs(y).max()*.85).astype(np.float32),24000); print('ref ok')
