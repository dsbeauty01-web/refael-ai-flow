t0=time.time()
PUR,PUD,LIL=rgb(95,62,122),rgb(76,48,104),rgb(182,152,214); NAV=rgb(58,58,72); MUS=rgb(222,160,48); CREAM=rgb(243,236,228); PINK=rgb(205,62,122)
def twill(s,amp=.00016,per=.0017,f=1.):
    a=np.sin((s.r[:,0]+s.r[:,2]*1.0+.6*s.r[:,1])*2*np.pi/per)*np.sin((s.r[:,0]-s.r[:,2]*.8)*2*np.pi/(per*1.7)); s.hgt+=amp*a; n=fbm(s.r,90,3,5); f_=fbm(s.r,900,2,9); s.col=s.col*(1+f*(.05*a+.20*n+.16*f_))[:,None]
atlas('A',2048)
# ---- jacket
s=Patch('jacket',1500,1840); r=s.r; a=np.abs(r[:,0]); q=np.stack([a,r[:,1],r[:,2]],1); fr=r[:,1]<.012
rr=q-J['LeftArm']; sl=rr@ad; d3=rr-sl[:,None]*ad; low=np.cross(ad,[0,1,0]); low=low if low[2]<0 else -low; s2=(q-J['LeftForeArm'])@fd; sl=np.where(s2>0,.255+s2,np.minimum(sl,.255)); ang=np.arctan2(d3[:,1],d3@low); dp=np.linalg.norm(d3,axis=1); arm=(sl>.030)&((dp<.078)|(sl>.12)); body=~arm
s.col=np.tile(PUR,(len(r),1)); twill(s,f=1.0); s.rough[:]=.82
near=dp<.085; seam(s,sl-.030,dp*ang,near*1.,(-.0045,-.0085))
E0,E1,HEM=PP['E0'],PP['E1'],PP['HEM']; ed=a-(E0+E1*(r[:,2]-HEM))
f_=(body&fr)*1.; b_=(body&~fr)*1.; onb=body&fr&(a<.15)
seam(s,r[:,2]-(1.176+.16*(a-.05)),a,f_*(a<.140)*(1-ss(.018,.034,sl)),(.0045,.0085))
seam(s,r[:,2]-1.205,r[:,0],b_*(1-ss(.018,.034,sl)),(-.0045,-.0085))
seam(s,ed-.0125,r[:,2],f_*(ed<.03),(0,),depth=.0005)
seam(s,r[:,1]-.012,r[:,2],body*(a>.09)*(r[:,2]<1.19)*1.,(.004,))
seam(s,r[:,2]-HEM,r[:,0]*1.25+r[:,1],body*1.,(.0055,)); seam(s,sl-.3107,dp*ang,arm*(sl>.29)*1.,(-.0055,))
seam(s,(ang+1.75)*dp,sl,arm*1.,(.0042,-.0042)); seam(s,(ang-1.75)*dp,sl,arm*(sl>.03)*1.,(),depth=.0009)
seam(s,(ang-np.pi)*dp*(ang>0)+(ang+np.pi)*dp*(ang<=0),sl,((sl<.03)&(r[:,2]>1.2)&(dp<.09))*1.,(.0045,))
# slanted welt pocket
ps=s.p; wt_=np.arctan2(np.abs(ps[:,0]),-(ps[:,1]-.006))*.135; pd,pt=seg(np.stack([wt_,ps[:,2]],1),(.112,1.076),(.140,1.130)); pk=f_*(pd<.02); rim=np.abs(pd-.0062); s.hgt+=.0014*(1-ss(.0070,.0090,pd))*f_; s.hgt-=.0010*np.exp(-(pd/.0012)**2)*f_; s.col=s.col*(1-.35*np.exp(-(pd/.0011)**2)*f_)[:,None]
st=0*pk; # the stitched outline looked like scribble on the folds: left out
if 0:
    s.col=mix(s.col,rgb(226,214,238),st); s.hgt+=.0004*st
