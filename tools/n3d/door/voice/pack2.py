# pack.py for two folders: d_* -> voice-door, k_* -> voice-chat (same steps as tools/n3d/voice/pack.py: even loudness, mp3, Rhubarb mouth shapes)
import soundfile as sf,json,subprocess,glob,numpy as np,sys,os; from lines import L
R=sys.argv[1]; rb=glob.glob('Rhubarb*/rhubarb')[0]
for pre,D in (('d_',R+'/voice-door'),('k_',R+'/voice-chat')):
    os.makedirs(D,exist_ok=True); f=D+'/lines.json'; O=json.load(open(f)) if os.path.exists(f) else {}
    for n,t in L.items():
        if not n.startswith(pre) or not os.path.exists(f'raw/{n}.wav'): continue
        a,sr=sf.read(f'raw/{n}.wav'); r=np.sqrt(np.mean(a[np.abs(a)>.02]**2)); a=np.tanh(a*.17/r*1.05)/1.05; a=np.concatenate([a,np.zeros(int(sr*.12))]); sf.write('p.wav',a,sr); open('t.txt','w').write(t)
        c=subprocess.run([rb,'-f','json','-d','t.txt','--extendedShapes','GHX','p.wav'],capture_output=True,text=True).stdout
        O[n]=dict(t=t,d=round(len(a)/sr,2),m=[[round(x['start'],2),x['value']] for x in json.loads(c)['mouthCues']]); subprocess.run(['ffmpeg','-y','-v','error','-i','p.wav','-ac','1','-b:a','72k',f'{D}/{n}.mp3'])
    json.dump(O,open(f,'w')); print(D,len(O),'lines')
