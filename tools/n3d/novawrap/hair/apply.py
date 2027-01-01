"""NOVA-WRAP, step B: the new hair on New Nova.   python3 tools/n3d/novawrap/hair/apply.py IN.glb OUT.glb      (about 6 s, no graphics card)
IN = public/n3d/puppet/nova-film.glb or the head stage's output (or this stage's own output: it can run again).
What it does:
 1. takes the finished reduced hair (data/hair.npz + pictures, made once by make/ from the two generated models): cap + braid, band, tail; fine and middle level share points, the far level has its own;
 2. puts it on her head with the shared transform align.json (x_her = s*R@x + t);
 3. THE TAIL ON HER BONES: the band slides over the cap until it sits over the start of Pony1, then the tail is bent so its middle line IS the line of Pony1..Pony4 (soft curve, same length share per bone),
    and it is made rounder on the way (the generated tail is a flat fan, 8 cm wide and 3 cm thick: FAT times thicker, a little narrower). It is pushed out until it does not cut the cap;
 4. LOOSE STRANDS are built here as clean tapered tubes (9: two long curls and two short ones in front of the ears, three wisps on the forehead, two at the nape), rooted in the cap, kept off her face skin;
 5. lifts cap and braid out of her Face mesh where they would cut it (her face as it is in IN), lays the skirt under the cut edge onto her skin;
 6. skins: cap, braid, band, strands on Head; the tail along Pony1..Pony4 with wide soft weights;
 7. removes her old hair (Hair, Tail, TailMid, TailFar) and packs. New hair = three whole levels named Tail / TailMid / TailFar, materials nova_wrapmane (fine, middle) and nova_wrapmane_far, painted by live/mods/wrap.js.
Point colours for the paint: r = shade (dark at the skirt and inside), g = how late it swings (0 fixed .. 1 tip), b = 1 tail, .5 loose strand, 0 cap and braid, .25 band; a = a soft number that differs over the hair.
Needs: W (work folder, default /dev/shm/nw/) with npm/node_modules (@gltf-transform/core, extensions, functions, meshoptimizer).
Env: ALIGN=path (default ../align.json, then W/align.json), CLEAR=0 (no lifting out of the face), FAT=1.7, BEND=1 (0 = the tail as generated), STRANDS=0 (none)."""
import subprocess,sys,os,shutil,json
H=os.path.dirname(os.path.abspath(__file__)); W=os.environ.get('W','/dev/shm/nw/')
if len(sys.argv)<3: sys.exit(__doc__)
IN,OUT=os.path.abspath(sys.argv[1]),os.path.abspath(sys.argv[2]); D=os.path.join(W,'hair/ap%d'%os.getpid()); shutil.rmtree(D,ignore_errors=True); os.makedirs(D); os.environ['NF']=D
def run(what,cmd,cwd=None):
    r=subprocess.run(cmd,cwd=cwd,capture_output=True,text=True); t=[l for l in (r.stdout+r.stderr).splitlines() if 'quantize' not in l and 'prune' not in l]; print('--',what+':','\n   '.join(t[-8:]),flush=True)
    if r.returncode: sys.exit('STOPPED at: '+what)
