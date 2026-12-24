"""The band's own song, made from plain waves (no samples, no borrowed tune). 150 bpm, C major, 8 bars = 12.8 s.
Every player is one file, all the same length, so the game can wake them one by one. Each file holds 1.25 loops: the page loops
from 1/8 to 9/8, so the start-up delay of an mp3 never makes a hole."""
import numpy as np, subprocess, os
SR=44100; Q=60/150; BAR=4*Q; N=int(round(8*BAR*SR)); OUT='/home/claude/refael-ai-flow/public/freeze3d/band/'; TMP='/dev/shm/band/'
rng=np.random.default_rng(7); hz=lambda m:440*2**((m-69)/12)
def buf(): return np.zeros((N,2))
def put(b,x,at,pan=0,g=1):
    i=int(round(at*SR)); idx=(i+np.arange(len(x)))%N                      # tails wrap round: the loop has no seam
    l=np.cos((pan+1)*np.pi/4)*1.2; r=np.sin((pan+1)*np.pi/4)*1.2; np.add.at(b[:,0],idx,x*l*g); np.add.at(b[:,1],idx,x*r*g)
def env(n,a,d,p=1): t=np.arange(n)/SR; e=np.exp(-t/d)**p; k=max(1,int(a*SR)); e[:k]*=np.linspace(0,1,k); f=min(n,200); e[-f:]*=np.linspace(1,0,f); return e
def T(s): return np.arange(int(s*SR))/SR
def lp(x,fc,q=0):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(f/fc)**4)**.5,len(x))
def hp(x,fc): X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X*(f/fc)**2/(1+(f/fc)**4)**.5,len(x))
def saw(f,t,det=0,H=22): return sum(np.sin(2*np.pi*f*(1+det)*k*t+k*.7)/k for k in range(1,H) if f*k<15000)
# ---- instruments
def kick(): t=T(.34); return np.tanh(1.7*np.sin(2*np.pi*(46*t+ (150-46)*.032*(1-np.exp(-t/.032))))*env(len(t),.001,.12))+.25*hp(rng.normal(size=len(t)),3000)*env(len(t),.0005,.004)
def snare(): t=T(.26); return .55*np.sin(2*np.pi*188*t)*env(len(t),.001,.05)+.62*hp(rng.normal(size=len(t)),1500)*env(len(t),.001,.075)
def clap():
    t=T(.25); n=hp(lp(rng.normal(size=len(t)),6500),900); e=sum(np.where(t>=d,np.exp(-(t-d)/w),0) for d,w in((0,.006),(.011,.006),(.022,.006),(.033,.07))); return n*e*.8
def hat(o=0): t=T(.05+.14*o); return hp(rng.normal(size=len(t)),7500)*env(len(t),.0005,.013+.05*o)
def shake(): t=T(.07); return hp(rng.normal(size=len(t)),5200)*np.sin(np.pi*np.minimum(1,t/.07))**2
def tom(f): t=T(.3); return np.sin(2*np.pi*(f*t+f*.5*.04*(1-np.exp(-t/.04))))*env(len(t),.001,.1)
def wood(f): t=T(.09); return np.sin(2*np.pi*f*t)*env(len(t),.0005,.018)
def bass(m,d): t=T(d+.06); f=hz(m); x=.8*np.sin(2*np.pi*f*t)+.55*lp(saw(f,t),620)+.25*np.sin(4*np.pi*f*t); e=np.minimum(1,t/.004)*np.where(t<d,.62+.38*np.exp(-t/.07),(.62)*np.exp(-(t-d)/.016)); return np.tanh(1.25*x*e)
def bell(m,d=.9): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t+1.1*np.exp(-t/.10)*np.sin(2*np.pi*f*3.5*t))+.35*np.sin(2*np.pi*f*2*t)*np.exp(-t/.12)+.18*np.sin(2*np.pi*f*4*t)*np.exp(-t/.05))*env(len(t),.002,.24)
def marimba(m): t=T(.5); f=hz(m); return (np.sin(2*np.pi*f*t)+.32*np.sin(2*np.pi*f*3.93*t)*np.exp(-t/.03))*env(len(t),.0015,.12)
def pluck(m,d=.5):                                                              # a small guitar-like string
    f=hz(m); p=int(SR/f); y=lp(rng.normal(size=p),4200); n=int(d*SR); o=np.empty(n); o[:p]=y
    for i in range(p,n,p): s=o[i-p:i]; k=min(p,n-i); o[i:i+k]=(.994*(.55*s+.45*np.roll(s,1)))[:k]
    return o*env(n,.001,.35)/max(1e-6,np.abs(o).max())
