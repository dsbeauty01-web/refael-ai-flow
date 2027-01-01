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
# [round 3] SIZE and PROPORTIONS stay hers, Tripo gives the local forms: the move from today's skin to the fitted skin is split into a broad part (longer, further forward, bigger: what made her read older) and a fine part
# (nose, lips, brow arch, cheek roundness, eye corner). Only a share of the broad part is kept; round the eyes all of it (the lids are fitted to her eyeball there).
dd_=X1-M.Pw; lp=dd_.copy()
for _ in range(int(os.environ.get('BROADIT',120))): lp=lp+.7*(M.A@lp-lp)
eyed=np.minimum(np.linalg.norm(M.Pw-ec[0],axis=1),np.linalg.norm(M.Pw-ec[1],axis=1)); keepb=np.maximum(float(os.environ.get('BROAD',.45)),sculpt.sm((.036-eyed)/.014)); lp[:,:2]=0; X1=M.Pw+dd_-lp*(1-keepb)[:,None]   # only the DEPTH of the broad part is cut (nose, mouth and chin stood about 1 cm further out than today's: an older profile); taking the broad part out in all directions left the fit's small bumps standing alone (tried)
print('broad part of the change mm mean %.1f (kept share %.2f away from the eyes), fine part mm mean %.2f'%(np.linalg.norm(lp,axis=1)[vis].mean()*1e3,float(os.environ.get('BROAD',.45)),np.linalg.norm(dd_-lp,axis=1)[vis].mean()*1e3))
# [round 2] the lower face at rest: the Tripo jaw hangs in its open smile and the smooth warp spread that drop over mouth and chin. It is taken back by one smooth squeeze of space below the nose
# (lips stay closed, under-chin and neck top follow without a step); the drop goes into the smile instead (below).
nose=X1[vis][X1[vis][:,2].argmax()]; yp=nose[1]-.004; chin=X1[vis&(np.abs(M.Pw[:,0])<.02)&(M.Pw[:,2]>.03)][:,1].min(); want=1.178-float(os.environ.get('CHIN',.0785)); fq=np.clip((yp-want)/(yp-chin),.6,1)
def squeeze(X): t=np.maximum(yp-X[:,1],0); soft=t*t/(t+.004); o=X.copy(); o[:,1]+=(1-fq)*soft; o[:,2]-=float(os.environ.get('CHINZ',.25))*(1-fq)*soft; return o
Xlong=X1.copy(); X1=squeeze(X1); print('lower face: chin y %.4f -> %.4f (eye to chin %.1f -> %.1f mm), squeeze %.3f below y %.4f'%(chin,squeeze(np.array([[0,chin,0.]]))[0,1],(1.178-chin)*1e3,(1.178-squeeze(np.array([[0,chin,0.]]))[0,1])*1e3,fq,yp))
# [round 3] no smile folds at rest: the skin along the line from the nose wing to the mouth corner is relaxed (surface smoothing, lips and nostrils left alone)
def band(r_=.017):
    w=np.zeros(nw)
    for sx in (1,-1):
        a_=np.array([.014*sx,1.152,.088]); b_=np.array([.029*sx,1.124,.072]); ab=b_-a_; t_=np.clip(((M.Pw-a_)@ab)/(ab@ab),0,1.25); d_=np.linalg.norm(M.Pw-(a_+t_[:,None]*ab),axis=1); w=np.maximum(w,sculpt.sm(1-d_/r_))
    return w*(1-m)*vis
fold=band()*(1-sculpt.sm((.019-g)/.009))   # [round 4] not at the mouth corners: relaxing there pulls the skin off the inside of the mouth (dark dots at the corners in a smile)
def relax(X,w,it,k=.5):
    X=X.copy()
    for _ in range(it): X+= (k*w)[:,None]*(M.A@X-X)
    return X