# star patch, her left shoulder
x_,y_=(ang+2.02)*dp,-(sl-.090); c_,s_=np.cos(.25),np.sin(.25); x_,y_=x_*c_-y_*s_,x_*s_+y_*c_; on=(r[:,0]>0)&arm&(sl<.16)&(np.abs(ang+2.02)<1.1); sd=np.where(on,stard(x_,y_,.0335),1.)
edge=1-ss(-.0004,.0004,sd-.0042); fill=1-ss(-.0004,.0004,sd+.0004); s.col=mix(s.col,rgb(248,240,228),edge); facet=np.sign(np.sin((np.arctan2(x_,y_))*5))*.07; s.col=mix(s.col,rgb(244,186,58)*(1+facet[:,None]+.12*fbm(np.c_[x_,y_,x_*0],700,2,3)[:,None]),fill)
s.hgt=s.hgt*(1-edge)+edge*.0018-.0006*np.exp(-((sd+.0004)/.0006)**2)*on; q_=dashes(sd-.0020,(np.arctan2(x_,y_))*.026,.0005,.0034)*on; s.col=mix(s.col,rgb(214,196,170),q_*.6); s.rough=np.where(edge>.5,.7,s.rough); s.sn=unit(s.sn*(1-.6*edge[:,None])+s.n*.6*edge[:,None])
put('A',s,0,0,['jacket']); print('jacket',round(time.time()-t0)); JPATCH=s
# ---- ribbed bands, collar, zip
def ribs(s,n,amp=.0009,col=PUD,ax=0,k=.42):
    c=np.cos(s.uv[:,ax]*2*np.pi*n); s.col=np.tile(col,(len(s.r),1))*(1-k*.5+k*.5*c)[:,None]*(1+.18*fbm(s.r,700,2,4))[:,None]; s.hgt+=amp*c+.00012*np.sin(s.uv[:,1-ax]*400); s.rough[:]=.88
s=Patch('hem',1500,96); ribs(s,150); put('A',s,0,1846,['hem'])
s=Patch('scuffL',740,92); ribs(s,56); put('A',s,0,1950,['scuffL','scuffR'])
s=Patch('collar',530,230); s.col=np.tile(PUR*.97,(len(s.r),1)); twill(s,f=1.); v_=s.uv[:,1]; 
al=s.uv[:,0]*.36; q_=dashes((v_-.68)*.085,al); s.col=mix(s.col,rgb(226,214,238),q_); s.hgt+=.0004*q_
for e0 in(.017,.983): q_=dashes((s.uv[:,0]-e0)*.36,v_*.08)*(v_>.35); s.col=mix(s.col,rgb(226,214,238),q_)
put('A',s,1508,0,['collar'])
s=Patch('zipL',530,46); t_=s.uv[:,0]*.30/.0042; tooth=ss(.18,.30,np.abs((t_%1)-.5)*1.); v_=s.uv[:,1]; mid=1-ss(.30,.36,np.abs(v_-.5)); alt=((np.floor(t_)%2)*2-1)*.0
s.col=mix(np.tile(rgb(60,34,96),(len(s.r),1)),np.tile(rgb(206,200,196),(len(s.r),1)),mid*(1-tooth*.85)); s.hgt+=.0012*mid*(1-tooth); s.metal=mid*(1-tooth)*.9; s.rough=np.where(mid>.5,.33,.8); put('A',s,1508,238,['zipL','zipR'])
# ---- lilac top: vertical knit ribs
s=Patch('top',530,560); th=np.arctan2(s.r[:,0],-(s.r[:,1]-.01)); c=np.cos(th*118); s.col=np.tile(LIL,(len(s.r),1)); row=np.sin(s.r[:,2]*2*np.pi/.0026); s.col=s.col*(.93+.085*c+.02*row*c+.10*fbm(s.r,60,2,2)+.12*fbm(s.r,900,2,8))[:,None]; s.hgt+=.00075*c+.0001*row; s.rough[:]=.9; put('A',s,1508,292,['top'],.8)
# ---- mustard bandana with a printed pattern
sv=P['scarf']['v']; cnt={}
for f in P['scarf']['f']:
    for i in range(len(f)): e=(min(f[i],f[(i+1)%len(f)]),max(f[i],f[(i+1)%len(f)])); cnt[e]=cnt.get(e,0)+1
