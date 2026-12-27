# raw wav -> even loudness, mp3, Rhubarb mouth shapes, ADDED to an existing lines.json (the other lines stay as they are). pack3.py <voice folder>
# Same steps as tools/n3d/voice/pack.py. Run in the work folder (raw/, lines.py, log.json from batch.py, Rhubarb*/).
import soundfile as sf,json,subprocess,glob,numpy as np,sys; from lines import L
D=sys.argv[1]; rb=glob.glob('Rhubarb*/rhubarb')[0]; f=D+'/lines.json'; O=json.load(open(f)); log=json.load(open('log.json'))
for n,t in L.items():
    a,sr=sf.read(f'raw/{n}.wav'); r=np.sqrt(np.mean(a[np.abs(a)>.02]**2)); a=np.tanh(a*.17/r*1.05)/1.05; a=np.concatenate([a,np.zeros(int(sr*.12))]); sf.write('p.wav',a,sr); open('t.txt','w').write(t)
    c=subprocess.run([rb,'-f','json','-d','t.txt','--extendedShapes','GHX','p.wav'],capture_output=True,text=True).stdout
    O[n]=dict(t=t,d=round(len(a)/sr,2),m=[[round(x['start'],2),x['value']] for x in json.loads(c)['mouthCues']]); subprocess.run(['ffmpeg','-y','-v','error','-i','p.wav','-ac','1','-b:a','72k',f'{D}/{n}.mp3'])
    print('READ BACK',n,'|',t,'|',log[n][6],'| match',log[n][2],'| pitch',log[n][5],'Hz |',O[n]['d'],'s')
json.dump(O,open(f,'w')); print(len(O),'lines in',f)
