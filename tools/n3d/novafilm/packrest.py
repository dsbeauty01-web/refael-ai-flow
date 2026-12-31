"""Rest, wait, listen and talk of the Kling films on New Nova -> public/n3d/live/nova/rest.bin + rest.json (after ../realbody/fit.py and retarget.py with HUP=.010; method of lane n39, tools/n3d/riofilm/packrest.py, on her body).
As filmed: 24, 25 or 30 pictures a second, no loops, nothing made by hand. Changed on purpose: fingers are a soft open hand with every finger at its own bend (the tracker calls a hanging hand a fist, the films show open fingers);
arms that float wide in a film (the film figure wears a thick hoodie) come nearer to her body by one fixed turn for the whole film, so their movement stays; a mirror copy of every film, so nothing comes back within a minute.
Every film is cut at quiet places into pieces of 4 to 8 s; how well piece A goes on into piece B is measured here (hop).
cd WORK (with mo/NAME.her.npz); python3 packrest.py
Films (dance-project, branch beta): sway, walk = freezegame/idle_sway, idle-walkalong; C1, C2 = beta/sources/groove-1080/C-take1, 2; jB jC jD = nova-joined-small from 37.6 (4.3 s), 44.15 (15.6 s), 60.15 s (7 s); pA = pre-upgroove 0 to 8.7 s;
wA wB wC = pre-wave from 13.2 (6.8 s), 47.6 (5.2 s), 61.0 s (10.4 s); calm = the standing film already in live/real.bin."""
import numpy as np,json,os,sys
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(H,'../realbody')); import pack
from scipy.ndimage import gaussian_filter1d as gf
from scipy.spatial.transform import Rotation as R
LIVE=os.path.join(H,'../../../public/n3d/live/'); OUT=LIVE+'nova/rest'; os.makedirs(LIVE+'nova',exist_ok=True); NC=109; CL=[]; BUF=[]; CH=[]; off=0
NARROW=.87      # (and the ankles never come nearer than 13.5 cm: the legs crossed, judge round 4) (talk and listen pieces: another 14 % nearer, they stood wide and even: judge, round 2) the film figure stands wide (thick trousers); her feet come 20 % nearer, every sideways way with them
REL=np.array([.16,.20,.27,.36,.44]); CAP=np.radians([5.,8.]); CAPF=np.radians([5.,3.])       # thumb..pinky; how far an arm may hang from her side on average, left and right: not twins
WIN=dict(jD=[(.1,5.3)],jB=[(.1,4.15)],jC=[(.1,7.45),(9.1,15.5)],pA=[(.1,4.3),(4.95,8.6)],wB=[(.65,5.1)],wC=[(.1,10.3)])      # only what the tracker saw well (found by lane n39)
KIND=dict(sway='rest',walk='rest',C1='listen',C2='listen',jD='rest',jB='rest',wA='rest',wB='rest',calm='listen',wC='talk',jC='talk',pA='talk')
def calm():
    m=json.load(open(LIVE+'real.json'))['calm']; b=np.fromfile(LIVE+'real.bin','<i2'); return b[m['o']:m['o']+m['n']*NC].reshape(m['n'],NC)/16000.,float(m['rate'])
