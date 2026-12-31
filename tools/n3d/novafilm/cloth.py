"""Clothes that answer the movement and folds with real dark and light (lane n43). NF=<folder of unpack.mjs> python3 cloth.py
1. flm_Trousers.bin: a point value _FLM for the page (live/novafilmlook.js): x = how loose the cloth of the LEFT leg is at this point, y = the same for the RIGHT leg (most where the leg balloons over the cuff, nothing at waist, cuff, shoe), z = the cords at the waist (0 at the knot, 1 at the tips).
2. only with FOLDS=1 (tried and switched off): tex_A_color2.png, tex_B_color2.png = the cloth pictures with their own fold map worked in."""
import numpy as np,sys,os,io
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from g import *
from PIL import Image; from scipy.ndimage import gaussian_filter as gfl; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
P=skin('Trousers'); I=arr('Trousers','I'); N=len(P); x,y,z=P.T
g=coo_matrix((np.ones(len(I)*3),(np.r_[I[:,0],I[:,1],I[:,2]],np.r_[I[:,1],I[:,2],I[:,0]])),shape=(N,N)); nc,lab=connected_components(g,directed=False); sz=np.bincount(lab); big=np.argsort(-sz)[:1]
F=np.zeros((N,4),np.float32); main=(np.abs(x)<.21)&(np.abs(x)>.012)&(y>.10)&(y<.62); leg=main*ss(.60,.42,y)*ss(.105,.17,y); leg*=.35+.65*ss(.40,.20,y); F[:,0]=leg*(x>0); F[:,1]=leg*(x<0)
rep=[]
for c in np.flatnonzero((sz>12)&(sz<1500)):
    k=lab==c; p=P[k]
    if abs(p[:,0].mean())<.09 and p[:,2].mean()>.045 and p[:,1].max()<.82 and p[:,1].min()>.50 and np.ptp(p[:,1])>.025 and np.ptp(p[:,0])<.05: F[k,2]=ss(p[:,1].max()-.012,p[:,1].min(),p[:,1]); rep.append((int(k.sum()),p.mean(0).round(3).tolist(),round(float(np.ptp(p[:,1])),3)))
F.tofile(D+'flm_Trousers.bin'); print('trousers: islands',nc,'main',int(main.sum()),'loose leg points',int((leg>.05).sum()),'cords',rep)
for nm,amt in ((('A',1.0),('B',1.15)) if os.environ.get('FOLDS') else ()):      # OFF: an outside judge (round 2) read the reworked jacket as crumpled foil. The cloth pictures stay as lane n36 painted them
    n=np.asarray(Image.open(D+f'tex_{nm}_normal.webp').convert('RGB'),np.float32)/127.5-1; c=np.asarray(Image.open(D+f'tex_{nm}_color2.webp').convert('RGB'),np.float32)/255
    S=float(os.environ.get('FSIGN','1')); div=np.gradient(n[...,0],axis=1)+S*np.gradient(n[...,1],axis=0)*-1; cav=gfl(div,3.0)*9+gfl(div,9.0)*16; cav=np.clip(cav,-1,1); cav=np.asarray(Image.fromarray(cav).resize(c.shape[1::-1],Image.BICUBIC))
    dark=np.clip(-cav,0,1)[...,None]*amt; lite=np.clip(cav,0,1)[...,None]*amt; o=c*(1-dark*np.array([.46,.50,.36]))*(1+lite*np.array([.26,.22,.16])); Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8)).save(D+f'tex_{nm}_color2.png'); print(nm,'folds: valleys',float((dark>.15).mean().round(3)),'ridges',float((lite>.15).mean().round(3)))