bv=np.unique([i for e,k in cnt.items() if k==1 for i in e]); print('scarf edge points',len(bv))
bd=cKDTree(sv[bv]).query(sv)[0] if len(bv) else np.full(len(sv),.05)
s=Patch('scarf',530,1040,extra=bd[:,None]); U=np.stack([s.uv[:,0]*np.median(s.lu),s.uv[:,1]*np.median(s.lv),s.uv[:,0]*0],1); s.col=np.tile(MUS,(len(s.r),1))*(1+.16*fbm(U,120,3,1)+.14*fbm(U,1100,2,2)+.03*np.sin(U[:,0]*5200)*np.sin(U[:,1]*5200))[:,None]; b=s.e[:,0]
ink=np.zeros(len(U)); L=lambda d,w=.00055:1-ss(w*.6,w*1.4,np.abs(d)); cell=.030
for ox,oy,sc in((0,0,1.),(.5,.5,.8)):
    g=U[:,:2]/cell+[ox,oy]; ij=np.floor(g); f=(g-ij-.5)*cell/sc; h=vnoise(np.c_[ij*1.7+.5,ij[:,:1]*0+ox*9],77)*2*np.pi*1.0+ij[:,0]*2.4+ij[:,1]*1.3; c_,s_=np.cos(h),np.sin(h); x=f[:,0]*c_-f[:,1]*s_; y=f[:,0]*s_+f[:,1]*c_; x=x+9*np.maximum(y,0)**2*3; w=np.interp(y,[-.010,-.002,.006,.013],[1.,.95,.55,.12]); rr=np.hypot(x/w,y*np.where(y>0,.72,1.0)+.0)
    for k in(.0085,.0060,.0034): ink=np.maximum(ink,L(rr-k)*(np.hypot(x,y)<.015)*(.9 if k>.004 else 1))
    an=np.arctan2(y,x); ink=np.maximum(ink,(1-ss(.0005,.0010,np.hypot(rr-.0107,(((an*11/2/np.pi)%1)-.5)*.0055)))*(np.hypot(x,y)<.016))
g=U[:,:2]/.0098; f=(g-np.floor(g)-.5)*.0098; ink=np.maximum(ink,(1-ss(.0005,.0009,np.hypot(f[:,0],f[:,1])))*.55)
ink*=ss(.017,.019,b)
for k,w in((.0060,.0006),(.0088,.0004),(.0165,.0005)): ink=np.maximum(ink,L(b-k,w))
wv=.0127+.0018*np.sin((U[:,0]+U[:,1])*2*np.pi/.007); ink=np.maximum(ink,L(b-wv,.0005)); s.col=mix(s.col,rgb(250,226,150),ink*.62); s.hgt+=.00010*np.sin(U[:,0]*2*np.pi/.0014)*np.sin(U[:,1]*2*np.pi/.0014)-.0005*np.exp(-((b-.003)/.001)**2); s.rough[:]=.78; put('A',s,1508,860,['scarf']); print('scarf',round(time.time()-t0))
# ================= second sheet
import gc; del s,JPATCH; gc.collect(); atlas("B",2048)
s=Patch('joggers',1400,2040); r=s.r; a=np.abs(r[:,0]); uu=((s.uv[:,0]-np.where(s.uv[:,0]>.5,.505,.005))/.49); K_=66.; n1=fbm(r,70,3,1); n2=fbm(r,1300,2,2); s.col=np.tile(NAV,(len(r),1))*(1+.16*n1+.42*n2)[:,None]; s.hgt+=.00022*n2; s.rough[:]=.93
zb=np.round(r[:,2],2); circ=np.empty(len(r)); lut={z:np.median(s.lu[zb==z]) for z in np.unique(zb)}; zk=np.array(sorted(lut)); circ=np.interp(r[:,2],zk,gf(np.array([lut[z] for z in zk]),3))*.49; ds=(uu-19./K_)*circ; al=-r[:,2]
strp=1-ss(.0126,.0134,np.abs(ds)); s.col=mix(s.col,rgb(156,112,204)*(1+.10*n1+.25*n2)[:,None],strp); s.hgt+=.0009*strp; s.col=s.col*(1-.35*np.exp(-((np.abs(ds)-.0137)/.0009)**2))[:,None]
for o in(.0108,): q_=dashes(np.abs(ds)-o,al,.0005,.0045); s.col=mix(s.col,rgb(196,160,232),q_*.7)
fr=r[:,1]<.012; up=r[:,2]>.80
# slanted front pockets with double stitching
pts=[(.050,1.012),(.062,.985),(.082,.952),(.108,.925),(.148,.905)]; D_=np.full(len(r),1.);T_=np.zeros(len(r)); L0=0
for p0,p1 in zip(pts[:-1],pts[1:]):
    d,t=seg(np.stack([a,r[:,2]],1),p0,p1); k=d<D_; sg=np.sign((p1[0]-p0[0])*(r[:,2]-p0[1])-(p1[1]-p0[1])*(a-p0[0])); D_=np.where(k,d,D_); T_=np.where(k,L0+t,T_)*1.; S_=np.where(k,sg,S_) if L0 else sg; L0+=np.hypot(p1[0]-p0[0],p1[1]-p0[1])
