"""stage C: the fine level (reduced, cut edges closed by a skirt, crumbs removed), its own picture layout, the two lower levels with the same layout. -> tmp/C.npz"""
import sys,subprocess,os; sys.path.insert(0,'/dev/shm/nw/hair/c'); from tl import *
from scipy.spatial import cKDTree
import xatlas
B=np.load(T+'B.npz'); MM=float(B['MM']); C=B['C']
FINE,MID,FAR=[int(x) for x in (os.environ.get('LV','37000,14000,5000')).split(',')]
def simp(V,F,n,attr=None,aw=0,prune=0):
    V.astype(np.float32).tofile(T+'s_p.bin'); F.astype(np.uint32).tofile(T+'s_i.bin'); a=['-','0','0']
    if attr is not None: attr.astype(np.float32).tofile(T+'s_a.bin'); a=[T+'s_a.bin',str(attr.shape[1]),str(aw)]
    r=subprocess.run(['node','hair_simp.mjs',T+'s_p.bin',T+'s_i.bin',str(n),T+'s_o.bin']+a+[str(prune)],cwd='/dev/shm/nw/npm',capture_output=True,text=True); print('  ',r.stdout.strip(),r.stderr.strip()[:300]); return np.fromfile(T+'s_o.bin',np.uint32).reshape(-1,3).astype(np.int64)
def compact(V,F,*extra):
    u,iv=np.unique(F,return_inverse=True); return (V[u],iv.reshape(-1,3))+tuple(e[u] for e in extra)
def vnorm(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); o=np.zeros_like(V); 
    for k in range(3): np.add.at(o,F[:,k],n)
    return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-20)
def bedges(F):
    e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; es=np.sort(e,1); u,inv,cnt=np.unique(es,axis=0,return_inverse=True,return_counts=True); return e[cnt[inv.ravel()]==1]
# ---- joined high mesh (welded): head hair then tail+band
nh=len(B['hV']); V=np.r_[B['hV'],B['tV']]; F=np.r_[B['hF'],B['tF']+nh]
kind=np.r_[np.where(B['strand'],1,0),np.where(B['isb'],3,2)]; tip=np.r_[B['tip'],np.zeros(len(B['tV']))]; tpar=np.r_[np.zeros(nh),B['tpar']]
# ---- skirts are made on the reduced mesh; first reduce to a bit under the fine budget
SK=int(os.environ.get('SKIRT','1150')); F1=simp(V,F,FINE-SK,prune=0)
# crumbs: small loose parts go
nc,lab=comps(F1,len(V)); fl=lab[F1[:,0]]; cnt=np.bincount(fl,minlength=nc); ext=np.zeros(nc); 
for k in np.flatnonzero(cnt>0):
    p=V[np.unique(F1[fl==k])]; ext[k]=np.ptp(p,0).max()
keep=(cnt[fl]>=40)&(ext[fl]>15*MM); print('parts',int((cnt>0).sum()),'kept',len(np.unique(fl[keep])),'triangles dropped as crumbs',int((~keep).sum())); F1=F1[keep]
V1,F1,kind1,tip1,tpar1=compact(V,F1,kind,tip,tpar); N1=vnorm(V1,F1)
for _ in range(4):      # single triangles that stick out of the cut edge go (the saw-tooth)
    be=bedges(F1); ob=np.zeros(len(V1),bool); ob[be.ravel()]=True; cnt_=np.zeros(len(V1),int); np.add.at(cnt_,F1.ravel(),1); ear=((cnt_[F1]<=1).any(1)|(cnt_[F1]==2).any(1)&ob[F1].all(1))&(kind1[F1]<2).all(1)
    if not ear.any(): break
    V1,F1,kind1,tip1,tpar1=compact(V1,F1[~ear],kind1,tip1,tpar1)
N1=vnorm(V1,F1)
# skirt: every open edge gets a strip that goes inwards, so no cut edge shows and no light comes through at the hairline
be=bedges(F1); bv=np.unique(be); print('open edges',len(be),'open points',len(bv))
# the cut edge of the cap is ragged (it followed the painted colour): smooth it along itself
nb=[[] for _ in range(len(V1))]
for x,y in be: nb[x].append(y); nb[y].append(x)
for it in range(40):
    P0=V1.copy()
    for v in bv:
        if kind1[v]<2 and len(nb[v])==2: V1[v]=.5*P0[v]+.25*(P0[nb[v][0]]+P0[nb[v][1]])
