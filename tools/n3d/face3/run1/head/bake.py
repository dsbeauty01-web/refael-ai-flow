"""Step 4: the colours. Her Face UVs (2048) get: in front the approved PICTURE itself (through a smooth warp made from 468 face marks), at the sides and behind the painted generated head, matched in tone to the picture.
Hair, lashes and eyes of both sources are never taken: skin from around fills those places. The inside of the mouth keeps her old paint. Writes skin.webp (her own UVs, finished face only)."""
from common import *; import os
import sculpt
from scipy.spatial import cKDTree
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
from scipy.sparse.csgraph import dijkstra
WH='/dev/shm/nw/head/'; HERE=os.path.dirname(os.path.abspath(__file__)); S=2048; ev=lambda k,d:float(os.environ.get(k,d)); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
M=sculpt.Model(WH+'m/nova',['Face','FaceParts']); f=np.load(WH+'fit.npz'); rz=np.load(WH+'rest.npz'); tp=np.load(WH+'tp.npz'); TX,TFc,cls,Tuv_=tp['X'].astype(float),tp['F'],tp['cls'],tp['uv'].astype(float)
Y=f['Y1'][M.wi]; inside=rz['inside'][M.wi]; NYw=M.wnormals(f['Y1']); NY=NYw[M.wi]; old=np.asarray(Image.open(WH+'m/nova/tex_skin_color.webp').convert('RGB'),np.float32)/255
fid,bar,_=rast(uv*S,np.zeros(len(uv)),F,S,S); m=fid>=0; ff=F[fid[m]]; b=bar[m].astype(float); it=lambda q:(q[ff]*b[:,:,None]).sum(1) if q.ndim>1 else (q[ff]*b).sum(1); pos=it(Y); nor=it(NY); nor/=np.linalg.norm(nor,axis=1)[:,None]; t_in=inside[ff].all(1)
# ---- generated head
ty=cKDTree(f['Y1']); cen=TX[TFc].mean(1); near=ty.query(cen,distance_upper_bound=.012)[0]<.012; Tn=TFc[near]; ar=np.linalg.norm(np.cross(TX[Tn[:,1]]-TX[Tn[:,0]],TX[Tn[:,2]]-TX[Tn[:,0]]),axis=1)
rng=np.random.default_rng(1); cnt=np.maximum(1,np.round(ar/ar.sum()*3e6).astype(int)); ti=np.repeat(np.arange(len(Tn)),cnt); r1=np.sqrt(rng.random(len(ti))); r2=rng.random(len(ti)); bc=np.stack([1-r1,r1*(1-r2),r1*r2],1); sp=(TX[Tn[ti]]*bc[:,:,None]).sum(1).astype(np.float32); su=(Tuv_[Tn[ti]]*bc[:,:,None]).sum(1); c0_=cls[Tn].max(1)[ti]
fn=np.cross(TX[Tn[:,1]]-TX[Tn[:,0]],TX[Tn[:,2]]-TX[Tn[:,0]]); fn/=np.maximum(np.linalg.norm(fn,axis=1),1e-12)[:,None]; d,j=cKDTree(sp).query(pos.astype(np.float32),workers=2); gc=tex(timg,su[j])[:,:3]; c=c0_[j]; lg=dijkstra(M.G,indices=f['lidv'][:136],min_only=True,limit=.02); lg=np.where(np.isfinite(lg),lg,9.)[M.wi]; rimd=it(lg)
ec_=np.where(pos[:,:1]>0,ec[0],ec[1]); upper=pos[:,1]>ec_[:,1]-.002; inn_=np.abs(pos[:,0])<.0235; RIM=np.where(upper,ev('RIMU',.0085),np.where(inn_,.0062,ev('RIML',.0030)))
okG=(c==0)&(d<.0035)&((nor*fn[ti[j]]).sum(1)>.2)&~t_in&(rimd>RIM)
gh=cv2.cvtColor(gc[None].astype(np.float32),cv2.COLOR_RGB2HSV)[0]; gH=(gh[:,0]+180)%360-180; okG&=~((gH<-8)&(gh[:,1]>.38))&~((gH>27)&(gh[:,1]>.45))      # the generated brows are not taken: the brows come from the picture alone
# ---- the picture
pic=np.asarray(Image.open('/dev/shm/nw/raw/target.png').convert('RGB'),np.float32)/255; L,LP=tp['L2'][:468],tp['LP'][:468]; VS,sc=tp['view'][:2]; vc=tp['view'][2:5]; front=(lambda x,y:x)(0,0); key=np.unique(L.round(2),axis=0,return_index=True)[1]
w=RBFInterpolator(L[key]/1000,LP[key]/1000,smoothing=1e-5,kernel='linear'); gy,gx=np.mgrid[0:VS+1:20,0:VS+1:20]; g=w(np.stack([gx.ravel(),gy.ravel()],1)/1000)*1000; g=g.reshape(*gx.shape,2); g=ndi.gaussian_filter(g,(1,1,0)); v2=np.stack([(pos[:,0]-vc[0])*sc+VS/2,-(pos[:,1]-vc[1])*sc+VS/2],1); pp=np.stack([ndi.map_coordinates(g[...,k],[v2[:,1]/20,v2[:,0]/20],order=1,mode='nearest') for k in(0,1)],1)
hsv=cv2.cvtColor(pic,cv2.COLOR_RGB2HSV); H=(hsv[...,0]+180)%360-180; hair=(H<-6)&(H>-75)&(hsv[...,1]>.42)&(pic[...,0]<.78); brow=np.zeros(hair.shape,np.uint8); BR=[[70,63,105,66,107,55,65,52,53,46],[300,293,334,296,336,285,295,282,283,276]]; [cv2.fillPoly(brow,[LP[r].astype(np.int32)],1) for r in BR]; brow=ndi.binary_dilation(ndi.binary_opening((brow>0)&(H<4)&(hsv[...,1]>.40),iterations=3),iterations=3); lips=np.zeros(hair.shape,np.uint8); cv2.fillPoly(lips,[cv2.convexHull(LP[[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146]].astype(np.int32))],1); hair&=~brow&~ndi.binary_dilation(lips>0,iterations=5)
lab,n=ndi.label(hair); big=np.bincount(lab.ravel()); big[0]=0; hair=np.isin(lab,np.where(big>25)[0]); hair=ndi.binary_dilation(hair,iterations=5); lum=cv2.cvtColor(pic,cv2.COLOR_RGB2GRAY); sk0=(~hair&(pic[...,0]>pic[...,2]*1.12)).astype(np.float32); lb_=cv2.GaussianBlur(lum*sk0,(0,0),12)/np.maximum(cv2.GaussianBlur(sk0,(0,0),12),1e-3); nh=ndi.distance_transform_edt(~hair)<34; yb=np.zeros(hair.shape,bool); yb[:int(LP[[70,300],1].max())]=True; faint=(lum<lb_*.95)&nh&yb&~brow; hair=hair|ndi.binary_dilation(ndi.binary_opening(faint),iterations=3)      # thin faint hairs on the forehead are not skin
skinp=(pic[...,0]>pic[...,2]*1.12)&~hair|brow; skinp=ndi.binary_erosion(skinp,iterations=1).astype(np.float32); lk=lambda im:ndi.map_coordinates(im,[pp[:,1],pp[:,0]],order=1,mode='nearest')
pc=np.stack([ndi.map_coordinates(pic[...,k],[pp[:,1],pp[:,0]],order=3,mode='nearest') for k in range(3)],1); isb=lk(ndi.gaussian_filter(brow.astype(np.float32),1)); wp=np.maximum(ss(.50,.78,nor[:,2])*(lk(skinp)>.97)*okG,ss(.30,.45,nor[:,2])*(isb>.4)*(lk(skinp)>.9)*~t_in)*(pos[:,2]>.02)*(pos[:,1]>vc[1]-.085)
# ---- light of the picture taken out softly: the warm broad lamp from the upper left and the shade at the rims; the page puts its own light on
lam=nor@(np.array([-.35,.45,.82])/np.linalg.norm([-.35,.45,.82])); light=ev('DL0',.86)+(1-ev('DL0',.86))*ss(-.1,.95,lam); pa=np.clip(pc,0,1)/light[:,None]
both=(wp>.9)&okG; mid=both&(lk(brow.astype(np.float32))<.01)&(lk(lips.astype(np.float32))<.01); a_=cv2.GaussianBlur(np.zeros((2,2),np.float32),(0,0),1); gain=np.median(pa[mid],0)/np.median(gc[mid],0); edge=mid&(nor[:,2]<.9); ge=np.median(pa[edge],0)/np.median(gc[edge],0); print('tone: picture / generated, all',gain.round(3),'towards the sides',ge.round(3)); ga=np.clip(gc*ge,0,1)
img=np.zeros((S,S,3),np.float32); P_=img.copy(); G_=img.copy(); W_=np.zeros((S,S),np.float32); OK=np.zeros((S,S),bool); P_[m]=pa; G_[m]=ga; W_[m]=wp; OK[m]=okG
def fill(im,ok,sg=(3,8,20)):
    _,(iy,ix)=ndi.distance_transform_edt(~ok,return_indices=True); dd=ndi.distance_transform_edt(~ok); o=im[iy,ix]
    for s in sg: q=cv2.GaussianBlur(o,(0,0),s); k=np.clip(dd/(s*1.5),0,1)[...,None]; o=o*(1-k)+q*k
    return o
