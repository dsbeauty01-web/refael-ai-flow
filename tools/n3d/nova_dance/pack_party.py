import cv2,numpy as np,json,os,sys,glob
O=sys.argv[1]; D='/dev/shm/dl/cr_party/'; J={}
for n in('bop','pip','lumi'):
    fr=sorted(glob.glob(D+n+'_???.png')); 
    if not fr: continue
    ids=[int(f[-7:-4]) for f in fr]; N=48; im0=cv2.imread(fr[0],-1); s=300/im0.shape[0]; w,h=int(round(im0.shape[1]*s)),300; cols=8; sh=np.zeros((6*h,cols*w,4),np.uint8); ys=[]
    for i in range(N):
        im=cv2.imread(fr[int(np.argmin([abs(a-i) for a in ids]))],-1).astype(np.float32); a=im[:,:,3:]/255; p=np.concatenate([im[:,:,:3]*a,a*255],2); p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA); al=p[:,:,3:]/255; c=np.where(al>.01,p[:,:,:3]/np.maximum(al,.01),0).clip(0,255); sh[(i//cols)*h:(i//cols+1)*h,(i%cols)*w:(i%cols+1)*w]=np.concatenate([c,p[:,:,3:]],2).astype(np.uint8); q=np.where(al[:,:,0].max(1)>.3)[0]; ys.append(q[-1]-q[0])
    cv2.imwrite(f'{O}/party_{n}.webp',sh,[cv2.IMWRITE_WEBP_QUALITY,86]); J[n]=dict(w=w,h=h,N=N,cols=cols,fill=round(float(np.median(ys))/h,3)); print(n,len(fr),J[n],os.path.getsize(f'{O}/party_{n}.webp')//1024,'KB')
json.dump(J,open(O+'/party.json','w'))