N1=vnorm(V1,F1)
toC=C-V1[bv]; toC/=np.linalg.norm(toC,axis=1,keepdims=True); k=kind1[bv]; inn=np.where((k==1)[:,None],-N1[bv]*.8+toC*.2,-N1[bv]*.35+toC*.65); inn/=np.linalg.norm(inn,axis=1,keepdims=True); depth=np.where(k==1,3.,np.where(k==3,14.,7.))*MM
new=V1[bv]+inn*depth[:,None]; mp=np.full(len(V1),-1); mp[bv]=len(V1)+np.arange(len(bv)); sk=np.r_[np.c_[be[:,1],be[:,0],mp[be[:,0]]],np.c_[be[:,1],mp[be[:,0]],mp[be[:,1]]]]
V1=np.r_[V1,new]; F1=np.r_[F1,sk]; isk=np.r_[np.zeros(len(kind1),bool),np.ones(len(bv),bool)]; kind1=np.r_[kind1,kind1[bv]]; tip1=np.r_[tip1,tip1[bv]]; tpar1=np.r_[tpar1,tpar1[bv]]; print('fine level with skirt:',len(F1),'triangles',len(V1),'points')
# ---- flying hairs: a few dozen thin curved hairs at crown, braid and tail (finest level only), so the outline is not cut with scissors
def roots(V,F,N,kind,n,seed=5):
    """short fine hairs that leave the hairline and lie on the forehead and temples"""
    al=__import__('json').load(open('/dev/shm/nw/align.json')); RA=np.array(al['R']); tA=np.array(al['t']); w=np.load('/dev/shm/wt/tools/n3d/face3/run1/head/wrap.npz'); SK=(w['ref']+w['dX'])-tA; SK=SK@RA/al['s']; ts=cKDTree(SK); rng=np.random.default_rng(seed); up=RA[1]; fw=RA[2]; be_=bedges(F); ev_=np.unique(be_); X=al['s']*V[ev_]@RA.T+tA; ok=(X[:,2]>.035)&(np.abs(X[:,0])<.034)&(X[:,1]>1.185)&(ts.query(V[ev_])[0]<9*MM); ev_=ev_[ok]; P=[];Fc=[];b=len(V); W=MM*.38; band=B['bandc']
    for i in range(n):
        v=rng.choice(ev_); p=V[v].copy(); x=(al['s']*p@RA.T+tA); d=-up*.55+RA[0]*np.sign(x[0]+rng.uniform(-.01,.01))*rng.uniform(.2,1.2)+RA[0]*rng.uniform(-.2,.2); d/=np.linalg.norm(d); L=rng.uniform(4,11)*MM; K=6; pts=[p-d*1.5*MM]; q=p; cv=rng.uniform(-.25,.25)
        for k in range(1,K):
            q=q+(d+RA[0]*cv*k/K)*L/(K-1); dd,j=ts.query(q,k=4); wg=1/(dd+1e-5)**2; c=(SK[j]*wg[:,None]).sum(0)/wg.sum(); out=q-c; nrm=fw+RA[0]*np.sign(x[0])*np.clip(abs(x[0])/.06,0,1)*.8; nrm/=np.linalg.norm(nrm); q=q+nrm*((c-q)@nrm+1.0*MM); pts.append(q)
        for k,qq in enumerate(pts):
            dr=pts[min(k+1,K-1)]-pts[max(k-1,0)]; dr/=np.linalg.norm(dr)+1e-9; ww=np.cross(dr,fw); ww/=np.linalg.norm(ww)+1e-9; u=k/(K-1); hw=W*(1-.85*u)
            P+=[qq-ww*hw/2,qq+ww*hw/2] if k<K-1 else [qq]
        for k in range(K-1): a=b+2*k; Fc+=[[a,a+1,a+2]]+([[a+1,a+3,a+2]] if k<K-2 else [])
        b+=2*(K-1)+1
    return np.array(P),np.array(Fc)
