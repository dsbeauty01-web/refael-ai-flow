import soundfile as sf,json,subprocess,glob,librosa,numpy as np
from kokoro_onnx import Kokoro
k=Kokoro('k.onnx','voices.bin'); L=dict(hello="Hi! I'm Nova. I can see you!",hello2="Hi! I'm Nova. Come and dance with me!",arms="Move your arms. I'll follow you.",music="Here comes the music! Dance with me. When I say freeze, don't move.",freeze="Freeze!",held="Yes! You held it!",moved="Oh! You moved. Next time!",go="And dance!",low="Go low!",swing="Now, swing!",sky="To the sky!",end="Whoa, I loved that. Come back and dance with me!")
rb=glob.glob('Rhubarb*/rhubarb')[0]; O={}
for n,t in L.items():
    a,sr=k.create(t,voice='af_heart',speed=1.04 if len(t)>12 else 1.0,lang='en-us'); a=librosa.effects.pitch_shift(a.astype(np.float32),sr=sr,n_steps=1.6); a,_=librosa.effects.trim(a,top_db=38); a=np.concatenate([a,np.zeros(int(sr*.12),np.float32)]); a*=.89/abs(a).max(); sf.write(n+'.wav',a,sr); open('t.txt','w').write(t)
    j=json.loads(subprocess.run([rb,'-f','json','-d','t.txt','--extendedShapes','GHX',n+'.wav'],capture_output=True,text=True).stdout); O[n]=dict(t=t,d=round(len(a)/sr,2),m=[[round(c['start'],2),c['value']] for c in j['mouthCues']]); print(n,O[n]['d'],''.join(c[1] for c in O[n]['m']))
    subprocess.run(['ffmpeg','-y','-v','error','-i',n+'.wav','-ac','1','-b:a','80k',n+'.mp3'])
json.dump(O,open('lines.json','w'))
