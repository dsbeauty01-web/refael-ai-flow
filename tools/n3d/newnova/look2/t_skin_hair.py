MP=W+'/src/spring/spring/spring/char/spring/maps/'
def load(n,S): return np.asarray(Image.open(MP+n).convert('RGB').resize((S,S),Image.LANCZOS),float)/255
exec(open(HERE+'/t_face.py').read())
# ---- hands
atlas('hand',1024); s=Patch('armL',1024,1024); t2=Patch('armR',1024,1024); H=load('TEX_spring_hands_color.png',1024); H=H*TONE*np.array([1.0,.975,.94]); H=np.where((H.mean(2)<.18)[...,None],gf(H,(9,9,0))*1.2,H); hb=np.asarray(Image.open(MP+'TEX_spring_hands_bump.png').convert('L').resize((1024,1024)),float)/255
for q,n in((s,'armL'),(t2,'armR')): q.col=H[q.m]; q.rough[:]=.5; q.hgt=hb[q.m]*.0006
c1=s.maps(.7); c2=t2.maps(.7); half=(np.arange(1024)>=512)[None,:,None]; 
for k,i in(('c',0),('n',1),('o',2)): AT['hand'][k]=np.where(half,c1[i],c2[i])
for n in('armL','armR'): P[n]['uv2']=P[n]['uv']; P[n]['atlas']='hand'
exec(open(HERE+'/t_eye.py').read())
# ---- hair strands: repeats in both directions; colour change root to tip sits in the vertex colours
S=1024; rs=np.random.default_rng(8); xx=np.arange(S)
def st1(sig,seed): a=np.random.default_rng(seed).normal(size=S); a=gf(a,sig,mode='wrap'); return a/a.std()
field=lambda sig,seed,wob:(lambda a:np.stack([np.roll(a,int(round(wob*np.sin(2*np.pi*i/S+seed)+.4*wob*np.sin(4*np.pi*i/S+seed*2)))) for i in range(S)]))(st1(sig,seed))
F1,F2,F3,F4=field(22,1,14),field(7,2,18),field(2.2,3,20),field(.9,4,16); var=gf(rs.normal(size=(S,S)),(90,2.0),mode='wrap'); var/=var.std()
hgt=.50*F1+.55*F2+.45*F3+.22*F4+.2*var; hgt/=hgt.std(); lum=np.clip(.46+.13*(.35*F1+.6*F2+.7*F3+.45*F4+.45*var),0,1)
c=mix(np.broadcast_to(rgb(128,22,62),(S,S,3)),np.broadcast_to(rgb(214,68,120),(S,S,3)),ss(.10,.75,lum)); c=mix(c,np.broadcast_to(rgb(244,140,172),(S,S,3)),ss(.72,1.05,lum)*.75)
gy,gx=np.gradient(np.pad(hgt,4,mode='wrap')*1.15); gx=gx[4:-4,4:-4]; gy=gy[4:-4,4:-4]; n=np.dstack([-gx,gy,np.ones((S,S))]); n/=np.linalg.norm(n,axis=2,keepdims=True)
AT['hair']=dict(S=S,c=c,n=n*.5+.5,o=np.dstack([np.ones((S,S)),np.clip(.56-.03*F3-.03*F4+.04*F1,.42,.74),np.zeros((S,S))]))
for k,p in P.items():
    if p['mat']=='hair': p['uv2']=p['uv']; p['atlas']='hair'