def armdown(A,rep):
    """a floating arm comes nearer to the body: one turn for the whole film, round the axis that lies across arm and plumb line"""
    q=A[:,:80].reshape(len(A),20,4)
    for s,j in ((0,7),(1,11)):
        d=R.from_quat(q[:,j]).apply([1. if s==0 else -1.,0,0]); m=d.mean(0); m/=np.linalg.norm(m); th=np.arccos(np.clip(-m[1],-1,1)); ex=th-CAP[s]
        if ex<=np.radians(1): rep.append(round(float(np.degrees(th)))); continue
        ax=np.cross(m,[0,-1,0]); ax/=np.linalg.norm(ax); Rt=R.from_rotvec(ax*ex*.85); rep.append(f'{np.degrees(th):.0f}>{np.degrees(th-ex*.85):.0f}')
        for k in (j,j+1,j+2): q[:,k]=(Rt*R.from_quat(q[:,k])).as_quat()
    for s,j in ((0,8),(1,12)):        # the forearm too: it may not stand out to the side more than a little
        d=R.from_quat(q[:,j]).apply([1. if s==0 else -1.,0,0]); m=d.mean(0); m/=np.linalg.norm(m); out=np.arcsin(np.clip(m[0]*(1 if s==0 else -1),-1,1)); ex=out-CAPF[s]
        if ex<=np.radians(1): continue
        Rt=R.from_rotvec(np.array([0,0,-1. if s==0 else 1.])*ex*.9); rep.append(f'forearm {np.degrees(out):.0f}>{np.degrees(out-ex*.9):.0f}')
        for k in (j,j+1): q[:,k]=(Rt*R.from_quat(q[:,k])).as_quat()
    for s,j in ((0,8),(1,12)):        # and it may not hang in front of her thighs: the film figure carries its hands before the body, on her that closes the silhouette (outside judge, round 1)
        d=R.from_quat(q[:,j]).apply([1. if s==0 else -1.,0,0]); m=d.mean(0); m/=np.linalg.norm(m); fw=np.arcsin(np.clip(m[2],-1,1)); ex=fw-np.radians(9. if s==0 else 13.)
        if ex<=np.radians(1): continue
        Rt=R.from_rotvec(np.array([1.,0,0])*ex*.9); rep.append(f'forearm forward {np.degrees(fw):.0f}>{np.degrees(fw-ex*.9):.0f}')
        for k in (j,j+1): q[:,k]=(Rt*R.from_quat(q[:,k])).as_quat()
    for s,j in ((0,7),(1,11)):
        d=R.from_quat(q[:,j]).apply([1. if s==0 else -1.,0,0]); m=d.mean(0); m/=np.linalg.norm(m); fw=np.arcsin(np.clip(m[2],-1,1)); ex=fw-np.radians(2.)
        if ex<=np.radians(1): continue
        Rt=R.from_rotvec(np.array([1.,0,0])*ex*.9)
        for k in (j,j+1,j+2): q[:,k]=(Rt*R.from_quat(q[:,k])).as_quat()
    return A
def prep(A,fps,n):
    A=A.copy(); N=len(A); c=A[:,91:101].copy(); m=gf(c,fps*.4,axis=0); t=np.arange(N)[:,None]/fps
    for s in (0,1): A[:,91+5*s:96+5*s]=np.clip(REL*(1.0 if s==0 else .86)+.30*(m[:,5*s:5*s+5]-m[:,5*s:5*s+5].mean(0))+.035*np.sin(t*(.7+.13*s)+np.arange(5)*.9+s),.04,.7)
    A[:,101:103]=[.14,.10]; A[:,80:89]=gf(A[:,80:89],.7,axis=0); x=A[:,[83,86]].mean(); z=A[:,[85,88]].mean()+.004; A[:,[80,83,86]]-=x; A[:,[82,85,88]]-=z; A[:,[80,83,86]]*=NARROW*(.86 if KIND[n]!='rest' else 1); gap=A[:,83]-A[:,86]; need=gf(np.maximum(0,.135-gap),fps*.25)*1.15; A[:,83]+=need/2; A[:,86]-=need/2; rep=[]; armdown(A,rep); nail(A,fps,rep); return A,rep
def nail(A,fps,rep):
    """a foot that stands, stands: where a film foot creeps (the film figure shuffles and the tracker follows), the foot is held on its place and what is left becomes a small lifted step"""
    N=len(A); s5=lambda u:u*u*u*(10-15*u+6*u*u)
    for f in (0,1):
        c=slice(83+3*f,86+3*f); p=A[:,c].copy(); sp=gf(np.linalg.norm(np.gradient(p[:,[0,2]],axis=0),axis=1)*fps,1.5); on=(sp<.05)&(p[:,1]<np.percentile(p[:,1],20)+.012)
        def runs(m):
            e=np.flatnonzero(np.diff(np.r_[0,m.astype(int),0])); return list(zip(e[::2],e[1::2]))
        for a,b in runs(~on):
            if b-a<.12*fps: on[a:b]=True
        for a,b in runs(on):
            if b-a<.20*fps: on[a:b]=False
        R_=runs(on)
        if not R_: continue
        tgt=p[:,[0,2]].copy(); st=np.zeros(N)
        for a,b in R_: tgt[a:b]=np.median(p[a:b][:,[0,2]],axis=0); st[a:b]=1
        ed=[(0,R_[0][0],None,0)]+[(R_[i][1],R_[i+1][0],i,i+1) for i in range(len(R_)-1)]+[(R_[-1][1],N,len(R_)-1,None)]; n=0
        for a,b,i,j in ed:
            if b<=a: continue
            p0=tgt[a-1] if i is not None else p[a,[0,2]]; p1=tgt[b] if j is not None and b<N else p[b-1,[0,2]]; u=(np.arange(a,b)-a+.5)/(b-a); k=s5(u)[:,None]; d=np.linalg.norm(p1-p0)
            if i is None or j is None: tgt[a:b]=p[a:b][:,[0,2]]+((p1-p[b-1,[0,2]])*k if i is None else (p0-p[a,[0,2]])*(1-k))      # the ends of a film keep the film's own way
            else: tgt[a:b]=p0*(1-k)+p1*k; A[a:b,84+3*f]+=np.maximum(0,np.sin(np.pi*u)*min(.022,.008+.5*d)-(p[a:b,1]-p[:,1].min()))*(d>.004); n+=d>.004
        A[:,83+3*f]=tgt[:,0]; A[:,85+3*f]=tgt[:,1]; A[:,107+f]=st; rep.append(f'foot {f}: {len(R_)} stands, {n} small steps')
    return A
