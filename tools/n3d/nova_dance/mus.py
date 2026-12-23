import numpy as np, wave
sr=44100; T=11.0; n=int(sr*T); L=np.zeros(n+sr); Rr=np.zeros(n+sr); rng=np.random.default_rng(3); b=.458; t0=5.89-12*b
def put(x,t,g=1,pan=0):
    i=int(t*sr)
    if i<0: x=x[-i:]; i=0
    x=x[:len(L)-i]; L[i:i+len(x)]+=x*g*(1-max(0,pan)); Rr[i:i+len(x)]+=x*g*(1+min(0,pan))
def tt(d): return np.arange(int(sr*d))/sr
def kick(): t=tt(.22); return np.sin(2*np.pi*(48*t+ 95*.035*(1-np.exp(-t/.035))))*np.exp(-t/.07)
def hat(d=.04): t=tt(d); x=np.diff(rng.standard_normal(len(t)+1)); return x*np.exp(-t/.012)*.5
def snare(): t=tt(.15); return (np.diff(rng.standard_normal(len(t)+1))*.5+np.sin(2*np.pi*190*t)*.4)*np.exp(-t/.045)
def clap():
    t=tt(.2); x=rng.standard_normal(len(t)); X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); X*=np.exp(-((np.log(np.maximum(f,1)/1500))**2)/.5); x=np.fft.irfft(X,len(x)); x/=abs(x).max(); e=np.exp(-t/.04)+sum(np.where(t>d,np.exp(-(t-d)/.006),0) for d in(0,.011,.021)); return x*e*.5
hz=lambda m:440*2**((m-69)/12)
def bass(m,d=.26): t=tt(d); f=hz(m); return (np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)+.2*np.sin(6*np.pi*f*t))*np.minimum(1,t/.008)*np.exp(-t/.13)
def lead(m,d=.2):      # bouncy marimba-whistle
    t=tt(d+.15); f=hz(m); return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*4*f*t)*np.exp(-t/.03)+.25*np.sin(2*np.pi*2*f*t))*np.minimum(1,t/.004)*np.exp(-t/(d*.75))
def stab(ms): t=tt(.12); return sum(np.sign(np.sin(2*np.pi*hz(m)*t))*.12+np.sin(2*np.pi*hz(m)*t)*.25 for m in ms)*np.minimum(1,t/.004)*np.exp(-t/.05)
ch=[(48,(64,67,72)),(41,(65,69,72)),(43,(62,67,71)),(48,(64,67,72))]
nb=int((T-t0)/b)+1
mel=[72,None,76,79,None,76,74,72, 77,None,81,79,None,77,76,None, 74,None,79,83,None,81,79,77, 76,79,84,None,79,None,84,None]
for k in range(-1,nb):
    t=t0+k*b; r,c=ch[(k//4)%4]
    put(kick(),t,.8 if k%2==0 else .45); put(hat(),t+b/2,.22,.3); put(hat(.03),t+b/4,.08,-.3)
    if k%2: put(snare(),t,.28)
    put(bass(r if k%2==0 else r-5 if r>43 else r+7),t,.42); put(stab(c),t+b/2,.55,-.25)
    for h in(0,1):
        m=mel[(2*k+h)%len(mel)]
        if m: put(lead(m),t+h*b/2,.2,.12)
for t in [2.5+(m-4.85)/.85 for m in (4.85,5.15,5.47,5.77)]+[2.5+(m-4.85)/.85 for m in (11.62,12.03)]:
    if t<10.95: put(clap(),t,.8)
def quack():
    t=tt(.07); f=700+500*np.exp(-t/.015); return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t/.02)
for k in range(4): put(quack(),(98/24)+(k+1)*40/24/4-.02,.28,.2)
# her voice, phrase by phrase, on top; the music ducks under it
w=wave.open('v.wav'); v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768.; v=v/abs(v).max()
V=np.zeros(len(L)); D=np.ones(len(L))
for a,bb,v0 in [(.12,1.48,.20),(2.15,2.97,1.88),(3.70,4.72,3.42),(5.42,6.51,5.28),(6.93,9.53,7.15),(9.90,10.42,9.72),(10.62,11.48,10.02)]:
    s=v[int(a*sr):int(bb*sr)].copy(); f=int(.012*sr); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); k=int(v0*sr); s=s[:len(V)-k]; V[k:k+len(s)]+=s; D[max(0,k-2200):k+len(s)+2200]=.34
ks=np.ones(3000)/3000; D=np.convolve(D,ks,'same'); L=L*D*.55+V*.9; Rr=Rr*D*.55+V*.9
x=np.stack([L,Rr],1)[:n]; e=np.ones(n); f=int(.25*sr); e[-f:]=np.linspace(1,0,f); x=np.tanh(x*e[:,None]*1.1); x/=abs(x).max()/.9
w=wave.open('mus.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x*32767).astype('<i2').tobytes())
