# The wave game's own music: 32 counts at 69 a minute, half-time feel, made from numbers (free, no samples). song.py out.mp3
import numpy as np,sys,subprocess
BPM=float(sys.argv[2]) if len(sys.argv)>2 else 69; SR=44100; C=60/BPM; N=int(32*C*SR); L=np.zeros(N+SR*3); R=np.zeros(N+SR*3); rg=np.random.default_rng(3)
def add(t,b,g,p=0):
    i=int(t*C*SR); L[i:i+len(b)]+=b*g*np.sqrt((1-p)/2)*1.4; R[i:i+len(b)]+=b*g*np.sqrt((1+p)/2)*1.4
T=lambda d:np.arange(int(d*SR))/SR
def kick(): t=T(.42); return np.sin(2*np.pi*(46*t+9*(1-np.exp(-t*26))))*np.exp(-t*8)
def snare():
    t=T(.34); n=rg.standard_normal(len(t)); n=n-np.convolve(n,np.ones(9)/9,'same'); return n*np.exp(-t*17)*.34+np.sin(2*np.pi*185*t)*np.exp(-t*20)*.5
def hat(d=.05): t=T(d*2); n=rg.standard_normal(len(t)); n=np.diff(np.diff(n,prepend=0),prepend=0); return n*np.exp(-t/d*2.2)*.10
def sub(f,d): t=T(d*C); e=np.minimum(1,t*60)*np.minimum(1,(t[-1]-t)*14); return (np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t))*e
def pad(fs,d):
    t=T(d*C); o=0
    for f in fs:
        for q in (-.35,.3): o=o+sum(np.sin(2*np.pi*(f+q)*h*t+h)/h**2.1 for h in (1,2,3,4))
    return o*np.minimum(1,t*1.4)*np.minimum(1,(t[-1]-t)*2.2)*(.86+.14*np.cos(2*np.pi*t/C))/len(fs)/2
def pluck(f): t=T(1.5); return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-t*6)+.15*np.sin(6*np.pi*f*t)*np.exp(-t*12))*np.exp(-t*3.4)*np.minimum(1,t*300)
m=lambda n:440*2**((n-69)/12)
CH=[([57,60,64,67],33),([53,57,60,64],29),([48,55,59,64],36),([55,59,62,66],31)]*2
for b,(ch,ro) in enumerate(CH):
    s=b*4; add(s,pad([m(x) for x in ch],4),.30); add(s,sub(m(ro),1.6),.36); add(s+2.5,sub(m(ro),1.2),.30)
    add(s,kick(),.95); add(s+1.75 if b%2 else s+1.5,kick(),.6); add(s+2,snare(),.62)
    if b%4==3: add(s+3.5,snare(),.25); add(s+3.75,snare(),.34)
    for k in range(8): add(s+k*.5,hat(.05 if k%4!=3 else .13),.55 if k%2==0 else .8,.25)
    for k in (.25,3.25): add(s+k,hat(.03),.4,-.3)
    for k,x in enumerate([ch[2]+12,ch[3]+12,ch[1]+12,ch[2]+12] if b%2==0 else [ch[3]+12,ch[2]+12,ch[0]+12,None]):
        if x: 
            for e,g in ((0,.17),(.75,.07),(1.5,.03)): add(s+[0,.75,1.5,2.75][k]+e,pluck(m(x)),g,.45*(-1)**k)
for A in(L,R): A[:SR*3]+=A[N:N+SR*3]
S=np.stack([L[:N],R[:N]],1); S=np.tanh(S/np.abs(S).max()*1.5)*.8
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','128k',sys.argv[1]],input=S.astype(np.float32).tobytes())