SRC=[]
for n in ('sway','walk','C1','C2','jD','jB','wA','wB','calm','wC','jC','pA'):
    if n=='calm': A,fps=calm()
    elif os.path.exists(f'mo/{n}.her.npz'): A,fps=pack.row(n)
    else: print('missing',n); continue
    A,rep=prep(A,fps,n); SRC.append((n,A,fps,0)); SRC.append((n+'M',pack.mirror(A),fps,1)); print(n,len(A),'rows',round(len(A)/fps,1),'s arms from her side, degrees',rep)
for n,A,fps,mir in SRC:
    N=len(A); q=A[:,:56].reshape(N,14,4); sp=np.zeros(N); sp[1:]=np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(-1)),0,1)).mean(1)*2*fps; sp=gf(sp,3)
    fy=np.abs(np.diff(A[:,83:89],axis=0,prepend=A[:1,83:89])).sum(1)*fps; cost=sp+gf(fy,2)*4; PC=[]
    for t0,t1 in WIN.get(n.rstrip('M') if n.endswith('M') else n,[(.12,N/fps-.1)]):
        cuts=[int(t0*fps)]; E=min(N-1,int(t1*fps))
        while E-cuts[-1]>8.5*fps: lo,hi=cuts[-1]+int(4*fps),min(E-int(3*fps),cuts[-1]+int(7.5*fps)); cuts.append(lo+int(np.argmin(cost[lo:hi])))
        cuts.append(E); PC+=list(zip(cuts[:-1],cuts[1:]))
    ci=len(CL); CL.append(dict(n=n,o=off,len=N,rate=round(fps,4))); BUF.append(np.round(A*16000).clip(-32767,32767).astype('<i2')); off+=A.size; k=KIND[n[:-1] if mir else n]
    hx=A[:,80]-A[:,[83,86]].mean(1)     # which leg carries her
    for a,b in PC: CH.append(dict(c=ci,a=int(a),b=int(b),kind=k,live=round(float(np.degrees(sp[a:b].mean())),1),side=round(float(hx[a:b].mean()),3)))
def pose(ch,e): c=CL[ch['c']]; A=BUF[ch['c']]/16000.; i=ch['b'] if e else ch['a']; return A[i],(A[i]-A[max(0,i-2)])/(2/c['rate']) if e else (A[min(len(A)-1,i+2)]-A[i])/(2/c['rate'])
n=len(CH); Hh=np.zeros((n,n))
for i in range(n):
    p,v=pose(CH[i],1)
    for j in range(n):
        r,w=pose(CH[j],0); qa,qb=p[:56].reshape(14,4),r[:56].reshape(14,4); Hh[i,j]=np.degrees(2*np.arccos(np.clip(np.abs((qa*qb).sum(1)),0,1))).mean()+100*np.linalg.norm(p[80:83]-r[80:83])+60*(np.linalg.norm(p[83:86]-r[83:86])+np.linalg.norm(p[86:89]-r[86:89]))+8*np.abs(v[80:83]-w[80:83]).sum()
        if CH[j]['c']==CH[i]['c'] and CH[j]['a']==CH[i]['b']: Hh[i,j]=0
json.dump(dict(clips=CL,chunks=CH,hop=[[round(float(x),1) for x in r] for r in Hh]),open(OUT+'.json','w')); np.concatenate([b.ravel() for b in BUF]).tofile(OUT+'.bin')
T=lambda k:round(sum((c['b']-c['a'])/CL[c['c']]['rate'] for c in CH if c['kind']==k),1); print(n,'pieces; seconds rest',T('rest'),'listen',T('listen'),'talk',T('talk'),'KB',off*2//1024); print('live (degrees a second a joint) by piece',[(CL[c['c']]['n'],c['kind'],c['live']) for c in CH][::2])
