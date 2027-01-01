"""stage C (round 2): cap + braid and tail + band reduced SEPARATELY with the relief protected, skirt, own picture layout, lower levels with the same layout. Loose strands are not taken from the generated mesh any more (apply.py builds clean ones). -> tmp/C.npz
Relief protected: the reducer works on a copy of the surface in which every bump stands RELIEF times higher over the smoothed surface, so braid plaits and lock grooves cost more than the smooth cap."""
import sys,subprocess,os; sys.path.insert(0,'/dev/shm/f3/hair/c'); from tl import *
from scipy.sparse import coo_matrix,identity
import xatlas
B=np.load(T+'B.npz'); MM=float(B['MM']); C=B['C']; RELIEF=float(os.environ.get('RELIEF','2.6')); STRIP=int(os.environ.get('STRIP','60'))
# triangles per level: cap+braid, tail+band (strands come on top in apply.py: about 1,500 / 520 / 200)
BUD=dict(fine=(19600,11400),mid=(6900,4300),far=(2500,1750))
def simp(V,F,n,attr=None,aw=0,prune=0):
    V.astype(np.float32).tofile(T+'s_p.bin'); F.astype(np.uint32).tofile(T+'s_i.bin'); a=['-','0','0']
    if attr is not None: attr.astype(np.float32).tofile(T+'s_a.bin'); a=[T+'s_a.bin',str(attr.shape[1]),str(aw)]
    r=subprocess.run(['node','hair_simp.mjs',T+'s_p.bin',T+'s_i.bin',str(n),T+'s_o.bin']+a+[str(prune)],cwd='/dev/shm/f3/npm',capture_output=True,text=True); print('  ',r.stdout.strip(),r.stderr.strip()[:300]); return np.fromfile(T+'s_o.bin',np.uint32).reshape(-1,3).astype(np.int64)
def compact(V,F,*extra):
    u,iv=np.unique(F,return_inverse=True); return (V[u],iv.reshape(-1,3))+tuple(e[u] for e in extra)
def vnorm(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); o=np.zeros_like(V)
    for k in range(3): np.add.at(o,F[:,k],n)
    return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-20)
def bedges(F):
    e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; es=np.sort(e,1); u,inv,cnt=np.unique(es,axis=0,return_inverse=True,return_counts=True); return e[cnt[inv.ravel()]==1]
def relief(V,F,it=120):
    n=len(V); e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); A.data[:]=1; d=np.asarray(A.sum(1)).ravel(); d[d==0]=1; S=V.copy()
    for i in range(it): S=.5*S+.5*(A@S)/d[:,None]
    return S+RELIEF*(V-S)
def part(V,F,kind,tpar,nfine,name):
    """one part -> fine level with skirt; returns V,Vx (relief copy),F,kind,tpar,isk"""
    u,iv=np.unique(F,return_inverse=True); V=V[u]; F=iv.reshape(-1,3); kind=kind[u]; tpar=tpar[u]; Vx=relief(V,F); F1=simp(Vx,F,nfine)
    nc,lab=comps(F1,len(V)); fl=lab[F1[:,0]]; cnt=np.bincount(fl,minlength=nc); ext=np.zeros(nc)
    for k in np.flatnonzero(cnt>0): ext[k]=np.ptp(V[np.unique(F1[fl==k])],0).max()
    keep=(cnt[fl]>=60)&(ext[fl]>25*MM); keep&=(cnt[fl]==cnt.max()) if name=='cap' else True; print(name,'parts',int((cnt>0).sum()),'kept',len(np.unique(fl[keep])),'crumb triangles dropped',int((~keep).sum())); F1=F1[keep]
    V1,F1,Vx1,kind1,tpar1=compact(V,F1,Vx,kind,tpar); be=bedges(F1); bv=np.unique(be); nb=[[] for _ in range(len(V1))]
    for x,y in be: nb[x].append(y); nb[y].append(x)
    for it in range(14):                                  # the ragged cut edge, smoothed along itself
        P0=V1.copy()
        for v in bv:
            if kind1[v]==0 and len(nb[v])==2: V1[v]=.5*P0[v]+.25*(P0[nb[v][0]]+P0[nb[v][1]])
    N1=vnorm(V1,F1); toC=C-V1[bv]; toC/=np.linalg.norm(toC,axis=1,keepdims=True); inn=-N1[bv]*.35+toC*.65; inn/=np.linalg.norm(inn,axis=1,keepdims=True); depth=np.where(kind1[bv]==3,14.,7.)*MM; new=V1[bv]+inn*depth[:,None]
    mp=np.full(len(V1),-1); mp[bv]=len(V1)+np.arange(len(bv)); sk=np.r_[np.c_[be[:,1],be[:,0],mp[be[:,0]]],np.c_[be[:,1],mp[be[:,0]],mp[be[:,1]]]]; isk=np.r_[np.zeros(len(V1),bool),np.ones(len(bv),bool)]
    print(name,'fine',len(F1),'+ skirt',len(sk)); return np.r_[V1,new],np.r_[Vx1,Vx1[bv]+inn*depth[:,None]],np.r_[F1,sk],np.r_[kind1,kind1[bv]],np.r_[tpar1,tpar1[bv]],isk
