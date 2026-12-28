import soundfile as sf, numpy as np, sys
from scipy.signal import resample_poly
# mkwav.py out.wav gain_dbfs_rms  name@6 game@16 ...   (48 kHz mono, phrases at given seconds)
out,db,*it=sys.argv[1:]; tot=max(float(x.split('@')[1]) for x in it)+90
y=np.random.default_rng(1).normal(0,1.5e-4,int(tot*48000))
for x in it:
    n,t=x.split('@'); a,sr=sf.read(f'kk/{n}.wav'); a=resample_poly(a,48000,sr); v=a[np.abs(a)>.02]; a=a*(10**(float(db)/20)/np.sqrt((v**2).mean())); a=np.clip(a,-.98,.98); i=int(float(t)*48000); y[i:i+len(a)]+=a
    print(n,t,'end',round(float(t)+len(a)/48000,2))
sf.write(out,y,48000,subtype='PCM_16')
