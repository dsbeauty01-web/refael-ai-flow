"""Rio stage 6: paints every texture by numbers -> build/tex/rio_*.png and new UVs in build/model_uv.pkl. Normal python (numba), not bpy."""
import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import pickle; from rio_layout import *
W='/dev/shm/friends'; M=pickle.load(open(W+'/build/model.pkl','rb')); P=M['parts']; PP=M['cloth']; exec(compile(open(HERE+'/lib_paint.py').read(),HERE+'/lib_paint.py','exec')); t0=time.time()
STC=rgb(150,214,214)
_seam=seam
def seam(s,d,al,mask,st=(),stc=None,**k): _seam(s,d,al,mask,st,STC if stc is None else stc,**k)
TEAL,TEAD,ORA,WHI,SAND=rgb(12,138,146),rgb(8,116,126),rgb(232,98,26),rgb(242,236,228),rgb(188,164,130)
def ribs(s,n,amp=.0009,col=TEAD,ax=0,k=.36,ro=.8):
    c=np.cos(s.uv[:,ax]*2*np.pi*n); s.col=np.tile(col,(len(s.r),1))*(1-k*.5+k*.5*c)[:,None]*(1+.16*fbm(s.r,700,2,4))[:,None]; s.hgt+=amp*c+.0001*np.sin(s.uv[:,1-ax]*400); s.rough[:]=ro
def cloth(s,f=1.,amp=.00012,per=.0016):
    a=np.sin((s.r[:,0]+s.r[:,2]+.6*s.r[:,1])*2*np.pi/per)*np.sin((s.r[:,0]-s.r[:,2]*.8)*2*np.pi/(per*1.7)); s.hgt+=amp*a; s.col=s.col*(1+f*(.03*a+.12*fbm(s.r,60,3,5)+.08*fbm(s.r,900,2,9)))[:,None]
