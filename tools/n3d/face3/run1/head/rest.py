"""Step 3: the REST face out of the fit. The generated head has a CLOSED soft smile, so the fitted skin Y1 IS the rest face: no smile has to be taken off (the older head of lane n56 needed that).
Only the hidden inside of the mouth and the lip contact come from the smooth warp, so the lips still meet. Writes the small cache wrap.npz (her own mesh only, float16 moves from today's points)."""
from common import *; import os
sys.path.insert(0,'/dev/shm/wt/tools/n3d/face'); import sculpt; from shape import *
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
WH='/dev/shm/nw/head/'; HERE=os.path.dirname(os.path.abspath(__file__)); M=sculpt.Model(WH+'m/nova',['Face','FaceParts']); f=np.load(WH+'fit.npz'); Y1,vis,Ra=f['Y1'],f['vis'],f['Ra']; nw=M.nw
mc=np.array([0,1.131,.08]); inside=~vis&(np.linalg.norm(M.Pw-mc,axis=1)<.045)&(M.Pw[:,1]<1.15); g=dijkstra(M.G,indices=np.where(inside)[0],min_only=True,limit=.06); g=np.where(np.isfinite(g),g,9); m=sculpt.sm((float(os.environ.get('LIPR',.004))-g)/.004)
u=Y1-Ra
for _ in range(60): u=u+(.7*m)[:,None]*(M.A@u-u)      # inside the mouth: the move of the lips goes on softly inwards
X1=Ra+u; print('inside points',inside.sum(),'moved by the smoothing mm',(np.linalg.norm(X1-Y1,axis=1)[m>.5].mean()*1e3).round(2))
# the chin: on the page against the picture it stood 2.7 mm too low; one soft squeeze below the lower lip, neck and under-chin follow
yl=1.1185; kq=float(os.environ.get('CHINUP',.0066)); tq=sculpt.sm((yl-X1[:,1])/.022)*sculpt.sm((X1[:,2]+.02)/.05); X1[:,1]+=kq*tq
# last fine place: what the 468 face marks of the page still miss against the picture (about 1 mm), as one smooth move in the picture plane (head/lmres.py)
if os.path.exists(HERE+'/marks.npz') and not os.environ.get('NOMARKS'):
    from scipy.interpolate import RBFInterpolator
    E_=np.load(HERE+'/marks.npz')['E']/1000; tp_=np.load(WH+'tp.npz'); LT_=tp_['LT'][:468]; okm=np.isfinite(LT_).all(1); ring=[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246,263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466]; okm[ring]=False; E_[:]=np.clip(E_,-.004,.004); Q_=np.r_[LT_[okm],ec+[0,0,.0238]]; Dq=np.r_[np.c_[E_[okm],np.zeros(okm.sum())],np.zeros((2,3))]; rb=RBFInterpolator(Q_*10,Dq*1000,smoothing=.6,kernel='linear'); mv_=rb(X1*10)/1000; mv_*=(sculpt.sm((X1[:,2]-.01)/.04)*sculpt.sm((np.minimum(np.linalg.norm(X1-ec[0],axis=1),np.linalg.norm(X1-ec[1],axis=1))-.024)/.008))[:,None]*float(os.environ.get('MARKS',1.)); X1=X1+mv_; print('fine place from the marks: mm mean',(np.linalg.norm(mv_,axis=1)[vis].mean()*1e3).round(2))
# the nose a little narrower and finer than measured (a live nose stands nearer to the eye than a painted one)
nt=X1[vis][X1[vis][:,2].argmax()]; wn=np.exp(-(((X1-[0,nt[1]-.001,nt[2]-.008])/[.019,.017,.022])**2).sum(1)**1.5); X1[:,0]*=1-float(os.environ.get('NOSE',.22))*wn; X1[:,2]-=.0012*wn; X1[:,1]+=.0009*wn
# no folding: a little smoothing of the MOVE where triangles turned over
for it in range(30):
    a,b,c=[X1[M.Iw[:,k]] for k in range(3)]; n1=np.cross(b-a,c-a); a,b,c=[M.Pw[M.Iw[:,k]] for k in range(3)]; n0=np.cross(b-a,c-a); N1=M.wnormals(X1); bad=((n1*N1[M.Iw[:,0]]).sum(1)<.2*np.linalg.norm(n1,axis=1)); k=np.zeros(nw); k[M.Iw[bad].ravel()]=1; k[f['lidv']]=0
    if it in(0,29): print('folded triangles',bad.sum())
    k=np.maximum(k,.5*(M.A@k)); d=X1-M.Pw; X1=M.Pw+d+(.6*k)[:,None]*(M.A@d-d)
