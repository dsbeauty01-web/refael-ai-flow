# the list of his moves (run by pack.py). Films: pr = pre-upgroove.mp4; ja jb jc jd = nova-joined-small.mp4 from 30.1, 44, 60.05, 72.6 s (the owner's old Up Groove film, put on the avatar with Kling); hype, active, A..E = his later takes.
p=lows('pr'); j=lows('jd'); a=lows('ja',.02,6)
# ---- the lesson: every part comes from the film in which he teaches it
pulse('knees','pr',p[9:14],loop=True)          # hands on the hips, only the knees work
beats('hips','jb',[(3.5,1),(4.0,2),(4.5,3),(5.03,4),(6.0,5.6),(6.63,6.65),(7.47,8.0)],.5,8,loop=True)      # hips pump to one side, then to the other
beats('chest','jb',[(8.63,1),(9.07,1.85),(9.57,2.75),(10.33,4.1),(11.05,5.35),(11.87,6.8)],.3,8,loop=True)   # chest up on the beat, he points at it
beats('shoulders','jc',[(1.83,1),(2.47,2),(3.07,3),(3.57,4),(4.17,5),(4.73,6),(5.33,7),(5.9,8)],.5,8,loop=True,nf=20)   # left shoulder four times, right shoulder four times
beats('head','jc',[(7.27,1),(8.53,3),(9.77,5),(10.93,7)],0,8,loop=True,nf=12)                                 # the nod, he looks to the side
# ---- the dance: eight counts each, nothing twice
pulse('up','pr',p[8:14]); pulse('side','jd',j[0:6]); pulse('big','pr',p[12:18]); pulse('fast','jd',list(j[7:15]),1)
h=[1.42,2.04,2.65,3.20,3.71,4.25,4.79,5.37,5.96,6.5,7.08,7.67,8.25,8.83,9.38,9.95]
beats('hypeA','hype',[(t,i-1+.5) for i,t in enumerate(h)],-1,8); beats('hypeB','hype',[(t,i-1+.5) for i,t in enumerate(h)],7,8)
import os
hv=lambda n:os.path.exists(W+'mo/'+n+'.her.npz')
if hv('D1'): d=lows('D1',.006,8); print('D1',d.round(2))
if hv('D1'): pulse('step','D1',[.92,1.54,2.12,2.67,3.21,3.83,4.54,5.17,5.83],1)
if hv('E1'): pulse('arms','E1',[1.12,1.67,2.17,2.67,3.25,3.88,4.46,5.0,5.62,6.17],1)
if hv('E1'): beats('arms2','E1',[(4.46,0),(5.0,1),(5.62,2),(6.17,3),(7.45,5),(8.12,6),(9.35,8)],0,8)      # the same take goes on, his arms open
if hv('B1'): pulse('wide','B1',[2.25,2.92,3.5,4.0,4.5,5.0,5.54,6.12],1)
time('talk','pr',4.45,8.1); 
if hv('C2'): time('calm','C2',.4,9.6)