atlas('A',2048)
# ---------------- jacket
s=Patch('jacket',1420,1700); r=s.r; a=np.abs(r[:,0]); q=np.stack([a,r[:,1],r[:,2]],1); L_=.262
rr=q-J['LeftArm']; sl=rr@ad; d3=rr-sl[:,None]*ad; low=np.cross(ad,[0,1,0]); low=low if low[2]<0 else -low; s2=(q-J['LeftForeArm'])@fd; sl=np.where(s2>0,L_+s2,np.minimum(sl,L_)); ang=np.arctan2(d3[:,1],d3@low); dp=np.linalg.norm(d3,axis=1); arm=(sl>.030)&((dp<.088)|(a>.31)); body=~arm; fr=r[:,1]<.012
s.col=np.tile(TEAL,(len(r),1)); s.rough[:]=.62
lat=np.abs(r[:,1]-.012)*1.12*(1-ss(-.02,.05,sl))+(np.pi-np.abs(ang))*dp*ss(-.02,.05,sl); hw=np.interp(sl,[-.09,0,.08,.2,.4],[.028,.036,.044,.046,.044]); topz=(r[:,2]>1.24)|(sl>.03); on=topz&((sl>.03)|(r[:,2]>1.262))
phi=np.degrees(np.arctan2(a,-(r[:,1]-.006))); zz=r[:,2]
orange=1-ss(-.0006,.0006,lat-hw); s.col=mix(s.col,ORA,orange*on)
# side panel under the arm
ed=np.interp(zz,[.94,1.04,1.10,1.15],[66,68,74,90]); inside=(phi-ed)/57.3*.16; back=(126-phi)/57.3*.16; pan=ss(-.0006,.0006,np.minimum(inside,back))*body*(zz<1.215); s.col=mix(s.col,ORA,pan)
cloth(s,1.); 
pipe=lambda d,m,w=.0036:(1-ss(w-.0005,w+.0004,np.abs(d)))*m
wh=pipe(lat-hw,on*1.)                                  # white piping both sides of the shoulder stripe
cx=np.interp(zz,[.94,1.04,1.10,1.13,1.17,1.21,1.25],[66,68,74,70,58,46,38]); pd_=(phi-cx)/57.3*.155; wh=np.maximum(wh,pipe(pd_*.92,body*fr*np.where(r[:,0]<0,zz<1.232,zz<1.13)*(zz>1.06),.0034)); wh=np.maximum(wh,pipe(back,body*(zz<1.2)*1.,.0028)*0)
s.col=mix(s.col,WHI,wh); s.hgt+=.0011*wh; 
for d_ in(lat-hw,): s.col*=(1-.30*np.exp(-((np.abs(d_)-.0045)/.0008)**2)*on)[:,None]
E0,E1,HEM=PP['E0'],PP['E1'],PP['HEM']; ed_=a-(E0+E1*(zz-HEM)); f_=(body&fr)*1.; b_=(body&~fr)*1.
seam(s,sl-.030,dp*ang,(dp<.10)*(lat>hw+.004)*1.,(.0045,)); seam(s,ed_-.0135,zz,f_*(ed_<.03),(0,),depth=.0004,puck=False); seam(s,zz-HEM,r[:,0]*1.25+r[:,1],body*1.,(.0055,)); seam(s,sl-(L_+.24*.232),dp*ang,arm*(sl>.29)*1.,(-.0055,)); seam(s,(ang+.10)*dp,sl,arm*1.,(),depth=.0010); seam(s,inside,zz,body*(zz<1.10)*1.,(-.0045,)); seam(s,back,zz,body*(zz<1.2)*1.,(-.0045,)); seam(s,r[:,0],zz,b_,(.004,),depth=.0008); seam(s,lat-hw-.0085,sl,on*1.*(dp<.10),(0,),depth=.0,puck=False)
# slanted welt pocket with a white frame
pd,pt=seg(np.stack([a,zz],1),(.109,.985),(.131,1.066)); pk=f_*(pd<.03); fr_=pk*(1-ss(.0090,.0098,pd))*(ss(.0036,.0042,pd)); slit=pk*(1-ss(.0032,.0038,pd)); s.col=mix(s.col,WHI,fr_); s.col=mix(s.col,rgb(20,44,60),slit); s.hgt+=.0014*fr_-.0012*slit; s.col*=(1-.4*np.exp(-((pd-.0102)/.0009)**2)*pk)[:,None]
put('A',s,0,0,['jacket'],.9); print('jacket',round(time.time()-t0))
s=Patch('hem',1420,150); ribs(s,96,.0011); put('A',s,0,1706,['hem'])
s=Patch('scuffL',700,130); ribs(s,46,.0010); put('A',s,0,1862,['scuffL','scuffR'])
s=Patch('collar',600,260); s.col=np.tile(TEAL,(len(s.r),1)); cloth(s,1.); v_=s.uv[:,1]; al=s.uv[:,0]*.42; s.rough[:]=.65
for y_ in np.linspace(.10,.50,8): s.hgt-=.0004*np.exp(-((v_-y_)/.012)**2)
seam(s,(v_-.47)*.13,al,np.ones(len(al)),(.004,),depth=.0004,puck=False); put('A',s,1440,0,['collar'])
def zipper(n,per=.0052):
    s=Patch(n,600,50); t_=s.uv[:,0]*M['ziplen'].get(n,.4)/per; v_=s.uv[:,1]; tooth=ss(.20,.32,np.abs((t_%1)-.5)); mid=1-ss(.30,.36,np.abs(v_-.5)); s.col=mix(np.tile(rgb(228,224,214),(len(s.r),1)),np.tile(rgb(206,204,200),(len(s.r),1)),mid); s.col=s.col*(1-.72*mid*tooth)[:,None]; s.hgt+=.0013*mid*(1-tooth); s.metal=mid*(1-tooth)*.75; s.rough=np.where(mid>.5,.34,.8); return s
