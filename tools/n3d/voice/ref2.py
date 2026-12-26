# a livelier base voice: same made-up speaker, wider melody (WORLD vocoder); and the model's own default voice moved up
import numpy as np, soundfile as sf, librosa, pyworld as pw
def widen(f,o,k,up=0,form=1.0):
    a,_=librosa.load(f,sr=24000); a=a.astype(np.float64); f0,sp,ap=pw.wav2world(a,24000); v=f0>0; m=np.median(np.log(f0[v])); f0[v]=np.exp(m+(np.log(f0[v])-m)*k+up*np.log(2)/12)
    if form!=1: n=sp.shape[1]; x=np.arange(n)/form; sp=np.ascontiguousarray(np.stack([np.interp(x,np.arange(n),r) for r in sp])); ap=np.ascontiguousarray(np.stack([np.interp(x,np.arange(n),r) for r in ap]))
    y=pw.synthesize(f0,sp,ap,24000); sf.write(o,(y/np.abs(y).max()*.85).astype(np.float32),24000)
widen('af_heart.wav','heartW.wav',2.0); widen('af_bella.wav','bellaW.wav',1.9); widen('def.wav','defUp.wav',.85,8,1.17)
