"""NOVA-WRAP body (run B), step 4: the statue's painted colours onto HER own cloth pictures (her UVs stay).
NF=.. python3 bake.py T/tb.npz T/tl.npz T/tb_color.png FIT.npz OUTDIR   -> OUTDIR/tex_A_color2.png, tex_B_color2.png (+ small looks)
Every pixel of her picture knows its place on her fitted clothes (fit.py). It takes the colour of the nearest statue pixels OF THE SAME KIND:
jacket purple, top lilac, scarf yellow, trousers navy, trouser stripe, shoe white, shoe pink. So a stripe stays a stripe where HER stripe is, and the statue's own patches do not land on her as blobs.
Her pixels of no kind (white stitching, star, note, bolt, cords, eyelets, bands) stay as they are. Her fine weave (rib, knit) is kept as a light-dark factor on top of the new colour.
The statue's deepest shades (inside of the jacket, holes) are left out, and its painted folds are softened: they belong to the statue's pose (SOFT pixels of blur, FOLD = how much of the statue's own light-dark stays).
Shoes and small loose pieces (cords, laces, bands) keep her own paint: hers are sharper than the statue's (SHOES=1 to bake them too).
Env: KAMT='1:.6,2:0,3:1,4:1' (how much per kind: 1 jacket, 2 top, 3 scarf, 4 navy), AMT (0..1 how much of the statue colour, default 1), WEAVE (0..1 how much of her fine weave, default 1), SOFT (default 9), FOLD (default .4), SIZE (default 2048)."""
import numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from g import *; from lab import hsv; from rast import rast
from PIL import Image; from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt
Zb=np.load(sys.argv[1]); Zl=np.load(sys.argv[2]); TC=np.asarray(Image.open(sys.argv[3]).convert('RGB'),np.float64)/255; Zf=np.load(sys.argv[4]); OUT=sys.argv[5]; os.makedirs(OUT,exist_ok=True)
SOFT=float(os.environ.get('SOFT','9')); FOLD=float(os.environ.get('FOLD','.4')); SHOES=os.environ.get('SHOES')=='1'; AMT=float(os.environ.get('AMT','1')); WEAVE=float(os.environ.get('WEAVE','1')); SZ=int(os.environ.get('SIZE','2048'))
def kinds(C,L):
    """C (n,3) colours, L (n) part names of lab.py -> kind 0 none, 1 jacket, 2 top, 3 scarf, 4 navy, 5 stripe, 6 shoe white, 7 shoe pink"""
    h,s,v=hsv(C); K=np.zeros(len(C),int); pur=(h>235)&(h<305); pink=((h>300)|(h<12))&(s>.28)
    K[(L==2)&pur&(s>.2)]=1; K[(L==3)&pur]=2; K[(L==2)&pur&(v>.62)&(s<.42)]=2;      # light lilac on jacket-named points is her top (its points carry the jacket's name at the hem): rounds 2 and 3 painted jacket purple into it
    K[(L==4)&(h>25)&(h<65)&(s>.35)]=3
    stripe=pur&(v>.40)&(s>.22); K[(L==5)&~stripe&~((s<.25)&(v>.55))&((v<.45)|((h>200)&(h<265)&(s>.25)))]=4;      # all trouser cloth but the stripe and the white stitching (round 1 left her lighter blue spots: a blue blotch on the thigh)
    K[(L==5)&stripe]=5 if os.environ.get('STRIPE')=='1' else 0      # her own stripe is cleaner than the statue's: kept
    K[(L==6)&(s<.22)&(v>.5)]=6; K[(L==6)&pink]=7
    return K
# ---- the statue as pixels with a place
TV=Zf['TV']; TF=Zb['F']; TUV=Zb['UV']; TL=Zl['L']; th,tw=TC.shape[:2]; fid,bar,_zb=rast(np.c_[TUV[:,0]*tw-.5,TUV[:,1]*th-.5],np.zeros(len(TUV)),TF,tw,th); ok=fid>=0; f=TF[fid[ok]]; b=bar[ok]
tp=(TV[f]*b[:,:,None]).sum(1); tl=TL[f[np.arange(len(f)),b.argmax(1)]]; tc=TC[ok]; tk=kinds(tc,tl); print('statue pixels with a place',int(ok.sum()),'kinds',np.bincount(tk,minlength=8).tolist())
tv=tc.max(1); keepk={}
for k in range(1,8):
    m=tk==k
    if m.sum()<200 or (k>5 and not SHOES): continue
    med=np.median(tv[m]); m&=tv>med*(.72 if k==4 else .6)
    if k==4: hh,sv,vv=hsv(tc); m&=~((hh>256)&(hh<320)&(sv>.20))      # navy that the statue's own stripe has bled into: out, or her trousers get purple smears beside her stripe
    keepk[k]=m
