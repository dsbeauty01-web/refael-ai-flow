import sys,json; sys.path.insert(0,'/dev/shm/friends/voice/py'); import numpy as np, soundfile as sf, subprocess
V='/dev/shm/friends/voice/voice-bobo/'; L=json.load(open(V+'lines.json')); O=[]; t=.7; A=[np.zeros(int(.7*24000))]; acts=['hello','hop',None,'dance']; looks=[0,0,0,0]
for i,n in enumerate(L):
    subprocess.run(['ffmpeg','-y','-v','error','-i',V+n+'.mp3','-ar','24000','-ac','1','w.wav']); a,_=sf.read('w.wav'); h=800; e=[float(np.sqrt(np.mean(a[k:k+h]**2))) for k in range(0,len(a),h)]; m=np.percentile(e,92); O.append(dict(at=round(t,3),text=L[n]['t'],d=len(a)/24000,cues=L[n]['m'],env=[round(min(1,x/m),2) for x in e],act=acts[i])); A+= [a,np.zeros(int(.55*24000))]; t+=len(a)/24000+.55
A.append(np.zeros(int(.9*24000))); a=np.concatenate(A); sf.write('talk.wav',a,24000); json.dump(dict(lines=O,len=len(a)/24000),open('talk.json','w')); print(len(a)/24000)
