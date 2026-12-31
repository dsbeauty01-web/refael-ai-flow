"""Rio's free voice (Kokoro am_puck, a little higher) with mouth shapes (Rhubarb): python3 voice.py  (needs kokoro-onnx, the two model files and rhubarb in $V)  lines.json -> public/n3d/live/rio/voice/*.mp3 + lines.json
word times (k) come from Kokoro's own lengths being read back by a small free listener (faster-whisper), so a picture can lie on a word."""
import json,os,subprocess,sys,numpy as np,soundfile as sf
V=os.environ.get('V','/home/claude/rio/voice'); H=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(H,'../../../public/n3d/live/rio/voice/'); from kokoro_onnx import Kokoro; from faster_whisper import WhisperModel
K=Kokoro(V+'/kokoro-v1.0.int8.onnx',V+'/voices-v1.0.bin'); W=WhisperModel('base.en',compute_type='int8'); L=json.load(open(H+'/lines.json')); f=OUT+'lines.json'; O=json.load(open(f)) if os.path.exists(f) else {}; rb=V+'/rb/Rhubarb-Lip-Sync-1.13.0-Linux/rhubarb'; PIT=1.075; SPD={'default':1.10,'hi':1.05,'nobody':1.05}
for n in list(O):
    if n not in L: O.pop(n); os.path.exists(OUT+n+'.mp3') and os.remove(OUT+n+'.mp3')
for n,t in L.items():
    if n in O and O[n]['t']==t: continue
    a,sr=K.create(t,voice='am_puck',speed=SPD.get(n,SPD['default'])/PIT,lang='en-us'); sf.write('/tmp/r0.wav',a,sr); subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/r0.wav','-af',f'asetrate={int(sr*PIT)},aresample={sr},highpass=f=70,treble=g=2:f=5000','/tmp/r1.wav'],check=True); a,sr=sf.read('/tmp/r1.wav'); w=np.where(np.abs(a)>.012)[0]; a=a[max(0,w[0]-int(.02*sr)):w[-1]+int(.14*sr)]
    r=np.sqrt(np.mean(a[np.abs(a)>.02]**2)); a=np.tanh(a*.18/r*1.05)/1.05; a=np.concatenate([a,np.zeros(int(sr*.06))]); sf.write('/tmp/r.wav',a,sr); open('/tmp/r.txt','w').write(t); c=subprocess.run([rb,'-f','json','-d','/tmp/r.txt','--extendedShapes','GHX','/tmp/r.wav'],capture_output=True,text=True).stdout
    b=np.interp(np.arange(0,len(a)/sr,1/16000),np.arange(len(a))/sr,a).astype(np.float32); ws=[x for s in W.transcribe(b,word_timestamps=True,initial_prompt=t)[0] for x in s.words]; k={}
    for x in ws: q=''.join(ch for ch in x.word.lower() if ch.isalpha()); q and k.setdefault(q,round(x.start,2))
    O[n]=dict(t=t,d=round(len(a)/sr,2),k=k,m=[[round(x['start'],2),x['value']] for x in json.loads(c)['mouthCues']]); subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/r.wav','-ac','1','-b:a','72k',OUT+n+'.mp3'],check=True); json.dump(O,open(f,'w')); print(n,O[n]['d'],' '.join(x.word for x in ws)[:90],flush=True)
print(len(O),'lines',round(sum(o['d'] for o in O.values()),1),'s')
