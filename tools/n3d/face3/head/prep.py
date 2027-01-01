"""Step 1 of the fit: the Tripo head in her space with a class for every point. Needs the raw Tripo file (never in the repo) and align.json. [round 3] FACE_ALIGN=1 fits at the landmark best-fit size (face_align.json, 0.2038) instead: tried, and it fails (her 23.8 mm eyeballs do not fit the Tripo sockets at that size: sunken eyes, balls through the temples). Her size and proportions are kept in rest.py instead.
python3 prep.py  ->  $W/head/tp.npz : X (points in her space), N, F, uv, cls (0 skin, 1 hair, 2 cloth, 3 eyeball, 4 inside of the mouth), eye opening outlines, landmark lifts."""
from common import *; import json, lm
from scipy import ndimage as ndi
WH='/dev/shm/f3/head/'; import os; al=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/face_align.json' if os.environ.get('FACE_ALIGN') else '/dev/shm/f3/align.json')); s,R,t=al['s'],np.array(al['R']),np.array(al['t']); X=s*TP@R.T+t; N=vnormals(X,TF)
tc=tex(timg,Tuv)[:,:3]; r,g,b=tc.T
hair=(g<r*.42)&(b>g*1.25)&(r>.2); cloth=((b<r*.38)&(g>r*.55)&(r>.45))|((b>r*1.05)&(b>g*1.2)); cls=np.zeros(len(X),np.int8); cls[hair]=1; cls[cloth]=2
# the front picture: eye openings and landmarks
S=1400; sc=S/.24; c0=np.array([0,1.16,0]); p2=np.stack([(X[:,0]-c0[0])*sc+S/2,-(X[:,1]-c0[1])*sc+S/2],1); cen=X[TF].mean(1); keep=np.where((np.linalg.norm(cen-c0,axis=1)<.2)&(cen[:,2]>-.02))[0]
fid,bar,zb=rast(p2,X[:,2],TF[keep],S,S); fidk=np.where(fid>=0,keep[np.maximum(fid,0)],-1); im=shade(fid,bar,TF[keep],uv=Tuv,img=timg); L=lm.detect(im); XT,fT,bT=lm.lift(L,fidk,bar,TF,X)
rr,gg,bb=im[...,0],im[...,1],im[...,2]; mx=im.max(2); mn=im.min(2); ball=((mx-mn<.16)&(mx>.5))|((gg>rr*1.04)&(gg>bb*1.1)); ball&=fid>=0; ball=ndi.binary_opening(ball,iterations=3); lab,n=ndi.label(ball); yy,xx=np.mgrid[0:S,0:S]; hulls=[]; inside=np.zeros((S,S),bool)
for e in ec:
    px,py=int((e[0]-c0[0])*sc+S/2),int(-(e[1]-c0[1])*sc+S/2); win=(np.abs(xx-px)<.03*sc)&(np.abs(yy-py)<.025*sc); cnt=np.bincount(lab[win].ravel(),minlength=n+1); cnt[0]=0; big=np.where(cnt>cnt.max()*.08)[0]; m=np.isin(lab,big)&win
    hull=cv2.convexHull(np.argwhere(m)[:,::-1].astype(np.int32))[:,0]; hm=np.zeros((S,S),np.uint8); cv2.fillConvexPoly(hm,hull,1); inside|=ndi.binary_dilation(hm.astype(bool),iterations=3); hulls.append(np.stack([(hull[:,0]-S/2)/sc+c0[0],-(hull[:,1]-S/2)/sc+c0[1]],1))
# inside of the mouth: the inner lip ring of the landmark model
INNER=[78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95]; mm=np.zeros((S,S),np.uint8); cv2.fillPoly(mm,[L[INNER].astype(np.int32)],1); mm=mm.astype(bool)
teeth=(mx-mn<.14)&(mx>.6); dark=mx<.22; lipzone=ndi.binary_dilation(mm,iterations=int(.004*sc)); mouth=mm|(lipzone&(teeth|dark)); mouth=ndi.binary_closing(mouth,iterations=2)
vx=np.clip(np.round(p2[:,0]).astype(int),0,S-1); vy=np.clip(np.round(p2[:,1]).astype(int),0,S-1); front=(X[:,2]>zb[vy,vx]-.012)&(X[:,2]>.02)
cls[front&inside[vy,vx]&(cls==0)]=3; cls[front&mouth[vy,vx]&(cls!=1)]=4
# teeth and tongue behind the lips that the picture did not see
deep=(cls==0)&(np.abs(X[:,0])<.03)&(X[:,1]>L[INNER][:,1].min()*0+(-(L[INNER][:,1].max()-S/2)/sc+c0[1]))&(X[:,1]<(-(L[INNER][:,1].min()-S/2)/sc+c0[1]))&(X[:,2]<zb[vy,vx]-.004)&(X[:,2]>.0); cls[deep]=4
for e in ec: cls[(cls==0)&(tc.max(1)<.50)&(np.linalg.norm(X-(e+[0,-.002,.02]),axis=1)<.027)]=5   # lashes: spikes of their own, not skin
# [face3] this head has magenta BROWS, the hair rule takes them: hair points in front, inside the brow outline of the landmark model (grown by 4 mm), are skin again (their colour is the brow paint)
BROW=[[70,63,105,66,107,55,65,52,53,46],[300,293,334,296,336,285,295,282,283,276]]; bm=np.zeros((S,S),np.uint8)
for ix_ in BROW: cv2.fillConvexPoly(bm,cv2.convexHull(L[ix_].astype(np.int32)),1)
bm=ndi.binary_dilation(bm.astype(bool),iterations=int(.004*sc)); isbrow=(cls==1)&front&bm[vy,vx]; cls[isbrow]=0; print('brow points given back to the skin',int(isbrow.sum()))
print('lash',(cls==5).sum(),'points',len(X),'skin',(cls==0).sum(),'hair',(cls==1).sum(),'cloth',(cls==2).sum(),'eyeball',(cls==3).sum(),'mouth',(cls==4).sum())
np.savez(WH+'tp.npz',X=X.astype(np.float32),N=N.astype(np.float32),F=TF,uv=Tuv.astype(np.float32),cls=cls,hullL=hulls[0],hullR=hulls[1],LT=XT,LTf=fT,L2=L,view=np.array([S,sc,*c0]))
o=im.copy(); cm={1:(1,0,1),2:(1,1,0),3:(0,0,1),4:(0,1,1),5:(1,0,0)}; f=fidk; m=f>=0; c=cls[TF[f[m]]].max(1); oo=o[m]
for k,v in cm.items(): oo[c==k]=oo[c==k]*.5+np.array(v)*.5
o[m]=oo
for x,y in L[:468]: cv2.circle(o,(int(x),int(y)),2,(0,1,0),-1)
Image.fromarray((o*255).astype(np.uint8)).save(WH+'out/prep.jpg',quality=85)
