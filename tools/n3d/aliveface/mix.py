# sound of film.cjs, laid from the page's own log (window.LOG: [second, name, volume], "song+" starts a song, "song-" ends it, ["..","stem",name,volume] opens a layer). python3 mix.py DIR OUT.mp4
import json,sys,os,glob,subprocess,numpy as np
D,OUT=sys.argv[1:3]; SR=44100; R=json.load(open(D+'/r.json')); H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../public/n3d/live'); page=json.load(open(f"{H}/{R['page']}.json")); page=json.load(open(f"{H}/{page['as']}.json")) if 'as' in page else page
files={}
for d in ['.','voice-chat','iso','ends','ui','voice','voice-live','voice-up','freeze3','wave3','rio',R['voice'].strip('./')]:
    if d=='wave3' and 'wave' not in R['page'] and R['page']!='o-alive' and page.get('title','').find('wave')<0: continue
    for f in glob.glob(f'{H}/{d}/*.mp3'): files[os.path.basename(f)[:-4]]=f
C={}
try:
    for k,q in json.load(open(H+'/wave3/lines.json')).items():
        if isinstance(q,dict) and q.get('file') and 'wave' in json.dumps(page.get('title','')): files['w3_'+k]=os.path.normpath(H+'/wave3/'+q['file'])
except FileNotFoundError: pass
def load(n):
    if n not in C:
        f=files.get(n) or files.get(n.replace('w3_','')); C[n]=None if not f else np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32)
    return C[n]
log=R['log']; end=max([e[0] for e in log]+[s[0]+s[1] for s in R['seg']])+8; N=int(end*SR); fx=np.zeros(N); mus=np.zeros(N); duck=np.ones(N); miss=set(); cur=None; segs=[]; st={}
def put(a,t,v):
    i=int(t*SR); a=a[:max(0,N-i)]; fx[i:i+len(a)]+=a*v
said=[(s[0]+R['dt'],s[1],s[2]) for s in R['say']]; sn={s[1] for s in said}|{s[1].replace('w3_','') for s in said}
for e in sorted(log,key=lambda e:e[0]):
    t,n=e[0],e[1]; v=e[2] if len(e)>2 and isinstance(e[2],(int,float)) else 1
    if n=='stem': st.setdefault(e[2],[]).append((t,e[3])); continue
    if n.endswith('+'):
        if cur: segs.append((*cur,t))
        cur=(n[:-1],t,v if n!='m-soft+' else 0); continue
    if n in('song-','song2-'):
        if cur: segs.append((*cur,t)); cur=None
        continue
    if n in sn: continue
    a=load(n)
    if a is None: miss.add(n); continue
    put(a,t,v)
for t,n,d in said:
    a=load(n)
    if a is None: miss.add('SAY '+n); continue
    put(a,t,1.1); duck[int(t*SR):int((t+d)*SR)]=.34
if cur: segs.append((*cur,end))
sg=(R.get('song') or {}).get('file')
def lay(a,t0,t1,off,g):
    i0,i1=int(t0*SR),min(N,int(t1*SR)); ix=(int(off*SR)+np.arange(i1-i0))%len(a); mus[i0:i1]+=a[ix]*(g[i0:i1] if hasattr(g,'__len__') else g)
for n,t0,off,t1 in segs:
    f=files.get(n)
    if n=='song' and sg: f=os.path.normpath(os.path.join(H,sg))
    if not f: miss.add('SONG '+n); continue
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32); off=off if isinstance(off,(int,float)) else 0; lay(a,t0,t1,off,.7)
    for s,l in st.items():
        b=load(s)
        if b is None: continue
        g=np.zeros(N)
        for q,v in sorted(l): g[int(q*SR):]=v
        lay(b,t0,t1,off,g*.7)
k=int(.1*SR); cs=np.cumsum(np.concatenate([np.full(k,duck[0]),duck,np.full(k,duck[-1])])); duck=((cs[2*k-1:]-np.concatenate([[0],cs[:-2*k]]))/(2*k))[:N]
o=np.concatenate([np.tanh((mus*duck+fx)[int(a*SR):int(a*SR)+int(d*SR)]) for a,d in R['seg']]).astype(np.float32); o.tofile(D+'/a.f32'); subprocess.run(['ffmpeg','-y','-v','error','-i',D+'/v.mp4','-f','f32le','-ar',str(SR),'-ac','1','-i',D+'/a.f32','-c:v','copy','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',OUT],check=True); print(OUT,'no file for',sorted(miss)[:12] or '-')