M['ziplen']={n:np.linalg.norm(np.diff(P[n]['v'].reshape(5,-1,3)[2],axis=0),axis=1).sum() for n in('zipL','zipR','czipL','czipR')}
put('A',zipper('zipL'),1440,268,['zipL','zipR']); put('A',zipper('czipL'),1440,322,['czipL','czipR'])
# ---------------- t-shirt
s=Patch('tee',600,760); r=s.r; s.col=np.tile(WHI,(len(r),1)); jers=np.sin(r[:,2]*2*np.pi/.0016)*np.sin(np.arctan2(r[:,0],-r[:,1])*420); s.hgt+=.00006*jers; s.rough[:]=.9; band_=ss(1.146,1.1468,r[:,2])*(1-ss(1.187,1.1878,r[:,2])); s.col=mix(s.col,ORA,band_); s.col*=(1+.05*fbm(r,50,3,2)+.05*fbm(r,900,2,4))[:,None]; seam(s,r[:,2]-.8975,r[:,0]+r[:,1],np.ones(len(r)),(0,.003),stc=rgb(222,214,204),depth=.0005); s.hgt+=.0011*fbm(r*[1,1,.5],34,2,8); put('A',s,1440,380,['tee'],1.)
s=Patch('crew',600,60); ribs(s,84,.00015,WHI,k=.04,ro=.9); put('A',s,1440,1146,['crew'])
for n,y in(('sockL',1212),): s=Patch(n,600,70); ribs(s,26,.0008,WHI,k=.22,ro=.9); put('A',s,1440,y,['sockL','sockR'])
s=Patch('wrist',600,150); s.col=np.tile(rgb(236,100,24),(len(s.r),1))*(1+.7*fbm(s.r,900,2,3)+.25*fbm(s.r,260,2,5))[:,None]; s.hgt+=.0022*fbm(s.r,650,2,3)+.0016*fbm(s.r,260,2,5); s.rough[:]=.95; put('A',s,1440,1290,['wrist'])
s=Patch('glovecuff',600,130); ribs(s,60,.0003,rgb(246,244,242),k=.07,ro=.85); v_=s.uv[:,1]; s.col*=(1-.3*np.exp(-((v_-.80)/.03)**2))[:,None]; put('A',s,1440,1446,['glovecuff'])
# pins
s=Patch('pinTape',300,200); u,v=s.uv.T; c=np.tile(rgb(40,34,52),(len(u),1)); lab=(u>.09)*(u<.91)*(v>.20)*(v<.90); c=mix(c,rgb(246,238,222),lab); c=mix(c,rgb(60,176,196),lab*(v>.70)); c=mix(c,rgb(238,120,50),lab*(v<.42)); c=mix(c,rgb(226,66,70),lab*(v<.31)); win=(np.maximum(np.abs(u-.5)/.27,np.abs(v-.56)/.14)<1); c=mix(c,rgb(48,44,60),win*1.)
for ux in(.34,.66): d=np.hypot((u-ux)*1.5,v-.56); c=mix(c,rgb(244,240,230),(d<.095)*1.); c=mix(c,rgb(40,36,50),(d<.045)*1.)
c=mix(c,rgb(120,110,120),((np.abs(v-.10)<.05)*(np.abs(u-.5)<.26))*1.); edge=np.minimum(np.minimum(u,1-u)*1.5,np.minimum(v,1-v)); c=mix(c,rgb(214,190,120),(edge<.035)*1.); s.col=c; s.rough[:]=.28; put('A',s,1440,1584,['pinTape'])
AT_A=AT['A']; sw={}
def swatch(at,k,c,rough,metal,x,y,sz=56): A=AT[at]; A['c'][y:y+sz,x:x+sz]=c; A['o'][y:y+sz,x:x+sz]=[1,rough,metal]; S_=A['S']; sw[k]=(at,(x+sz/2)/S_,1-(y+sz/2)/S_)
swatch('A','gold',rgb(250,182,40),.30,.35,1760,1590); swatch('A','metal',rgb(206,204,200),.30,.9,1820,1590); swatch('A','loop',TEAL,.6,0,1880,1590)
# ---------------- second sheet
atlas('B',2048); SS_=rgb(152,120,78)
s=Patch('joggers',1400,2040); r=s.r; a=np.abs(r[:,0]); uu=(s.uv[:,0]-np.where(s.uv[:,0]>.5,.505,.005))/.49; K_=66.; n1=fbm(r,45,3,1); n2=fbm(r,1200,2,2); tw=np.sin((r[:,2]*1.0+np.arctan2(r[:,0],-r[:,1])*.07)*2*np.pi/.0017); s.col=np.tile(SAND,(len(r),1))*(1+.13*n1+.16*n2+.022*tw)[:,None]; s.hgt+=.00012*n2+.00007*tw; s.rough[:]=.92
circ=s.lu*.49; al=-r[:,2]; fr=r[:,1]<.012; up=r[:,2]>.79; dbl=(.0036,-.0036)
side_=(uu-24/K_)*circ; seam(s,side_,al,(r[:,2]>.21)*1.,(.0045,.0085),stc=SS_,dark=.24,depth=.0016); s.hgt+=.0007*ss(0,.0006,side_)*(np.abs(side_)<.02); seam(s,(uu-9/K_)*circ,al,(r[:,2]<.80)*1.,(.0040,),stc=SS_,dark=.24,depth=.0009); seam(s,(uu-57/K_)*circ,al,(r[:,2]<.80)*1.,(.0042,),stc=SS_,dark=.24,depth=.0012)
kn=r[:,2]-(.475+.05*np.clip(np.abs(uu-12/K_)*circ/.08,0,1)*0); seam(s,kn-.010*np.cos((uu-12/K_)*circ*20),(uu)*circ,((uu<24/K_)&(uu>1/K_))*1.,(.0042,),stc=SS_,dark=.24,depth=.0012)
pts=[(.066,.975),(.078,.945),(.098,.915),(.130,.890),(.165,.878)]; D_=np.full(len(r),1.);T_=np.zeros(len(r));S_=np.ones(len(r)); L0=0
for p0,p1 in zip(pts[:-1],pts[1:]):
    d,t=seg(np.stack([a,r[:,2]],1),p0,p1); k=d<D_; sg=np.sign((p1[0]-p0[0])*(r[:,2]-p0[1])-(p1[1]-p0[1])*(a-p0[0])); D_=np.where(k,d,D_); T_=np.where(k,L0+t,T_); S_=np.where(k,sg,S_); L0+=np.hypot(p1[0]-p0[0],p1[1]-p0[1])