for f in ('unpack','build'): shutil.copy(f'{H}/{f}.mjs',f'{W}/npm/wh_{f}.mjs')
run('unpack',['node','wh_unpack.mjs',IN,D],cwd=W+'/npm')
import numpy as np; sys.path.insert(0,H); from g import *
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d as gf
need=[j for j in ('Head','Pony1','Pony2','Pony3','Pony4') if j not in JI]+[x for x in ('Face',) if x not in M['meshes']]
if need: sys.exit('STOPPED: the base has no '+', '.join(need))
AL=next((p for p in (os.environ.get('ALIGN'),H+'/../align.json',W+'/align.json') if p and os.path.exists(p)),None)
if not AL: sys.exit('STOPPED: no align.json (the shared transform of the head helper)')
a=json.load(open(AL)); S=float(a['s']); Ra=np.array(a['R'],float).reshape(3,3); ta=np.array(a['t'],float); print('-- transform from',os.path.relpath(AL),'scale',round(S,4))
Z=np.load(H+'/data/hair.npz'); un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-20); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); X=lambda p:S*np.asarray(p,float)@Ra.T+ta
V=X(Z['V']); N=un(Z['N'].astype(float)@Ra.T); TN=un(Z['T'].astype(float)@Ra.T); kind=Z['kind'].astype(int); u=Z['u'].astype(float); shade=Z['shade'].astype(float); rnd=Z['rnd'].astype(float); UV=Z['UV'].astype(float); F=[Z['F0'].astype(np.int64),Z['F1'].astype(np.int64),Z['F2'].astype(np.int64)]; n0=int(Z['n0']); skirt=shade<.5; CS=X(Z['C']); STRIP=float(Z['strip'])
def rodr(ax,ang):
    ax=ax/(np.linalg.norm(ax)+1e-20); x,y,z=ax; c,s=np.cos(ang),np.sin(ang); C_=1-c; return np.array([[c+x*x*C_,x*y*C_-z*s,x*z*C_+y*s],[y*x*C_+z*s,c+y*y*C_,y*z*C_-x*s],[z*x*C_-y*s,z*y*C_+x*s,c+z*z*C_]])
def from_to(a_,b_):
    a_=a_/np.linalg.norm(a_); b_=b_/np.linalg.norm(b_); ax=np.cross(a_,b_); s=np.linalg.norm(ax); return np.eye(3) if s<1e-9 else rodr(ax,np.arctan2(s,a_@b_))
# ---- 3. the tail on her bones
P=[WREST[JI['Pony%d'%k]][:3,3] for k in (1,2,3,4)]; seg=[np.linalg.norm(P[i+1]-P[i]) for i in range(3)]; seg.append(np.mean(seg)); cum=np.r_[0,np.cumsum(seg)]/np.sum(seg)      # where each bone starts along the chain, 0..1
chain=np.array(P+[P[3]+(P[3]-P[2])/np.linalg.norm(P[3]-P[2])*seg[3]]); cl=X(Z['cl']); band=X(Z['bandc']); tb=(kind==2)|(kind==3); tl=kind==2
HYB=os.environ.get('HYBRID','0')=='1'; BENDM=os.environ.get('BEND','0')
if BENDM=='0':
    # DEFAULT (round 3): the generated tail keeps its own shape, as ONE piece. The band slides over the cap to the start of Pony1, then one turn round the band's middle lays the tail's middle line as near to her bone line as a rigid turn can (at rest: up from the band, then falling at her left).
    R0=from_to(band-CS,P[0]-CS); V[tb]=(V[tb]-CS)@R0.T+CS; N[tb]=N[tb]@R0.T; TN[tb]=TN[tb]@R0.T; cl=(cl-CS)@R0.T+CS; band0=band.copy(); band=(band-CS)@R0.T+CS
    arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(cl,axis=0),axis=1))]; arc/=arc[-1]; uu=np.linspace(.12,1,20); A_=np.stack([np.interp(uu,arc,cl[:,k]) for k in range(3)],1)-band; B_=np.stack([np.interp(uu,cum,chain[:,k]) for k in range(3)],1)-band; Uu,Sg,Vt=np.linalg.svd(B_.T@A_); Rt=Uu@np.diag([1,1,np.sign(np.linalg.det(Uu@Vt))])@Vt
    ang=np.arccos(np.clip((np.trace(Rt)-1)/2,-1,1)); ax=np.array([Rt[2,1]-Rt[1,2],Rt[0,2]-Rt[2,0],Rt[1,0]-Rt[0,1]]); ax/=np.linalg.norm(ax)+1e-12; ang=min(ang,np.radians(float(os.environ.get('TURNMAX','75'))))
    def turn(X_,w,piv=0):
        th=(ang*w)[:,None]; q=X_-piv; return q*np.cos(th)+np.cross(ax,q)*np.sin(th)+ax*(q@ax)[:,None]*(1-np.cos(th))+piv
    wt=np.where(tl,ss(0,.14,u),0.); V=turn(V,wt,band); N=turn(N,wt); TN=turn(TN,wt); cl2=turn(cl,ss(0,.14,arc),band); A2=np.stack([np.interp(uu,arc,cl2[:,k]) for k in range(3)],1)-band
    print(f"-- tail (one rigid piece): band slid {np.linalg.norm(band-band0)*1000:.0f} mm over the cap to the start of Pony1; tail turned {np.degrees(ang):.0f} degrees: middle line to bone line {np.sqrt(((A_-B_)**2).sum(1).mean())*1000:.0f} -> {np.sqrt(((A2-B_)**2).sum(1).mean())*1000:.0f} mm (rms)")
