"""Bobo stage 2: paints his textures by numbers (vest, knit, shoes, fur strands, eyes) -> build/tex/bobo_*.png"""
import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import pickle; from bobo_layout import *
W='/dev/shm/friends'; M=pickle.load(open(W+'/build/bobo_model.pkl','rb')); P=M['parts']; exec(compile(open(HERE+'/lib_paint.py').read(),HERE+'/lib_paint.py','exec')); t0=time.time()
ORA,ORD,STC=rgb(206,96,44),rgb(176,76,34),rgb(236,160,90); WHI=rgb(240,234,230); MINT=rgb(122,196,166); PINK,YEL=rgb(218,96,142),rgb(240,198,82)
atlas('B',2048); sw={}
edge=lambda z:np.interp(z,[.50,.56,.64,.72,.80],[.098,.094,.082,.070,.062])
# vest: suede-like cloth, ribbed hem, stitched edges
s=Patch('vest',1240,1240); r=s.r; a=np.abs(r[:,0]); z=r[:,2]; fr=r[:,1]<0; s.col=np.tile(ORA,(len(r),1))*(1+.22*fbm(r,40,3,1)+.18*fbm(r,900,2,2)+.10*fbm(r,240,2,6))[:,None]; s.hgt+=.0006*fbm(r,700,2,3)+.0022*fbm(r*[1,1,.6],26,2,9); s.rough[:]=.88
phi=np.arctan2(r[:,0],-r[:,1]); rib=np.cos(phi*150/1.0*.62); hem=1-ss(.5470,.5478,z); s.col=mix(s.col,ORD*(.86+.18*rib)[:,None],hem); s.hgt=s.hgt*(1-hem)+hem*.0011*rib; seam(s,z-.5495,phi*.15,np.ones(len(r)),(.0050,),stc=STC,depth=.0012)
hd=np.linalg.norm(np.stack([r[:,1]-.012,(z-.745)*.92],1),axis=1)-.064; seam(s,hd-.0105,np.arctan2(z-.745,r[:,1])*.075,(a>.075)*1.,(0,),stc=STC,depth=.0006,puck=False); seam(s,z-(.700+.10*(a-.06)),r[:,0],(fr&(a>edge(z))&(z<.76))*1.,(.0040,),stc=STC,depth=.0010); seam(s,z-.735,r[:,0],(~fr)*1.,(-.0040,),stc=STC,depth=.0010); seam(s,a-edge(z)-.0165,z,fr*1.,(0,),stc=STC,depth=.0005,puck=False); seam(s,r[:,1]-.010,z,(a>.10)*(z<.69)*1.,(.0045,),stc=STC,depth=.0010)
put('B',s,0,0,['vest'])
for n,y in(('flapL',0),('flapR',150)):
    s=Patch(n,300,140); u,v=s.uv.T; W_,H_=np.median(s.lu),np.median(s.lv); s.col=np.tile(ORA*1.02,(len(u),1))*(1+.22*fbm(s.r,40,3,1)+.18*fbm(s.r,900,2,2))[:,None]; s.rough[:]=.88; e=np.minimum(np.minimum(u,1-u)*W_,np.minimum(v,1-v)*H_); q=dashes(e-.0042,np.where(np.minimum(u,1-u)*W_<np.minimum(v,1-v)*H_,v*H_,u*W_)); s.col=mix(s.col,STC,q); s.hgt+=.0004*q; d=np.hypot((u-.5)*W_,(v-.62)*H_); s.col=mix(s.col,rgb(214,170,80),1-ss(.0036,.0042,d)); s.hgt+=.0012*(1-ss(.003,.0045,d)); s.metal=(d<.004)*.6; s.rough=np.where(d<.004,.35,s.rough); put('B',s,1250,y,[n])
