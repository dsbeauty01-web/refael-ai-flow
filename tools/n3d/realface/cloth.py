"""cloth colours nearer to the picture: mustard scarf, deep violet jacket, navy trousers; painted blotches calmed, seams and weave crisper"""
from g import *
from scipy.ndimage import gaussian_filter as gf
def run(g):
    out={}
    for n in('A_color2','B_color2'):
        c=g.tex(n); r,gg,b=c[...,0],c[...,1],c[...,2]; lum=c@[.3,.59,.11]; yel=gf(((r>.45)&(gg>.30)&(b<gg*.62)).astype(float),1.5); vio=gf(((b>r*1.12)&(r>gg*1.12)&(lum<.45)).astype(float),1.5); nav=gf(((np.abs(r-gg)<.05)&(b>r)&(lum<.35)).astype(float),1.5)
        cloth=np.clip(vio+nav,0,1); w=gf(cloth,14)+1e-3; low=gf(lum*cloth,14)/w; mean=gf(lum*cloth,90)/(gf(cloth,90)+1e-3); k=np.clip((mean/np.maximum(low,.02))**.55,.7,1.7); c=c*(1+(k[...,None]-1)*cloth[...,None])
        sh=c-np.stack([gf(c[...,i],1.6) for i in range(3)],-1); c=c+sh*.55
        for m,t in((yel,(.80,.74,.58)),(vio,(.86,.74,.90)),(nav,(.66,.74,1.02))): c=c*(1+(np.array(t)-1)*m[...,None])
        if n[0]=='B': S=len(c); c[int(.985*S):,int(.985*S):]=np.array([206,92,98])/255; c[int(.897*S):int(.913*S),int(.985*S):]=np.array([226,84,150])/255; c[int(.917*S):int(.933*S),int(.985*S):]=np.array([52,170,176])/255; c[int(.937*S):int(.953*S),int(.985*S):]=np.array([134,84,210])/255; y,x=int(.692*S),int(.806*S); c[y-8:y+9,x-8:x+9]=np.array([240,230,218])/255
        out[n]=np.clip(c,0,1)
    return out