sd=D_*S_; msk=(fr&up&(np.abs(ds)>.0137)&(uu<19./K_))*1.; seam(s,sd,T_,msk,(),depth=.0018,puck=False); s.hgt+=.0012*(1-ss(-.0005,.0005,sd))*msk*ss(.84,.90,r[:,2])
for o in(-.0045,-.0080): q_=dashes(sd-o,T_)*msk; s.col=mix(s.col,rgb(196,192,214),q_*.9); s.hgt+=.0004*q_
seam(s,r[:,0],r[:,2],(up)*1.,(.0042,) ,stc=rgb(70,72,112),depth=.0014); seam(s,(uu-57/K_)*circ,al,(r[:,2]<.83)*1.,(),depth=.0012)
put('B',s,0,0,['joggers']); print('joggers',round(time.time()-t0))
s=Patch('waist',630,110); ribs(s,72,.0010,NAV*.92,k=.35); v_=s.uv[:,1]; [exec('s.hgt-=.0007*np.exp(-((v_-k)/.035)**2); s.col*=(1-.25*np.exp(-((v_-k)/.03)**2))[:,None]') for k in(.35,.52,.68)]; put('B',s,1410,0,['waist'])
s=Patch('cuffL',630,120); ribs(s,50,.0010,NAV*.92,k=.45); put('B',s,1410,118,['cuffL','cuffR'])
# ---- sneakers
s=Patch('upperL',630,760); r=s.r; y,z,x=r[:,1],r[:,2],r[:,0]; ax=np.abs(x); v_=s.uv[:,1]; n1=fbm(r,120,3,3); grain=fbm(r,1500,2,4); s.col=np.tile(CREAM,(len(r),1))*(1+.05*n1+.04*grain)[:,None]; s.hgt+=.00012*grain; s.rough[:]=.50
inside=v_>17.5/20
SH=lambda d,m,st=True:(seam(s,d,y*1.0+z+x*.6,m*1.,(-.0028,) if st else (),stc=rgb(214,204,196),depth=.0011,w=.0009,puck=False,dark=.20))
heel=(y>.034+.25*(z-.09)); hd=y-(.034+.25*(z-.09)); hz=.112-z
hm=np.minimum(hd,hz); pk=ss(-.0004,.0004,hm)*(~inside); s.col=mix(s.col,rgb(208,98,140)*(1+.06*n1+.05*grain)[:,None],pk); s.hgt+=.0010*pk; SH(-hm,(~inside)&(z>.02))
tb=(y+.088)-.35*ax; td=-tb; SH(td,(z<.10)&(~inside)); s.hgt+=.0009*ss(-.0004,.0004,-td)*0
mg=z-(.0455-.10*(y+.13)*(y>-.13)*0); SH(mg,(y<-.055)&(~inside)); s.hgt-=.0008*ss(-.0004,.0004,mg)*(y<-.055)
ey=ax-(.0235+.05*np.clip(z-.06,0,1)); em=(z>.058)&(y<.0)&(~inside); SH(ey,em); s.hgt+=.0008*(ey<0)*em
sw=z-(.082+.35*(y+.03)); SH(sw,(ax>.026)&(y>-.075)&(y<.05)&(~inside)); s.hgt+=.0006*(sw<0)*(ax>.026)*(y>-.075)*(~inside)
SH(z-.124,(y>-.03)&(~inside))
for px_ in np.arange(-.016,.0161,.0064):                  # air holes on the toe
    for k,py_ in enumerate((-.128,-.1205,-.113)):
        d=np.hypot(x-px_-(.0032 if k%2 else 0),y-py_)*(z>.04)+(z<=.04); s.hgt-=.0013*(1-ss(.0007,.0013,d)); s.col*=(1-.6*(1-ss(.0007,.0012,d)))[:,None]
