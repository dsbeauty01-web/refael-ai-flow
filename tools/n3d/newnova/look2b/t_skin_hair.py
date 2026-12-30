MP=W+'/src/spring/spring/spring/char/spring/maps/'
def load(n,S): return np.asarray(Image.open(MP+n).convert('RGB').resize((S,S),Image.LANCZOS),float)/255
# ---- face: Spring's painted skin, warmer, with freckles, rosy cheeks and pink scalp
atlas('skin',2048); s=Patch('head',2048,2048); base=load('TEX_spring_head_color.png',2048)[s.m]; sp=base.copy()
fm=np.array(P['head']['fm']); tri=[]; 
for i,q in enumerate(P['head']['f']): tri+=[fm[i]]*(len(q)-2)
ins=np.array(tri)[s.idx[s.m]]==1
TONE=rgb(243,190,154)/rgb(245,196,174); c=base*TONE*np.array([1.0,.975,.905]); r=s.r; x,y,z=r.T; ax=np.abs(x); front=y<-.02
EY=M['eyes']['Left']; cz=EY[2]-.041
bl=np.exp(-(((ax-.066)/.027)**2+((z-cz)/.020)**2))*front; c=mix(c,rgb(236,104,92),np.clip(bl*.29,0,1)); ns=np.exp(-((ax/.012)**2+((z-(cz+.006))/.009)**2))*(y<-.085); c=mix(c,rgb(236,120,102),ns*.30)
rng=np.random.default_rng(5); fk=np.zeros(len(r)); 
for _ in range(120):
    sg=rng.choice([-1,1]); fx=abs(rng.normal(.052,.022)); fz=cz+.006+rng.normal(0,.0085); 
    if fx>.105: continue
    rad=rng.uniform(.00040,.00092); d=np.hypot(x-sg*fx,z-fz); k=(d<.004)&front; fk[k]=np.maximum(fk[k],(1-ss(rad*.5,rad*1.5,d[k]))*rng.uniform(.35,.85))
