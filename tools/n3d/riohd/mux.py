"""the sound of a film, rebuilt from the page's own log: python3 mux.py film.mp4 (reads film.mp4.v.mp4 and film.mp4.log.json). Voice, single sounds, songs and their opened layers."""
import sys,json,subprocess,os,numpy as np
o=sys.argv[1]; L=json.load(open(o+'.log.json')); H=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(H,'../../../public/n3d/'); SR=44100; C={}
D=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o+'.v.mp4'],capture_output=True,text=True).stdout); N=int(D*SR); out=np.zeros((N+SR*8,2),np.float32); duck=np.ones(N+SR*8,np.float32)
def load(n):
    if n not in C:
        f=next((R+p+n+'.mp3' for p in('live/rio/voice/','live/riotalk/voice/','live/rio/','live/iso/','puppet/','live/') if os.path.exists(R+p+n+'.mp3')),None); C[n]=None if f is None else np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ar',str(SR),'-ac','2','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
        if f is None: print('no file for',n)
    return C[n]
voice=set(json.load(open(R+'live/rio/voice/lines.json')))|set(json.load(open(R+'live/riotalk/voice/lines.json'))); cuts=[e for e in L if e[1]=='cut']; # [n74] a talk film: [t,'cut',line] = he stopped there, [t,'kid',file.wav] = the pretend child's voice
 song=None; seg=[]; g={}
for e in L:
    t,n=e[0],e[1]
    if n=='stem': g.setdefault(e[2],[]).append((t,e[3])); continue
    if n=='base': g.setdefault('*',[]).append((t,e[2])); continue
    if n.endswith('+'): song=[t,n[:-1],e[2]]; continue
    if n=='song-':
        if song: seg.append(song+[t]); song=None
        continue
    if n=='cut': continue
    b=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',e[2],'-f','f32le','-ar',str(SR),'-ac','2','-'],capture_output=True).stdout,np.float32).reshape(-1,2) if n=='kid' else load(n)
    if b is None: continue
    if n=='kid': e=[t,n,1.]
    if n in voice and len(e)>3: b=b[int(e[3]*SR):] # he goes on from the sentence that was cut
    i=int(t*SR); k=min(len(b),len(out)-i); q=[c[0]-t for c in cuts if c[2]==n and 0<=c[0]-t<len(b)/SR]
    if q and n in voice: k=min(k,int((min(q)+.12)*SR)); b=b[:k].copy(); f=min(k,int(.12*SR)); b[k-f:k]*=np.linspace(1,0,f)[:,None]
    if k>0: out[i:i+k]+=b[:k]*e[2]
    if n in voice: a=max(0,i-1500); duck[a:i+k]=.34
if song: seg.append(song+[D])
from scipy.ndimage import uniform_filter1d
duck=uniform_filter1d(duck,6000)
def lay(n,t0,off,t1,gain):
    b=load(n)
    if b is None: return
    i0,i1=int(t0*SR),int(min(t1,D)*SR); ix=(int(off*SR)+np.arange(i1-i0))%len(b); out[i0:i1]+=b[ix]*gain[i0:i1,None]*duck[i0:i1,None]
def curve(L_,v0):
    c=np.full(len(out),v0,np.float32)
    for t,v in L_: c[int(t*SR):]=v
    return uniform_filter1d(c,9000)
for t0,n,off,t1 in seg:
    lay(n,t0,off,t1,curve(g.get('*',[]),1.)*.75)
    for s,l in g.items():
        if s!='*': lay(s,t0,off,t1,curve(l,0.)*.75)
x=out[:N]; pk=np.abs(x).max()+1e-9; x=np.tanh(x*1.05) if pk>.9 else x; subprocess.run(['ffmpeg','-v','error','-y','-i',o+'.v.mp4','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',o],input=x.tobytes(),check=True); print(o,round(D,1),'s peak',round(float(pk),2))