s=Patch('zipL',600,44); t_=s.uv[:,0]*.31/.0058; v_=s.uv[:,1]; tooth=ss(.20,.32,np.abs((t_%1)-.5)); mid=1-ss(.30,.38,np.abs(v_-.5)); s.col=mix(np.tile(ORD*.8,(len(t_),1)),np.tile(rgb(232,190,96),(len(t_),1)),mid)*(1-.68*mid*tooth)[:,None]; s.hgt+=.0013*mid*(1-tooth); s.metal=mid*(1-tooth)*.75; s.rough=np.where(mid>.5,.34,.8); put('B',s,1250,300,['zipL','zipR'])
s=Patch('button',360,360); x,y=(s.uv-.5).T*.05; rd=np.hypot(x,y); st=stard(x,y,.0150); s.col=np.tile(rgb(246,196,58),(len(x),1)); s.col=mix(s.col,rgb(255,232,150),1-ss(-.0004,.0004,st)); s.col*=(1-.5*np.exp(-(st/.0008)**2))[:,None]; s.hgt+=.0016*(1-ss(-.0006,.0006,st)); s.rough[:]=.30; s.metal[:]=.15; put('B',s,1560,0,['button'])
# leg warmers: knitted rows in pink and yellow
s=Patch('warmL',780,640); u,v=s.uv.T; r=s.r; zz=r[:,2]+.006*np.sin(np.arctan2(r[:,0]-.10,-r[:,1])+.4); t=(.292-zz)/.204; b=t*5.0; i=np.floor(b).astype(int); c=np.where((i%2==0)[:,None],PINK,YEL); e=np.abs(b-np.round(b)); nc=64; nr_=46; cu=u*nc; rv=v*nr_; k=np.abs(((cu%1)-.5)*2); yy=rv+.55*np.abs((cu%1)-.5)*2; row=np.abs((yy%1)-.5)*2; kn=np.sqrt(np.clip(1-row**2,0,1))*np.sqrt(np.clip(1-(k*.92)**4,0,1)); s.col=c*(.66+.42*kn)[:,None]*(1+.22*fbm(r,900,2,3)+.10*fbm(r,60,2,4))[:,None]; s.hgt+=.0026*kn+.0004*fbm(r,1100,2,7); s.rough[:]=.95; put('B',s,1250,370,['warmL','warmR'],.9)
# shoes: white leather, mint sole and patches
s=Patch('upperL',620,620); r=s.r; y,z,x=r[:,1],r[:,2],r[:,0]; ax=np.abs(x); inside=s.uv[:,1]>17.5/20; out=(~inside)*1.; grain=fbm(r,1500,2,4); s.col=np.tile(WHI,(len(r),1)); s.hgt+=.0001*grain; s.rough[:]=.5
def block(d,m,col=None,lift=.0010):
    k=ss(-.0004,.0004,d)*m
    if col is not None: s.col=mix(s.col,col,k)
    s.hgt+=lift*k; g=np.exp(-((d+.0004)/.0009)**2)*m; s.col*=(1-.36*g)[:,None]; q_=dashes(d-.0028,y+z+x*.6,.0004,.0042)*m; s.col=mix(s.col,rgb(206,200,196),q_*.7); s.hgt+=.0003*q_
