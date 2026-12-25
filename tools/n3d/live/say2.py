import soundfile as sf,json,subprocess,glob,librosa,numpy as np,sys
from kokoro_onnx import Kokoro
k=Kokoro('k.onnx','voices.bin'); L=dict(r_high="WHOA, your arms went so high!",r_low="Ooh, you went so low!",r_lean="I saw that lean. So smooth!",r_fast="BOOM! So much energy!",r_calm="Mhm, nice and slow. I like it.",r_none="Come closer! I want to see you move.",a_you="Your turn! Show me a move.",a_got="Ohh, I got it. Watch!",a_again="Okay okay! Give me a new one.",a_watch="Watch me first, then you!",a_end="YESSS! We made that up together!",g_hi="Hi! I'm Nova. I'm right here if you need me.",g_tap="Oh! Hey, that tickles!")
rb=glob.glob('Rhubarb*/rhubarb')[0]; O=json.load(open('../public/n3d/puppet/lines.json'))
for n,t in L.items():
    a,sr=k.create(t,voice='af_heart',speed=1.04 if len(t)>12 else 1.0,lang='en-us'); a=librosa.effects.pitch_shift(a.astype(np.float32),sr=sr,n_steps=1.6); a,_=librosa.effects.trim(a,top_db=38); a=np.concatenate([a,np.zeros(int(sr*.12),np.float32)]); a*=.89/abs(a).max(); sf.write(n+'.wav',a,sr); open('t.txt','w').write(t)
    j=json.loads(subprocess.run([rb,'-f','json','-d','t.txt','--extendedShapes','GHX',n+'.wav'],capture_output=True,text=True).stdout); O[n]=dict(t=t,d=round(len(a)/sr,2),m=[[round(c['start'],2),c['value']] for c in j['mouthCues']]); print(n,O[n]['d'],''.join(c[1] for c in O[n]['m']))
    subprocess.run(['ffmpeg','-y','-v','error','-i',n+'.wav','-ac','1','-b:a','80k',n+'.mp3'])
json.dump(O,open('lines.json','w'))
