"""Rio's own song, from numbers (free, no samples): python3 song.py -> public/n3d/live/rio/*.mp3. 102 a minute, 32 counts (18.8 s), F minor funk, warm. r-soft plays from the start of the game (soft and bouncy);
one layer for every part of the body he wakes up: r-drum knees, r-bass hips, r-chord chest, r-clap shoulders, r-mel head, r-top the dance. Instruments: tools/n3d/iso/stems.py. Single sounds: k-*."""
import numpy as np,os,re
H=os.path.dirname(os.path.abspath(__file__)); src=open(H+'/../iso/stems.py').read(); exec(compile(src[:src.index('# ---------- WAVE')].replace("os.path.abspath(__file__)","'"+H+"/../iso/stems.py'"),'stems','exec')); OUT=H+'/../../../public/n3d/live/rio/'
B=102; N=32; P={k:Track(B,N,i) for i,k in enumerate(('soft','drum','bass','chord','clap','mel','top'))}; C=60/B; sw=.045
def ep(fs,d=1.4,k=2.6): t=T(d); o=0
def rhodes(f,d=1.3): t=T(d); return (np.sin(2*np.pi*f*t+1.1*np.exp(-t*5)*np.sin(2*np.pi*f*t))+.25*np.sin(2*np.pi*f*14*t)*np.exp(-t*22))*np.exp(-t*2.4)*np.minimum(1,t*200)*np.minimum(1,(d-t)*12)
def pluck(f,d=.5): t=T(d); return sum(np.sin(2*np.pi*f*h*t)/h*np.exp(-t*(5+3*h)) for h in range(1,6))*np.minimum(1,t*500)*np.minimum(1,(d-t)*20)
def wood(f=880): t=T(.09); return np.sin(2*np.pi*f*t)*np.exp(-t*60)+.4*np.sin(2*np.pi*f*2.7*t)*np.exp(-t*90)
def guiro(): t=T(.12); n=rg.standard_normal(len(t)); return np.diff(n,prepend=0)*(np.sin(2*np.pi*38*t)>0)*np.exp(-t*9)*.18
Fm=[65,68,72,75]; Bb=[65,70,73,77]; Db=[65,68,73,77]; Eb=[67,70,75,79]; CH=[Fm,Fm,Bb,Eb,Fm,Db,Bb,Eb]; RO=[41,41,46,39,41,37,46,39]
for b in range(8):
    s=b*4; ch,ro=CH[b],RO[b]
    for n in ch: P['soft'].add(s,rhodes(m(n),2.0),.10,.2); P['soft'].add(s+2.5+sw,rhodes(m(n),1.0),.075,-.2)
    P['soft'].add(s,sub(m(ro),1.5*C),.20); P['soft'].add(s+2.5,sub(m(ro),.9*C),.16)
    for c in range(4):
        P['soft'].add(s+c+.5+sw,hat(.05),1.5,.3); P['soft'].add(s+c,hat(.025),1.5,-.3); P['soft'].add(s+c,wood(620 if c%2 else 930),.13 if c%2==0 else .09,-.15)
        if c%2==0: P['soft'].add(s+c,kick(.3,.3),.30)
    # UP: a small lift into every even count, so the body feels where up is
    for c in (0,2): 
        t=T(.28); P['soft'].add(s+c-.48,np.sin(2*np.pi*(260*t+520*t*t))*np.minimum(1,t*6)*np.minimum(1,(.28-t)*40)*.10,.8)
    for at,g in ((0,1),(1.5+sw,.5),(2,.9),(2.75+sw,.45 if b%2 else 0),(3.5+sw,.5 if b%4==3 else 0)): 
        if g: P['drum'].add(s+at,kick(.38),.78*g)
    P['drum'].add(s+1,snare(.25),.28); P['drum'].add(s+3,snare(.25),.30)
    for at,n,g,d in ((0,ro,1,.30),(.75+sw,ro+12,.55,.12),(1.5+sw,ro,.75,.18),(2,ro+7,.7,.2),(2.5+sw,ro+10,.7,.14),(3,ro+12,.75,.18),(3.5+sw,ro+(7 if b%2==0 else -2),.8,.2)): P['bass'].add(s+at,fbass(m(n),d*1.5),.46*g)
    for at,g in ((.5+sw,1),(1.25,.5),(2.5+sw,1),(3.25,.6)): P['chord'].add(s+at,stab([m(n) for n in ch],.22 if g<1 else .30),.36*g,.25)
    for c in (1,3): P['clap'].add(s+c,clap(),.85)
    if b%2: P['clap'].add(s+3.75+sw,clap(),.35)
    for c in range(8): P['clap'].add(s+c*.5+(sw if c%2 else 0),hat(.04 if c%2==0 else .09),1.9,.3)
MEL=[(0,77,.9),(.75,75,.5),(1.5,72,.8),(2.5,75,.7),(3.25,77,.6),(4,80,1),(5.5,77,.7),(6.25,75,.6),(7,72,.8)]
for r in range(4):
    for at,n,g in MEL: q=n+(0 if r%2==0 else (-2 if at>4 else 0)); P['mel'].add(r*8+at+(sw if (at*2)%2 else 0),mix(pluck(m(q)),.35*bell(m(q+12),.7,5)),.23*g,.15 if r%2 else -.15)
for b in range(8):
    for i in range(8): n=(CH[b]*2)[(i*3)%4]+12*(1+(i%3==2)); P['top'].add(b*4+i*.5+(sw if i%2 else 0),bell(m(n),.5,7),.085,(-1)**i*.5)
    for c in range(4): P['top'].add(b*4+c+.5+sw,hat(.16),1.5,-.2)
    P['top'].add(b*4+3.5,guiro(),.5)
GAIN=dict(soft=.55,drum=.52,bass=.50,chord=.42,clap=.42,mel=.46,top=.42)
for k,t in P.items(): S=t.loop(); S=S/np.abs(S).max(); save('r-'+k,np.tanh(S*1.25)*GAIN[k],'96k')
def one(n,*L):
    b=np.zeros(int(2.2*SR)); 
    for at,x,g in L: i=int(at*SR); b[i:i+len(x)]+=x[:len(b)-i]*g
    e=np.where(np.abs(b)>.002)[0][-1]; save(n,np.tanh(b[:e]*1.1)*.7,'80k')
one('k-knees',(0,kick(.35),.9),(0,pluck(m(65)),.3)); one('k-hips',(0,fbass(m(53),.3),.7),(.0,pluck(m(65)),.25)); one('k-chest',(0,stab([m(n) for n in (65,68,72,77)],.34),.8)); one('k-shoulders',(0,clap(),.8),(0,pluck(m(77)),.25)); one('k-head',(0,bell(m(84),.8,4),.6))
one('k-good',(0,bell(m(77),.9),.5),(.09,bell(m(80),.9),.5),(.18,bell(m(84),1.2),.6)); one('k-tick',(0,wood(980),.5)); one('k-swap',(0,guiro(),1.2),(.10,bell(m(89),.6,6),.35)); one('k-big',(0,kick(.5),.9),(0,stab([m(n) for n in (65,68,72,75,80)],.6),.7),(.05,bell(m(84),1.6,2.2),.4),(.2,bell(m(89),1.6,2.2),.4),(.35,bell(m(92),1.7,2.2),.4))
