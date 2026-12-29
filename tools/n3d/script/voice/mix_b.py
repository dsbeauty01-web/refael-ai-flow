import sys; sys.argv=['x','out','none']
src=open('pack.py').read(); exec(src.split("only = sys.argv[3:]")[0])
def words_of(n):
    a,_=sf.read(f'raw/{n}.wav'); r=np.sqrt(np.mean(a[np.abs(a)>.02]**2)); a=np.tanh(a*.17/r*1.05)/1.05; s=segs(a,4); P=[]
    for i,(x,y) in enumerate(s):
        x0=max(0,x-.03) if i==0 else max(s[i-1][1],x-.03); y1=min(y+.06,s[i+1][0] if i<3 else len(a)/SR); P.append((a[int(x0*SR):int(y1*SR)],vowel(a,x0,y1)-x0))
    return P
A,C=words_of('g_upA'),words_of('g_upC'); P=[C[0],A[1],C[2],A[3]]; b=P[0][1]+.02; at=[b+i*CT for i in range(4)]; a=place(P,at); a=np.concatenate([a,np.zeros(2400)]); sf.write('p.wav',a,SR); open('t.txt','w').write('Up, up, up, up!')
c=subprocess.run([rb,'-f','json','-d','t.txt','--extendedShapes','GHX','p.wav'],capture_output=True,text=True).stdout
O['g_upB']=dict(t='Up! Up! Up! Up!',d=round(len(a)/SR,2),m=[[round(q['start'],2),q['value']] for q in json.loads(c)['mouthCues']],k={f'w{i+1}':round(float(t),3) for i,t in enumerate(at)}); subprocess.run(['ffmpeg','-y','-v','error','-i','p.wav','-ac','1','-b:a','72k','out/g_upB.mp3']); json.dump(O,open(f,'w')); print(O['g_upB'])