lg=dijkstra(M.G,indices=f['lidv'],min_only=True,limit=.03); lg=np.where(np.isfinite(lg),lg,9.); kr=sculpt.sm((lg-.0008)/.003)*sculpt.sm((.016-lg)/.006)      # the generated lashes left small dents round the eye: the skin there is relaxed
for _ in range(int(os.environ.get('RELAX',25))): X1=X1+(.5*kr)[:,None]*(M.A@X1-X1)
SY=float(os.environ.get('SYM',.65)); MI=mirror_i(M); d=X1-M.Pw; ds=symi(d,MI); print('left/right difference mm mean',(np.linalg.norm(d-ds,axis=1)[vis].mean()*2e3).round(2)); wl=np.zeros(nw); wl[f['lidv']]=1
for _ in range(12): wl=np.maximum(wl,.93*(M.A@wl))
ky=np.clip(SY+(1-SY)*wl*1.3,0,1)[:,None]; X1=M.Pw+d*(1-ky)+ds*ky      # lids are made equal (equal blinks), the rest keeps a part of the picture's own crooked charm
weld=lambda D:(lambda o:(np.add.at(o,M.wi,D),o/np.bincount(M.wi)[:,None])[1])(np.zeros((nw,3))); Ds=np.zeros_like(X1)   # build.py makes every shape
Xp=M.X0[M.sl['FaceParts']]; tm=Xp[:,1]<1.148; lipc=(g<.003)&vis&(np.abs(M.Pw[:,0])<.02); a0=M.Pw[lipc]; a1=X1[lipc]; kx=np.ptp(a1[:,0])/np.ptp(a0[:,0]); mv=(a1-a0)[np.abs(a0[:,0])<.006].mean(0); mv[0]=0; T=np.array([kx,1.,1.]); c=a0[np.abs(a0[:,0])<.006].mean(0); c[0]=0
mv+=[0,float(os.environ.get('TEETHY',0)),float(os.environ.get('TEETHZ',-.0008))]; 
outer=vis&(M.Pw[:,1]<1.165)&~inside; to=cKDTree(X1[outer]); No=M.wnormals(X1)[outer]
def inward(Q,dist,say):      # teeth, tongue and mouth bag stay inside her (slimmer) new jaw
    Q=Q.copy(); n0=0
    for it in range(60):
        d_,j_=to.query(Q); sd=((Q-X1[outer][j_])*No[j_]).sum(1); bad=sd>-dist; bad&=Q[:,2]<c[2]+.006
        if it==0: n0=bad.sum()
        if not bad.any(): break
        tg=np.c_[Q[:,0]*0,np.full(len(Q),c[1]+mv[1]+.002),np.maximum(Q[:,2],.045)]; Q[bad]+=(tg[bad]-Q[bad])*.03
    print(say,'points brought back inside the jaw',n0,'left',int(bad.sum())); return Q
T[0]=min(kx,float(os.environ.get('TEETHW',1.06))); zk=np.clip((.078-Xp[:,2])/.03,0,1); Tx=np.ones((len(Xp),3)); Tx[:,0]=T[0]*(1-zk*.22); tb=(Xp-c)*Tx+c+mv*np.c_[np.ones(len(Xp)),1-.5*zk,np.ones(len(Xp))]; tb=inward(tb,.0015,'teeth and tongue')-Xp; tb[~tm]=0
zb=np.clip((.078-M.Pw[:,2])/.03,0,1); Bx=np.ones((nw,3)); Bx[:,0]=T[0]*(1-zb*.25); zb=np.clip((.078-M.Pw[:,2])/.03,0,1); Bx=np.ones((nw,3)); Bx[:,0]=T[0]*(1-zb*.25); bagc=(M.Pw-c)*Bx+c+mv*np.c_[np.ones(nw),1-.5*zb,np.ones(nw)]
import scipy.sparse as sp, scipy.sparse.linalg as spla
din=dijkstra(M.G,indices=np.where(~inside)[0],min_only=True,limit=.06); din=np.where(inside,np.where(np.isfinite(din),din,1.),0); deep=din>float(os.environ.get('LIPIN',.0065)); zone=inside      # only the first millimetres behind the lips stay; the deep old mouth goes, build.py makes a new one
D0=X1-M.Pw; iz=np.where(zone)[0]; Lb=(sp.identity(nw,format='csr')-M.A).tocsr(); D0[iz]=spla.spsolve(Lb[iz][:,iz].tocsc(),-(Lb[iz][:,np.where(~zone)[0]]@D0[~zone])); X1=M.Pw+D0; zoneF=np.where(deep,2,np.where(zone,1,0)); print('inside of the lips',zone.sum(),'of them cut away',deep.sum())
print('mouth: width x',kx.round(3),'middle moved mm',(mv*1e3).round(2)); ts=M.old['smileOpen'][M.sl['FaceParts']]*T; ts[~tm]=0
np.savez(WH+'rest.npz',X1=X1,inside=inside,m=m,g=g)
np.savez_compressed(HERE+'/wrap.npz',ins=zoneF.astype(np.float16),tb=tb.astype(np.float16),tsm=ts.astype(np.float16),teeth=np.r_[1,np.eye(3).ravel(),mv],dX=(X1-M.Pw).astype(np.float16),dS=Ds.astype(np.float16),ref=M.Pw.astype(np.float32),smile=1.)
print('cache',os.path.getsize(HERE+'/wrap.npz')//1024,'KB'); e=EC=np.array([[.0357,1.178,.0502]]); ch=X1[vis&(np.abs(M.Pw[:,0])<.02)&(M.Pw[:,2]>.03)][:,1].min(); print('eye to chin mm',((1.178-ch)*1e3).round(1),'face width',np.ptp(X1[vis&(np.abs(M.Pw[:,1]-1.16)<.01)&(M.Pw[:,2]>.02)][:,0])*1e3)