sd=D_*S_; msk=(fr&up)*1.; seam(s,sd,T_,msk,(-.0042,-.0078),stc=SS_,dark=.24,depth=.0016,puck=False); seam(s,r[:,0],r[:,2],up*1.,(.0042,),stc=SS_,dark=.24,depth=.0014)
fx=r[:,0]-.030; fly=(fr&(r[:,2]>.845)&(r[:,0]>0))*1.; q_=dashes(np.where(r[:,2]>.868,fx,np.hypot(r[:,0]-.006,(r[:,2]-.868))-.024),r[:,2]+r[:,0])*fly; s.col=mix(s.col,SS_,q_*.8); s.hgt+=.0003*q_
put('B',s,0,0,['joggers']); print('trousers',round(time.time()-t0))
def rectst(s,o,w,h,x,y,names,pleat=False,flap=False):
    s=Patch(s,w,h); u,v=s.uv.T; W_,H_=np.median(s.lu),np.median(s.lv); n1=fbm(s.r,45,3,1); n2=fbm(s.r,1200,2,2); s.col=np.tile(SAND*1.01,(len(u),1))*(1+.13*n1+.16*n2)[:,None]; s.hgt+=.00012*n2; s.rough[:]=.92; du=np.minimum(u,1-u)*W_; dv=np.minimum(v,1-v)*H_; e=np.minimum(du,dv)
    for k in(.0055,.0092): q_=dashes(e-k,np.where(du<dv,v*H_,u*W_)); s.col=mix(s.col,SS_,q_*.85); s.hgt+=.0004*q_
    s.col*=(1+.10*np.exp(-((e-.002)/.0018)**2)-.18*np.exp(-(e/.0010)**2))[:,None]
    if pleat: seam(s,(u-.5)*W_+.006,v*H_,np.ones(len(u)),(.0035,),stc=SS_,dark=.24,depth=.0018); 
    if flap: d=np.hypot((u-.5)*W_,(v-.30)*H_); s.col=mix(s.col,rgb(150,120,80),(1-ss(.0045,.0052,d))); s.hgt+=.0012*(1-ss(.0040,.0055,d))-.0007*(1-ss(.0020,.0028,d)); s.metal=(d<.0048)*.5; s.rough=np.where(d<.0048,.4,s.rough)
    put('B',s,x,y,names)
rectst('pockL',0,420,520,1410,0,['pockL','pockR'],pleat=True); rectst('flapL',0,420,210,1410,528,['flapL','flapR'],flap=True)
s=Patch('cuffL',630,130); ribs(s,36,.0011,SAND*.97,k=.34,ro=.92); put('B',s,1410,746,['cuffL','cuffR'])
# ---------------- high-tops: blocks of leather
s=Patch('upperL',630,760); r=s.r; y,z,x=r[:,1],r[:,2],r[:,0]; ax=np.abs(x); v_=s.uv[:,1]; n1=fbm(r,120,3,3); grain=fbm(r,1500,2,4); s.col=np.tile(WHI,(len(r),1)); s.hgt+=.00012*grain; s.rough[:]=.42; inside=v_>17.5/20
def block(d,m,col=None,lift=.0010,st=True):
    """a leather piece where d>0: edge, stitches, small step"""
    k=ss(-.0004,.0004,d)*m
    if col is not None: s.col=mix(s.col,col,k)
    s.hgt+=lift*k; g=np.exp(-((d+.0004)/.0009)**2)*m; s.col*=(1-.42*g)[:,None]; q_=dashes(d-.0028,y+z+x*.6,.0004,.0042)*m*(1. if st else 0); s.col=mix(s.col,WHI*.92 if col is not None else rgb(206,198,190),q_*.8); s.hgt+=.0003*q_
out=(~inside)*1.
tb=-(y+.090)+.30*ax; block(tb*.9,out*(z<.058+.10*ax),TEAL)                                      # toe rim, low
mg=z-(.052+.10*np.clip(-(y+.10),0,1)); s.hgt-=0
hd=np.minimum(y-(.022+.30*(z-.07)),(.112-z)); block(hd,out,TEAL)                               # heel
an_=z-(.116-.10*np.clip(-y-.01,0,1)); block(np.minimum(an_,.147-z),out*(y>-.035)*1.,TEAL)     # collar band
ey=(.0245+.10*np.clip(z-.075,0,1))-ax; em=out*(z>.056)*(y<.010); block(ey,em*(ax>.0),TEAL if False else None)
wv=np.interp(y,[-.115,-.07,-.03,.01,.05],[.040,.052,.070,.080,.074]); w_=np.interp(y,[-.115,-.06,-.02,.03,.06],[.0,.0045,.0085,.0075,.003]); st_=w_-np.abs(z-wv); block(st_,out*(ax>.022)*(y>-.112)*(y<.052),ORA,.0011)   # an orange wave along the side
qd=np.minimum(z-.082-.25*(y+.02),.112-z); 
for px_ in np.arange(-.016,.0161,.0064):
    for k,py_ in enumerate((-.128,-.1205,-.113,-.1055)):
        d=np.hypot(x-px_-(.0032 if k%2 else 0),y-py_)+(z<=.045)*1.; s.hgt-=.0013*(1-ss(.0007,.0013,d)); s.col*=(1-.65*(1-ss(.0007,.0012,d)))[:,None]
