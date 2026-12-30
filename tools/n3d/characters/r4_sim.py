"""Rio stage 4 (solver from Nova look 2, s3_sim.py): small cloth solver of our own (position based, numba). The cloth is made a little too big, so it folds by itself between the
waistband, the cuffs and the body. Run with the normal python (numba), not with bpy.  -> build/cloth.pkl"""
import sys,os,pickle,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, numba as nb
from rio_layout import *
W='/dev/shm/friends'; D=pickle.load(open(W+'/build/forms.pkl','rb'))
@nb.njit(cache=True)
def seg(p,a,b):
    ab=b-a; t=((p-a)@ab)/(ab@ab); t=min(1.,max(0.,t)); return t,p-a-t*ab
@nb.njit(cache=True)
def push(x,w,Bt,Lp,Lr,Lu,Ap,Ar,Au,gap,usearm):
    # keeps cloth outside the torso (ellipse) and the limbs (capsules)
    for i in range(len(x)):
        if w[i]==0: continue
        p=x[i]; z=p[2]
        if z>Bt[0,0] and z<Bt[-1,0]:
            a=np.interp(z,Bt[:,0],Bt[:,1])+gap; b=np.interp(z,Bt[:,0],Bt[:,2])+gap; cy=np.interp(z,Bt[:,0],Bt[:,3])
            q=np.sqrt((p[0]/a)**2+((p[1]-cy)/b)**2)
            if q<1 and q>1e-6: p[0]/=q; p[1]=cy+(p[1]-cy)/q
        s=1. if p[0]>=0 else -1.
        pp=np.array([p[0]*s,p[1],p[2]])
        for P,R,U in ((Lp,Lr,Lu),(Ap,Ar,Au)) if usearm else ((Lp,Lr,Lu),(Lp,Lr,Lu)):
            for k in range(len(P)-1):
                t,d=seg(pp,P[k],P[k+1]); r=np.interp(U[k]+t*(U[k+1]-U[k]),R[:,0],R[:,1])+gap; l=np.sqrt(d@d)
                if l<r and l>1e-6 and t>0 and t<1: pp+=d*(r/l-1)
        p[0]=pp[0]*s; p[1]=pp[1]; p[2]=pp[2]
@nb.njit(cache=True)
def solve(x,v,w,E,L,ks,B,LB,kb,g,steps,it,dt,Bt,Lp,Lr,Lu,Ap,Ar,Au,gap,usearm,damp,wind):
    for s in range(steps):
        px=x.copy()
        for i in range(len(x)):
            if w[i]>0:
                v[i]*=damp; v[i,2]-=g*dt; x[i]+=v[i]*dt
        for q in range(it):
            for C,LL,k in ((E,L,ks),(B,LB,kb)):
                for c in range(len(C)):
                    i,j=C[c,0],C[c,1]; ws=w[i]+w[j]
                    if ws==0: continue
                    d=x[i]-x[j]; l=np.sqrt(d@d)+1e-12
                    e=(l-LL[c])/l/ws*k
                    x[i]-=d*(e*w[i]); x[j]+=d*(e*w[j])
            if q%4==3: push(x,w,Bt,Lp,Lr,Lu,Ap,Ar,Au,gap,usearm)
        v[:]=(x-px)/dt*.6
def cum(p): L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; return L/L[-1]
def edges(F):
    e=set(); diag=[]; opp={}
    for f in F:
        n=len(f)
        for i in range(n):
            a,b=f[i],f[(i+1)%n]; k=(min(a,b),max(a,b)); e.add(k)
            opp.setdefault(k,[]).append((f[(i+2)%n],f[(i-1)%n]))
        if n==4: diag+= [(f[0],f[2]),(f[1],f[3])]
    bend=[]
    for k,o in opp.items():
        if len(o)==2:                      # points across the shared edge: along each strip of cloth
            (a,b),(c,d)=o; bend+= [(a,d),(b,c)]
    return np.array(sorted(e)),np.array(diag).reshape(-1,2),np.array(bend)