def pad(ms,d): t=T(d+.5); x=sum(lp(saw(hz(m),t,dt,12),1500) for m in ms for dt in(-.003,.0032)); e=np.minimum(1,t/.18)*np.where(t<d,1,np.exp(-(t-d)/.16)); return x*e/len(ms)
def brass(ms,d): t=T(d+.12); x=sum(saw(hz(m),t,dt,16) for m in ms for dt in(-.004,.004)); b=lp(x,2600)*.6+lp(x,900)*.6; e=np.minimum(1,t/.012)*np.where(t<d,.7+.3*np.exp(-t/.06),.7*np.exp(-(t-d)/.03)); return b*e/len(ms)
def lead(m,d): t=T(d+.1); v=1+.004*np.sin(2*np.pi*5.6*t)*np.minimum(1,t/.2); ph=2*np.pi*hz(m)*np.cumsum(v)/SR; x=np.sin(ph)+.42*np.sin(2*ph)+.3*np.sin(3*ph)+.12*np.sin(5*ph); e=np.minimum(1,t/.01)*np.where(t<d,.75+.25*np.exp(-t/.08),.75*np.exp(-(t-d)/.04)); return x*e
def room(b,s=1.1,w=.22,dark=5200):
    n=int(s*SR); t=np.arange(n)/SR; out=b.copy()
    for c in(0,1): ir=lp(rng.normal(size=n),dark)*np.exp(-t/(s/5)); ir[:int(.012*SR)]=0; ir/=np.sqrt((ir**2).sum()); k=np.zeros(N); k[:n]=ir; out[:,c]+=w*np.fft.irfft(np.fft.rfft(b[:,c])*np.fft.rfft(k),N)
    return out
# ---- the tune:  C  C  Am Am | F  F  G  G     (one chord = 2 bars would drag, so it turns inside: C Am F G, twice)
CH=[(48,(60,64,67)),(45,(60,64,69)),(41,(60,65,69)),(43,(59,62,67))]*2
at=lambda b,q:b*BAR+q*Q
D=buf(); B=buf(); M=buf(); P=buf(); Z=buf(); F=buf()
for b in range(8):
    for q in(0,1.5,2.5) if b%2==0 else (0,1.5,3.5): put(D,kick(),at(b,q),0,.95 if q in(0,) else .74)
    for q in(1,3): put(D,snare(),at(b,q),.04,.62)
    for e in range(8): put(D,hat(e%8==7),at(b,e/2+(.02 if e%2 else 0)),.32,.23 if e%2 else .14)
    for e in range(16): put(D,shake(),at(b,e/4),-.4,.07+.05*(e%4==2))
    for q,f in((.75,1050),(1.75,790),(2.75,1050)): put(D,wood(f),at(b,q),-.25,.16)
    if b==7:
        for q,f in((2,210),(2.5,165),(3,130),(3.5,105)): put(D,tom(f),at(b,q),(q-2.7)*.5,.55)
    r,c=CH[b]
    for q,o,d in((0,0,.32),(.75,12,.12),(1.5,0,.24),(2,7,.18),(2.5,12,.14),(3,0,.2),(3.5,10 if r in(45,43) else 9 if r==41 else 11,.14)): put(B,bass(r+o-12+(0 if r+o-12>=29 else 12),d),at(b,q),0,.60)
    for q in(.5,1.5,2.5,3.5):                                                       # off-beat strum
        for j,m in enumerate(c): put(P,pluck(m+12,.34),at(b,q)+j*.011,.28,.23)
    put(P,pad([c[0],c[1],c[2]],BAR*.94),at(b,0),-.1,.115)
    for j,(q) in enumerate((0,1,2,3)): put(Z,bell(c[j%3]+12+(12 if j==3 else 0),1.4),at(b,q),(-.3,.3)[j%2],.17)       # the sleepy music box
    put(Z,pad([c[0]-12,c[2]-12],BAR*.94),at(b,0),0,.13)