else:
    FAT=float(os.environ.get('FAT','1.3')); K=64; uk=np.linspace(0,1,K)
    # the band slides over the cap to the start of Pony1 (a turn round the middle of the skull)
    R0=from_to(band-CS,P[0]-CS); sl=np.degrees(np.arccos(np.clip((np.trace(R0)-1)/2,-1,1))); V[tb]=(V[tb]-CS)@R0.T+CS; N[tb]=N[tb]@R0.T; TN[tb]=TN[tb]@R0.T; cl=(cl-CS)@R0.T+CS; band0=band.copy(); band=(band-CS)@R0.T+CS
    arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(cl,axis=0),axis=1))]; L=arc[-1]; arc/=L; c=np.stack([gf(np.interp(uk,arc,cl[:,k]),2.5,mode='nearest') for k in range(3)],1); tc=un(np.gradient(c,axis=0))
    # her bone line as one soft curve, as long as the tail. The first bit of the tail stays as it leaves the band, then it goes over into the bone line (so nothing turns or tears at the band)
    bs=np.stack([gf(np.interp(uk,cum,chain[:,k]),float(os.environ.get('SOFT','9')),mode='nearest') for k in range(3)],1); wj=ss(.04,.46,uk)[:,None]; b=c*(1-wj)+bs*wj
    # cross sections: the thin direction of the fan, turn by turn
    rel=V-np.stack([np.interp(u,uk,c[:,k]) for k in range(3)],1); thin=np.zeros((K,3)); m_=tl.copy(); m_[n0:]=False
    for i in range(K):
        w=m_&(np.abs(u-uk[i])<.06); q=rel[w]-np.outer(rel[w]@tc[i],tc[i]); ev,evec=np.linalg.eigh(np.cov(q.T)); e=evec[:,1] if abs(evec[:,0]@tc[i])>.7 else evec[:,0]; e=e-tc[i]*(e@tc[i]); e/=np.linalg.norm(e); thin[i]=e if i==0 or e@thin[i-1]>=0 else -e
    thin=un(np.stack([gf(thin[:,k],7.,mode='nearest') for k in range(3)],1)); thin=un(thin-tc*(thin*tc).sum(1,keepdims=True)); wide=np.cross(tc,thin)
    def frames(tt):
        Fm=np.zeros((K,3,3)); Fm[0]=np.eye(3)
        for i in range(1,K): Fm[i]=from_to(tt[i-1],tt[i])@Fm[i-1]
        return Fm
    Fc=frames(tc)                                                                                  # frames that run along a curve without twisting; the turn of a bit of tail = frame on the bone line x frame on the old line, back
    def build(bb):
        tbn=un(np.gradient(bb,axis=0)); Fb=frames(tbn); F0=from_to(tc[0],tbn[0]); Mq=np.zeros((K,3,3)); Ms=np.zeros((K,3,3))
        for i in range(K):
            Q=Fb[i]@F0@Fc[i].T; fat=1+(FAT-1)*ss(.06,.25,uk[i])*(1-.55*ss(.78,1.,uk[i])); Sc=np.eye(3)+(fat-1)*np.outer(thin[i],thin[i])+(.94-1)*np.outer(wide[i],wide[i])*ss(.06,.25,uk[i]); Mq[i]=Q; Ms[i]=Q@Sc
        return Mq,Ms
    def lerp(Mx,uu):
        f=np.clip(uu,0,1)*(K-1); i=np.minimum(f.astype(int),K-2); w=(f-i)[:,None,None]; return Mx[i]*(1-w)+Mx[i+1]*w
    capm=(kind==0)&~skirt; capm[n0:]=False; tcap=cKDTree(V[capm]); capP=V[capm]; capN=N[capm]; V0=V.copy(); out=0.
    for it in range(12):
        bb=b+un(b-CS)*out*ss(.12,.40,uk)[:,None]; Mq,Ms=build(bb); cu=np.stack([np.interp(u[tl],uk,c[:,k]) for k in range(3)],1); bu=np.stack([np.interp(u[tl],uk,bb[:,k]) for k in range(3)],1); Vt_=bu+np.einsum('vab,vb->va',lerp(Ms,u[tl]),V0[tl]-cu)
        d,j=tcap.query(Vt_); sd=((Vt_-capP[j])*capN[j]).sum(1); deep=(u[tl]>.16)&(d<.03)&(sd<-.002);
        if deep.sum()<25 or out>.045: break
        out+=.005
    Qv=lerp(Mq,u[tl]); V[tl]=Vt_; N[tl]=un(np.einsum('vab,vb->va',Qv,N[tl])); TN[tl]=un(np.einsum('vab,vb->va',Qv,TN[tl]))
    print(f"-- tail: band slid {sl:.0f} degrees over the cap ({np.linalg.norm(band-band0)*1000:.0f} mm) to the start of Pony1 (now {np.linalg.norm(band-P[0])*1000:.0f} mm above it); tail bent onto the bone line (tail {L*1000:.0f} mm, chain {np.sum(seg)*1000:.0f} mm), {FAT:.1f} times thicker, moved out {out*1000:.0f} mm to clear the cap ({int(deep.sum())} points still under it)")
