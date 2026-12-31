"""numbers for the proof: foot slip while a foot stands, and joint speed on Rio in the game against the film (same joints, same frames). python3 drift.py"""
import numpy as np,json,os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../public/n3d/live/rio/moves'); M=json.load(open(P+'.json')); D=np.fromfile(P+'.bin','<i2')/16000; W=os.environ.get('W','/home/claude/w/')
J=['Hips','Spine','Spine1','Spine2','Neck','Head','LShoulder','LArm','LForeArm','LHand','RShoulder','RArm','RForeArm','RHand','LUpLeg','LLeg','LFoot','RUpLeg','RLeg','RFoot']
ang=lambda a,b:2*np.arccos(np.clip(np.abs((a*b).sum(-1)),0,1))
def mid(q): d=np.load(W+'mo/'+q+'.her.npz'); return d
for n,m in M.items():
    L=D[m['o']:m['o']+m['n']*109].reshape(-1,109); q=L[:,:80].reshape(-1,20,4); q/=np.linalg.norm(q,axis=-1,keepdims=True); v=ang(q[1:],q[:-1])*m['rate']; top=v.max(0)
    # film speed on the same stretch
    from scipy.spatial.transform import Rotation as R
    d=mid(m['src']); fps=float(d['fps']); G=d['G'].copy(); G[:,[16,19]]=d['rf']; a,b=(m['film'][0],m['film'][-1]) if 'film' in m else (m['film0'],m['film0']+m['n']/30); G=G[int(a*fps):int((b+.4)*fps)+2]; Q=R.from_matrix(G.reshape(-1,3,3)).as_quat().reshape(len(G),20,4); f=(ang(Q[1:],Q[:-1])*fps).max(0); big=f>1.2; r=top/np.maximum(f,1e-6); r=np.where(big,r,0)
    slip=[]
    for s in(0,1):
        c0=L[:,83+3*s:86+3*s]; Rf=R.from_quat(q[:,16+3*s]); C=[c0+Rf.apply([0,-.07,z]) for z in(-.03,.085)]       # heel and ball: a foot may turn or lift on one of them
        c=c0; st=(L[:,107+s]>.6)&(c[:,1]<c[:,1].min()+.012); i=0
        while i<len(st):
            if st[i]:
                j=i
                while j<len(st) and st[j]: j+=1
                if j-i>4: slip.append(100*min(np.linalg.norm(c[i:j,[0,2]]-np.median(c[i:j,[0,2]],0),axis=1).max() for c in C))
                i=j
            else: i+=1
    k=r.argmax(); t=v[:,k].argmax()
    print(f"{n:9s} foot slip cm mean {np.mean(slip) if slip else 0:.2f} worst {max(slip) if slip else 0:.2f} | fastest joint against the film x{r.max():.2f} ({J[k]} at beat {t/16:.1f}), middle x{np.median(r[big]) if big.any() else 0:.2f}")
