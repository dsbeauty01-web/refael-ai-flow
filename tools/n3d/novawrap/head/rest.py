"""Step 3: the REST face out of the fit. The fit holds her face WITH the smile on the Tripo skin (Y1); the rest face is what remains when the smile is taken off again,
turned and scaled with the skin (X1 = Y1 - T * smile). Round the mouth her own closed lips are carried by a smooth warp of space, so the lips still meet. Then left and right are made equal.
Writes the small cache wrap.npz into the repo folder (her own mesh only): rest skin and the new open smile, as float16 moves from today's points."""
from common import *; import os
sys.path.insert(0,'/home/claude/refael-ai-flow/tools/n3d/face'); import sculpt; from shape import *
from scipy.interpolate import RBFInterpolator
from scipy.sparse.csgraph import dijkstra
WH='/dev/shm/nw/head/'; HERE=os.path.dirname(os.path.abspath(__file__)); M=sculpt.Model(WH+'m/nova',['Face','FaceParts']); f=np.load(WH+'fit.npz'); Y0,Y1,DE,vis=f['Y0'],f['Y1'],f['DE'],f['vis']; nw=M.nw
s,Rt=local(M,Y0,Y1); X1=Y1-carry(s,Rt,DE); Xraw=X1.copy()
# the mouth: inside = never seen at rest near the mouth; lips = skin near it along the surface
Ra=f['Ra']; mc=np.array([0,1.131,.08]); inside=~vis&(np.linalg.norm(M.Pw-mc,axis=1)<.045)&(M.Pw[:,1]<1.15); g=dijkstra(M.G,indices=np.where(inside)[0],min_only=True,limit=.06); g=np.where(np.isfinite(g),g,9); m=sculpt.sm((float(os.environ.get('LIPR',.012))-g)/.008)
# what the smile moves a lot is not known at rest from the picture: there only the broad shape is taken (the fine part goes into the new smile shape), the lips themselves come from the smooth warp alone
u=Xraw-Ra; k=np.clip(np.linalg.norm(DE,axis=1)/float(os.environ.get('SMK',.004)),0,1); k=np.maximum(k,m)
for _ in range(int(os.environ.get('SMIT',80))): u=u+(.7*k)[:,None]*(M.A@u-u)
u*=(1-m)[:,None]
for _ in range(6): u=u+(.7*np.minimum(1,m*4+k))[:,None]*(M.A@u-u)
X1=Ra+u; print('mouth: inside points',inside.sum(),'lip zone',(m>.5).sum(),'smoothed zone',(k>.5).sum(),'rest moved by the smoothing mm mean',np.linalg.norm(X1-Xraw,axis=1)[k>.5].mean()*1e3)
# the open smile of the picture = her own open smile at %.2f, carried to the new face (so lips, teeth line and mouth corners stay her clean shape), plus the broad part of what the Tripo smile does more (cheeks, jaw line); nothing extra on the lips themselves
s2,R2=local(M,M.Pw,X1); car=carry(s2,R2,DE); ex=(Y1-X1)-car; m2=sculpt.sm((.016-g)/.012)
for _ in range(40): ex=ex+.7*(M.A@ex-ex)
ex*=(1-m2)[:,None]*float(os.environ.get('SMEX',.8))
for _ in range(6): ex=ex+.7*(M.A@ex-ex)
Ds=car+ex; print('new open smile: her own carried, plus Tripo extra mm mean',np.linalg.norm(ex,axis=1)[vis].mean()*1e3,'max',np.linalg.norm(ex,axis=1).max()*1e3)
j,dj=mirror_w(M); MI=mirror_i(M); print('mirror twins: distance mm p99',np.percentile(dj,99)*1e3,'worst',dj.max()*1e3,'over 1 mm:',(dj>.001).sum()); asym=np.linalg.norm(X1-X1[j]*[-1,1,1],axis=1); X1u=X1.copy(); X1=M.Pw+symi(X1-M.Pw,MI); Ds=symi(Ds,MI)
print('left/right difference of the fitted rest face mm mean',asym[vis].mean()*1e3,'p95',np.percentile(asym[vis],95)*1e3)
np.savez(WH+'rest.npz',X1=X1,X1u=X1u,Xraw=Xraw,Xsm=X1+Ds,Ds=Ds,m=m,inside=inside)
# teeth and tongue: one turn, size and place, from the same smooth warp that carried the closed lips (so they sit behind the lips as before)
Xp=M.X0[M.sl['FaceParts']]; tm=Xp[:,1]<1.148; ts,tR,tt=umeyama(Xp[tm],f['RaP'][tm]); print('teeth and tongue: size',round(ts,3),'middle moved mm',((ts*Xp[tm]@tR.T+tt)-Xp[tm]).mean(0).round(4)*1e3,'warp left over mm',np.linalg.norm(ts*Xp[tm]@tR.T+tt-f['RaP'][tm],axis=1).mean()*1e3)
tR=np.diag([1,1,1.])@tR; tR[0,1]=tR[0,2]=tR[1,0]=tR[2,0]=0; tR[0,0]=1; u_,s_,v_=np.linalg.svd(tR); tR=u_@v_; tt[0]=0   # keep them in the middle plane
lipc=(m>.9)&vis&(np.abs(M.Pw[:,0])<.006); a0=M.Pw[lipc].mean(0); a1=X1[lipc].mean(0); fix=a1-(ts*tR@a0+tt); fix[0]=0; fix[1]+=float(os.environ.get('TEETH_DY',-.0015)); tt=tt+fix;   print('teeth: moved on so the middle of the lip line keeps its place before them, mm',(fix*1e3).round(2))
np.savez_compressed(HERE+'/wrap.npz',teeth=np.r_[ts,tR.ravel(),tt],dX=(X1-M.Pw).astype(np.float16),dS=Ds.astype(np.float16),dY=(Y1-M.Pw).astype(np.float16),ref=M.Pw.astype(np.float32),smile=f['smile'])
print('cache',os.path.getsize(HERE+'/wrap.npz')//1024,'KB')
