import soundfile as sf, numpy as np, sys
from scipy.signal import fftconvolve
# a voice 2 m away in a room: weak direct sound + 0.5 s echo + room noise at -58 dB, whole voice at -34 dB
y,sr=sf.read('a.wav'); r=np.random.default_rng(3); n=int(.5*sr); h=r.normal(0,1,n)*np.exp(-6.9*np.arange(n)/n); h/=np.sqrt((h**2).sum()); h*=.9; h[0]+=1
z=fftconvolve(y,h)[:len(y)]; v=z[np.abs(z)>.01]; z=z*10**(-34/20)/np.sqrt((v**2).mean()); z+=np.random.default_rng(4).normal(0,10**(-58/20),len(z)); sf.write('far.wav',z,sr,subtype='PCM_16')