s.col=s.col*(1+.05*n1+.05*grain)[:,None]; s.col=mix(s.col,np.tile(WHI*.93,(len(r),1)),inside*1.); s.rough=np.where(inside,.9,s.rough); put('B',s,1410,884,['upperL','upperR'])
s=Patch('soleL',630,250); z=s.r[:,2]-.010*np.clip((-.120-s.r[:,1])/.05,0,1)**2; pk=1-ss(.0122,.0126,z); s.col=mix(np.tile(WHI,(len(z),1)),np.tile(TEAL,(len(z),1)),pk)*(1+.05*fbm(s.r,150,2,1))[:,None]; al=s.uv[:,0]*.55; s.hgt+=.0005*np.sin(al*2*np.pi/.0050)*((z>.002)&(z<.010)); q_=dashes(z-.0245,al,.0005,.005); s.col=mix(s.col,rgb(206,198,190),q_); s.hgt-=.0005*np.exp(-((z-.0245)/.001)**2); s.rough[:]=.55; put('B',s,1410,1650,['soleL','soleR'])
s=Patch('tongueL',200,140); s.col=np.tile(WHI,(len(s.r),1))*(1+.05*fbm(s.r,200,2,3))[:,None]; s.rough[:]=.6; put('B',s,1840,530,['tongueL','tongueR'])
yy,xx=np.mgrid[0:110,0:400]; br=np.abs(np.sin(xx/400*2*np.pi*10+yy/110*2*np.pi))+np.abs(np.sin(xx/400*2*np.pi*10-yy/110*2*np.pi)); B_=AT['B']; lx,ly=1410,1910; B_['c'][ly:ly+110,lx:lx+400]=rgb(240,104,24)*(.78+.15*br)[...,None]; gy,gx=np.gradient(br*1.3); n=np.dstack([-gx,gy,np.ones_like(gx)]); n/=np.linalg.norm(n,axis=2,keepdims=True); B_['n'][ly:ly+110,lx:lx+400]=n*.5+.5; B_['o'][ly:ly+110,lx:lx+400]=[1,.8,0]
for n in('lacesL','lacesR'):
    p=P[n]; o=np.empty_like(p['uv']); st=0
    for q in p['f']: k=len(q); a_=p['uv'][st:st+k][:,::-1].copy(); a_-=np.floor(a_.min(0)+1e-9); a_/=np.maximum(1,a_.max(0)); o[st:st+k]=[(lx+3)/2048,1-(ly+107)/2048]+a_*[394/2048,104/2048]; st+=k
    p['uv2']=o; p['atlas']='B'