def run(name,x0,rest,F,pin,grow,kb,g,arm,rounds,seed=3,growdir=None,gap=.004):
    r=np.random.default_rng(seed); e,dg,bd=edges(F); r.shuffle(e); r.shuffle(bd)
    ln=lambda C:np.linalg.norm(rest[C[:,0]]-rest[C[:,1]],axis=1)
    gs=lambda C:1+grow(.5*(rest[C[:,0]]+rest[C[:,1]]),rest[C[:,0]]-rest[C[:,1]])
    E=np.vstack([e,dg]).astype(np.int64); x=x0.copy(); v=np.zeros_like(x); w=np.where(pin>0,0.,1.)
    lp=np.array([J['LeftUpLeg'],J['LeftLeg'],J['LeftFoot']]); ap=np.array([V(.05,.014,1.296),J['LeftArm'],J['LeftForeArm'],J['LeftHand']]); t=time.time()
    LE,LB=ln(E),ln(bd)*1.0
    ge,gb=gs(E)-1,gs(bd)-1
    for k in range(rounds):                # let the extra cloth in slowly
        a=min(1,(k+1)/(rounds*.6))
        solve(x,v,w,E,LE*(1+ge*a),.95,bd,LB*(1+gb*a),kb,g,6,14,1/60,np.array(BODY),lp,np.array(LEG),cum(lp),ap,np.array(ARM),cum(ap),gap,arm,.965,0.)
    print(name,round(time.time()-t,1),'s  mean/max move mm',(np.linalg.norm(x-x0,axis=1)*1000).mean().round(1),(np.linalg.norm(x-x0,axis=1)*1000).max().round(1)); return x
P=D['P']; j=D['jog']; k=D['jack']
def gj(p,d):                               # joggers: more length near the ankle and the knee, little at the seat
    z=p[:,2]; u=np.abs(d[:,2])/(np.linalg.norm(d,axis=1)+1e-9)
    lng=np.interp(z,[.226,.28,.38,.46,.55,.75,.9,.985],[.24,.36,.30,.13,.055,.03,.025,.02]); wid=np.interp(z,[.20,.28,.45,.8,.95,.985],[.07,.07,.03,.02,.03,.05]); return u*lng+(1-u)*wid
def gk(p,d):
    a=np.abs(p[:,0]); q=np.stack([a,p[:,1],p[:,2]],1); s=(q-J['LeftArm'])@ad/.262; dn=np.stack([np.abs(d[:,0])*np.sign(d[:,0]*p[:,0]+1e-12),d[:,1],d[:,2]],1)/(np.linalg.norm(d,axis=1)[:,None]+1e-9)
    u=np.abs(dn@ad); arm=np.clip((s-.05)/.2,0,1)
    sl=u*np.interp(s,[0,.4,.7,.95,1.2],[.03,.08,.22,.38,.36])+(1-u)*.04
    v=np.abs(d[:,2])/(np.linalg.norm(d,axis=1)+1e-9); tr=v*np.interp(p[:,2],[.94,.99,1.08,1.25],[.13,.09,.045,.0])+(1-v)*np.interp(p[:,2],[.94,.99,1.08,1.3],[.05,.03,.01,0]); return arm*sl+(1-arm)*tr
k3=D['tee']
def gt(p,d):
    z=p[:,2]; u=np.abs(d[:,2])/(np.linalg.norm(d,axis=1)+1e-9); return u*np.interp(z,[.88,1.0,1.15,1.26],[.02,.05,.045,.0])+(1-u)*np.interp(z,[.88,1.0,1.15,1.26],[.05,.05,.04,.0])
ONE=sys.argv[1] if len(sys.argv)>1 else None          # joggers | jacket | tee: one at a time, so they can run side by side; no word = put together
if ONE=='joggers': x=run('joggers',j['start'],j['rest'],j['f'],j['pin'],gj,.10,.05,False,46)
if ONE=='jacket': x=run('jacket',k['start'],k['rest'],k['f'],k['pin'],gk,.22,.25,True,40,gap=.006)
if ONE=='tee':
    BODY=[(.80,.160,.118,.010),(.93,.153,.113,.010),(.985,.140,.102,.009)]+[(z,a+.002,b+.002,c) for z,a,b,c in BODY if z>1.0]       # the shirt hangs outside the trousers
    x=run('tee',k3['start'],k3['rest'],k3['f'],k3['pin'],gt,.10,.7,False,34,gap=.004)
if ONE: np.save(W+f'/build/sim_{ONE}.npy',x)
else:
    for q,n in((j,'joggers'),(k,'jacket'),(k3,'tee')): q['sim']=np.load(W+f'/build/sim_{n}.npy')
    pickle.dump(D,open(W+'/build/cloth.pkl','wb'))