block(np.minimum(y-(.020+.30*(z-.07)),.5-z),out,MINT); w_=np.interp(y,[-.06,-.02,.02],[0,.010,.004]); block(w_-np.abs(z-np.interp(y,[-.06,0,.03],[.052,.070,.066])-.004*np.sign(np.sin(y*240))),out*(ax>.022)*(y>-.06)*(y<.02),rgb(240,206,110),.0008); block(-(y+.092)+.30*ax,out*(z<.058+.10*ax),None); block((.0245+.10*np.clip(z-.075,0,1))-ax,out*(z>.056)*(y<.010),None)
s.col=s.col*(1+.05*fbm(r,120,3,3)+.05*grain)[:,None]; s.col=mix(s.col,np.tile(MINT*.7,(len(r),1)),inside*1.); put('B',s,0,1250,['upperL','upperR'])
s=Patch('soleL',620,160); z=s.r[:,2]; s.col=np.tile(MINT,(len(z),1))*(1+.06*fbm(s.r,150,2,1))[:,None]; al=s.uv[:,0]*.55; s.hgt+=.0006*np.sin(al*2*np.pi/.006)*((z>.003)&(z<.013))-.0008*np.exp(-((z-.0155)/.0012)**2); s.col*=(1-.25*np.exp(-((z-.0155)/.0012)**2))[:,None]; s.rough[:]=.6; put('B',s,0,1876,['soleL','soleR'])
s=Patch('tongueL',200,140); s.col=np.tile(WHI,(len(s.r),1)); s.rough[:]=.6; put('B',s,640,1250,['tongueL','tongueR'])
def swatch(k,c,rough,metal,x,y,sz=56): A=AT['B']; A['c'][y:y+sz,x:x+sz]=c; A['o'][y:y+sz,x:x+sz]=[1,rough,metal]; sw[k]=('B',(x+sz/2)/2048,1-(y+sz/2)/2048)
for i,(k,(c,ro,me)) in enumerate(dict(yellow=(rgb(248,204,44),.30,0),cushion=(rgb(70,68,80),.75,0),disc=(rgb(104,164,190),.35,0),gold=(rgb(232,190,96),.3,.7),lace=(rgb(236,230,226),.8,0),teeth=(rgb(252,249,240),.18,0),tongue=(rgb(204,92,98),.38,0),nose=(rgb(196,104,134),.30,0)).items()): swatch(k,c,ro,me,860+(i%4)*64,1250+(i//4)*64)
# eyes: hazel, huge pupil, light spots
S=512; atlas('eye',S); yy,xx=np.mgrid[0:S,0:S]; u,v=(xx+.5)/S-.5,.5-(yy+.5)/S; q=np.hypot(u,v)*3.0; a=np.arctan2(v,u); IR=.545; rs=np.random.default_rng(3); st1=np.interp((a+np.pi)/(2*np.pi)*180,np.arange(181),gf(np.r_[rs.normal(size=180),0],1.0,mode='wrap')); f=q/IR; g=lambda c:np.broadcast_to(c,(S,S,3)); e=g(rgb(252,250,250))*(1-.14*np.clip((q-.6)/.8,0,1))[...,None]; low_=np.clip(-v*3.0/IR,-1,1)
ic=mix(g(rgb(112,62,24)),g(rgb(226,158,70)),np.clip(.46+.46*low_+.28*st1,0,1)); ic=mix(ic,g(rgb(246,196,110)),np.clip(1-np.abs(f-.72)/.14,0,1)*np.clip(.25+.6*low_,0,1)); ic=mix(ic,g(rgb(52,26,12)),ss(.84,.99,f)*.95); ic=mix(ic,g(rgb(10,8,10)),1-ss(.60,.65,f)); e=mix(e,ic,1-ss(.98,1.02,f)); e=mix(e,g(rgb(255,255,255)),1-ss(.085,.100,np.hypot(u*3.0-.17,(v*3.0-.19)))); e=mix(e,g(rgb(200,200,214)),(1-ss(.045,.065,np.hypot(u*3+.20,v*3-.13)))*.35); AT['eye']['c']=e; AT['eye']['o'][:]=[1,.05,0]
# fur skin: short strands that repeat; cards: tufts with loose tips
def strands(S,num,seed,wmin,wmax,lmin,lmax,wrap):
    rs=np.random.default_rng(seed); L=np.zeros((S,S))+.55; H=np.zeros((S,S)); yy=np.arange(S)
    for _ in range(num):
        x0,y0=rs.uniform(0,S,2); ln=int(rs.uniform(lmin,lmax)*S); w=rs.uniform(wmin,wmax)*S; dr=rs.normal(0,.22); l=rs.uniform(.55,1.12); k=np.arange(ln); t=k/ln; xc=x0+dr*k+rs.normal(0,.03)*S*t**2; ww=np.maximum(w*(1-t)**.7,.6)
        for i in range(-int(w)-1,int(w)+2):
            xi=np.round(xc).astype(int)+i; d=np.abs(i)/ww; on=d<1; X=xi[on]%S; Y=(int(y0)+k[on])%S; hh=np.sqrt(1-d[on]**2)*.6+l*.6+.2*(1-t[on]); up=hh>H[Y,X]; H[Y[up],X[up]]=hh[up]; L[Y[up],X[up]]=(l*(.72+.28*(1-d[on]))+.10*t[on])[up]
    return L,H
S=512; L,H=strands(S,2600,4,.004,.010,.10,.26,True); H=gf(H,.8,mode='wrap'); gy,gx=np.gradient(np.pad(H,4,mode='wrap')*3.2); gx,gy=gx[4:-4,4:-4],gy[4:-4,4:-4]; n=np.dstack([-gx,gy,np.ones((S,S))]); n/=np.linalg.norm(n,axis=2,keepdims=True); lum=np.clip(gf(L,.5,mode='wrap'),.3,1.05); AT['fur']=dict(S=S,c=np.dstack([lum]*3),n=n*.5+.5,o=np.dstack([np.ones((S,S)),np.full((S,S),.92),np.zeros((S,S))]))
S=1024; lum=np.zeros((S,S))+.7; al_=np.zeros((S,S)); w4=S//4; rs=np.random.default_rng(9); vy=1-(np.arange(S)+.5)/S          # vy 0 = root (bottom of the picture)
for b in range(4):
    xx_=np.arange(w4)/w4-.5; Lm=np.zeros((S,w4))+.7; A_=np.zeros((S,w4)); Hm=np.zeros((S,w4))-1
    for k in range(34):
        x0=rs.uniform(-.40,.40); x1=np.clip(x0*1.05+rs.normal(0,.09),-.47,.47); ln=rs.uniform(.55,1.) if abs(x0)<.3 else rs.uniform(.4,.8); w=rs.uniform(.020,.040); l=rs.uniform(.72,1.10); cx=x0+(x1-x0)*vy**1.7; ww=w*np.clip(1-(vy/ln)**1.6,0,1); d=np.abs(xx_[None]-cx[:,None])/np.maximum(ww[:,None],1e-6); on=(d<1)&(ww[:,None]>.0012); hh=np.where(on,l+.3*(1-d),-1); up=hh>Hm; Hm=np.where(up,hh,Hm); Lm=np.where(up,l*(.86+.16*np.clip(1-d,0,1)),Lm); A_=np.maximum(A_,on*1.)
    lum[:,b*w4:(b+1)*w4]=Lm; al_[:,b*w4:(b+1)*w4]=A_
AT['card']=dict(S=S,c=np.dstack([lum]*3),a=gf(al_,.7),n=np.zeros((8,8,3))+[.5,.5,1],o=np.dstack([np.ones((8,8)),np.full((8,8),.88),np.zeros((8,8))]))
for n,p in P.items():
    if 'uv2' in p: continue
    m=p['mat']
    if m in('fur','lid','card','eye'): p['uv2']=p['uv']; p['atlas']='fur' if m=='lid' else m
    elif m=='brow': p['uv2']=p['uv']*[1,4]; p['atlas']='fur'; p['col']=np.tile(rgb(62,54,84),(len(p['v']),1))
    else: at,a_,b_=sw[m]; p['uv2']=np.tile([a_,b_],(len(p['uv']),1)); p['atlas']=at
def save(n,a): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{W}/build/tex/bobo_{n}.png')
for n,A in AT.items(): save(n+'_color',A['c'] if 'a' not in A else np.dstack([A['c'],A['a']])); save(n+'_normal',A['n']); save(n+'_orm',A['o'])
pickle.dump(M,open(W+'/build/bobo_model_uv.pkl','wb')); print('textures done',round(time.time()-t0))
