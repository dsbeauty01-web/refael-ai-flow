import time,re,os,sys,json,difflib; from tts import *; from lines import L; from faster_whisper import WhisperModel
os.makedirs('raw',exist_ok=True); W=WhisperModel('wh',device='cpu',compute_type='int8',cpu_threads=2); m=TTS('heartW.wav'); norm=lambda s: re.sub(r'[^a-z ]','',s.lower().replace('neighbours','neighbors')).split()
def mel(a):
    b=librosa.resample(a,orig_sr=24000,target_sr=12000); f,v,_=librosa.pyin(b,fmin=100,fmax=600,sr=12000,frame_length=1024); f=f[v]
    return (float(np.std(12*np.log2(f/np.median(f)))),float(np.median(f))) if len(f)>5 else (0,0)
only=sys.argv[1:]; log=json.load(open('log.json')) if os.path.exists('log.json') else {}
for n,t in L.items():
    if only and n not in only or not only and n in log: continue
    best=None
    for seed in range(5):
        q=time.time(); a=m.say(t,seed=seed*7+len(n),temp=.9 if seed<3 else .75,mx=260); a,_=librosa.effects.trim(a,top_db=36); d=len(a)/24000; w=len(t.split())
        sf.write('tmp.wav',a,24000); h=' '.join(s.text for s in W.transcribe(librosa.resample(a,orig_sr=24000,target_sr=16000),language='en',beam_size=3)[0]); r=difflib.SequenceMatcher(None,''.join(norm(t)),''.join(norm(h))).ratio(); rate=d/w
        ml,pt=mel(a); sc=min(r,.97)*2-max(0,rate-.46)*.8-max(0,.2-rate)*2+min(ml,5.5)*.09-abs(12*np.log2(max(pt,80)/228))*.08
        if best is None or sc>best[0]: best=(sc,seed,round(r,2),round(d,2),round(ml,1),round(pt),h.strip()); sf.write(f'raw/{n}.wav',a,24000)
        if seed>=1 and best[2]>.93 and best[4]>3.3 and 200<best[5]<262: break
    log[n]=best; json.dump(log,open('log.json','w')); print(n,best,round(time.time()-q,1),flush=True)
print('ALLDONE',flush=True)