# the hook, two answers of four bars (scale steps written as notes)
HOOK=[[(0,79),(.5,76),(1,79),(1.5,84),(2.5,83),(3,79)],[(0,81),(.5,76),(1,81),(1.5,84),(2.5,81),(3,76)],[(0,77),(.5,81),(1,84),(1.5,81),(2.5,77),(3,76)],[(0,74),(1,79),(1.5,83),(2,86),(3,83)],
      [(0,79),(.5,76),(1,79),(1.5,84),(2.5,88),(3,84)],[(0,81),(.5,84),(1,88),(1.5,84),(2.5,81),(3,84)],[(0,89),(.5,88),(1,84),(1.5,81),(2.5,84),(3,81)],[(0,79),(.5,83),(1,86),(1.5,83),(2,79),(3,91)]]
for b,l in enumerate(HOOK):
    for i,(q,m) in enumerate(l):
        put(M,bell(m,.95),at(b,q),.12,.34); put(M,marimba(m-12),at(b,q),-.2,.30)
        put(M,bell(m,.6),at(b,q)+.75*Q,-.5,.09); put(M,bell(m,.5),at(b,q)+1.5*Q,.55,.05)
        nx=l[i+1][0] if i+1<len(l) else 4; put(F,lead(m-12,min(.55,(nx-q)*Q*.86)),at(b,q),-.05,.19)
    r,c=CH[b]
    for q in(1,3): put(F,clap(),at(b,q),-.06,.62)
    for q,d in((0,.13),(1.5,.13),(2.5,.24)): put(F,brass([c[0],c[1],c[2],c[0]+12],d),at(b,q),.15,.29)
    for e in range(8): put(F,hat(1),at(b,e+.5) if e<4 else 0,.2,.10 if e<4 else 0)
kd=np.ones(N); t=T(.2)
for b in range(8):
    for q in(0,1.5): i=int(at(b,q)*SR); kd[i:i+len(t)]=np.minimum(kd[i:i+len(t)],1-.42*np.exp(-t/.06))
for x in(B,P,F): x*=kd[:,None]
S={'sleep':room(Z,1.8,.5,3800),'drums':room(D,.5,.10,7000),'bass':B,'chords':1.9*room(P,1.0,.22),'melody':room(M,1.3,.26),'party':room(F,.9,.16)}
mix=sum(v for k,v in S.items() if k!='sleep'); g=.86/np.abs(mix).max(); print('peak of all together',np.abs(mix).max())
def save(n,x):
    y=np.clip(x*32767,-32767,32767).astype('<i2'); p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',OUT+n+'.mp3'],stdin=subprocess.PIPE); p.communicate(y.tobytes())
for k,v in S.items():
    gg=g*1.25 if k=='sleep' else g; v=np.tanh(v*gg*1.05); print(k,'rms %.3f peak %.2f'%(np.sqrt((v**2).mean()),np.abs(v).max())); save(k,np.vstack([v,v[:N//4]]))
np.save(TMP+'mix.npy',(mix*g).astype('f4'))
# the last chord: everything lands together
E=np.zeros((int(3.6*SR),2)); 
def pe(x,a=0,pan=0,v=1):
    i=int(a*SR); x=x[:len(E)-i]; E[i:i+len(x),0]+=x*v*(1-.5*max(0,pan)); E[i:i+len(x),1]+=x*v*(1+.5*min(0,pan))
pe(kick(),0,0,1); pe(brass([60,64,67,72],.5),0,0,.55); pe(bass(36,.6),0,0,.6); pe(pad([48,60,64,67],1.6),0,0,.3)
for i,m in enumerate((72,76,79,84,88,91,96)): pe(bell(m,2.2),i*.05,(i%3-1)*.6,.3)
t=T(2.4); pe(hp(rng.normal(size=len(t)),5000)*np.exp(-t/.6),0,.2,.12); save('end',np.tanh(E*.8))
# what an ear would complain about: silence, clipping, notes outside the key
m=(mix*g).mean(1); f=np.abs(np.fft.rfft(m*np.hanning(N))); fr=np.fft.rfftfreq(N,1/SR); pc=np.zeros(12)
for i in range(1,len(f)):
    if 80<fr[i]<2000: pc[int(round(69+12*np.log2(fr[i]/440)))%12]+=f[i]**2
print('pitch classes C..B',(pc/pc.sum()).round(3))
