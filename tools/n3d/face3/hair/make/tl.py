import numpy as np,colorsys
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
T='/dev/shm/f3/hair/tmp/'
def load(f):
    d=np.load(T+f+'.npz'); V,F,UV,N=d['V'],d['F'],d['UV'],d['N']; img=np.asarray(Image.open(T+f+'_col.png').convert('RGB')).astype(np.float32)/255
    return V,F,UV,N,img
def samp(img,uv):
    h,w=img.shape[:2]; x=np.clip(uv[:,0]%1*w-.5,0,w-1.001); y=np.clip((1-uv[:,1]%1)*h-.5,0,h-1.001); x0=x.astype(int); y0=y.astype(int); fx=(x-x0)[:,None]; fy=(y-y0)[:,None]
    return (img[y0,x0]*(1-fx)+img[y0,x0+1]*fx)*(1-fy)+(img[y0+1,x0]*(1-fx)+img[y0+1,x0+1]*fx)*fy
def hsv(c):
    mx=c.max(1); mn=c.min(1); d=mx-mn+1e-9; r,g,b=c.T; h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60; return h%360,d/(mx+1e-9),mx
def weld(V,tol=1e-5):
    q=np.round(V/tol).astype(np.int64); _,idx,inv=np.unique(q,axis=0,return_index=True,return_inverse=True); return idx,inv.ravel()
def comps(F,n):
    g=coo_matrix((np.ones(len(F)*3),(np.r_[F[:,0],F[:,1],F[:,2]],np.r_[F[:,1],F[:,2],F[:,0]])),shape=(n,n)); return connected_components(g,directed=False)
