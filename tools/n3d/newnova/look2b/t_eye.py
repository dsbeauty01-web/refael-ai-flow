# ---- eyes: layered iris with fibres and a dark ring, shaded white, light spots
SE_=1024; E=load('TEX_spring_eyes_color.png',SE_); yy,xx=np.mgrid[0:SE_,0:SE_]; u,v=(xx+.5)/SE_,(yy+.5)/SE_
rw=np.hypot(u-.396,v-.398); vein=np.clip((rw-.09)/.20,0,1)[...,None]; EC=mix(np.broadcast_to(rgb(247,243,240),E.shape),np.broadcast_to(rgb(226,196,188),E.shape),vein[...,0]*.55)*(1-.12*vein)+0*E; red=np.clip(E[...,0]-E[...,1]-.10,0,.3)[...,None]; EC=EC*(1-red*[.15,.7,.7]*vein)
EC=mix(EC,np.broadcast_to(rgb(120,104,110),E.shape),np.exp(-((rw-.050)/.012)**2)*.55)                       # soft edge where white meets iris
ic=np.array([.857,.143]); ir=.136; q=np.hypot(u-ic[0],v-ic[1]); a=np.arctan2(v-ic[1],u-ic[0]); reg=(u>.68)&(v<.31); f=np.clip(q/ir,0,1); rs=np.random.default_rng(3)
def ring(n,sig,wob=0,sd=0): w=gf(np.random.default_rng(sd).normal(size=n),sig,mode='wrap'); w/=w.std(); return np.interp(((a+np.pi+wob*np.sin(f*9+sd))/(2*np.pi)*n)%n,np.arange(n+1),np.r_[w,w[0]])
fib=.55*ring(420,1.0,.03,1)+.6*ring(180,.9,.05,2)+.5*ring(64,1.0,.06,3); fib/=fib[reg].std(); low_=np.clip((v-ic[1])/ir,-1,1)
g=mix(np.broadcast_to(rgb(52,98,46),E.shape),np.broadcast_to(rgb(142,186,92),E.shape),np.clip(.46+.17*fib+.30*low_,0,1)); g=mix(g,np.broadcast_to(rgb(198,190,98),E.shape),np.clip(1-np.abs(f-.545+.018*fib)/.10,0,1)*.62); g=mix(g,np.broadcast_to(rgb(206,226,150),E.shape),np.clip(fib-1.0,0,1)*ss(.5,.62,f)*(1-ss(.8,.9,f))*.45)
g=mix(g,np.broadcast_to(rgb(20,42,30),E.shape),ss(.79,.985,f+.012*fib)*.93); g=mix(g,np.broadcast_to(rgb(7,8,10),E.shape),1-ss(.485,.515,f+.004*fib)); g=g*(1-.50*ss(.15,-.95,low_)*np.ones_like(f))[...,None]      # upper lid throws a shadow
sun=np.exp(-(((u-ic[0])/ir+.02)**2/.30+(low_-.66)**2/.030))*(f<.93)*(f>.5); g=g+sun[...,None]*rgb(120,140,60)*.42                      # light that falls through the clear front
EC=np.where(reg[...,None],g,EC); EC=np.where(((u>.79)&(u<.89)&(v>.36)&(v<.45))[...,None],rgb(6,7,9),EC); EC=np.where((rw<.046)[...,None],rgb(18,38,26),EC)
atlas('eye',SE_); AT['eye']['c']=EC; AT['eye']['o'][:]=[1,.10,0]
for n in('eyeL','eyeR'):
    P[n]['uv2']=P[n]['uv']; P[n]['atlas']='eye'