# ---- round 4: no onion under the tail. The generated cap stands far off her skull at the back of the head; it is drawn in to HUG mm over her skin there (band and tail come along), and the last curl of the tail is made smaller (it read as a hook)
if os.environ.get('HUG','9')!='0':
    HUGmm=float(os.environ.get('HUG','9'))/1000; fp=skin('Face'); fi=arr('Face','I'); fn=np.zeros_like(fp); gn=np.cross(fp[fi[:,1]]-fp[fi[:,0]],fp[fi[:,2]]-fp[fi[:,0]])
    for k in range(3): np.add.at(fn,fi[:,k],gn)
    fn=un(fn); th=cKDTree(fp); d,j=th.query(V); sdh=((V-fp[j])*fn[j]).sum(1); cm=(kind==0)&(d<.06); back=ss(.01,-.035,V[:,2])*ss(1.135,1.175,V[:,1]); pull=np.where(cm,np.clip(sdh-HUGmm,0,.05)*.8*back,0.)
    e=np.concatenate([np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]] for f in (F[0],F[2])]); e=e[(kind[e]==0).all(1)]
    for it in range(25):
        acc=np.zeros(len(V)); cnt=np.zeros(len(V)); np.add.at(acc,e[:,0],pull[e[:,1]]); np.add.at(acc,e[:,1],pull[e[:,0]]); np.add.at(cnt,e[:,0],1); np.add.at(cnt,e[:,1],1); pull=np.where(cm&(cnt>0),.5*pull+.5*acc/np.maximum(cnt,1),pull)
    key=np.round(V/1e-6).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); mx=np.zeros(inv.max()+1); np.maximum.at(mx,inv,pull); pull=mx[inv]; capi=np.flatnonzero((kind==0)&~skirt); jb=capi[np.argmin(np.linalg.norm(V[capi]-band,axis=1))]; shift=-fn[j[jb]]*pull[jb]; V=V-fn[j]*pull[:,None]; V[tb]+=shift; band=band+shift
    print(f"-- cap at the back of her head: stood up to {sdh[cm&(back>.5)].max()*1000:.0f} mm off her skull (middle {np.median(sdh[cm&(back>.5)])*1000:.0f} mm), drawn in by up to {pull.max()*1000:.0f} mm; band and tail follow by {np.linalg.norm(shift)*1000:.0f} mm")
