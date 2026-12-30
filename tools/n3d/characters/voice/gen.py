import sys,json,os,glob,subprocess; sys.path.insert(0,'/dev/shm/friends/voice/py')
import numpy as np, soundfile as sf; from kokoro_onnx import Kokoro
"""free voices for the friends: python3 gen.py who lines.json outdir"""
who,src,out=sys.argv[1:4]; V=dict(rio=('am_puck',1.06,1.045),bobo=('af_bella',1.10,1.20))[who]; os.makedirs(out,exist_ok=True); L=json.load(open(src)); K=Kokoro('kokoro-v1.0.int8.onnx','voices-v1.0.bin'); O=json.load(open(out+'/lines.json')) if os.path.exists(out+'/lines.json') else {}
rb='/dev/shm/friends/voice/Rhubarb-Lip-Sync-1.13.0-Linux/rhubarb'; T=f'/dev/shm/friends/tmp/{who}'; tx={}
for n,t in L.items():
    if n in O and O[n]['t']==t: continue
    if t in tx: O[n]=dict(O[tx[t]]); subprocess.run(['cp',f'{out}/{tx[t]}.mp3',f'{out}/{n}.mp3']); continue
    a,sr=K.create(t,voice=V[0],speed=V[1]/V[2],lang='en-us'); sf.write(T+'0.wav',a,sr); subprocess.run(['ffmpeg','-y','-v','error','-i',T+'0.wav','-af',f'asetrate={int(sr*V[2])},aresample={sr},atempo=1.0',T+'1.wav'],check=True); a,sr=sf.read(T+'1.wav'); w=np.where(np.abs(a)>.01)[0]; a=a[max(0,w[0]-int(.03*sr)):w[-1]+int(.12*sr)]; r=np.sqrt(np.mean(a[np.abs(a)>.02]**2)); a=np.tanh(a*.17/r*1.05)/1.05; a=np.concatenate([a,np.zeros(int(sr*.10))]); sf.write(T+'.wav',a,sr); open(T+'.txt','w').write(t)
    c=subprocess.run([rb,'-f','json','-d',T+'.txt','--extendedShapes','GHX',T+'.wav'],capture_output=True,text=True).stdout
    O[n]=dict(t=t,d=round(len(a)/sr,2),m=[[round(x['start'],2),x['value']] for x in json.loads(c)['mouthCues']]); tx[t]=n; subprocess.run(['ffmpeg','-y','-v','error','-i',T+'.wav','-ac','1','-b:a','64k',f'{out}/{n}.mp3'],check=True); json.dump(O,open(out+'/lines.json','w'))
json.dump(O,open(out+'/lines.json','w')); print(who,len(O),'lines')