trees={k:(cKDTree(tp[m]),tc[m]) for k,m in keepk.items()}
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
def bigpieces(mesh,least):
    P=skin(mesh); F=arr(mesh,'I').astype(np.int64); key=np.round(P/2e-5).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); Fw=inv[F]; n=inv.max()+1
    g=coo_matrix((np.ones(len(F)*3),(np.r_[Fw[:,0],Fw[:,1],Fw[:,2]],np.r_[Fw[:,1],Fw[:,2],Fw[:,0]])),shape=(n,n)); nc,lab=connected_components(g,directed=False); return (np.bincount(lab)>=least)[lab[inv]]
rep={}
for mesh,tex in (('Jacket','A_color2'),('Trousers','B_color2')):
    A0=Image.open(D+f'tex_{tex}.webp').convert('RGB'); A=np.asarray(A0.resize((SZ,SZ),Image.LANCZOS) if A0.size!=(SZ,SZ) else A0,np.float64)/255; uv=arr(mesh,'TEXCOORD_0').astype(np.float64); F=arr(mesh,'I').astype(np.int64); Q=Zf[mesh+'_Q']; L=Zf[mesh+'_L']
    fid,bar,_zb=rast(np.c_[uv[:,0]*SZ-.5,uv[:,1]*SZ-.5],np.zeros(len(uv)),F,SZ,SZ); ok=fid>=0; f=F[fid[ok]]; b=bar[ok]; pos=(Q[f]*b[:,:,None]).sum(1); lt=np.array([np.bincount(r,minlength=8).argmax() for r in L[f]]) if False else L[f[np.arange(len(f)),b.argmax(1)]]
    hc=A[ok]; hk=kinds(hc,lt); hk[~bigpieces(mesh,200)[f[:,0]]]=0; hk[~np.isin(hk,list(trees))]=0; new=hc.copy(); dist=np.zeros(len(hc))
    for k,(tr,col) in trees.items():
        i=np.flatnonzero(hk==k)
        if not len(i): continue
        d,j=tr.query(pos[i],4); wgt=1/(d+6e-4)**2; wgt/=wgt.sum(1,keepdims=True); new[i]=(col[j]*wgt[:,:,None]).sum(1); dist[i]=d[:,0]
    lost=(hk>0)&(dist>.06); new[lost]=hc[lost]; hk[lost]=0      # pieces that ride in the same mesh but are no cloth of that kind (her hair band is in the trousers mesh): far from every statue point of the kind, so they keep her paint
    # her fine weave on top: light-dark of her picture against its own blur, inside each kind
    lum=A@np.array([.3,.59,.11]); Kimg=np.zeros((SZ,SZ),int); Kimg[ok]=hk; fac=np.ones((SZ,SZ))
    for k in np.unique(hk[hk>0]):
        mk=(Kimg==k).astype(float); num=gf(lum*mk,5); den=gf(mk,5); fac=np.where(mk>0,np.clip(lum/np.maximum(num/np.maximum(den,1e-6),1e-3),.80,1.22),fac)
    N=A.copy(); N[ok]=new
    for k in np.unique(hk[hk>0]):      # the statue's painted folds, softened
        mk=(Kimg==k).astype(float); den=np.maximum(gf(mk,SOFT),1e-6); B=np.stack([gf(N[...,c]*mk,SOFT)/den for c in range(3)],-1); N=np.where(mk[...,None]>0,B*(1+FOLD*(N/np.maximum(B,1e-3)-1)),N)
    LV={1:.5,4:.6}      # round 2: pull each kind towards its own middle colour, so the statue's big shaded sides (its back was nearly black) do not come along
    for k,a in LV.items():
        mk=Kimg==k
        if mk.any(): N[mk]=N[mk]*(1-a)+np.median(N[mk],0)*a
    if (Kimg==4).any():      # soft fleece: a fine light-dark grain instead of a smooth sheet
        rs=np.random.default_rng(7); gr=gf(rs.standard_normal((SZ,SZ)),.7)*1.6+gf(rs.standard_normal((SZ,SZ)),2.5)*2.2; N=np.where((Kimg==4)[...,None],N*(1+.07*np.clip(gr,-2,2))[...,None],N)
    fac=np.where(Kimg==4,1+(fac-1)*float(os.environ.get('WEAVE4','.25')),fac)      # round 4: her trouser weave is fine upright lines (read as pinstriped denim): mostly out, the fleece grain stays
    N=N*(1+(fac[...,None]-1)*WEAVE)
    cov=np.zeros((SZ,SZ),bool); cov[ok]=True; Lt=np.zeros((SZ,SZ),int); Lt[ok]=lt; st=cov&(Kimg==0)&np.isin(Lt,[2,5])&(A.max(-1)>.72)&((A.max(-1)-A.min(-1))<.16*A.max(-1))      # her white stitching on jacket and trousers: the judge found it too loud. Only near-white counts: round 2 caught the lilac top too and made it blotchy
    st&=gf((Kimg>0).astype(float),4)>.55      # thin lines inside cloth only (round 3 greyed the white of a shoe)
    if st.any():
        cl=(Kimg>0).astype(float); den=np.maximum(gf(cl,6),1e-4); base=np.stack([gf(N[...,c]*cl,6)/den for c in range(3)],-1); STI=float(os.environ.get('STITCH','.5')); sti=np.where(Lt==5,max(STI,float(os.environ.get('STITCH5','.75'))),STI)[...,None]; N[st]=(A*(1-sti)+base*sti)[st]      # the trouser pocket stitching more than the jacket's: her target has none there
        Kimg_st=st
    else: Kimg_st=np.zeros((SZ,SZ),bool)
    # soft edge between the kinds and her kept details, then spread the new colour a few pixels over island borders (no old colour shows in the seams)
    cov=np.zeros((SZ,SZ),bool); cov[ok]=True; KA=np.ones(8); KA[[1,2,4]]=[.6,0.,1.]
    for kv in filter(None,os.environ.get('KAMT','').split(',')): KA[int(kv.split(':')[0])]=float(kv.split(':')[1])      # how much of the statue colour per kind. Measured against her target picture: her jacket paint already has the picture's purple (hue 274, strength .59; picture 273, .53) and the statue's is duller, so the jacket takes only a third; her trousers were too blue (hue 232, strength .47; picture 251, .28; statue 251, .26), so they take all
    M=np.maximum(KA[Kimg]*(Kimg>0),Kimg_st*1.); Ms=np.where(cov,gf(M,.8),0)*AMT; O=A*(1-Ms[...,None])+N*Ms[...,None]
    dd,(iy,ix)=edt(~cov,return_indices=True); pad=(~cov)&(dd<6)&(Kimg[iy,ix]>0); O[pad]=O[iy[pad],ix[pad]]
    Image.fromarray((np.clip(O,0,1)*255+.5).astype(np.uint8)).save(f'{OUT}/tex_{tex}.png'); Image.fromarray((np.clip(np.concatenate([A,O],1),0,1)*255+.5).astype(np.uint8)).resize((1024,512)).save(f'{OUT}/look_{tex}.jpg',quality=85)
    if mesh=='Trousers':      # her trouser normal picture made calmer where the cloth is navy: strong waves on a dark cloth read as shiny nylon
        NB=Image.open(D+'tex_B_normal.webp').convert('RGB'); nb=np.asarray(NB,np.float64)/127.5-1; mk=np.asarray(Image.fromarray(((Kimg==4)*255).astype(np.uint8)).resize(NB.size,Image.BILINEAR),np.float64)/255; CALM=float(os.environ.get('CALM','.5')); g_=1-(1-CALM)*gf(mk,1.5)
        nb[...,0]*=g_; nb[...,1]*=g_; nb/=np.linalg.norm(nb,axis=-1,keepdims=True); Image.fromarray(((nb*.5+.5)*255+.5).astype(np.uint8)).save(f'{OUT}/tex_B_normal.png')
    rep[mesh]=dict(pixels=int(ok.sum()),kinds=np.bincount(hk,minlength=8).tolist(),far_mm=[round(float(np.percentile(dist[hk>0],q)*1000),1) for q in (50,95,99)]); print(mesh,rep[mesh])
import json; json.dump(rep,open(OUT+'/bake.json','w'))