if os.environ.get('TIP','1')!='0':
    m_=tl&(u>.80); 
    if m_.any(): c80=V[tl&(np.abs(u-.80)<.04)].mean(0); kk=(1-.42*ss(.80,1.,u[m_]))[:,None]; V[m_]=c80+(V[m_]-c80)*kk
# ---- 4. loose strands: clean tapered tubes, built here. Points in head terms: (to her left, up, forward) in mm from the middle between her eyes.
SV=[np.zeros((0,3))]; SN=[np.zeros((0,3))]; ST=[np.zeros((0,3))]; SU=[np.zeros((0,2))]; SG=[np.zeros(0)]; SR=[np.zeros(0)]; SC=[np.zeros((0,3))]; SRad=[np.zeros(0)]; SF=[[],[],[]]; ns=0
if os.environ.get('STRANDS','1')!='0':
    EL,ER=WREST[JI['LeftEye']][:3,3],WREST[JI['RightEye']][:3,3]; EM=(EL+ER)/2; k_=np.linalg.norm(EL-ER)/.0714       # her size against the head the numbers were drawn on
    LIST=[ # name, radius mm, control points
     ('curl right long',3.6,[(-84,66,-6),(-94,42,-2),(-99,14,0),(-98,-14,4),(-92,-40,12),(-86,-60,20),(-93,-76,16),(-89,-92,22),(-81,-100,27)]),
     ('curl left long', 3.4,[(83,68,-4),(94,44,-1),(99,18,0),(99,-10,3),(94,-34,10),(89,-52,18),(95,-66,15),(91,-82,20)]),
     ('right short',    2.7,[(-90,52,-22),(-98,30,-20),(-101,6,-18),(-99,-16,-14),(-95,-30,-8),(-98,-42,-10)]),
     ('left short',     2.7,[(90,54,-24),(99,32,-21),(101,10,-19),(99,-10,-15),(96,-22,-9)]),
     ('wisp forehead a',1.9,[(-16,90,56),(-28,85,62),(-40,78,62),(-50,71,57)]),
     ('wisp forehead b',1.7,[(18,91,55),(29,86,61),(40,80,60)]),
     ('nape right',     2.5,[(-52,-10,-70),(-58,-34,-66),(-55,-56,-60),(-60,-72,-56),(-56,-84,-52)]),
     ('nape left',      2.5,[(50,-12,-72),(57,-34,-67),(55,-54,-62),(60,-68,-58)])]
    # round 4: the strands at half their thickness, and fine flyaways beside them (thin tubes of about 1 mm): every strand gets one or two thin companions that leave it a little
    rs_=np.random.default_rng(11); FLY=[]
    for name,rad,pts in LIST:
        for j in range(2 if 'long' in name else 1):
            q=np.array(pts,float); t_=np.linspace(0,1,len(q))[:,None]; off=rs_.normal(0,1,3)*np.array([5.,3.,5.]); q=q+off*t_**1.3+rs_.normal(0,1.6,q.shape)*t_; n_=max(3,int(len(q)*rs_.uniform(.55,.9))); FLY.append((name+' fine',2.1,[tuple(x) for x in q[:n_]]))
    FLY+=[('fine forehead c',2.0,[(-34,88,50),(-46,80,54),(-57,70,50)]),('fine forehead d',2.0,[(33,89,50),(45,82,53),(55,73,49)]),('fine temple r',2.0,[(-74,74,22),(-84,60,24),(-90,44,22)]),('fine temple l',2.0,[(73,75,22),(83,62,24),(89,47,22)])]
    LIST=[(n,r,p) for n,r,p in LIST]+FLY
    fp=skin('Face'); fi=arr('Face','I'); fn=np.zeros_like(fp); gn=np.cross(fp[fi[:,1]]-fp[fi[:,0]],fp[fi[:,2]]-fp[fi[:,0]])
    for k in range(3): np.add.at(fn,fi[:,k],gn)
    fn=un(fn); rngf=np.random.default_rng(5); tri=fp[fi]; ar=np.linalg.norm(gn,axis=1); pick=rngf.choice(len(fi),90000,p=ar/ar.sum()); bw=rngf.dirichlet([1,1,1],90000); fsp=(tri[pick]*bw[:,:,None]).sum(1); fsn=un((fn[fi[pick]]*bw[:,:,None]).sum(1)); ftree=cKDTree(fsp)
    capm=(kind==0)&~skirt; capm[n0:]=False; capP=V[capm]; capN=N[capm]; tcap=cKDTree(capP); SIDES=6; rep=[]
    for si,(name,rad,pts) in enumerate(LIST):
        cp=EM+np.array(pts,float)*k_/1000; vq=np.linspace(0,1,len(cp)); dq,jq=ftree.query(cp); sq=((cp-fsp[jq])*fsn[jq]).sum(1); hug=(dq<.045)[:,None]; cp=np.where(hug,cp-fsn[jq]*(sq-(.003+rad/1000+.010*vq**2))[:,None],cp); dd,jj=tcap.query(cp[0]); cp[0]=capP[jj]-capN[jj]*.003                       # the root: on the nearest place of the cap, 3 mm inside
        # a soft curve through the points (Catmull-Rom), one ring every 5 mm
        q=np.r_[[2*cp[0]-cp[1]],cp,[2*cp[-1]-cp[-2]]]; cur=[]
        for i in range(1,len(q)-2):
            for t in np.linspace(0,1,8,endpoint=False): cur.append(.5*((2*q[i])+(-q[i-1]+q[i+1])*t+(2*q[i-1]-5*q[i]+4*q[i+1]-q[i+2])*t*t+(-q[i-1]+3*q[i]-3*q[i+1]+q[i+2])*t**3))
        cur=np.array(cur+[cp[-1]]); al=np.r_[0,np.cumsum(np.linalg.norm(np.diff(cur,axis=0),axis=1))]; R_=max(6,int(round(al[-1]/.005))|1); v=np.linspace(0,1,R_); c_=np.stack([np.interp(v*al[-1],al,cur[:,k]) for k in range(3)],1)
        r=.6*rad/1000*k_*(.55+.45*ss(0,.12,v))*(1-.25*ss(.3,.8,v))*(1-ss(.80,1.,v))+1e-5                                    # thin at the root inside the cap, full, thinner, a point at the tip
        # off her face: every ring at least its own radius + 1.5 mm over her skin; the lift is smoothed along the strand so the curve stays clean
        for it in range(3):
            d,j=ftree.query(c_); sd=((c_-fsp[j])*fsn[j]).sum(1); push=np.where(d<.03,np.clip(r+.0015-sd,0,.02),0.)*ss(.0,.10,v); push=np.maximum(push,gf(push,2.,mode='nearest')); c_=c_+fsn[j]*push[:,None]
        d,j=ftree.query(c_); sd=((c_-fsp[j])*fsn[j]).sum(1); rep.append((name,al[-1]*1000,float((sd-r)[v>.12].min()*1000)))
        t_=un(np.gradient(c_,axis=0)); n_=un(c_-CS-t_*((c_-CS)*t_).sum(1,keepdims=True)); b_=np.cross(t_,n_); ang=np.arange(SIDES+1)/SIDES*2*np.pi; cs_,sn_=np.cos(ang),np.sin(ang)
        rn=(n_[:,None]*cs_[None,:,None]+b_[:,None]*sn_[None,:,None]); vv=c_[:,None]+rn*r[:,None,None]*np.array([1.,1.,1.])
        x0=.02+.03*si; uvs=np.stack(np.broadcast_arrays((x0+v*al[-1]/.16)[:,None],(STRIP*(1-(.03+.94*ang/(2*np.pi))))[None,:]),-1)          # along the strip, all round its height (v of the picture counts from below: the strip is the lowest part)
        M_=SIDES+1; base=ns
        def faces(rs,cs):
            f=[]
            for a0,a1 in zip(rs[:-1],rs[1:]):
                for b0,b1 in zip(cs[:-1],cs[1:]): f+=[(base+a0*M_+b0,base+a0*M_+b1,base+a1*M_+b1),(base+a0*M_+b0,base+a1*M_+b1,base+a1*M_+b0)]
            return f
        rings=list(range(R_)); SF[0]+=faces(rings,list(range(0,M_))); SF[1]+=faces(sorted(set(rings[::2]+[R_-1])),[0,2,4,6]); SF[2]+=faces(sorted(set(rings[::3]+[R_-1])),[0,2,4,6])
        SV.append(vv.reshape(-1,3)); SN.append(rn.reshape(-1,3)); ST.append(np.repeat(t_,M_,0)); SU.append(uvs.reshape(-1,2)); SG.append(np.repeat(ss(.08,1.,v),M_)); SR.append(np.full(R_*M_,.15+.09*si)); ns+=R_*M_
    print('-- loose strands:',len(rep),'(with fine flyaways); nearest to her skin',round(min(g for n,l,g in rep),1),'mm; triangles',len(SF[0]),len(SF[1]),len(SF[2]))
