"""Step 1 of the fit: the Tripo head in her space with a class for every point. Needs the raw Tripo file (never in the repo) and align.json.
python3 prep.py  ->  $W/head/tp.npz : X (points in her space), N, F, uv, cls (0 skin, 1 hair, 2 cloth, 3 eyeball, 4 inside of the mouth), eye opening outlines, landmark lifts."""
from common import *; import json, lm
from scipy import ndimage as ndi
WH='/dev/shm/nw/head/'; al=json.load(open('/dev/shm/nw/align.json')); s,R,t=al['s'],np.array(al['R']),np.array(al['t']); X=s*TP@R.T+t; N=vnormals(X,TF)
tc=tex(timg,Tuv)[:,:3]; r,g,b=tc.T
hair=(g<r*.48)&(b>g*1.15)&(r>.1); cloth=((b<r*.38)&(g>r*.55)&(r>.45))|((b>r*1.05)&(b>g*1.2)); cls=np.zeros(len(X),np.int8); cls[hair|((tc.max(1)<.27)&(np.abs(X[:,1]-1.178)+np.abs(np.abs(X[:,0])-.036)>.05))]=1; cls[cloth]=2
# the front picture: eye openings and landmarks
S=1400; sc=S/.24; c0=np.array([0,1.16,0]); p2=np.stack([(X[:,0]-c0[0])*sc+S/2,-(X[:,1]-c0[1])*sc+S/2],1); cen=X[TF].mean(1); keep=np.where((np.linalg.norm(cen-c0,axis=1)<.2)&(cen[:,2]>-.02))[0]
fid,bar,zb=rast(p2,X[:,2],TF[keep],S,S); fidk=np.where(fid>=0,keep[np.maximum(fid,0)],-1); im=shade(fid,bar,TF[keep],uv=Tuv,img=timg); L=lm.detect(im); XT,fT,bT=lm.lift(L,fidk,bar,TF,X)
# [face3] the picture itself: a similarity from its marks to this front view; the eye openings are read from the PICTURE (the generated eyes came out smaller)
pic=np.asarray(Image.open('/dev/shm/nw/raw/target.png').convert('RGB'),np.float32)/255; LP=lm.detect(pic); SIM,_=cv2.estimateAffinePartial2D(LP[:468].astype(np.float32),L[:468].astype(np.float32),method=cv2.LMEDS); print('picture -> view scale',np.hypot(SIM[0,0],SIM[1,0]).round(4),'mark error px',np.abs(LP[:468]@SIM[:,:2].T+SIM[:,2]-L[:468]).mean(0).round(2),'mm a view px',1e3/sc)
K=4; big_=cv2.resize(pic,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC); rr,gg,bb=big_[...,0],big_[...,1],big_[...,2]; mx=big_.max(2); mn=big_.min(2); ball=((mx-mn<.17)&(mx>.42))|((gg>rr*1.06)&(gg>bb*1.05)); ball[:400*K]=0; ball[480*K:]=0; ball=ndi.binary_opening(ball,iterations=3); lab,n=ndi.label(ball); yy,xx=np.mgrid[0:S,0:S]; hulls=[]; inside=np.zeros((S,S),bool); IRIS=[468,473] if len(LP)>468 else None; YX=np.mgrid[0:big_.shape[0],0:big_.shape[1]]
for ring in ([263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466],[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246]):   # her own left (x+) first
    c_=LP[ring].mean(0)*K; win=(np.abs(YX[1]-c_[0])<52*K)&(np.abs(YX[0]-c_[1])<36*K); cnt=np.bincount(lab[win].ravel(),minlength=n+1); cnt[0]=0; big=np.where(cnt>cnt.max()*.05)[0]; m=np.isin(lab,big)&win
    hull=cv2.convexHull(np.argwhere(m)[:,::-1].astype(np.int32))[:,0].astype(float)/K; h2=hull@SIM[:,:2].T+SIM[:,2]; hm=np.zeros((S,S),np.uint8); cv2.fillConvexPoly(hm,h2.astype(np.int32),1); inside|=ndi.binary_dilation(hm.astype(bool),iterations=3); hulls.append(np.stack([(h2[:,0]-S/2)/sc+c0[0],-(h2[:,1]-S/2)/sc+c0[1]],1)); print('eye opening of the picture mm',((hulls[-1].max(0)-hulls[-1].min(0))*1e3).round(1),'middle',hulls[-1].mean(0).round(4),'picture px',hull.min(0),hull.max(0))
# brows are painted in the colour of the hair: they are skin for the fit
BR=[[70,63,105,66,107,55,65,52,53,46],[300,293,334,296,336,285,295,282,283,276]]; brow=np.zeros((S,S),np.uint8); [cv2.fillPoly(brow,[cv2.convexHull(L[r].astype(np.int32))],1) for r in BR]; brow=ndi.binary_dilation(brow.astype(bool),iterations=int(.0035*sc))
vx=np.clip(np.round(p2[:,0]).astype(int),0,S-1); vy=np.clip(np.round(p2[:,1]).astype(int),0,S-1); front=(X[:,2]>zb[vy,vx]-.012)&(X[:,2]>.02)
cls[front&inside[vy,vx]&(cls==0)]=3; cls[front&brow[vy,vx]&(cls==1)&(tc[:,0]<.62)]=0
for e in ec: cls[(cls==0)&(tc.max(1)<.50)&(np.linalg.norm(X-(e+[0,-.002,.02]),axis=1)<.027)]=5   # lashes: spikes of their own, not skin
print('lash',(cls==5).sum(),'points',len(X),'skin',(cls==0).sum(),'hair',(cls==1).sum(),'cloth',(cls==2).sum(),'eyeball',(cls==3).sum(),'mouth',(cls==4).sum())
np.savez(WH+'tp.npz',LP=LP,SIM=SIM,X=X.astype(np.float32),N=N.astype(np.float32),F=TF,uv=Tuv.astype(np.float32),cls=cls,hullL=hulls[0],hullR=hulls[1],LT=XT,LTf=fT,L2=L,view=np.array([S,sc,*c0]))
o=im.copy(); cm={1:(1,0,1),2:(1,1,0),3:(0,0,1),4:(0,1,1),5:(1,0,0)}; f=fidk; m=f>=0; c=cls[TF[f[m]]].max(1); oo=o[m]
for k,v in cm.items(): oo[c==k]=oo[c==k]*.5+np.array(v)*.5
o[m]=oo
for x,y in L[:468]: cv2.circle(o,(int(x),int(y)),2,(0,1,0),-1)
Image.fromarray((o*255).astype(np.uint8)).save(WH+'out/prep.jpg',quality=85)
