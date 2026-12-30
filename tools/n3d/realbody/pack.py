"""her.npz -> moves for the page: live/real.bin + real.json. 16 rows a beat for dance moves (locked to the song), 24 rows a second for the others.
row (int16 / 16000): 20 turns x y z w | hips 3 | ankles 6 | toe bend 2 | curls 10 | spread 2 | face: smile, brows, blink, open 4 | stands L R 2 = 109"""
import numpy as np,json,sys
from scipy.spatial.transform import Rotation as R
from scipy.interpolate import PchipInterpolator,CubicSpline
BPS=110/60;NC=109
def row(n):
    d=np.load(f'mo/{n}.her.npz');G=d['G'].copy();G[:,[16,19]]=d['rf'];N=len(G);q=R.from_matrix(G.reshape(-1,3,3)).as_quat().reshape(N,20,4)
    for i in range(1,N):
        m=(q[i]*q[i-1]).sum(-1)<0;q[i][m]*=-1
    A=np.concatenate([q.reshape(N,80),d['root'],d['ank'].reshape(N,6),d['toe'],d['curl'],d['spread'],d['face'],d['stand']],1);return A,float(d['fps'])
def at(A,f):
    f=np.clip(f,0,len(A)-1);t=np.arange(len(A));o=CubicSpline(t,A,axis=0)(f);o[:,89:]=np.stack([np.interp(f,t,A[:,c]) for c in range(89,NC)],1);return nrm(o)
def nrm(o):
    q=o[:,:80].reshape(len(o),20,4);q/=np.linalg.norm(q,axis=-1,keepdims=True);return o
def mixr(a,b,w):
    b=b.copy();qa=a[:,:80].reshape(-1,20,4);qb=b[:,:80].reshape(-1,20,4);s=(qa*qb).sum(-1)<0;qb[s]*=-1;return nrm(a*(1-w[:,None])+b*w[:,None])
def mirror(A):
    M=A.copy();q=A[:,:80].reshape(-1,20,4)*[1,-1,-1,1];o=[0,1,2,3,4,5,10,11,12,13,6,7,8,9,17,18,19,14,15,16];M[:,:80]=q[:,o].reshape(-1,80);M[:,80]*=-1;M[:,83:86]=A[:,86:89]*[-1,1,1];M[:,86:89]=A[:,83:86]*[-1,1,1]
    M[:,[89,90]]=A[:,[90,89]];M[:,91:96]=A[:,96:101];M[:,96:101]=A[:,91:96];M[:,[101,102]]=A[:,[102,101]];M[:,[107,108]]=A[:,[108,107]];return M
def lag(A,rate):
    """the spine is a chain: every part answers a little after the one below (0 at the waist, .05 s at the head)"""
    N=len(A);t=np.arange(N);o=A.copy();q=A[:,:80].reshape(N,20,4)
    for j,s in ((2,.012),(3,.022),(4,.035),(5,.05)):
        f=np.clip(t-s*rate,0,N-1);p=R.from_quat(q[:,j-1]);r=(p.inv()*R.from_quat(q[:,j])).as_quat()
    return o
def loopfeet(L,nf):return L
def seam(L,pre,nf):                                    # the end melts into what comes before the start
    w=np.linspace(0,1,nf+2)[1:-1];w=w**3*(10-15*w+6*w*w);T=L[-nf:].copy();L[-nf:]=mixr(T,pre,w)
    for f in (0,1):                                    # a standing foot does not slide into the new place: it makes a small step, one after the other
        c=slice(83+3*f,86+3*f);d=np.linalg.norm((T[:,c]-pre[:,c])[:,[0,2]],axis=1).mean()
        if d<.006:continue
        m=nf//2;a,b=(0,m+1) if f==0 else (m-1,nf);u=np.clip((np.arange(nf)-a+.5)/(b-a),0,1);k=(u**3*(10-15*u+6*u*u))[:,None];L[-nf:,c]=T[:,c]*(1-k)+pre[:,c]*k;L[-nf:,84+3*f]+=np.sin(np.pi*u)*min(.030,.012+.3*d);L[-nf:,107+f]=np.where((u>.02)&(u<.98),0,L[-nf:,107+f])
        for j in (16+3*f,):q0=T[:,j*4:j*4+4];q1=pre[:,j*4:j*4+4].copy();q1[(q0*q1).sum(1)<0]*=-1;L[-nf:,j*4:j*4+4]=q0*(1-k)+q1*k
    return nrm(L)
OUT={};BUF=[];off=0
def add(name,A,rate,**k):
    global off
    A=A.copy();OUT[name]=dict(o=off,n=len(A),rate=round(rate,4),**k);BUF.append(np.round(A*16000).clip(-32767,32767).astype('<i2'));off+=A.size
    print(name,len(A),'rows',round(len(A)/rate,2),'s',k)
def beatmove(name,src,lows,start,beats,mir=True,loop=True,nf=14,rows=16,top=.5):
    A,fps=row(src);lows=np.array(lows);b=np.arange(len(lows))-start+top;tm=PchipInterpolator(b,lows,extrapolate=True);at_=lambda bt:at(A,tm(bt)*fps)
    L=at_(np.arange(beats*rows)/rows)
    if loop:L=seam(L,at_((np.arange(nf)-nf)/rows),nf)
    L[:,80]-=0;add(name,L,rows*BPS,beats=beats,loop=loop)
    if mir:add(name+'M',mirror(L),rows*BPS,beats=beats,loop=loop)
def timemove(name,src,a,b,speed=1.,mir=False,**k):
    A,fps=row(src);n=int((b-a)/speed*30);L=at(A,(a+np.arange(n)/30*speed)*fps);add(name,L,30,**k)
    if mir:add(name+'M',mirror(L),30,**k)
if __name__=='__main__':
    import os
    beatmove('hype','hype',[1.42,2.04,2.65,3.20,3.71,4.25,4.79,5.37,5.96,6.5,7.08,7.67,8.25,8.83,9.38,9.95],1,13,loop=False)
    if os.path.exists('mo/active.her.npz'):beatmove('base','active',[.25,.79,1.42,1.92,2.38,2.88,3.38,3.88,4.35,4.85],2,6)
    if os.path.exists('mo/D1.her.npz'):beatmove('step','D1',[.32,.92,1.54,2.12,2.67,3.21,3.83,4.54,5.17,5.83,6.35,6.92,7.54,8.1],1,8)
    if os.path.exists('mo/E2.her.npz'):timemove('turn','E2',.7,9.4,1.0)
    if os.path.exists('mo/E1.her.npz'):timemove('arms','E1',.7,9.2,1.0)
    if os.path.exists('mo/calm.her.npz'):timemove('calm','calm',.3,9.8,1.0,mir=True)
    if os.path.exists('mo/B1.her.npz'):timemove('big','B1',.4,9.0,1.0)
    beatmove('step2','D2',[.4,.92,1.40,1.88,2.38,2.92,3.38,3.83,4.38,4.84,5.42,6.,6.5,7.,7.5],2,8)
    if os.path.exists('mo/B2.her.npz'):timemove('big2','B2',.5,9.0,1.0)
    P='/home/claude/refael-ai-flow/public/n3d/live/real';np.concatenate([b.ravel() for b in BUF]).tofile(P+'.bin');json.dump(OUT,open(P+'.json','w'));print('KB',off*2//1024)
