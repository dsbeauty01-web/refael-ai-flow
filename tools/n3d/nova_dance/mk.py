import sys,glob; sys.path.insert(0,'/dev/shm/dl')
from key import *
# chunks e00.. (305 pictures, 297 apart) -> one long keyed clip; 8 shared pictures are mixed
def frames(k):
    c=cv2.VideoCapture(f'/dev/shm/k/e{k:02d}.mp4')
    while True:
        ok,f=c.read()
        if not ok: return
        yield f
ref=cv2.imread('/dev/shm/pod/ref.png'); _C,_A=key(ref,ref.shape[1],ref.shape[0])
def stats(C,A): m=A>.9; L=cv2.cvtColor(C.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)[m]; return L.mean(0),L.std(0)
RM,RS=stats(_C,_A)
def steady(it,R=10):          # her colours drift a little inside each piece: pulled back to her own picture, slowly over time
    buf=[];st=[];out=0
    def fix(i):
        w=st[max(0,i-R):i+R+1]; m=np.mean([x[0] for x in w],0); d=np.mean([x[1] for x in w],0); g=np.clip(RS/d,.82,1.18); C,A=buf[i]; L=cv2.cvtColor(C.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32); L=(L-m)*g+m+np.clip(RM-m,-12,12)*.8; q=(L[:,:,1]>154)&(L[:,:,2]>146); L[:,:,1][q]=154+(L[:,:,1][q]-154)*.35; r=(cv2.cvtColor(L.clip(0,255).astype(np.uint8),cv2.COLOR_LAB2BGR).astype(np.float32),A); return r
    for r in it:
        buf.append(r); st.append(stats(*r))
        if len(buf)-1-out>=R: yield fix(out); buf[out]=None; out+=1
    while out<len(buf): yield fix(out); out+=1
def long(ks):
    tail=[]
    for x,k in enumerate(ks):
        L=[]
        for i,f in enumerate(frames(k)):
            r=key(f,f.shape[1],f.shape[0])
            if i<len(tail): w=(i+1)/(len(tail)+1); C0,A0=tail[i]; A=A0*(1-w)+r[1]*w; C=(C0*(A0*(1-w))[:,:,None]+r[0]*(r[1]*w)[:,:,None])/np.maximum(A,1e-3)[:,:,None]; r=(C,A)
            L.append(r)
            if len(L)>8: yield L.pop(0)
        tail=L
    for r in tail: yield r
if __name__=='__main__':
    ks=[int(x) for x in sys.argv[2].split(',')]; crf=int(sys.argv[3]); a,b=(int(x) for x in sys.argv[4].split(':')) if len(sys.argv)>4 else (0,10**9); fl=len(sys.argv)>5; p=enc(sys.argv[1],crf,'scale=1200:800:flags=lanczos,' if 'SMALL' in __import__('os').environ else ''); n=0
    for i,(C,A) in enumerate(steady(long(ks))):
        if i<a: continue
        if i>=b: break
        if fl: C,A=C[:,::-1],A[:,::-1]
        p.stdin.write(join(C,A).tobytes()); n+=1
    p.stdin.close(); p.wait(); print(sys.argv[1],n,__import__('os').path.getsize(sys.argv[1])//1024,'KB')