# ---- 5. cap and braid out of her face
if os.environ.get('CLEAR','1')!='0':
    fp=skin('Face'); fi=arr('Face','I'); fn=np.zeros_like(fp); gn=np.cross(fp[fi[:,1]]-fp[fi[:,0]],fp[fi[:,2]]-fp[fi[:,0]])
    for k in range(3): np.add.at(fn,fi[:,k],gn)
    fn=un(fn); rng=np.random.default_rng(5); tri=fp[fi]; ar=np.linalg.norm(gn,axis=1); pick=rng.choice(len(fi),90000,p=ar/ar.sum()); bw=rng.dirichlet([1,1,1],90000); sp=(tri[pick]*bw[:,:,None]).sum(1); sn=un((fn[fi[pick]]*bw[:,:,None]).sum(1)); tree=cKDTree(sp)
    d,j=tree.query(V); sd=((V-sp[j])*sn[j]).sum(1); rigid=(kind!=2)&~skirt; near=d<.02; push=np.where(rigid&near,np.clip(.0012-sd,0,.012),0.); rep=dict(cut=int((rigid&near&(sd<0)).sum()),deep=float(-sd[rigid&near].min()*1000),moved=int((push>0).sum()))
    e=np.concatenate([np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]] for f in (F[0],F[2])])
    for it in range(6):
        acc=np.zeros(len(V)); cnt=np.zeros(len(V)); np.add.at(acc,e[:,0],push[e[:,1]]); np.add.at(acc,e[:,1],push[e[:,0]]); np.add.at(cnt,e[:,0],1); np.add.at(cnt,e[:,1],1); push=np.where(rigid,np.maximum(push,acc/np.maximum(cnt,1)*.9),0.)
    key=np.round(V/1e-6).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); mx=np.zeros(inv.max()+1); np.maximum.at(mx,inv,push); push=mx[inv]; dirn=np.zeros((inv.max()+1,3)); np.add.at(dirn,inv,sn[j]); V=V+un(dirn)[inv]*push[:,None]
    ds,js=tree.query(V); sds=((V-sp[js])*sn[js]).sum(1); dn=skirt&(kind!=2)&(ds<.02)&(sds>-.003); V[dn]=V[dn]-sn[js[dn]]*(sds[dn]+.003)[:,None]
    d2,j2=tree.query(V); sd2=((V-sp[j2])*sn[j2]).sum(1); ed=(np.abs(shade-.62)<.05)&(kind==0)&(d2<.03); ed[n0:]=False
    for nm,m_ in (('forehead and temples',ed&(V[:,2]>.02)),('round the ears',ed&(np.abs(V[:,2])<=.02)),('nape',ed&(V[:,2]<-.02))):
        if m_.any(): print(f"-- cut edge of the cap over her skin, {nm}: middle {np.median(sd2[m_])*1000:.1f} mm, most {sd2[m_].max()*1000:.1f} mm ({int(m_.sum())} points; the skirt goes down to her skin)")
    print(f"-- her face skin: {rep['cut']} hair points lay under it (deepest {rep['deep']:.1f} mm), {rep['moved']} lifted, most {push.max()*1000:.1f} mm")
