# ---- face skin with real detail: colour zones, lips with shape, pores, soft freckles, lids, hairline
atlas('skin',2048); s=Patch('head',2048,2048); base=load('TEX_spring_head_color.png',2048)[s.m]; sp=base.copy()
fm=np.array(P['head']['fm']); tri=[]
for i,q in enumerate(P['head']['f']): tri+=[fm[i]]*(len(q)-2)
ins=np.array(tri)[s.idx[s.m]]==1; TONE=rgb(243,190,154)/rgb(245,196,174); r=s.r; x,y,z=r.T; ax=np.abs(x); front=ss(-.02,-.05,y); EY=M['eyes0']['Left']; g_=lambda u,m,w:np.exp(-((u-m)/w)**2)
def soft(mask,sig): a=np.zeros(s.m.shape); a[s.m]=mask; w=gf(s.m.astype(float),sig); return (gf(a,sig)/np.maximum(w,1e-3))[s.m]
# find Spring's painted lips, then paint our own over them
near=(ax<.030)&(np.abs(z-1.4139)<.014)&(y<-.085)&~ins; rg=sp[:,0]-sp[:,1]; lipm=soft(ss(.24,.36,rg)*near,2.2)
print('lip pixels',int((lipm>.5).sum()))
skin=np.tile(rgb(240,183,141),(len(r),1)); low=np.stack([soft(sp[:,k],14) for k in range(3)],1); fine=sp/np.maximum(low,.05); c=skin*(.55+.45*np.clip(fine,.7,1.2)); c=mix(c,sp*TONE*[1,.975,.94],.35*np.ones(len(r)))
n1,n2,n3=fbm(r,38,3,1),fbm(r,150,3,2),fbm(r,520,2,3)
c*=1+.05*n1[:,None]*[.6,1,1.2]+.06*n2[:,None]*[.5,1.1,1.1]+.045*n3[:,None]
# warm and cool zones, as on a real face
cz=EY[2]-.046; blush=np.exp(-(((ax-.063)/.027)**2+((z-cz)/.019)**2))*front; c=mix(c,rgb(233,112,96),blush*(.23+.35*np.clip(n2,-.3,.4))); c=mix(c,rgb(232,120,104),g_(ax,0,.0125)*g_(z,1.4425,.009)*(y<-.10)*.24)
c=mix(c,rgb(250,208,170),g_(ax,0,.034)*g_(z,1.535,.020)*front*.30); c=mix(c,rgb(252,212,176),g_(ax,0,.0045)*g_(z,1.468,.016)*(y<-.09)*.40)
c=mix(c,rgb(214,146,122),np.exp(-(((ax-.050)/.030)**2+((z-1.459)/.0065)**2))*front*.22)
c=mix(c,rgb(206,128,108),np.exp(-(((ax-.052)/.032)**4+((z-1.5175)/.0062)**2))*front*.42); c=mix(c,rgb(198,112,100),np.exp(-(((ax-.050)/.033)**4+((z-1.5075)/.0050)**2))*front*.30)
c=mix(c,rgb(222,142,116),g_(z,1.4015,.0032)*np.clip((.018-ax)/.012,0,1)*(y<-.09)*.35); c=mix(c,rgb(226,120,100),((ax>.094)&(z>1.43)&(z<1.53))*.32); c=mix(c,rgb(218,150,122),ss(1.392,1.372,z)*.35)
lw=np.minimum.reduce([soft((ins*1.),1.2)*0]) if False else 0
for sx in(-1,1): c=mix(c,rgb(142,66,60),np.exp(-(((x-sx*.0082)/.0030)**2+((z-1.4402)/.0015)**2))*(y<-.095)*.72)
# freckles: many tiny, some bigger, soft and uneven
rng=np.random.default_rng(5); fk=np.zeros(len(r)); tr=cKDTree(np.c_[x,z][front>.5]); idf=np.where(front>.5)[0]
for i in range(260):
    big=i<34; fx=rng.normal(0,.052) if rng.random()<.75 else rng.normal(0,.014); fz=cz+.008+rng.normal(0,.0115)+(.010 if abs(fx)<.02 else 0)
    if abs(fx)>.096: continue
    rad=rng.uniform(.0006,.0010) if big else rng.uniform(.0003,.00075); al=rng.uniform(.24,.48) if big else rng.uniform(.14,.40); k=idf[tr.query_ball_point([fx,fz],rad*2.4)]
    if len(k): a_=rng.uniform(.75,1.3); d=np.hypot((x[k]-fx)*a_,(z[k]-fz)/a_); fk[k]=np.maximum(fk[k],(1-ss(rad*.35,rad*1.6,d))*al)