print('cloth',round(time.time()-t0))
# ---------------- skin
MP=W+'/snow/x/Snow v4.3/textures/'
def loadt(n,S): return np.asarray(Image.open(MP+n).convert('RGB').resize((S,S),Image.LANCZOS),float)/255
atlas('skin',2048); LOWV=.60; 
u0=P['head']['uv'].copy(); nv=np.where(u0[:,1]>=LOWV,u0[:,1],LOWV-(LOWV-u0[:,1])*.45); cx_=u0[:,0]>1; un=np.stack([np.where(cx_,.5+(u0[:,0]-1)*.02,u0[:,0]),nv],1); hp=dict(P['head']); s=Patch('head',2048,2048,extra=None,uvs=un)
O0=Patch('head',2048,2048,uvs=un,extra=None); 
# where each new pixel sat in the old picture
T=[];st=0
base0=loadt('skin_diffuse.1001.png',2048); V_=1-(np.nonzero(s.m)[0]+.5)/2048; U_=(np.nonzero(s.m)[1]+.5)/2048; oldv=np.where(V_>=LOWV,V_,LOWV-(LOWV-V_)/.45); base=np.stack([map_coordinates(base0[...,k],[np.clip((1-oldv)*2048-.5,0,2047),U_*2048-.5],order=1) for k in range(3)],1)
fm=np.array(P['head']['fm']); tri=[]
for i,q in enumerate(P['head']['f']): tri+=[fm[i]]*(len(q)-2)
fmp=np.array(tri)[s.idx[s.m]]; r=s.r; x,y,z=r.T; ax=np.abs(x); EY=M['eyes']['Left']; EZ=EY[2]; front=y<-.035
print('mats',{k:(int((fmp==k).sum()),np.round(r[fmp==k].mean(0),3)) for k in set(fmp)}, 'eye z',EZ)
SK=rgb(184,124,88); ref=np.median(base[front&(z>EZ-.06)&(z<EZ+.05)],0); c=np.clip((base/ref),0,2.2); lumv=c.mean(1,keepdims=True); lipm=np.clip((base[:,0]-base[:,2])/(base.mean(1)+1e-6)-.52,0,.2)/.2*0
LZ=.0; mouthz=EZ-.081; lips_=(np.abs(z-mouthz)<.020)&(ax<.036)&(y<-.105)
redd=base[:,0]/(base[:,1]+1e-6); lm=((fmp==2)|(fmp==3))*1.; lm_im=np.zeros(s.m.shape); lm_im[s.m]=lm; lm=gf(lm_im,5.0)[s.m]; base=mix(base,ref,ss(-.05,0,y)*(~((ax>.080)&(y<.055)&(np.abs(z-EZ)<.06)))*.9); ld_=np.linalg.norm((np.c_[ax,y,z]-(M['eyes']['Left']-[0,.006,0]))/((P['eyeL']['v'].max(0)-P['eyeL']['v'].min(0))/2*[1,1.35,1]),axis=1); base=mix(base,ref*np.array([1.,.96,.93]),(1-ss(1.15,1.45,ld_))*front*.92); lb=(ax<.045)&(np.abs(z-mouthz)<.026)&(y<-.10); base=np.where(lb[:,None],ref*np.array([1.,.97,.96]),base); c=np.clip(base/ref,0,2.2); lumv=c.mean(1,keepdims=True); lin=np.exp(-(np.abs(z-mouthz)/.0016)**2)*lm
c=c**.85*SK; c=mix(c,gf(lm_im*0,1)[s.m][:,None]*0+rgb(186,96,80),lm*.50); c=c*(1-.45*lin)[:,None]
bag=(fmp==1)|((z<EZ+0)&(y>-.09)&(base[:,0]/(base[:,1]+1e-6)>1.55)&(ax<.05)&(oldv<.22))
c=np.where(((oldv<.21)&((U_<.36)|(U_>.64)))[:,None],np.tile(rgb(150,58,56),(len(x),1)),c)
# dark lash line on the upper lids
_lash=(base.mean(1)<ref.mean()*.62)&(np.abs(z-EZ)<.034)&(ax<.085)&front; li=np.zeros(s.m.shape); li[s.m]=_lash; li=gf(li,1.5)[s.m]; c=mix(c,rgb(30,17,13),np.clip(li*1.3,0,1))
CZ=EZ-.038; bl=np.exp(-(((ax-.062)/.026)**2+((z-CZ)/.016)**2))*front; c=mix(c,rgb(214,98,62),np.clip(bl*.42,0,1)); ns=np.exp(-((ax/.013)**2+((z-(EZ-.048))/.012)**2))*(y<-.12); c=mix(c,rgb(206,104,70),ns*.38)
ear=(ax>.092)&(y>-.05)&(z>EZ-.05)&(z<EZ+.05); c=mix(c,rgb(206,104,70),ear*.35)
hl=np.exp(-((ax/.05)**2+((z-(EZ+.055))/.03)**2))*front; c=c*(1+.07*hl)[:,None]; under=np.exp(-(((ax-EY[0])/.028)**2+((z-(EZ-.0215))/.005)**2))*front; c=c*(1-.05*under)[:,None]
rn=np.random.default_rng(12); ES_=np.array([P['eyeL']['v'].min(0),P['eyeL']['v'].max(0)]); ecc=M['eyes']['Left']-[0,.006,0]; era=(ES_[1]-ES_[0])/2; era[1]=ecc[1]-ES_[0][1]; dl=np.linalg.norm((np.c_[ax,y,z]-ecc)/era,axis=1); lsh=(1-ss(1.035,1.075,dl))*ss(EZ+.001,EZ+.006,z)*front; c=mix(c,rgb(30,17,13),lsh*.95)
fk=np.zeros(len(r))
for _ in range(120):
    sg=rn.choice([-1,1]); fx=abs(rn.normal(.052,.022)); fz=EZ-.040+rn.normal(0,.0085)
    if fx>.085 or fx<.004: continue
    rad=rn.uniform(.0006,.00135); d=np.hypot(x-sg*fx,z-fz); k=(d<.004)&front; fk[k]=np.maximum(fk[k],(1-ss(rad*.5,rad*1.5,d[k]))*rn.uniform(.4,.95))