okp=ndi.binary_erosion(W_>.15,iterations=3); Wb=cv2.GaussianBlur(ndi.binary_erosion(W_>.15,iterations=14).astype(np.float32),(0,0),6)*np.minimum(1,W_*3); okg=ndi.binary_erosion(OK,iterations=5)
Gf=fill(G_,okg); Pf=fill(P_,okp)
# the generated paint is led to the picture's colours near the border (slow ratio, no step)
lo=lambda x,k,s:cv2.GaussianBlur(x*k[...,None],(0,0),s)/np.maximum(cv2.GaussianBlur(k,(0,0),s),1e-4)[...,None]; bw=np.zeros((S,S),np.float32); bw[m]=lk(brow.astype(np.float32)); bw=ndi.binary_dilation(bw>.02,iterations=22); kk=(okp&okg&~bw).astype(np.float32); ratio=lo(P_/np.maximum(G_,.05),kk,24); cov=cv2.GaussianBlur(kk,(0,0),60)[...,None]; cov=np.clip(cov*3,0,1); Gf=Gf*(1+(np.clip(ratio,.9,1.15)-1)*cov)
new=Gf*(1-Wb[...,None])+Pf*Wb[...,None]
# lid rims, a soft warm line under the lashes (not make up: the shade of the lid)
R_=np.full((S,S),9.,np.float32); R_[m]=rimd; U_=np.zeros((S,S),np.float32); U_[m]=upper; rimm=np.zeros((S,S),bool); rimm[m]=(rimd<RIM)
q=fill(new,~ndi.binary_dilation(rimm,iterations=2)&m,(3,8)); k=cv2.GaussianBlur(ndi.binary_dilation(rimm,iterations=2).astype(np.float32),(0,0),2)[...,None]; new=new*(1-k)+q*k
zl=np.zeros((S,S),np.float32); bw=np.zeros((S,S),np.float32); bw[m]=lk(brow.astype(np.float32)); bw=ndi.binary_dilation(bw>.02,iterations=8); Y_=np.zeros((S,S),np.float32); Y_[m]=pos[:,1]-ec_[:,1]; zl[(R_<.0195)&(Y_>-.004)&~bw]=1; zs=cv2.GaussianBlur(zl,(0,0),22)*np.clip(1-bw,0,1); vz=(m&(zl<.5)&~ndi.binary_dilation(bw>0,iterations=6)).astype(np.float32); vz[m]*=(pos[:,1]>1.150)*(pos[:,1]<1.235)*okG*(pos[:,2]>.02); bl=lo(new,vz+1e-6,75);      # a lid takes the calm skin colour around it
new=new*(1-zs[...,None]*.95)+bl*zs[...,None]*.95      # the lid: one calm skin colour, no streaks when it closes
cm_=np.zeros((S,S),np.float32); cx=np.minimum(np.linalg.norm((pos-[.0300,1.1345,.072])*[1,1,.5],axis=1),np.linalg.norm((pos-[-.0300,1.1345,.072])*[1,1,.5],axis=1)); cm_[m]=ss(.0085,.0025,cx)*(1-np.clip(lk(ndi.gaussian_filter(lips.astype(np.float32),1)),0,1)); ms=(m&(cm_<.05)).astype(np.float32); calm=lo(new,(m&(cv2.GaussianBlur(cm_,(0,0),3)<.35)).astype(np.float32)+1e-4,12); new=new*(1-.8*cm_[...,None])+calm*.8*cm_[...,None]      # the painted smile line outside the mouth corner is calmed: the form makes it, and it must not stay when she says O
sh=np.exp(-(R_/.0013)**2)*(.25+.75*U_)*ev('LIDSH',.16); sh=cv2.GaussianBlur(sh.astype(np.float32),(0,0),3)[...,None]; new=new*(1-sh*np.array([.55,.80,.85]))
ins=np.zeros((S,S),np.float32); ins[m]=t_in; iw=cv2.GaussianBlur(ins,(0,0),2)[...,None]; new=new*(1-iw)+np.array([.56,.25,.235],np.float32)*iw
# under the hair far from the face: dark root colour, so no light skin shines between locks
hz=np.zeros((S,S),np.float32); far=~okG&(c==1)&((pos[:,1]>1.235)|(pos[:,2]<-.03)&(pos[:,1]>1.14)); hz[m]=far; hz=cv2.GaussianBlur(hz,(0,0),12)[...,None]; new=new*(1-hz)+np.array([.22,.045,.10],np.float32)*hz
ab=np.zeros((S,S),np.float32); ax_=np.abs(pos[:,0]); ab[m]=ss(1.190,1.198,pos[:,1])*ss(.020,.008,pos[:,2])*ss(.050,.056,ax_)*ss(.0745,.0715,ax_); ab=cv2.GaussianBlur(ab,(0,0),5)[...,None]; new=new*(1-ab)+np.array([.30,.07,.14],np.float32)*ab      # above the ear: hair root colour under the gap of the cap
Nuv=A('Neck','uv.f32',2); ch=okG&(pos[:,1]<pos[:,1].min()+.03)&(pos[:,2]<.06); tone=np.median(ga[ch],0) if ch.sum()>500 else np.median(ga[okG],0); x0,y0=int(Nuv[:,0].min()*S)-6,int(Nuv[:,1].min()*S)-6; patch=np.zeros((S,S),bool); patch[y0:,x0:]=True; print('neck tone',tone.round(3),'old',old[patch].mean(0).round(3))
xx3=np.zeros((S,S),np.float32); xx3[m]=ss(.026,.034,np.abs(pos[:,0])); cr=np.exp(-((R_-.0058)/.0011)**2)*(Y_>.004)*xx3; cr=cv2.GaussianBlur((cr*ev('CREASE',.20)).astype(np.float32),(0,0),3)[...,None]; new=new*(1-cr*np.array([.65,1.,1.],np.float32))      # the soft fold over the lid
# ---- the painted crease round the nose wings is calmed (the form makes it)
al_=np.zeros((S,S),np.float32); wx=tp['LT'][[129,358,48,278,64,294,98,327]]; wx=wx[np.isfinite(wx).all(1)]; dw=np.min([np.linalg.norm((pos-w_)*[1,1,.6],axis=1) for w_ in wx],axis=0); nt_=tp['LT'][1]; al_[m]=ss(.0068,.0030,dw)*ss(.0060,.0085,np.abs(pos[:,0]-nt_[0])); al_=cv2.GaussianBlur(al_,(0,0),3); cal=lo(new,m.astype(np.float32)*(1-.9*al_)+1e-4,10); new=new*(1-.75*al_[...,None])+cal*.75*al_[...,None]
# ---- forehead and lids: spots and smudges that are not freckles go (old hair colour that crept in)
fz=np.zeros((S,S),np.float32); fz[m]=(pos[:,1]-ec_[:,1]>.011)&(pos[:,2]>.005)&(pos[:,1]<1.243); b5=np.zeros((S,S),np.float32); b5[m]=lk(brow.astype(np.float32)); fz=fz*(~ndi.binary_dilation(b5>.02,iterations=6)); fz=ndi.binary_erosion(fz>.5,iterations=2).astype(np.float32); L_=new@np.array([.3,.59,.11],np.float32)
for _ in range(3):
    gk=fz*(1-np.clip((cv2.GaussianBlur(L_*fz,(0,0),26)/np.maximum(cv2.GaussianBlur(fz,(0,0),26),1e-3)-L_)/.02,0,1)); base=lo(new,gk+1e-4,18); d_=(base-new)@np.array([.3,.59,.11],np.float32); red=(new[...,0]/np.maximum(new[...,1],.02))/(base[...,0]/np.maximum(base[...,1],.02)); k_=np.clip(np.maximum((np.abs(d_)-.018)/.02,(np.abs(red-1)-.05)/.05),0,1)*fz; k_=cv2.GaussianBlur(ndi.maximum_filter(k_,5),(0,0),2.5)[...,None]; new=new*(1-k_)+base*k_; L_=new@np.array([.3,.59,.11],np.float32)
