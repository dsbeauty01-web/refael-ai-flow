"""Colour match: takes the page picture of her resting face (front, mouth closed) and the approved picture, lays both on each other by 468 face marks and measures how much lighter/darker/redder every broad place of the skin must be.
Writes $W/head/correct.npy (64 x 64 x 3 over her UVs, slow changes only), used by bake.py. python3 match.py PAGE.png [amount]"""
from common import *; import os,lm
import sculpt
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
WH='/dev/shm/nw/head/'; M=sculpt.Model(WH+'m/nova',['Face','FaceParts']); r=np.load(WH+'rest.npz'); tp=np.load(WH+'tp.npz'); am=float(sys.argv[2]) if len(sys.argv)>2 else 1.
pg=np.asarray(Image.open(sys.argv[1]).convert('RGB'),np.float32)/255; pic=np.asarray(Image.open('/dev/shm/nw/raw/target.png').convert('RGB'),np.float32)/255; LG=lm.detect(pg)[:468]; LP=tp['LP'][:468]; L=tp['L2'][:468]
lin=lambda c:np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
# marks of the page on her mesh: page px -> picture px, and view px -> page px
a=RBFInterpolator(LG/1000,LP/1000,smoothing=1e-5,kernel='linear'); h,w=pg.shape[:2]; st=8; gy,gx=np.mgrid[0:h+1:st,0:w+1:st]; g=(a(np.stack([gx.ravel(),gy.ravel()],1)/1000)*1000).reshape(*gx.shape,2); yy,xx=np.mgrid[0:h,0:w]; px=[ndi.map_coordinates(g[...,k],[yy/st,xx/st],order=1,mode='nearest') for k in(0,1)]; pw=np.stack([ndi.map_coordinates(pic[...,k],[px[1],px[0]],order=1,mode='nearest') for k in range(3)],-1)
def skin(c): hs=cv2.cvtColor(c.astype(np.float32),cv2.COLOR_RGB2HSV); H=(hs[...,0]+180)%360-180; return (H>-4)&(H<45)&(hs[...,1]>.18)&(hs[...,1]<.75)&(hs[...,2]>.35)
face=np.zeros((h,w),np.uint8); OV=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]; cv2.fillPoly(face,[LG[OV].astype(np.int32)],1); no=np.zeros((h,w),np.uint8)
for R_ in ([33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246],[263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466],[70,63,105,66,107,55,65,52,53,46],[300,293,334,296,336,285,295,282,283,276]): cv2.fillPoly(no,[cv2.convexHull(LG[R_].astype(np.int32))],1)
ok=skin(pg)&skin(pw)&(face>0)&~ndi.binary_dilation(no>0,iterations=int(w*.014)); ok=ndi.binary_erosion(ok,iterations=3).astype(np.float32); SG=w*.03; b=lambda c:cv2.GaussianBlur(c*ok[...,None],(0,0),SG)/np.maximum(cv2.GaussianBlur(ok,(0,0),SG),1e-4)[...,None]; ra=b(pw)/np.maximum(b(pg),.02); cv=cv2.GaussianBlur(ok,(0,0),SG)
print('page / picture, middle of the skin',(np.median(pg[ok>0],0)/np.median(pw[ok>0],0)).round(3),'mean difference of broad colour',np.abs(b(pw)-b(pg))[ok>0].mean(0).round(4))
# her UVs -> page px through the marks of the generated head's front view
V2P=RBFInterpolator(L/1000,LG/1000,smoothing=1e-5,kernel='linear'); S=256; fid,bar,_=rast(uv*S,np.zeros(len(uv)),F,S,S); m=fid>=0; ff=F[fid[m]]; X=np.load(WH+'fit.npz')['Y1'][M.wi]; N=M.wnormals(np.load(WH+'fit.npz')['Y1'])[M.wi]; it=lambda q:(q[ff]*bar[m][:,:,None]).sum(1); pos=it(X); nz=it(N)[:,2]; VS,sc=tp['view'][:2]; vc=tp['view'][2:5]; v2=np.stack([(pos[:,0]-vc[0])*sc+VS/2,-(pos[:,1]-vc[1])*sc+VS/2],1); q=V2P(v2/1000)*1000
val=np.stack([ndi.map_coordinates(ra[...,k],[q[:,1],q[:,0]],order=1,mode='nearest') for k in range(3)],1); wt=ndi.map_coordinates(cv,[q[:,1],q[:,0]],order=1,mode='constant')*np.clip((nz-.3)/.3,0,1)*(pos[:,2]>.02); A_=np.zeros((S,S,3),np.float32); B_=np.zeros((S,S),np.float32); A_[m]=val*wt[:,None]; B_[m]=wt
med=(val*wt[:,None]).sum(0)/wt.sum(); print('whole skin factor',med.round(3)); sg=5; num=cv2.GaussianBlur(A_,(0,0),sg)+med*.02; den=cv2.GaussianBlur(B_,(0,0),sg)+.02; C=(num/den[...,None]); C=1+(np.clip(C,.72,1.35)-1)*am
old=np.load(WH+'correct.npy') if os.path.exists(WH+'correct.npy') else np.ones((S,S,3),np.float32); np.save(WH+'correct.npy',(old*C).astype(np.float32))
