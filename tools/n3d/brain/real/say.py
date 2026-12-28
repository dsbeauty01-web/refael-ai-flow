import soundfile as sf, numpy as np, sys
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.int8.onnx','voices-v1.0.bin')
L={'name':"My name is Refael.",'game':"What is the Freeze game?",'long':"I like music, and I like to dance with my hands up. Which game is the easy one?",'stop':"Wait, wait, stop! I want to ask you something.",'wave':"Let's play the Wave game.",
   # [n7] the three phrases of game-proof.cjs (the owner's own words of 28 Dec): name.wav, wave.wav, hear.wav. Run in an empty folder and give that folder to game-proof.cjs
   'name':"Call me Rafi.",'wave':"Wave.",'hear':"Can you hear me?"}
for n,t in L.items():
    a,sr=k.create(t,voice='am_michael',speed=1.0,lang='en-us'); a=a/np.abs(a).max()*.6; sf.write(n+'.wav',a,sr); print(n,len(a)/sr,sr)
