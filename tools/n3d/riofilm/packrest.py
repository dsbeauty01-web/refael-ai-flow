"""Rest and talk of the Kling films on Rio -> live/rio/rest.bin + rest.json (after ../riohd/fit.py, retarget.py). As filmed: 24 or 25 pictures a second, no loops, no mirror, nothing made by hand; only the fingers are read as a soft open hand
(the tracker calls every hanging hand a fist, the films show open relaxed fingers). Every film is cut into pieces of 5 to 8 s at places where he is quiet; how well piece A goes into piece B is measured here (hop).
W=/dev/shm/w/ python3 packrest.py   needs mo/NAME.her.npz
Where from (dance-project, branch beta): sway, walk = freezegame/idle_sway, idle-walkalong; C1, C2 = groove-1080/C-take1, 2; jB jC jD = nova-joined-small from 37.6, 44.15, 60.15 s; pA = pre-upgroove 0 to 8.7 s; wA wB wC = pre-wave from 13.2, 47.6, 61.0 s: the owner standing, listening, explaining.
Not used: talk-test/talk-90s and tests/control-idle2: half of their pictures stand still and then jump (a recorded stream), so they are no movement."""
import numpy as np,json,os,sys
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../riohd')); os.environ.setdefault('W','/dev/shm/w/')
import pack; from scipy.ndimage import gaussian_filter1d as gf
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../public/n3d/live/rio/rest'); NC=109; CL=[]; BUF=[]; CH=[]; off=0
REL=np.array([.20,.20,.28,.36,.42])
WIN=dict(jB=[(.1,4.15)],jC=[(.1,7.45),(9.1,15.5)],pA=[(.1,4.3),(4.95,8.6)],wB=[(.65,5.1)],wC=[(.1,10.3)])      # only what the tracker saw well: where a wrist flips from one picture to the next the film is left out
for n,kind in (('sway','rest'),('walk','rest'),('C1','rest'),('C2','rest'),('jD','rest'),('jB','rest'),('wA','rest'),('wB','rest'),('jC','talk'),('pA','talk'),('wC','talk')):
    if not os.path.exists(f'{pack.W}mo/{n}.her.npz'): print('missing',n); continue
    A,fps=pack.rows(n); A=A.copy(); N=len(A); c=A[:,91:101].copy(); m=gf(c,fps*.4,axis=0); 
    for s in (0,1): A[:,91+5*s:96+5*s]=np.clip(REL+.30*(m[:,5*s:5*s+5]-m[:,5*s:5*s+5].mean(0))+.03*np.sin(np.arange(N)[:,None]/fps*(.7+.13*s)+np.arange(5)*.5),.04,.7)
    A[:,101:103]=.12; A[:,80:]=np.where(np.arange(80,109)[None]<89,gf(A[:,80:],.7,axis=0),A[:,80:])
    x=A[:,[83,86]].mean(); z=A[:,[85,88]].mean()+.004; A[:,[80,83,86]]-=x; A[:,[82,85,88]]-=z
    q=A[:,:56].reshape(N,14,4); sp=np.zeros(N); sp[1:]=np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(-1)),0,1)).mean(1)*2*fps; sp=gf(sp,3); st=A[:,107] if False else np.ones(N)
    fy=np.abs(np.diff(A[:,83:89],axis=0,prepend=A[:1,83:89])).sum(1)*fps; cost=sp+gf(fy,2)*4
    # cut where he is quiet
    PC=[]
    for t0,t1 in WIN.get(n,[(.12,N/fps-.1)]):
        cuts=[int(t0*fps)]; E=min(N-1,int(t1*fps))
        while E-cuts[-1]>9*fps: lo,hi=cuts[-1]+int(5*fps),min(E-int(3*fps),cuts[-1]+int(8*fps)); cuts.append(lo+int(np.argmin(cost[lo:hi])))
        cuts.append(E); PC+=list(zip(cuts[:-1],cuts[1:]))
    ci=len(CL); mxs=sp.max(); CL.append(dict(n=n,o=off,len=N,rate=fps)); BUF.append(np.round(A*16000).clip(-32767,32767).astype('<i2')); off+=A.size
    for a,b in PC: CH.append(dict(c=ci,a=a,b=b,kind=kind,live=round(float(sp[a:b].mean()),3)))
    print(n,N,'pieces s',[(round(a/fps,1),round(b/fps,1)) for a,b in PC],'joint speed deg/s mean',round(float(np.degrees(sp.mean())),1),'most',round(float(np.degrees(mxs)),1))
def pose(ch,e): c=CL[ch['c']]; A=BUF[ch['c']]/16000.; i=ch['b'] if e else ch['a']; return A[i],(A[i]-A[max(0,i-2)])/(2/c['rate']) if e else (A[min(len(A)-1,i+2)]-A[i])/(2/c['rate'])
n=len(CH); H=np.zeros((n,n))
for i in range(n):
    p,v=pose(CH[i],1)
    for j in range(n):
        r,w=pose(CH[j],0); qa,qb=p[:56].reshape(14,4),r[:56].reshape(14,4); H[i,j]=np.degrees(2*np.arccos(np.clip(np.abs((qa*qb).sum(1)),0,1))).mean()+100*np.linalg.norm(p[80:83]-r[80:83])+60*(np.linalg.norm(p[83:86]-r[83:86])+np.linalg.norm(p[86:89]-r[86:89]))+8*np.abs(v[80:83]-w[80:83]).sum()
        if CH[j]['c']==CH[i]['c'] and CH[j]['a']==CH[i]['b']: H[i,j]=0
json.dump(dict(clips=CL,chunks=CH,hop=[[round(float(x),1) for x in r] for r in H]),open(OUT+'.json','w')); np.concatenate([b.ravel() for b in BUF]).tofile(OUT+'.bin'); print(n,'pieces',round(sum((c['b']-c['a'])/CL[c['c']]['rate'] for c in CH),1),'s, KB',off*2//1024); print('hop, best three of every piece',[sorted(r)[1:4] for r in H.round(0).tolist()])
