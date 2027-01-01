from common import *; import lm,json
S=900
imH,fidH,barH=(lambda p2,z,sc:(lambda fid,bar,zb:(shade(fid,bar,FA,col=colA),fid,bar))(*rast(p2,z,FA,S,S)))(*view(PA,FA,np.eye(3),S,S,pad=1.5))
LH=lm.detect(imH); XH,fH,bH=lm.lift(LH,fidH,barH,FA,PA); onface=(fH>=0)&(fH<len(F))
R=rotY(np.radians(-90)); s=1;t=np.zeros(3)
for it in range(5):
    p2,z,_=view(TP,TF,R,S,S,pad=1.5);fid,bar,_=rast(p2,z,TF,S,S);im=shade(fid,bar,TF,uv=Tuv,img=timg);L=lm.detect(im);XT,fT,bT=lm.lift(L,fid,bar,TF,TP)
    c=tex(timg,(Tuv[TF[np.maximum(fT,0)]]*bT[:,:,None]).sum(1)); skin=(c[:,0]>c[:,2]*1.25)&(c[:,1]>c[:,2]*.95)&(c[:,0]>.5)   # skin, not magenta hair
    ok=onface&(fT>=0)&skin&(XH[:,1]>1.150)   # upper face only: the Tripo mouth is open
    w=ok.astype(float)
    for k in range(4):
        s,Rn,t=umeyama(XT[ok],XH[ok],w[ok]); r=np.linalg.norm(s*XT@Rn.T+t-XH,axis=1); w=np.where(ok,1/(1+(r/.004)**2),0)
    print(it,'marks',ok.sum(),'s',s,'median err mm',np.median(r[ok])*1e3,'p90',np.percentile(r[ok],90)*1e3); R=Rn
np.savez('align1.npz',s=s,R=R,t=t,XT=XT,XH=XH,ok=ok,LT=L,LH=LH,fT=fT,bT=bT,fH=fH,bH=bH)
o=(im*255).astype(np.uint8).copy()
for (x,y),k in zip(L,ok): cv2.circle(o,(int(x),int(y)),2,(0,255,0) if k else (255,0,0),-1)
Image.fromarray(o).save('out/align1.jpg'); print(R,t)