# ---- HYBRID=1: cap, braid, band and strands from the generated head, but TODAY's tail (her meshes Tail / TailMid / TailFar and their paint stay as they are). The new levels are then named Crown / CrownMid / CrownFar
if HYB: F=[f[~(kind[f]==2).any(1)] for f in F]; print('-- HYBRID: the generated tail is left out, her own tail stays; crown triangles',[len(f) for f in F])
# ---- 6. skin
J0=[.03,cum[1],cum[2],cum[3]]; HW=[.13,.11,.11,.11]; c=[np.where(kind==2,ss(j-(0 if i==0 else h),j+h,u),0.) for i,(j,h) in enumerate(zip(J0,HW))]
for i in range(1,4): c[i]=np.minimum(c[i],c[i-1])
wd=np.stack([1-c[0],c[0]-c[1],c[1]-c[2],c[2]-c[3],c[3]],1); ids=np.array([JI['Head']]+[JI['Pony%d'%k] for k in (1,2,3,4)]); order=np.argsort(-wd,axis=1)[:,:4]; ww=np.take_along_axis(wd,order,1); ww[ww<.004]=0; ww/=ww.sum(1,keepdims=True); jj=np.where(ww>0,ids[order],0)
g=np.where(kind==2,u,0.); bcol=np.select([kind==2,kind==3],[1.,.25],0.); col=np.stack([shade,np.clip(g,0,1),bcol,rnd],1)
np.linalg.inv(WREST).transpose(0,2,1).astype(np.float32).tofile(D+'/wh_IBM.bin')
def wnorm(f,idx):
    """normals of one point set from its triangles (doubled points at picture seams share one normal; the skirt does not bend the edge)"""
    key=np.round(V[idx]/1e-6).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); mp=np.full(len(V),-1); mp[idx]=np.arange(len(idx)); n=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]); n[skirt[f].any(1)]*=1e-3; o=np.zeros((inv.max()+1,3))
    for k in range(3): np.add.at(o,inv[mp[f[:,k]]],n)
    o=o[inv]; l=np.linalg.norm(o,axis=1,keepdims=True); return np.where(l>1e-12,o/np.maximum(l,1e-12),N[idx])
