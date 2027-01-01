"""residual of the page face against the picture, mark by mark, in mm of her (rest size) -> lmres.npz"""
import sys,os,numpy as np,cv2; sys.path.insert(0,os.environ['NW']+'/head'); import lm; from PIL import Image
im=lambda f:np.asarray(Image.open(f).convert('RGB'),np.float32)/255
LP=lm.detect(im('/dev/shm/nw/raw/target.png'))[:468]; L=lm.detect(im(sys.argv[1]))[:468]; stable=[33,133,362,263,168,6,197,10,338,109,151,9,61,291,13,14]
A,_=cv2.estimateAffinePartial2D(L.astype(np.float32),LP.astype(np.float32),method=cv2.LMEDS); R=L@A[:,:2].T+A[:,2]; E=(LP-R)*.4544; th=np.radians(-2.6)   # the picture's head is rolled 2.6 degrees
c,s=np.cos(th),np.sin(th); th2=np.arctan2(A[1,0],A[0,0]); c,s=np.cos(-th2),np.sin(-th2); E=E@np.array([[c,-s],[s,c]]).T; E[:,1]*=-1
n=lambda P,a,b:np.linalg.norm(P[a]-P[b])
print('roll',np.degrees(th2).round(2),'mean mm',np.linalg.norm(E,axis=1).mean().round(2)); 
for nm,a,b in(('nose width',129,358),('nose length',168,2),('face width',234,454),('mouth width',61,291),('eye-chin',168,152),('lips',0,17),('brow-eye',105,159),('jaw',172,397)): print(nm,'page/picture',(n(R,a,b)/n(LP,a,b)).round(3))
np.savez('/dev/shm/nw/lmres.npz',E=E)
