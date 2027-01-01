import json,sys,os,glob,subprocess,numpy as np
R=json.load(open(sys.argv[1])); H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../public/n3d/live'); a=np.array(R['row']); F=60; t=a[:,0]; res=[]; sil=[]; cue=[]; gap=[]; OP=dict(X=0,A=0,B=.35,C=.6,D=1,E=.7,F=.3,G=0,H=.35); LJ={}
for s in R['say']:
    n=s[1].replace('w3_',''); d='wave3' if s[1].startswith('w3_') else R['voice'].strip('./'); f=next((x for x in [f'{H}/{d}/{n}.mp3',f'{H}/voice-chat/{n}.mp3',f'{H}/ends/{n}.mp3'] if os.path.exists(x)),None)
    if not f or s[2]<.8: continue
    w=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','6000','-'],capture_output=True).stdout,np.float32); m=len(w)//100; e=np.sqrt((w[:m*100].reshape(m,100)**2).mean(1)); e=np.convolve(e,np.hanning(7)/3,'same')
    T=s[0]+R['dt']; i=np.searchsorted(t,T-1e-3); o=a[i-15:i+m+15,1]
    if len(o)<m+30: continue
    c=[np.corrcoef(e,o[15+k:15+k+m])[0,1] for k in range(-14,15)]; k=int(np.argmax(c)); res.append((n,(k-14)/F,round(float(c[k]),2)))
    if d not in LJ: LJ[d]=json.load(open(f'{H}/{d}/lines.json')) if os.path.exists(f'{H}/{d}/lines.json') else {}
    M=(LJ[d].get(n) or {}).get('m')
    if M:   # against the sound letters of the recording: every open and every closed sound
        q=np.zeros(m)
        for (x,l),y in zip(M,[z[0] for z in M[1:]]+[s[2]]): q[int(x*F):int(y*F)]=OP.get(l,0)
        c=[np.corrcoef(q,o[15+k:15+k+m])[0,1] for k in range(-14,15)]; k=int(np.argmax(c)); cue.append(((k-14)/F,c[k]))
        for (x,l),y in zip(M,[z[0] for z in M[1:]]):
            if l=='X' and y-x>.3 and x>.1: gap.append(float(o[15+int((x+.15)*F):15+int((y-.08)*F)].min()))
    j=i+int(s[2]*F)+8; sil.append(float(a[j:j+12,1].max()) if j+12<len(a) else 0)
if '-v' in sys.argv: [print('  %-12s %+.3f s  fit %.2f'%r) for r in res]
g=[r[1] for r in res if r[2]>.35]; print(R['page'],'lines',len(res),'middle %+.3f s, from %+.3f to %+.3f; mouth still open .13 to .33 s after a line: %.2f'%(np.median(g),min(g),max(g),max(sil)))

k=[x[0] for x in cue]; print('   against the sound letters: middle %+.3f s, from %+.3f to %+.3f (fit %.2f), %d lines; pauses inside a line with closed lips: %d of %d'%(np.median(k),min(k),max(k),np.median([x[1] for x in cue]),len(k),sum(g<.12 for g in gap),len(gap)))