def wisps(V,F,N,kind,n,seed=11):
    rng=np.random.default_rng(seed); al=__import__('json').load(open('/dev/shm/nw/align.json')); RA=np.array(al['R']); up=RA[1]; P=[];Fc=[];Kd=[];Tp=[];b=len(V); band=B['bandc']; cand=np.flatnonzero((kind<3)&((N@up>-.1)|(kind==2))&(np.linalg.norm(V-band,axis=1)>45*MM)); W=MM*float(os.environ.get('WISPW','.5'))
    for i in range(n):
        v=rng.choice(cand); p0=V[v]; nn=N[v]; t=(p0-band) if kind[v]==2 else (band-p0); t=t-nn*(t@nn); t/=np.linalg.norm(t)+1e-9
        if kind[v]!=2 and rng.random()<.5: t=-t
        side=np.cross(nn,t); L=rng.uniform(18,46)*MM; bend=rng.uniform(-.7,.7); lift=rng.uniform(.03,.15); K=7; pts=[]
        for k in range(K): u=k/(K-1); pts.append(p0-nn*.6*MM+L*(t*(u-.12*u*u)+nn*lift*(np.sin(np.pi*min(u*1.05,1))*.55+.35*u)+side*bend*u*u))
        for k,q in enumerate(pts):
            d=pts[min(k+1,K-1)]-pts[max(k-1,0)]; d/=np.linalg.norm(d)+1e-9; w=np.cross(d,RA[2]); w/=np.linalg.norm(w)+1e-9; u=k/(K-1); ww=W*(1-.8*u)
            if k<K-1: P+= [q-w*ww/2,q+w*ww/2]
            else: P+=[q]
            m=2 if k<K-1 else 1; Kd+=[kind[v]]*m; Tp+=[tpar1[v] if kind[v]==2 else .25+.6*u]*m
        for k in range(K-1): a=b+2*k; Fc+=[[a,a+1,a+2]]+([[a+1,a+3,a+2]] if k<K-2 else [])
        b+=2*(K-1)+1
    return np.array(P),np.array(Fc),np.array(Kd),np.array(Tp)
NW_=int(os.environ.get('WISPS','26')); nf0=len(F1)
if NW_: wp,wf,wk,wt=wisps(V1[:len(N1)],F1,N1,kind1[:len(N1)],NW_); rp,rf=roots(V1[:len(N1)],F1[(F1<len(N1)).all(1)],N1,kind1[:len(N1)],int(os.environ.get('ROOTS','16'))); wf=np.r_[wf,rf-len(N1)+len(N1)+len(wp)]; wp=np.r_[wp,rp]; wk=np.r_[wk,np.ones(len(rp))]; wt=np.r_[wt,np.zeros(len(rp))]; wf=wf-len(N1)+len(V1); wtail=wk==2; F1=np.r_[F1,wf]; V1=np.r_[V1,wp]; isk=np.r_[isk,np.zeros(len(wp),bool)]; kind1=np.r_[kind1,np.where(wtail,2,1)]; tip1=np.r_[tip1,np.where(wtail,0,wt)]; tpar1=np.r_[tpar1,np.where(wtail,wt,0)]; print('flying hairs',NW_,'triangles',len(wf))
# ---- its own picture layout
RES=int(os.environ.get('RES','1024')); at=xatlas.Atlas(); at.add_mesh(V1.astype(np.float32),F1.astype(np.uint32)); co=xatlas.ChartOptions(); co.max_iterations=2; co.max_cost=float(os.environ.get('CHART','6')); co.normal_deviation_weight=1.0; co.roundness_weight=.01; co.straightness_weight=2.; po=xatlas.PackOptions(); po.padding=3; po.resolution=RES; po.bilinear=True; po.blockAlign=False; po.bruteForce=False; at.generate(co,po); vm,Fx,UV=at[0]; print('layout: charts',at.chart_count,'picture',at.width,at.height,'points',len(vm),'used',at.utilization)
V2=V1[vm]; F2=Fx.astype(np.int64); kind2,tip2,tpar2,isk2=kind1[vm],tip1[vm],tpar1[vm],isk[vm]
# ---- lower levels: same points, same layout
out={}; nowisp=F2[:nf0] if NW_ else F2
for name,n in (('mid',MID),('far',FAR)):
    f=simp(V2,nowisp,n,attr=UV,aw=.5,prune=.004 if name=='far' else 0); out[name]=f
np.savez(T+'C.npz',wisp=(vm>=len(V1)-(len(wp) if NW_ else 0)),V=V2,F=F2,UV=UV,kind=kind2,tip=tip2,tpar=tpar2,isk=isk2,Fmid=out['mid'],Ffar=out['far'],vm=vm,W=at.width,H=at.height)
print('levels',len(F2),len(out['mid']),len(out['far']))
import trimesh
for nm,f in (('fine',F2),('mid',out['mid']),('far',out['far'])): trimesh.Trimesh(V2,f,process=False).export(T+f'C_{nm}.glb')