NN=N.copy(); i0=np.arange(n0); NN[i0]=wnorm(F[0],i0); i1=np.arange(n0,len(V)); NN[i1]=wnorm(F[2],i1)       # the middle level uses the fine level's normals: the normal picture was made against them
sv=np.concatenate(SV); nsv=len(sv); scol=np.stack([np.ones(nsv),np.concatenate(SG),np.full(nsv,.5),np.concatenate(SR)],1); sj=np.zeros((nsv,4)); sj[:,0]=JI['Head']; sw=np.zeros((nsv,4)); sw[:,0]=1
NAMES=('Crown','CrownMid','CrownFar') if HYB else ('Tail','TailMid','TailFar')
for li,name in enumerate(NAMES):
    f=F[li]; used=np.zeros(len(V),bool); used[f.ravel()]=True; re=np.cumsum(used)-1; nu=int(used.sum()); sf=np.array(SF[li],np.int64).reshape(-1,3); su=np.zeros(nsv,bool); su[sf.ravel()]=True; rs=np.cumsum(su)-1
    for k,x,y in (('POSITION',V,sv),('NORMAL',NN,np.concatenate(SN)),('_TAN',TN,np.concatenate(ST)),('TEXCOORD_0',np.c_[UV[:,0],1-UV[:,1]],np.c_[np.concatenate(SU)[:,0],1-np.concatenate(SU)[:,1]] if nsv else np.zeros((0,2))),('COLOR_0',col,scol),('JOINTS_0',jj,sj),('WEIGHTS_0',ww,sw)): np.asarray(np.r_[x[used],y[su]],np.float32).tofile(f'{D}/wh_{name}_{k}.bin')
    np.r_[re[f].ravel(),rs[sf].ravel()+nu].astype(np.uint32).tofile(f'{D}/wh_{name}_I.bin')
run('build',['node','wh_build.mjs',D,OUT,H+'/data','hybrid' if HYB else 'full'],cwd=W+'/npm'); shutil.rmtree(D,ignore_errors=True); print('written',OUT)