# cap + braid: the head's hair without the generated loose strands (every triangle that touches a strand point goes)
hF=B['hF']; st_=B['strand'].copy(); hV_=B['hV']
for it in range(3):                                   # and 3 rings more (about 4 mm): the cut that is left is ragged like a comb where strands grew out of the hairline
    g_=np.zeros(len(hV_),bool); m_=st_[hF].any(1); g_[hF[m_].ravel()]=True; st_=g_|st_
hF=hF[~st_[hF].any(1)]; print('cap + braid: high triangles',len(hF),'(loose strand triangles and 3 rings at the cut left out:',len(B['hF'])-len(hF),')')
P1=part(B['hV'],hF,np.zeros(len(B['hV']),int),np.zeros(len(B['hV'])),BUD['fine'][0]-1100,'cap')
P2=part(B['tV'],B['tF'],np.where(B['isb'],3,2),B['tpar'],BUD['fine'][1]-60,'tail')
n1=len(P1[0]); V1=np.r_[P1[0],P2[0]]; Vx1=np.r_[P1[1],P2[1]]; F1=np.r_[P1[2],P2[2]+n1]; kind1=np.r_[P1[3],P2[3]]; tpar1=np.r_[P1[4],P2[4]]; isk=np.r_[P1[5],P2[5]]; prt=np.r_[np.zeros(n1,int),np.ones(len(P2[0]),int)]
RES=int(os.environ.get('RES','1024')); at=xatlas.Atlas(); at.add_mesh(V1.astype(np.float32),F1.astype(np.uint32)); co=xatlas.ChartOptions(); co.max_iterations=2; co.max_cost=float(os.environ.get("CHART","10")); co.normal_deviation_weight=1.0; co.normal_seam_weight=2.0; po=xatlas.PackOptions(); po.padding=3; po.resolution=RES; po.bilinear=True; po.blockAlign=False; po.bruteForce=False; at.generate(co,po); vm,Fx,UV=at[0]; print('layout: charts',at.chart_count,'picture',at.width,at.height,'points',len(vm),'used',round(at.utilization,3))
r=STRIP/RES; UV=np.c_[UV[:,0],r+UV[:,1]*(1-r)]            # the lowest STRIP rows of the picture are kept free for the loose strands
V2=V1[vm]; Vx2=Vx1[vm]; F2=Fx.astype(np.int64); kind2,tpar2,isk2,prt2=kind1[vm],tpar1[vm],isk[vm],prt[vm]; fp=prt2[F2[:,0]]
# middle level: same points and layout as the fine one
mid=np.r_[simp(Vx2,F2[fp==0],BUD['mid'][0],attr=UV,aw=.5),simp(Vx2,F2[fp==1],BUD['mid'][1],attr=UV,aw=.5)]
# far level: the seams of the fine layout (2,300 charts) stop the reducer at 6,400 triangles, so the far level is reduced from the joined surface and gets a small layout and small pictures of its own (256)
f1p=prt[F1[:,0]]; ff=np.r_[simp(Vx1,F1[f1p==0],BUD['far'][0],prune=.004),simp(Vx1,F1[f1p==1],BUD['far'][1],prune=.004)]; Vf,Ff,kf,tf,skf=compact(V1,ff,kind1,tpar1,isk)
RESF=int(os.environ.get('RESF','256')); at2=xatlas.Atlas(); at2.add_mesh(Vf.astype(np.float32),Ff.astype(np.uint32)); co2=xatlas.ChartOptions(); co2.max_iterations=2; co2.max_cost=10.; co2.normal_deviation_weight=1.; po2=xatlas.PackOptions(); po2.padding=2; po2.resolution=RESF; po2.bilinear=True; po2.blockAlign=False; at2.generate(co2,po2); vm2,Fx2,UVf=at2[0]; UVf=np.c_[UVf[:,0],r+UVf[:,1]*(1-r)]; print('far layout: charts',at2.chart_count,'picture',at2.width,at2.height,'points',len(vm2))
np.savez(T+'C.npz',V=V2,F=F2,UV=UV,kind=kind2,tip=np.zeros(len(V2)),tpar=tpar2,isk=isk2,Fmid=mid,vm=vm,strip=STRIP,RES=RES,RESF=RESF,Vf=Vf[vm2],Ff=Fx2.astype(np.int64),UVf=UVf,kindf=kf[vm2],tparf=tf[vm2],iskf=skf[vm2],vmf=vm2)
print('levels',len(F2),len(mid),len(Fx2))
import trimesh
for nm,v,f in (('fine',V2,F2),('mid',V2,mid),('far',Vf[vm2],Fx2)): trimesh.Trimesh(v,f,process=False).export(T+f'C_{nm}.glb')
