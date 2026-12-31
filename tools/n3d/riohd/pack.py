"""his films on Rio -> live/rio/moves.bin + .json (after realbody/pack.py). 102 beats a minute: his up groove is 100, so it keeps his own speed (1.2 s a pulse, two beats), the drop on the odd beat, UP on the even one.
AS IS: no smoothing, no mirror copies, no made-up moves. Only the time between two of his pulses is stretched or pressed a little so that UP lies on the beat; how much is printed for every move.
python3 pack.py            needs mo/NAME.her.npz (fit.py, retarget.py) in /home/claude/w"""
import numpy as np,json,os,sys; from scipy.spatial.transform import Rotation as R; from scipy.interpolate import PchipInterpolator,CubicSpline; from scipy.signal import find_peaks
W=os.environ.get('W','/home/claude/w/'); BPS=102/60; NC=109; OUT={}; BUF=[]; off=0; ROW=16
def rows(n):
    d=np.load(f'{W}mo/{n}.her.npz'); G=d['G'].copy(); G[:,[16,19]]=d['rf']; N=len(G); q=R.from_matrix(G.reshape(-1,3,3)).as_quat().reshape(N,20,4)
    for i in range(1,N): m=(q[i]*q[i-1]).sum(-1)<0; q[i][m]*=-1
    fps=float(d['fps'])
    for j in (8,9,12,13):                               # a wrist that flips half round in two pictures is the tracker losing the hand, not him (looked at in the film): carry it over
        v=2*np.arccos(np.clip(np.abs((q[1:,j]*q[:-1,j]).sum(-1)),0,1))*fps; ax=R.from_quat(q[:,8 if j<10 else 12]).apply([1. if j<10 else -1.,0,0]); sw=np.arccos(np.clip((ax[1:]*ax[:-1]).sum(1),-1,1))*fps; bad=np.where((v>14)&(sw<6))[0]        # the arm itself hardly moves: only then
        i=0
        while i<len(bad):
            e=i
            while e+1<len(bad) and bad[e+1]-bad[e]<=4: e+=1
            a,b=max(0,bad[i]-3),min(N-1,bad[e]+4); from scipy.spatial.transform import Slerp; u=(np.arange(a,b+1)-a)/(b-a); q[a:b+1,j]=Slerp([0,1],R.from_quat(q[[a,b],j]))(u*u*(3-2*u)).as_quat(); print(f'   {n} joint {j}: tracker lost the hand at {bad[i]/fps:.2f}..{bad[e]/fps:.2f} s'); i=e+1
        for k in range(1,N):
            if (q[k,j]*q[k-1,j]).sum()<0: q[k,j]*=-1
    return np.concatenate([q.reshape(N,80),d['root'],d['ank'].reshape(N,6),d['toe'],d['curl'],d['spread'],d['face'],d['stand']],1),float(d['fps'])
def nrm(o): q=o[:,:80].reshape(len(o),20,4); q/=np.linalg.norm(q,axis=-1,keepdims=True); return o
def at(A,f):
    f=np.clip(f,0,len(A)-1); t=np.arange(len(A)); o=CubicSpline(t,A,axis=0)(f); o[:,89:]=np.stack([np.interp(f,t,A[:,c]) for c in range(89,NC)],1); return nrm(o)
def mixr(a,b,w):
    b=b.copy(); qa=a[:,:80].reshape(-1,20,4); qb=b[:,:80].reshape(-1,20,4); s=(qa*qb).sum(-1)<0; qb[s]*=-1; return nrm(a*(1-w[:,None])+b*w[:,None])
def seam(L,pre,nf):                                    # a loop: the last rows melt into what the film did before the first one; a foot that has to go somewhere else takes a small step
    w=np.linspace(0,1,nf+2)[1:-1]; w=w**3*(10-15*w+6*w*w); T=L[-nf:].copy(); L[-nf:]=mixr(T,pre,w)
    for f in (0,1):
        c=slice(83+3*f,86+3*f); d=np.linalg.norm((T[:,c]-pre[:,c])[:,[0,2]],axis=1).mean(); m=nf//2; a,b=(0,m+1) if f==0 else (m-1,nf); u=np.clip((np.arange(nf)-a+.5)/(b-a),0,1); k=(u**3*(10-15*u+6*u*u))[:,None]; L[-nf:,c]=T[:,c]*(1-k)+pre[:,c]*k
        if d>=.006: L[-nf:,84+3*f]+=np.sin(np.pi*u)*min(.030,.012+.3*d)
        j=16+3*f; q0=T[:,j*4:j*4+4]; q1=pre[:,j*4:j*4+4].copy(); q1[(q0*q1).sum(1)<0]*=-1; L[-nf:,j*4:j*4+4]=q0*(1-k)+q1*k
    return nrm(L)
def center(L):                                          # he stands in the middle of the picture: the whole move shifts as one piece
    c=L[:,[83,86]].mean(); z=L[:,[85,88]].mean()+.004; L[:,[80,83,86]]-=c; L[:,[82,85,88]]-=z; return L
def add(name,A,**k):
    global off; A=center(A.copy()); OUT[name]=dict(o=off,n=len(A),**k); BUF.append(np.round(A*16000).clip(-32767,32767).astype('<i2')); off+=A.size
def beats(name,src,anchors,b0,n,loop=False,nf=12,**k):
    """anchors = [(second of the film, beat)]; the move runs from beat b0, n beats"""
    A,fps=rows(src); t,b=np.array(anchors,float).T; tm=PchipInterpolator(b,t,extrapolate=True); B=b0+np.arange(n*ROW+(0 if loop else 1))/ROW; T=tm(B); L=at(A,T*fps); sp=np.gradient(T,B)*BPS
    if loop: L=seam(L,at(A,tm(b0+(np.arange(nf)-nf)/ROW)*fps),nf)
    add(name,L,beats=n,loop=loop,rate=ROW*BPS,src=src,film=[round(float(x),3) for x in T[::ROW//2]],**k); print(f'{name:9s} {src} {T[0]:.2f}..{T[-1]:.2f} s, {n} beats, speed against the film {sp.min():.2f}..{sp.max():.2f}')
def time(name,src,a,b,**k): A,fps=rows(src); n=int((b-a)*30); add(name,at(A,(a+np.arange(n)/30)*fps),rate=30,loop=False,src=src,film0=a,**k); print(f'{name:9s} {src} {a}..{b} s as filmed')
def lows(src,pr=.006,dist=5): A,fps=rows(src); y=A[:,81]; return find_peaks(-y,prominence=pr,distance=dist)[0]/fps
def pulse(name,src,L,step=2,n=8,loop=False,pull=.55,**k):
    # his pulses lean on the beat, but keep part of their own small unevenness (pull 1 = exactly on it, 0 = only the tempo)
    L=np.array(L,float); b=1+np.arange(len(L))*step; c=np.polyfit(L,b,1); beats(name,src,list(zip(L,pull*b+(1-pull)*np.polyval(c,L))),0,n,loop,**k)
def save():
    P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../public/n3d/live/rio/moves'); np.concatenate([b.ravel() for b in BUF]).tofile(P+'.bin'); json.dump(OUT,open(P+'.json','w')); print('KB',off*2//1024,len(OUT),'moves')
if __name__=='__main__':
    exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'moves.py')).read()); save()