s.col=mix(s.col,np.tile(rgb(198,64,120),(len(r),1)),inside*1.); s.rough=np.where(inside,.9,s.rough); put('B',s,1410,246,['upperL','upperR'])
s=Patch('soleL',630,300); z=s.r[:,2]-.010*np.clip((-.120-s.r[:,1])/.05,0,1)**2; pk=1-ss(.0138,.0142,z); s.col=mix(np.tile(CREAM*.98,(len(z),1)),np.tile(rgb(202,88,132),(len(z),1)),pk)*(1+.05*fbm(s.r,150,2,1))[:,None]; al=s.uv[:,0]*.52; s.hgt+=.0005*np.sin(al*2*np.pi/.0045)*((z>.003)&(z<.0085)); q_=dashes(z-.0245,al,.0005,.005); s.col=mix(s.col,rgb(206,192,184),q_); s.hgt-=.0005*np.exp(-((z-.0245)/.001)**2); s.rough[:]=.6; put('B',s,1410,1014,['soleL','soleR'])
s=Patch('tongueL',200,260); s.col=np.tile(CREAM*.99,(len(s.r),1))*(1+.05*fbm(s.r,200,2,3))[:,None]; s.rough[:]=.6; put('B',s,1410,1322,['tongueL','tongueR'])
# ---- small flat things share plain swatches and two little weaves
B_=AT['B']; sw={}
def swatch(k,c,rough,metal,x,y,sz=60): B_['c'][y:y+sz,x:x+sz]=c; B_['o'][y:y+sz,x:x+sz]=[1,rough,metal]; sw[k]=((x+sz/2)/2048,1-(y+sz/2)/2048)
cols=dict(string=(rgb(38,40,74),.85,0),metal=(rgb(214,208,204),.28,.95),pinpink=(rgb(238,120,160),.35,0),gold=(rgb(246,186,60),.32,.25),dark=(rgb(26,14,16),.6,0),brow=(rgb(84,40,40),.75,0),teeth=(rgb(250,247,240),.18,0),gum=(rgb(196,84,88),.35,0),lace=(rgb(192,70,118),.8,0))
for i,(k,(c,ro,me)) in enumerate(cols.items()): swatch(k,c,ro,me,1620+(i%6)*66,1322+(i//6)*66)
yy,xx=np.mgrid[0:120,0:400]; 
def tile(x,y,h,w,c,hh,ro):
    B_['c'][y:y+h,x:x+w]=c; gy,gx=np.gradient(hh); n=np.dstack([-gx,gy,np.ones_like(gx)]); n/=np.linalg.norm(n,axis=2,keepdims=True); B_['n'][y:y+h,x:x+w]=n*.5+.5; B_['o'][y:y+h,x:x+w]=[1,ro,0]
br=np.abs(np.sin((xx/400*2*np.pi*10+yy/120*2*np.pi*1)))+np.abs(np.sin((xx/400*2*np.pi*10-yy/120*2*np.pi*1)))
which=(((xx/400*20+yy/120*2)%2)<1); c=np.where(which[...,None],rgb(228,64,120),rgb(70,190,186)); c=np.where((((xx/400*20-yy/120*2)%4)<1)[...,None],rgb(246,190,70),c)*(0.55+.28*br)[...,None]
tile(1620,1460,120,400,c,br*1.6,.85); tile(1410,1590,120,400,rgb(194,70,120)*(0.72+.18*br)[...,None],br*1.4,.85); tile(1410,1716,120,400,rgb(44,46,84)*(0.75+.2*br)[...,None],br*1.4,.85)
tx,ty=np.mgrid[0:200,0:600][::-1]; nn=np.random.default_rng(1).normal(size=(200,600)); nn=gf(nn,(6,2),mode='wrap'); nn/=nn.std(); c=MUS*(1+.10*nn)[...,None]; tile(1410,1842,200,600,c,nn*1.2,.75)
RG=dict(bracelet=(1620,1460,400,120),lace=(1410,1590,400,120),string=(1410,1716,400,120),scrunchie=(1410,1842,600,200))
for n,p in P.items():
    if 'uv2' in p: continue
    m=p['mat']
    if m in RG: x,y,w,h=RG[m]; u=p['uv'].copy(); per=np.array([1,1.]); f=0; q=[]; 
    if m in RG:
        st=0; out=np.empty_like(u)
        for q in p['f']:
            k=len(q); a_=u[st:st+k].copy(); a_=a_[:,::-1] if m!='scrunchie' else a_        # along the thread = long side of the tile
            if m=='scrunchie': a_=a_*[1,1]
            else: a_=a_/[.5 if m!='bracelet' else 1,1]*[.5,1] if False else a_
            a_-=np.floor(a_.min(0)+1e-9); sc=np.maximum(1,a_.max(0)); a_/=sc; out[st:st+k]=[(x+3)/2048,1-(y+h-3)/2048]+a_*[(w-6)/2048,(h-6)/2048]; st+=k
        p['uv2']=out; p['atlas']='B'
    elif m in sw: p['uv2']=np.tile(sw[m],(len(p['uv']),1)); p['atlas']='B'
print('cloth sheets',round(time.time()-t0))