c=mix(c,rgb(178,92,58),fk*.50)
lum=sp.mean(1); scal=(sp[:,0]<.80)&(sp[:,0]-sp[:,2]<.28)&(z>EY[2]-.03)&(~ins)&((z>EY[2]+.062)|(y>.0))&~(((s.uv[:,0]<.19)|(s.uv[:,0]>.81))&(s.uv[:,1]>.16)&(s.uv[:,1]<.40)); sm=np.zeros(s.m.shape); sm[s.m]=scal; sm=gf(sm,2.2)[s.m]; c=mix(c,rgb(158,36,84),np.clip(sm*1.1,0,1)*.93)
bz=EY[2]+.060; brow=(sp.mean(1)<.70)&(ax<.10)&(z>EY[2]+.036)&(z<EY[2]+.085)&front&(~scal); bm=np.zeros(s.m.shape); bm[s.m]=brow; bm=gf(bm,5)[s.m]; c=mix(c,rgb(247,200,166),np.clip(bm*1.8,0,1)*.9)   # the old painted brows are under the new ones
pu,pv=s.uv[:,0],1-s.uv[:,1]; lp=ss(.235,.33,sp[:,0]-sp[:,1])*(1-ss(.026,.031,np.abs(pu-.5)))*(1-ss(.012,.016,np.abs(pv-.6955))); lm=np.zeros(s.m.shape); lm[s.m]=lp; lm=gf(lm,1.6)[s.m]; print('lip',lp.sum(),(sp[:,0]-sp[:,1])[(np.abs(pu-.5)<.02)&(np.abs(pv-.6955)<.008)].mean()); c=mix(c,rgb(222,98,100),np.clip(lm,0,1)*.50)
c=np.where(ins[:,None],base*[.80,.62,.62],c); s.col=c; s.rough[:]=.46; s.rough=np.where(ins,.28,s.rough); bump=np.asarray(Image.open(MP+'TEX_spring_head_bump.png').convert('L').resize((2048,2048)),float)/255; s.hgt=bump[s.m]*.0004
put('skin',s,0,0,['head'],.6)
P['neck']['uv2']=np.tile([.5,.24],(len(P['neck']['uv']),1)); 
# plain skin swatch for neck and ankles, in an empty corner
A=AT['skin']; A['c'][4:60,4:60]=np.median(c[(~ins)&front&(z<EY[2]-.075)],0); A['o'][4:60,4:60]=[1,.48,0]
for n in('neck','ankleL','ankleR'): P[n]['uv2']=np.tile([32/2048,1-32/2048],(len(P[n]['uv']),1)); P[n]['atlas']='skin'
# ---- hands
atlas('hand',1024); s=Patch('armL',1024,1024); t2=Patch('armR',1024,1024); H=load('TEX_spring_hands_color.png',1024); H=H*TONE*np.array([1.0,.975,.905]); H=np.where((H.mean(2)<.18)[...,None],gf(H,(9,9,0))*1.2,H); hb=np.asarray(Image.open(MP+'TEX_spring_hands_bump.png').convert('L').resize((1024,1024)),float)/255
for q,n in((s,'armL'),(t2,'armR')): q.col=H[q.m]; q.rough[:]=.5; q.hgt=hb[q.m]*.0006
c1=s.maps(.7); c2=t2.maps(.7); half=(np.arange(1024)>=512)[None,:,None]; 
for k,i in(('c',0),('n',1),('o',2)): AT['hand'][k]=np.where(half,c1[i],c2[i])
for n in('armL','armR'): P[n]['uv2']=P[n]['uv']; P[n]['atlas']='hand'
# ---- eyes: brighter green, clean white, soft shadow under the lid, painted light spot
E=load('TEX_spring_eyes_color.png',1024); yy,xx=np.mgrid[0:1024,0:1024]; u,v=xx/1024,yy/1024; wh=E.mean(2,keepdims=True); W_=np.ones_like(E)*rgb(250,247,244); vein=np.clip((np.hypot(u-.396,v-.398)-.10)/.18,0,1)[...,None]; EC=W_*(1-.35*vein)+E*.35*vein
ic=np.array([.857,.143]); ir=.136; q=np.hypot(u-ic[0],v-ic[1]); a=np.arctan2(v-ic[1],u-ic[0]); reg=(u>.68)&(v<.31); f0=q/(ir*1.0); f=np.clip(f0,0,1); rs=np.random.default_rng(3); st=np.interp((a+np.pi)/(2*np.pi)*360,np.arange(361),gf(np.r_[rs.normal(size=360),0],1.0,mode='wrap')); st2=np.interp((a+np.pi)/(2*np.pi)*120,np.arange(121),gf(np.r_[rs.normal(size=120),0],.8,mode='wrap'))
low_=np.clip((v-ic[1])/ir,-1,1); g=mix(np.broadcast_to(rgb(38,88,40),E.shape),np.broadcast_to(rgb(128,178,80),E.shape),np.clip(.42+.45*low_+.30*st+.18*st2,0,1)); g=mix(g,np.broadcast_to(rgb(186,196,104),E.shape),np.clip(1-np.abs(f-.56)/.12,0,1)*.40); g=mix(g,np.broadcast_to(rgb(16,44,26),E.shape),ss(.78,.97,f)*.94); g=mix(g,np.broadcast_to(rgb(8,10,10),E.shape),1-ss(.50,.55,f)); g=mix(g,np.broadcast_to(rgb(250,247,244),E.shape),0*f0); EC=np.where(reg[...,None],g,EC)
EC=np.where(((u>.79)&(u<.89)&(v>.36)&(v<.45))[...,None],rgb(8,10,10),EC)
hole=(1-ss(.0445,.0500,np.hypot(u-.396,v-.398)))*(u<.68); EC=mix(EC,np.broadcast_to(rgb(16,40,24),E.shape),hole)
atlas('eye',1024); AT['eye']['c']=EC; AT['eye']['o'][:]=[1,.08,0]
for n in('eyeL','eyeR'): P[n]['uv2']=P[n]['uv']; P[n]['atlas']='eye'
# ---- hair strands: repeats in both directions; colour change root to tip sits in the vertex colours
S=1024; rs=np.random.default_rng(8); xx=np.arange(S)
def st1(sig,seed): a=np.random.default_rng(seed).normal(size=S); a=gf(a,sig,mode='wrap'); return a/a.std()
field=lambda sig,seed,wob:(lambda a:np.stack([np.roll(a,int(round(wob*np.sin(2*np.pi*i/S+seed)+.4*wob*np.sin(4*np.pi*i/S+seed*2)))) for i in range(S)]))(st1(sig,seed))
F1,F2,F3,F4=field(22,1,14),field(7,2,18),field(2.2,3,20),field(.9,4,16); var=gf(rs.normal(size=(S,S)),(90,2.0),mode='wrap'); var/=var.std()
hgt=.50*F1+.55*F2+.45*F3+.22*F4+.2*var; hgt/=hgt.std(); lum=np.clip(.46+.13*(.35*F1+.6*F2+.7*F3+.45*F4+.45*var),0,1)
c=mix(np.broadcast_to(rgb(140,38,72),(S,S,3)),np.broadcast_to(rgb(230,92,140),(S,S,3)),ss(.05,.85,lum)); c=mix(c,np.broadcast_to(rgb(255,190,214),(S,S,3)),ss(.55,1.0,lum)*.55)
gy,gx=np.gradient(np.pad(hgt,4,mode='wrap')*.8); gx=gx[4:-4,4:-4]; gy=gy[4:-4,4:-4]; n=np.dstack([-gx,gy,np.ones((S,S))]); n/=np.linalg.norm(n,axis=2,keepdims=True)
AT['hair']=dict(S=S,c=c,n=n*.5+.5,o=np.dstack([np.ones((S,S)),np.clip(.49-.03*F3-.03*F4+.04*F1,.34,.62),np.zeros((S,S))]))
for k,p in P.items():
    if p['mat']=='hair': p['uv2']=p['uv']; p['atlas']='hair'
