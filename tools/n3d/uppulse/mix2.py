# sound for a filmed run, two songs: mix2.py raw.mp4 out.mp4 live_folder
import json,sys,subprocess,numpy as np
raw,out,D=sys.argv[1:4]; SR=24000; log=json.load(open(raw+'.log.json')); s0,s1=json.load(open(raw+'.segs.json'))[0]; J=json.load(open(D+'/uppulse.json')); a=np.zeros(int((s1+2)*SR),np.float32); mus=a.copy(); vo=a.copy()
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def tone(f,d,k):
    t=np.arange(int(SR*d))/SR; return sum(np.where(t>at,np.sin(2*np.pi*q*(t-at))*np.exp(-(t-at)*k)*.22,0) for q,at in f).astype(np.float32)
C={'win':tone([(659,0),(784,.09),(988,.18),(1318,.27)],1.3,5),'tick':tone([(830,0),(1660,0)],.16,38),'fin':rd(D+'/fin.mp3')}; on=None
def add(x,t,b,g): i=int(t*SR); b=b[:max(0,len(x)-i)]; x[i:i+len(b)]+=b*g
for t,n,*g in log:
    if n in('song+','song2+'): on=(t,g[0],J['song' if n=='song+' else 'song2'])
    elif n=='song-':
        s=rd(D+'/'+on[2]['file']); k=(on[1]+np.arange(int((t-on[0])*SR))/SR-on[2]['off'])%on[2]['len']+on[2]['off']; q=s[np.minimum((k*SR).astype(int),len(s)-1)].copy(); q[-2400:]*=np.linspace(1,0,2400); add(mus,on[0],q,.62)
    elif n in C: add(a,t,C[n],g[0])
    else: add(vo,t,rd(f'{D}/voice-up/{n}.mp3'),1.15)
e=np.convolve(np.abs(vo),np.ones(4800)/4800,'same'); mix=a+vo+mus*(1-.5*np.clip(e*14,0,1)); mix=mix[int(s0*SR):int(s1*SR)]
subprocess.run(['ffmpeg','-y','-v','error','-i',raw,'-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',out],input=np.tanh(mix*.9).astype(np.float32).tobytes())
