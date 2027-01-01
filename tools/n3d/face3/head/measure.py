"""Numbers and the error map: python3 measure.py  ->  $W/head/out/fit-error.jpg and printed numbers (fit error in mm on skin, change against today's skin where the hair cap sits)."""
from common import *; import os
import sculpt
from scipy.spatial import cKDTree
WH='/dev/shm/f3/head/'; HERE=os.path.dirname(os.path.abspath(__file__)); M=sculpt.Model(WH+'m/nova',['Face','FaceParts']); f=np.load(WH+'fit.npz'); C=np.load(HERE+'/wrap.npz'); tp=np.load(WH+'tp.npz'); TX,TN,cls=tp['X'].astype(float),tp['N'].astype(float),tp['cls']
Pw=M.Pw; X1=Pw+C['dX'].astype(float); XS=X1+C['dS'].astype(float); Y1=f['Y1']; sk=np.where(cls==0)[0]; t=cKDTree(TX[sk]); ok=f['okS']
def dist(X):
    d,j=t.query(X); c=TX[sk[j]]; n=TN[sk[j]]; pl=np.abs(((X-c)*n).sum(1)); lat=np.sqrt(np.maximum(d*d-pl*pl,0)); return np.where(lat<.002,pl,d)
S=560; sc=S/.24; c0=np.array([0,1.165,0]); rows=[]; print('skin points that had a Tripo skin target:',ok.sum(),'of',M.nw)
def jet(v): v=np.clip(v,0,1); return np.stack([np.clip(1.5-np.abs(4*v-3),0,1),np.clip(1.5-np.abs(4*v-2),0,1),np.clip(1.5-np.abs(4*v-1),0,1)],1)
for nm,X,sel in (('the fit itself (her face with the smile, left and right free)',Y1,ok),('the model: rest + smileOpen at full (left = right)',XS,ok),('the model at rest, upper face only (above the mouth)',X1,ok&(Pw[:,1]>1.155))):
    e=dist(X); print('%-62s mean %.2f mm  median %.2f  p95 %.2f  worst %.2f'%(nm,e[sel].mean()*1e3,np.median(e[sel])*1e3,np.percentile(e[sel],95)*1e3,e[sel].max()*1e3)); col=jet(e/.004); col[~sel]=[.6,.6,.6]; im=[]
    for Rv in (np.eye(3),rotY(np.radians(-45))):
        Q=(X-c0)@Rv.T; p2=np.stack([Q[:,0]*sc+S/2,-Q[:,1]*sc+S/2],1); fid,bar,zb=rast(p2,Q[:,2],M.Iw,S,S); im.append(shade(fid,bar,M.Iw,col=col,bg=(1,1,1)))
    rows.append(np.concatenate(im,1))
bar_=np.tile(jet(np.linspace(0,1,S*2))[None],(18,1,1)); out=(np.concatenate(rows+[bar_],0)*255).astype(np.uint8).copy()
for k,txt in enumerate(('fit (smile on)','model: rest + smileOpen','model rest, upper face')): cv2.putText(out,txt,(6,k*S+18),cv2.FONT_HERSHEY_SIMPLEX,.5,(0,0,0),1)
cv2.putText(out,'0 mm',(4,3*S+14),cv2.FONT_HERSHEY_SIMPLEX,.45,(255,255,255),1); cv2.putText(out,'4 mm and more (grey = no Tripo skin there: hair, eye, mouth)',(S*2-470,3*S+14),cv2.FONT_HERSHEY_SIMPLEX,.45,(255,255,255),1)
Image.fromarray(out).save(WH+'out/fit-error.jpg',quality=82)
# today's skin against the new skin where today's hair cap sits
N0=M.wnormals(Pw); d=X1-Pw; sn=(d*N0).sum(1)
for nm,sel in (('forehead',(Pw[:,1]>1.215)&(Pw[:,1]<1.245)&(np.abs(Pw[:,0])<.04)&(Pw[:,2]>.04)),('temples',(np.abs(Pw[:,0])>.06)&(Pw[:,1]>1.18)&(Pw[:,1]<1.225)&(Pw[:,2]>-.01)&(Pw[:,2]<.05)),('crown (top edge of the Face mesh)',Pw[:,1]>1.25),('ears',(np.abs(Pw[:,0])>.078)),('chin',(Pw[:,1]<1.115)&(Pw[:,2]>.04))):
    print('%-34s points %4d  moved mean %.1f mm  worst %.1f  outward along the old skin: mean %+.1f mm  (min %+.1f, max %+.1f)  mean move xyz mm %s'%(nm,sel.sum(),np.linalg.norm(d[sel],axis=1).mean()*1e3,np.linalg.norm(d[sel],axis=1).max()*1e3,sn[sel].mean()*1e3,sn[sel].min()*1e3,sn[sel].max()*1e3,np.round(d[sel].mean(0)*1e3,1)))
print('box of the skin: today',np.round(Pw.min(0),3),np.round(Pw.max(0),3),' new',np.round(X1.min(0),3),np.round(X1.max(0),3))