c=mix(c,rgb(104,50,28),fk*.62)
# the fade: short hair on the sides, from skin to dark
HC=np.array([0,-.005,EZ+.024])
def fade(p):
    q=p-HC; az=np.degrees(np.arctan2(np.abs(q[:,0]),-q[:,1])); edge=np.interp(az,[0,40,52,58,72,84,100,125,180],EZ+np.array([.100,.095,.074,.036,.018,-.006,.022,-.034,-.062])); hi_=np.interp(az,[0,50,70,100,140,180],EZ+np.array([.13,.100,.092,.092,.060,.036])); return ss(0,1,(p[:,2]-edge)/(hi_-edge+1e-6))*ss(44,49,az),az
def hairdots(p,s_): n=fbm(p*[1,1,.35],1500,2,s_); return n
fd_,az=fade(r); hv=(fd_*(~ear))*(z>EZ-.06); nn=hairdots(r,31); k=np.clip(hv**.8*1.06+nn*.75*np.clip(hv*4,0,1)*(1-hv),0,1); PTS=s.p[::37].copy(); PCO=c[::37].copy(); c=mix(c,rgb(40,26,20),k*.94)
s.col=c; s.rough[:]=.60; s.rough+=.12*fbm(r,400,2,7)-.05*np.exp(-((ax/.016)**2+((z-(EZ-.02))/.035)**2))*front; s.rough=np.where(lm>.4,.36,s.rough); s.rough=s.rough+.25*k; s.hgt+=.00009*fbm(r,1500,2,5)+.00022*nn*k
del P['head']['fm']; s.uvs=un; put('skin',s,0,0,['head'],.8)
del s.uvs
# scalp in the free lower part
s=Patch('scalp',760,560); r=s.r; fd_,az=fade(r); nn=hairdots(r,31); k=np.clip(fd_**.8*1.06+nn*.75*np.clip(fd_*4,0,1)*(1-fd_),0,1); back_=az>49; k=np.where(back_,k,np.where(r[:,2]>EZ+.066,1,k)); d_,i_=cKDTree(PTS).query(s.p,k=24); s.col=mix(PCO[i_].mean(1),np.tile(rgb(40,26,20),(len(r),1)),k*.95); s.rough[:]=.92; s.hgt+=.00025*nn*k; put('skin',s,0,1486,['scalp'])
# hands: his left is skin, his right wears the white glove
H0=loadt('skin_diffuse.1003.png',1024); hk=np.median(H0[H0.sum(2)>.4],0)
for n,x0 in(('armL',770),('armR',1290)):
    s=Patch(n,512,556,extra=P[n]['h'][:,None]); h=s.e[:,0]; U_,V_=s.uv.T; isl=V_>.198; b0=2.505 if n=='armL' else 2.005; ou=np.clip(U_*.49+(b0-2),0,1); ov=np.clip((V_-.20)/.80,0,1); b_=np.stack([map_coordinates(H0[...,k],[np.clip((1-ov)*1024-.5,0,1023),np.clip(ou*1024-.5,0,1023)],order=1) for k in range(3)],1); b_=np.where(b_.sum(1,keepdims=True)<.35,hk,b_); sk=np.where(isl[:,None],np.clip(b_/hk,.5,1.8)**.9*SK,SK*np.ones_like(b_)); sk=sk*(1+.05*fbm(s.r,60,3,2))[:,None]
    nail=isl&(ov>.84)&((ou<.10)|(ou>.90)|((ou>.0)&False)); s.rough[:]=.52
    if n=='armR':
        g_=ss(-.048,-.046,h); gl=np.tile(rgb(246,244,241),(len(h),1))*(1+.05*fbm(s.r,70,3,3)+.03*fbm(s.r,1200,2,3))[:,None]; sk=mix(sk,gl,g_); s.rough=np.where(g_>.5,.88,s.rough); s.hgt+=g_*(.0011*fbm(s.r,75,2,9)+.00007*fbm(s.r,1500,1,3))
    s.col=sk; put('skin',s,x0,1486,[n],.8)