# ---- soft shade of the hair on the skin: where the cap and the strands lie near, the skin is a little darker and warmer, so the hairline does not look cut out
try:
    import json; C_=np.load('/dev/shm/nw/hair/tmp/C.npz'); al=json.load(open('/dev/shm/nw/align.json')); HX=al['s']*C_['V'][(C_['kind']<2)&~C_['wisp']]@np.array(al['R']).T+np.array(al['t']); dh_=cKDTree(HX).query(pos,workers=2)[0]; hs=np.zeros((S,S),np.float32); hs[m]=np.exp(-(np.maximum(dh_-.0012,0)/.0042)**1.4)*(pos[:,2]>.0); hs=cv2.GaussianBlur(hs,(0,0),4)[...,None]; new=new*(1-hs*ev('HAIRSH',.5)*np.array([.55,.85,.80],np.float32))
except FileNotFoundError: print('no hair yet: no shade under the hair')
new=np.clip(new*np.array([1.06,1.09,1.11],np.float32),0,1)      # a touch lighter and peachier than the lit picture (judge, twice)
# ---- a softer blush
BL=ev('BLUSH',.34); ref=np.median(new[OK],0); ex=np.maximum(np.log(new[...,0]/np.maximum(new[...,1],.02))-np.log(ref[0]/ref[1]),0); lp=np.zeros((S,S),np.float32); lp[m]=lk(ndi.gaussian_filter(lips.astype(np.float32),2)); zz_=np.zeros((S,S),np.float32); zz_[m]=ss(.0,.05,pos[:,2])*(pos[:,1]<1.172); kb=BL*(1-np.clip(lp*3,0,1))*zz_*(1-np.clip(bw*1.,0,1)); new[...,1]*=np.exp(ex*kb); new[...,2]*=np.exp(ex*kb)
mask=m&~patch; out=old.copy(); _,(iy,ix)=ndi.distance_transform_edt(~mask,return_indices=True); grow=ndi.binary_dilation(mask,iterations=6); out[grow]=new[iy,ix][grow]; yy_,xx_=np.mgrid[0:S,0:S]; out[~grow&(xx_>S*.86)&(yy_>S*.86)]=tone*ev('NECKK',1.); out[patch]=tone*ev('NECKK',1.)
COR=WH+'correct.npy'      # slow colour correction measured on the page against the picture (see match.py)
if os.path.exists(COR) and not os.environ.get('NOCOR'): out=np.clip(out*cv2.resize(np.load(COR),(S,S),interpolation=cv2.INTER_LINEAR),0,1)
im=Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)); im.save(WH+'out/skin_new.png'); im.save(HERE+'/skin.webp',quality=int(ev('Q',88)),method=6); print('skin.webp',os.path.getsize(HERE+'/skin.webp')//1024,'KB; from the picture %.0f %%, generated head %.0f %% of the face texels'%(100*(Wb[m]>.5).mean(),100*okG.mean()))
im.resize((1024,1024)).save(WH+'out/skin_s.jpg')
