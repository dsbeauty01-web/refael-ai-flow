# Wave game lines: Kokoro (local, free) + Rhubarb mouth shapes. Run in a folder with k.onnx, voices.bin, Rhubarb*/ ; argument = voice folder
import soundfile as sf,json,subprocess,glob,librosa,numpy as np,sys
from kokoro_onnx import Kokoro
D=sys.argv[1]; k=Kokoro('k.onnx','voices.bin'); rb=glob.glob('Rhubarb*/rhubarb')[0]; O=json.load(open(D+'/lines.json'))
L=dict(w_hi="Hey! I'm Nova. Let's learn the arm wave.",w_pick="Pick a side. Lift one arm!",w_side="Ooh, nice pick. This arm!",w_side0="Let's start with this arm.",
w_wrist="First, your wrist. Up, and down.",w_wrist2="Wrist!",w_elbow="Now the elbow. Let it float up.",w_elbow2="Elbow!",w_shoulder="And the shoulder. Up to your ear!",w_shoulder2="Shoulder!",
w_again="It's okay. Let's go back one step.",w_okay="It's okay. It comes with the music.",w_fur="Whoa! Your arm! It's furry!",w_fur2="Ohh, now you have two!",w_other="Now the other side.",
w_all="Now all together. Follow the light, hand to hand.",w_slow="One more, slower. Watch the light.",w_music="It's okay. It comes with the music.",w_go="Okay okay! Now with music.",w_fast="Last one, a little faster!",
w_bye="I felt that! Come back and wave with me.",w_you="Whoa! That's YOU!",w_move="Move your arms. It does what you do!",w_catch="Catch my wave!",w_send="Now send it back!",w_got="Ohh, I got it!",w_wait="It's waiting for you. Here it comes again.",w_end0="Come back, we'll catch it together.",w_back="Step back a little, so I can see your arms.")
if len(sys.argv)>2: L={k:v for k,v in L.items() if k in sys.argv[2:]}
for n,t in L.items():
    a,sr=k.create(t,voice='af_heart',speed=1.04 if len(t)>12 else 1.0,lang='en-us'); a=librosa.effects.pitch_shift(a.astype(np.float32),sr=sr,n_steps=1.6); a,_=librosa.effects.trim(a,top_db=38); a=np.concatenate([a,np.zeros(int(sr*.12),np.float32)]); a*=.89/abs(a).max(); sf.write(n+'.wav',a,sr); open('t.txt','w').write(t)
    j=json.loads(subprocess.run([rb,'-f','json','-d','t.txt','--extendedShapes','GHX',n+'.wav'],capture_output=True,text=True).stdout); O[n]=dict(t=t,d=round(len(a)/sr,2),m=[[round(c['start'],2),c['value']] for c in j['mouthCues']]); print(n,O[n]['d'])
    subprocess.run(['ffmpeg','-y','-v','error','-i',n+'.wav','-ac','1','-b:a','80k',D+'/'+n+'.mp3'])
json.dump(O,open(D+'/lines.json','w'))