c=mix(c,rgb(176,98,66),fk)
# lips: rosy, darker towards the mouth line, fine vertical creases, a soft light on the lower lip
dz=z-1.4139; crease=fbm(np.c_[x*1.0,dz*.18,y*0],820,2,12); L1=np.where(dz>0,1.,0.)[:,None]*rgb(196,88,88)+np.where(dz>0,0.,1.)[:,None]*rgb(216,104,100); L1=L1*(1+.22*crease)[:,None]; L1=mix(L1,rgb(150,54,62),g_(dz,0,.0013)*.75); L1=mix(L1,rgb(240,150,142),g_(dz,-.0042,.0018)*g_(x,0,.013)*.45); c=mix(c,L1,np.clip(lipm*1.25,0,1)*.86)
# scalp and a soft hairline of tiny strokes
scal=(sp[:,0]<.80)&(sp[:,0]-sp[:,2]<.28)&(z>EY[2]-.03)&(~ins)&((z>EY[2]+.062)|(y>.0))&~(((s.uv[:,0]<.19)|(s.uv[:,0]>.81))&(s.uv[:,1]>.16)&(s.uv[:,1]<.40)); sm=soft(scal*1.,2.2); wide=soft(scal*1.,12); st_=fbm(np.c_[np.arctan2(x,-y)*.11,z*.10,y*0],1100,2,15)
c=mix(c,rgb(158,36,84),np.clip(np.maximum(sm*1.1,ss(.06,.55,wide+.55*st_*(wide>.02))*.75),0,1)*.92)
# old painted brows away; a soft shade under the new hairs
brow=(sp.mean(1)<.70)&(ax<.10)&(z>EY[2]+.030)&(z<EY[2]+.085)&(y<-.02)&(~scal); bm=np.clip(soft(brow*1.,6)*2.0,0,1); c=mix(c,rgb(240,182,142)*(1+.05*n2+.04*n3)[:,None],bm*.92)
bx,bm_,bh=P['brows']['curve']; bw=np.interp(ax,bx,bh); bs=(1-ss(.72,1.22,np.abs(z-np.interp(ax,bx,bm_)-.0006)/np.maximum(bw,.0007)))*ss(bx[0]-.0008,bx[0]+.0050,ax)*(1-ss(bx[-1]-.001,bx[-1]+.0012,ax))*(y<-.03); bs=bs*(.90+.5*fbm(np.c_[ax*.6,(z-np.interp(ax,bx,bm_))*2.2,y*0],900,2,18)); c=mix(c,rgb(118,62,56),bs*.88)
# dark, soft lash line keeps the eye deep
ld=cKDTree(P['lashes']['root']).query(r,distance_upper_bound=.006)[0]; ls=np.where(np.isfinite(ld),1-ss(.0002,.0017,ld),0)*(z>1.4775+.0095*(ax-.019)/.06); c=mix(c,rgb(92,44,46),soft(ls,2.5)*.45)
c=np.where(ins[:,None],base*np.array([.36,.17,.18]),c); s.col=c
# pores and tiny unevenness; oilier on nose and forehead, wet lips
pore=np.minimum(vnoise(r*1500,31),vnoise(r*1500+7.3,32)); lp=np.clip(lipm*1.3,0,1); face_=front*(1-lp)*(~ins); s.hgt+=face_*(.000075*(pore-.33)+.00005*n3+.00005*n2)+lp*(.00022*crease); bump=np.asarray(Image.open(MP+'TEX_spring_head_bump.png').convert('L').resize((2048,2048)),float)/255; s.hgt+=bump[s.m]*.0003*(1-lp)
oil=np.maximum(g_(ax,0,.012)*g_(z,1.455,.022),.6*g_(ax,0,.035)*g_(z,1.535,.02))*front; s.rough=np.clip(.52-.13*oil+.10*n3-.06*blush,.3,.7); s.rough=s.rough*(1-lp)+lp*(.27+.10*crease); s.rough=np.where(ins,.75,s.rough)
put('skin',s,0,0,['head'],1.0)
A=AT['skin']; k=(~ins)&(z<1.392)&(ax<.03)&(y>-.06)&(y<.0); A['c'][4:60,4:60]=np.median(c[k],0) if k.sum()>50 else rgb(228,172,138); A['o'][4:60,4:60]=[1,.5,0]
for n in('neck','ankleL','ankleR'): P[n]['uv2']=np.tile([32/2048,1-32/2048],(len(P[n]['uv']),1)); P[n]['atlas']='skin'
