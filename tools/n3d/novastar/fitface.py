"""Points of her picture against the same points of the model: head pose, then how every point of the face has to move (left and right the same). Writes m/fit.npz; read by star.py"""
import sys,os; sys.path.insert(0,'/dev/shm/w/s'); os.chdir('/dev/shm/w')
from g import *; from rr import *; from scipy.optimize import least_squares
K=6200; C0=np.array([0,1.17,0])
# name: (picture maker x,y), (her picture x,y), weight ; R = her right side, L = left, C = middle
PT={'eoR':((232,585),(390,222),1),'eiR':((518,640),(578,338),1),'etR':((375,500),(494,178),1),'ebR':((400,652),(478,322),1),
'eiL':((682,640),(793,403),1),'eoL':((968,585),(1028,425),1),'etL':((825,500),(925,316),1),'ebL':((800,652),(912,462),1),
'ntC':((600,728),(640,462),1),'nbC':((600,793),(621,531),1),'nwR':((520,765),(549,482),1),'nwL':((680,765),(712,522),1),
'mcR':((433,843),(442,545),1),'mcL':((767,843),(792,642),1),'uiC':((600,880),(630,602),1),'uoC':((600,864),(650,572),1),'liC':((600,969),(592,690),1),'loC':((600,996),(600,742),1),
'chC':((600,1072),(598,868),1),'j1R':((178,690),(290,440),1),'j2R':((222,830),(302,572),1),'j3R':((325,972),(354,692),1),'j4R':((452,1032),(432,795),1),'j4L':((748,1032),(770,818),.8),'j3L':((875,972),(880,772),.8),'j2L':((978,830),(985,692),.8),'j1L':((1022,690),(1060,585),.1),
'ear_tR':((110,498),(237,128),.12),'ear_tL':((1090,498),(1232,442),.12),'ear_oR':((48,590),(172,330),.12),'ear_oL':((1152,590),(1281,520),.12),'ear_bR':((158,728),(262,460),.12),'ear_bL':((1042,728),(1050,712),.12)}
FACE={'smileOpen':.92,'eyeSquintLeft':.3,'eyeSquintRight':.3}
def pick(g):
    ms=[]; 
    for n in('Face',): o=g.get(n); ms.append((posed(o,FACE),o['I'],np.ones((len(o['POSITION']),3))))
    _,ids=view(ms,np.eye(3),C0,K,1200,1300,(600,620)); T,B,m=ids[0]; P,I=ms[0][:2]; out={}
    ys,xs=np.where(T>=0)
    for n,(a,_,_) in PT.items():
        i=np.argmin((xs-a[0])**2+(ys-a[1])**2); t=T[ys[i],xs[i]]; b=B[ys[i],xs[i]]; out[n]=(P[I[t]]*b[:,None]).sum(0); d=np.hypot(xs[i]-a[0],ys[i]-a[1]); 
        if d>8: print('far',n,d)
    for n in('mcR','mcL'): out[n][2]=.0775
    return out
def proj(q,X): R=rot(q[0],q[1],q[2]); Q=(X-C0)@R.T; return np.stack([q[4]+Q[:,0]*q[3],q[5]-Q[:,1]*q[3]],1)
def solve(X3):
    N=list(PT); T=np.array([PT[n][1] for n in N],float); W=np.array([PT[n][2] for n in N]); X=np.array([X3[n] for n in N])
    rigid=np.array([n[:2] in('eo','ei','et','eb','nt','nb','nw','mc') for n in N]); f=lambda q:((proj(q,X)-T)*(W*rigid)[:,None]).ravel(); s=least_squares(f,[.1,0,-.29,6000,690,400],x_scale=[.1,.1,.1,1000,100,100]); q=s.x
    for it in range(12):   # shape and pose in turn
        R=rot(*q[:3]); Y=X.copy(); done=set()
        for i,n in enumerate(N):
            if n in done: continue
            side=n[-1]; m=n[:-1]+('L' if side=='R' else 'R'); j=N.index(m) if side!='C' else None; done|={n,m}
            # unknown (x,y,z) of the right one; the left one is its mirror; z stays near where it is
            A=[];b=[]; 
            for k,sg in ((i,1),(j,-1)) if j is not None else ((i,1),):
                M=q[3]*R[:2]*np.array([sg,1,1]); M[1]*=-1; off=np.array([q[4],q[5]])-M@(C0*[sg,1,1]) ; A.append(M*W[k]); b.append((T[k]-off)*W[k])
            lam=q[3]*.9; A.append(np.diag([0,0,lam])); b.append(np.array([0,0,X[i][2]*lam]))
            if j is None: A.append(np.diag([1e6,0,0])); b.append(np.zeros(3))
            v=np.linalg.lstsq(np.vstack(A),np.concatenate(b),rcond=None)[0]; Y[i]=v
            if j is not None: Y[j]=v*[-1,1,1]
        f=lambda q:((proj(q,Y)-T)*W[:,None]).ravel(); s=least_squares(f,q,x_scale=[.1,.1,.1,1000,100,100]); q=s.x
        # the pose must not run away: scale fixed by the model's own eye distance
    e=np.linalg.norm(proj(q,Y)-T,axis=1); return N,X,Y,T,q,e
if __name__=='__main__':
    g=G('m/e.glb'); X3=pick(g); N,X,Y,T,q,e=solve(X3); print('pose deg',np.degrees(q[:3]).round(1),'scale',q[3].round(0)); fh=1065
    for n,x,y,er in zip(N,X,Y,e): print(n,(x*1000).round(1),'->',(y*1000).round(1),'left',round(er/fh*100,2),'%')
    print('mean miss, % of face height',(e/fh*100).mean().round(2),'before',(np.linalg.norm(proj(q,X)-T,axis=1)/fh*100).mean().round(2)); np.savez('m/fit.npz',N=N,X=X,Y=Y,q=q)