X1=relax(X1,fold,int(os.environ.get('FOLD',40))); print('fold band points',(fold>.3).sum())
# [round 5] no hard shadow shelf under the brow: the skin between the upper lid and the brow is relaxed (not the lid edge itself)
eyed_=np.minimum(np.linalg.norm(M.Pw-ec[0],axis=1),np.linalg.norm(M.Pw-ec[1],axis=1)); shelf=sculpt.sm((eyed_-.0265)/.004)*sculpt.sm((.042-eyed_)/.008)*sculpt.sm((M.Pw[:,1]-1.184)/.006)*vis; X1=relax(X1,shelf,int(os.environ.get('SHELF',18))); print('brow shelf points',(shelf>.3).sum())
# [round 4] a smooth forehead: above the brows the CHANGE against today's skin is smoothed (the hair wisps of the Tripo head left ridges above the inner brows)
fh=sculpt.sm((M.Pw[:,1]-1.203)/.008)*sculpt.sm((.062-np.abs(M.Pw[:,0]))/.01)*(M.Pw[:,2]>.02); dfh=X1-M.Pw
for _ in range(int(os.environ.get('FOREHEAD',60))): dfh=dfh+(.7*fh)[:,None]*(M.A@dfh-dfh)
X1=M.Pw+dfh
# [round 4] the rest mouth carries the start of a smile (corners a little up), as her target picture always smiles: a share of her own closed smile shapes, carried to the new face
s0,R0=local(M,M.Pw,X1); weld_=lambda D:(lambda o:(np.add.at(o,M.wi,D),o/np.bincount(M.wi)[:,None])[1])(np.zeros((nw,3))); RS=float(os.environ.get('RESTSMILE',.08)); dRS=RS*carry(s0,R0,weld_((M.old['mouthSmileLeft']+M.old['mouthSmileRight'])[M.fs]))
mz_=np.maximum(m,inside)
for _ in range(int(os.environ.get('RSSMOOTH',12))): dRS=dRS+(.7*mz_)[:,None]*(M.A@dRS-dRS)
X1=X1+dRS
# [round 3] only the FACE takes the new shape: skull under the hair, ears and nape stay exactly today's (today's hair must still fit). Face = what today's picture paints as skin, in front of the ears
oldpic=np.asarray(Image.open(WH+'m/nova/tex_skin_color.webp').convert('RGB'),np.float32)/255; uvw=np.zeros((nw,2)); np.add.at(uvw,M.wi,uv); uvw/=np.bincount(M.wi)[:,None]; lum=tex(oldpic,uvw)[:,:3].mean(1)
face=(lum>.42)&(np.abs(M.Pw[:,0])<.074)&(M.Pw[:,2]>.012)|inside|(m>0)|((M.Pw[:,1]<1.128)&(np.abs(M.Pw[:,0])<.066)&(M.Pw[:,2]>-.035)); wf=face.astype(float)
for _ in range(int(os.environ.get('FACEBLEND',25))): wf=np.minimum(wf,M.A@wf)   # shrink ...
for _ in range(25): wf=.5*wf+.5*(M.A@wf)                                       # ... and soften: a blend band of about 1 cm inside the face edge
wf=np.where(face,wf,0); wf=sculpt.sm(wf*1.6); X1=M.Pw+wf[:,None]*(X1-M.Pw); print('face points (weight over .5):',(wf>.5).sum(),'of',nw,'; points kept exactly as today:',(wf==0).sum())
# the open smile of the picture = her own open smile at 0.67 carried to the new face, plus the broad part of what the Tripo smile does more (cheeks, jaw drop, lower lip down, upper lip up); the fine part of the lips stays her own clean shape
s2,R2=local(M,M.Pw,X1); car=carry(s2,R2,DE); ex=(Y1-X1)-car; m2=sculpt.sm((.016-g)/.012)
for _ in range(40): ex=ex+.7*(M.A@ex-ex)
jws=M.jw.copy()
for _ in range(8): jws=.5*jws+.5*(M.A@jws)
ex*=float(os.environ.get('SMEX',.55))*(1-m2*(1-jws*float(os.environ.get('LIPEX',1.))))[:,None]; ex[inside]*=jws[inside,None]   # round the mouth only what hangs on the jaw takes the extra drop: the upper lip stays where her own smile puts it (the mouth must not slide down the face)
for _ in range(10): ex=ex+.7*np.maximum(m2,.3)[:,None]*(M.A@ex-ex)
ex=ex*float(os.environ.get('SMEXTRA',0.))   # [round 5] the open smile is TODAY's own smileOpen at full, carried to the new face: clean lips and teeth; no Tripo extra
Ds=(car/float(f['smile'])+ex)*wf[:,None]; Ds=relax(X1+Ds,band(.013)*.8,int(os.environ.get('FOLDS',8)))-X1; print('new open smile: her own carried, plus Tripo extra mm mean',np.linalg.norm(ex,axis=1)[vis].mean()*1e3,'max',np.linalg.norm(ex,axis=1).max()*1e3)
j,dj=mirror_w(M); MI=mirror_i(M); print('mirror twins: distance mm p99',np.percentile(dj,99)*1e3,'worst',dj.max()*1e3,'over 1 mm:',(dj>.001).sum()); asym=np.linalg.norm(X1-X1[j]*[-1,1,1],axis=1); X1u=X1.copy(); X1=M.Pw+symi(X1-M.Pw,MI); Ds=symi(Ds,MI)
print('left/right difference of the fitted rest face mm mean',asym[vis].mean()*1e3,'p95',np.percentile(asym[vis],95)*1e3)
np.savez(WH+'rest.npz',X1=X1,X1u=X1u,Xraw=Xraw,Xsm=X1+Ds,Ds=Ds,m=m,inside=inside)
# teeth and tongue: one turn, size and place, from the same smooth warp that carried the closed lips (so they sit behind the lips as before)
Xp=M.X0[M.sl['FaceParts']]; tm=Xp[:,1]<1.148; ts,tR,tt=umeyama(Xp[tm],f['RaP'][tm]); print('teeth and tongue: size',round(ts,3),'middle moved mm',((ts*Xp[tm]@tR.T+tt)-Xp[tm]).mean(0).round(4)*1e3,'warp left over mm',np.linalg.norm(ts*Xp[tm]@tR.T+tt-f['RaP'][tm],axis=1).mean()*1e3)
tR=np.diag([1,1,1.])@tR; tR[0,1]=tR[0,2]=tR[1,0]=tR[2,0]=0; tR[0,0]=1; u_,s_,v_=np.linalg.svd(tR); tR=u_@v_; tt[0]=0   # keep them in the middle plane
lipc=(m>.9)&vis&(np.abs(M.Pw[:,0])<.006); a0=M.Pw[lipc].mean(0); a1=symi(Xlong-M.Pw,MI)[lipc].mean(0)+a0; fix=a1-(ts*tR@a0+tt); fix[0]=0; tt=tt+fix; print('teeth: moved on so the middle of the lip line keeps its place before them, mm',(fix*1e3).round(2))
# [round 2] every tooth and tongue point gets its own rest place and its own move in the open smile (stored in the cache). The upper row is made bigger and is let down in the smile so it shows as a white arc;
# lower teeth and tongue go down with the jaw as far as the chin does
jo=np.linalg.norm(M.old['jawOpen'][M.sl['FaceParts']],axis=1); ut=tm&(jo<.0004); utf=ut&(np.abs(Xp[:,0])<.008)&(Xp[:,2]>.075); T0=squeeze(ts*Xp@tR.T+tt); tb=T0.copy()   # the same squeeze of space as the skin: teeth and tongue stay inside the mouth bag
XS_=X1+Ds; col_=vis&(np.abs(M.Pw[:,0])<.004)&(np.abs(XS_[:,1]-X1[lipc][:,1].mean())<.03)&(XS_[:,2]>X1[lipc][:,2].mean()-.012); ys=np.sort(XS_[col_][:,1]); gi=np.diff(ys).argmax(); lips_s=ys[gi+1]; low_s=ys[gi]; lipy=X1[lipc][:,1].mean(); print('mouth opening in the smile, middle column: upper lip edge y %.4f, lower lip edge y %.4f, gap mm %.1f'%(lips_s,low_s,(lips_s-low_s)*1e3)); top=T0[ut][:,1].max(); zc=T0[ut][:,2].max(); TS=np.array([float(os.environ.get('TEETHW',1.12)),float(os.environ.get('TEETHH',1.30)),1.])
# [round 5] TODAY's tooth row: same size, same x places (the mouth paint of novastar.js draws the gaps between teeth and the white zone by x), stiff, at today's place behind the lip line; it shows because the lips open as today
Tr=ts*Xp@tR.T+tt; lipnow=X1[lipc].mean(0); Tr=Tr+(lipnow-(ts*tR@a0+tt))*[0,1,1]; Tr[:,0]=Xp[:,0]; k1=1/ts; cen=Tr[tm].mean(0); Tr=(Tr-cen)*[1,k1,k1]+cen; tb=Tr.copy(); Tl=squeeze(ts*Xp@tR.T+tt); Tl[:,0]=Xp[:,0]; lo_=tm&~ut; tb[lo_]=Tl[lo_]; tb[lo_,2]-=float(os.environ.get('TONGUEBACK',.0015)); yb=tb[utf][:,1].min(); lipy=X1[lipc][:,1].mean()
tsm=M.old['smileOpen'][M.sl['FaceParts']]@tR.T; tsm[:,0]=M.old['smileOpen'][M.sl['FaceParts']][:,0]; print('teeth: today size and x; front upper edge %.1f mm under the lip line (today %.1f)'%((lipy-yb)*1e3,(M.Pw[lipc][:,1].mean()-Xp[utf][:,1].min())*1e3))
tbd=np.zeros_like(Xp); tbd[tm]=(tb-Xp)[tm]; tsd=np.zeros_like(Xp); tsd[tm]=tsm[tm]
fold2=band(.012)*(1-sculpt.sm((.020-g)/.010))   # for the smile shapes: the same band, but well away from the mouth corners (relaxing there opened dark holes at the corners)
np.savez_compressed(HERE+'/wrap.npz',mz=np.maximum(m,inside).astype(np.float16),dR=symi(dRS*wf[:,None],MI).astype(np.float16),restsmile=RS,fold=fold2.astype(np.float16),tb=tbd.astype(np.float16),tsm=tsd.astype(np.float16),teeth=np.r_[ts,tR.ravel(),tt],dX=(X1-M.Pw).astype(np.float16),dS=Ds.astype(np.float16),dY=(Y1-M.Pw).astype(np.float16),ref=M.Pw.astype(np.float32),smile=f['smile'])
print('cache',os.path.getsize(HERE+'/wrap.npz')//1024,'KB')