s=Patch('brows',330,70); u,v=s.uv.T; stn=fbm(s.r*[1.,1,.25]+[0,0,0],1100,2,4); s.col=np.tile(rgb(40,26,22),(len(u),1))*(1+.9*stn)[:,None]; s.hgt+=.0006*fbm(s.r*[.5,1,2.2],900,2,4); s.rough[:]=.7; uvb=P['brows']['uv']; put('skin',s,1810,1486,['brows']) if False else None
swatch('skin','brow',rgb(42,28,24),.72,0,1810,1490); swatch('skin','teeth',rgb(248,244,234),.20,0,1870,1490); swatch('skin','gum',rgb(178,84,80),.35,0,1930,1490); swatch('skin','tongue',rgb(196,92,90),.42,0,1810,1550); 
# ---------------- eyes: amber, dark ring, painted light spots
S=512; atlas('eye',S); yy,xx=np.mgrid[0:S,0:S]; u,v=(xx+.5)/S-.5,.5-(yy+.5)/S; q=np.hypot(u,v)*3.1; a=np.arctan2(v,u); IR=.50; rs=np.random.default_rng(3); st1=np.interp((a+np.pi)/(2*np.pi)*180,np.arange(181),gf(np.r_[rs.normal(size=180),0],1.0,mode='wrap')); f=q/IR
g=lambda c:np.broadcast_to(c,(S,S,3)); e=g(rgb(250,247,243))*(1-.20*np.clip((q-.55)/.8,0,1))[...,None]; e=mix(e,g(rgb(236,196,180)),np.clip((q-.72)/.6,0,1)*.45); low_=np.clip(-v*3.1/IR,-1,1)
ic=mix(g(rgb(112,54,8)),g(rgb(226,140,24)),np.clip(.48+.42*low_+.34*st1,0,1)); ic=mix(ic,g(rgb(248,184,58)),np.clip(1-np.abs(f-.60)/.14,0,1)*np.clip(.35+.5*low_,0,1)); ic=mix(ic,g(rgb(58,26,8)),ss(.78,.98,f)*.95); ic=mix(ic,g(rgb(12,8,8)),1-ss(.50,.55,f)); e=mix(e,ic,1-ss(.975,1.025,f)); hx,hy=u*3.1+.115,v*3.1-.150; e=mix(e,g(rgb(255,255,255)),1-ss(.052,.066,np.hypot(hx,hy))); e=mix(e,g(rgb(255,244,226)),(1-ss(.022,.034,np.hypot(u*3.1-.13,v*3.1+.14)))*.65); AT['eye']['c']=e; AT['eye']['o'][:]=[1,.06,0]
for n in('eyeL','eyeR'): P[n]['uv2']=P[n]['uv']; P[n]['atlas']='eye'
# ---------------- hair: four bands of light strands with loose edges and tips; the colour comes from the points
S=1024; rs=np.random.default_rng(8); lum=np.zeros((S,S))+.75; hg=np.zeros((S,S)); al_=np.zeros((S,S)); w4=S//4; vy=(np.arange(S)+.5)/S          # vy 0 = root
for b in range(4):
    xx_=np.arange(w4)/w4-.5; L=np.zeros((S,w4))+.62; H=np.zeros((S,w4))-1.; A_=np.zeros((S,w4))
    for k in range(120):
        x0=np.clip(rs.normal(0,.22),-.47,.47); wob=rs.normal(0,.05); x1=x0*rs.uniform(.45,1.0)+wob; ln=1.0-abs(rs.normal(0,.10))-.10*(abs(x0)>.36); w=rs.uniform(.008,.024); l=rs.uniform(.45,1.15); ph=rs.uniform(0,6.3); cx=x0+(x1-x0)*vy**1.6+.012*np.sin(vy*9+ph); ww=w*np.interp(vy,[0,.5,max(.55,ln-.18),max(.6,ln)],[1,1,.8,.05])*(vy<ln); d=np.abs(xx_[None]-cx[:,None])/np.maximum(ww[:,None],1e-6); on_=(d<1)&(ww[:,None]>.0006); hh=np.where(on_,np.sqrt(np.clip(1-d*d,0,1))*.6+l*.5,-1); up_=hh>H; H=np.where(up_,hh,H); L=np.where(up_,l*(.80+.20*np.clip(1-d,0,1)),L); A_=np.maximum(A_,on_*1.)
    lum[:,b*w4:(b+1)*w4]=L; hg[:,b*w4:(b+1)*w4]=np.maximum(H,0); al_[:,b*w4:(b+1)*w4]=A_
hg=gf(hg,1.0); al_=gf(al_,.8); gy,gx=np.gradient(hg*5); n=np.dstack([-gx,gy,np.ones((S,S))]); n/=np.linalg.norm(n,axis=2,keepdims=True); AT['hair']=dict(S=S,c=np.dstack([lum]*3),n=n*.5+.5,o=np.dstack([np.ones((S,S)),np.full((S,S),.50),np.zeros((S,S))]),a=al_); P['curls']['uv2']=P['curls']['uv']; P['curls']['atlas']='hair'
swatch('skin','hairdark',rgb(24,15,12),.95,0,1870,1550)
for n,p in P.items():
    if 'uv2' in p: continue
    at,a_,b_=sw[p['mat']]; p['uv2']=np.tile([a_,b_],(len(p['uv']),1)); p['atlas']=at
os.makedirs(W+'/build/tex',exist_ok=True)
def save(n,a): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{W}/build/tex/rio_{n}.png')
for n,A in AT.items(): save(n+'_color',A['c'] if 'a' not in A else np.dstack([A['c'],A['a']])); save(n+'_normal',A['n']); save(n+'_orm',A['o'])
pickle.dump(M,open(W+'/build/model_uv.pkl','wb')); print('textures done',round(time.time()-t0))
