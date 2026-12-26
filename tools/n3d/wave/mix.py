# sound for a filmed run from its LOG: mix.py raw.mp4 out.mp4 live_folder
import json,sys,subprocess,numpy as np
raw,out,D=sys.argv[1:4]; SR=22050; log=json.load(open(raw+'.log.json')); dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',raw])); a=np.zeros(int((dur+1)*SR),np.float32)
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def tone(f,d,k):
    t=np.arange(int(SR*d))/SR; b=np.zeros_like(t)
    for q,at in f: b+=np.where(t>at,np.sin(2*np.pi*q*(t-at))*np.exp(-(t-at)*k)*.22,0)
    return b.astype(np.float32)
C={'win':tone([(659,0),(784,.09),(988,.18),(1318,.27)],1.3,5),'fin':rd(D+'/fin.mp3')}; song=rd(D+'/../puppet/song.mp3'); on=None
def add(t,b,g):
    i=int(t*SR); b=b[:max(0,len(a)-i)]; a[i:i+len(b)]+=b*g
for t,n,*g in log:
    if n=='song+': on=(t,g[0])
    elif n=='song-':
        L=t-on[0]; k=(on[1]+np.arange(int(L*SR))/SR-2)%16+2; s=song[np.minimum((k*SR).astype(int),len(song)-1)].copy(); s[-600:]*=np.linspace(1,0,600); add(on[0],s,.55)
    else:
        if n not in C: C[n]=rd(f'{D}/voice/{n}.mp3')
        add(t,C[n],g[0])
subprocess.run(['ffmpeg','-y','-v','error','-i',raw,'-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',out],input=np.tanh(a*.9).tobytes())
