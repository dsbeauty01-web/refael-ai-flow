"""Film body -> Nova's body (real bone lengths). Keeps the turns of the film, moves only what has to move: standing feet stay, hands stay out of head, jacket, legs and of each other,
hands that meet in the film meet. The correction is smooth, the hits of the film stay. python3 retarget.py NAME.. : mo/NAME.fit.npz -> mo/NAME.her.npz"""
import sys,numpy as np,jax,jax.numpy as jnp,time
from scipy.optimize import minimize
from scipy.ndimage import gaussian_filter1d as gf,median_filter
from scipy.spatial.transform import Rotation as R
import fit;from fit import *
SOLE=.086;HEEL=np.array([0,-SOLE,-.055]);BALL=np.array([0,-SOLE,.092])
LEG=lambda ls:np.linalg.norm(P0['LeftUpLeg']-P0['LeftLeg'])*ls[6]+np.linalg.norm(P0['LeftLeg']-P0['LeftFoot'])*ls[7]
ONE=np.ones(len(SG),np.float32)
def fingers(name,N,fps):
    h=np.load(f'mo/{name}.hand.npz')['hand'][:N];k=np.load(f'mo/{name}.w.npz')['k'][:N];c=np.zeros((N,10),np.float32);sp=np.zeros((N,2),np.float32);n=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
    for s in (0,1):
        A=h[:,s];ok=~np.isnan(A[:,0,0]);w=k[:,91+21*s:112+21*s];B=np.concatenate([w[...,:2]*[1,-1],-w[...,2:3]*400],-1)
        def cu(A):
            o=[]
            for f in range(5):
                b=1+4*f;v1=n(A[:,b+(1 if f==0 else 0)]-A[:,0 if f else b]);v2=n(A[:,b+3]-A[:,b+(2 if f==0 else 1)]);o.append(np.degrees(np.arccos(np.clip((v1*v2).sum(-1),-1,1))))
            return np.stack(o,1)
        a=cu(np.nan_to_num(A));b=cu(B);t=np.arange(N)
        if ok.mean()>.2:
            a=np.stack([np.interp(t,t[ok],a[ok,f]) for f in range(5)],1)
        else:a=b
        a=median_filter(a,(5,1));x=np.clip((a-np.array([12,22,22,22,22]))/np.array([55,120,120,120,120]),0,1);c[:,s*5:s*5+5]=gf(x,1.3*fps/24,axis=0)
        if ok.mean()>.2:
            q=np.linalg.norm(A[:,8]-A[:,20],axis=1)/(np.linalg.norm(A[:,5]-A[:,17],axis=1)+1e-6);q=np.interp(t,t[ok],q[ok]);sp[:,s]=gf(np.clip((q-1.1)/1.2,-.2,1)*(1-x[:,1:].mean(1)),2*fps/24)
    return c,sp
def run(name):
    d=np.load(f'mo/{name}.fit.npz');thf=d['th'].copy();N=len(thf);fps=float(d['fps']);Gf,Tf,ls,con=d['G'],d['T'],d['ls'],d['con'];L0=LEG(ONE);k=L0/LEG(ls)
    foot=[ix['LeftFoot'],ix['RightFoot']];zc=np.median(Tf[:,foot,2]);xc=np.median(Tf[:,foot,0])
    mv=lambda P:np.stack([(P[...,0]-xc)*k,(P[...,1]-SOLE)*k+SOLE,(P[...,2]-zc)*k],-1)
    root=mv(Tf[:,0]);fa=mv(Tf[:,foot])                               # hips and ankles in her size
    rf=Gf[:,foot].copy();on=con>.5
    # standing feet: flat on the floor, one place, one direction for the whole time they stand
    yaw=np.unwrap(np.arctan2(rf[:,:,0,2],rf[:,:,2,2]),axis=0);yaw0=yaw.copy();yaw=gf(median_filter(yaw,(5,1)),1.6*fps/24,axis=0);flat=np.zeros((N,2),bool);A=fa.copy();RF=rf.copy();C=np.zeros((N,2));tc=np.zeros((N,2),bool);segs=[]
    for f in (0,1):
        h,t=[median_filter(on[:,f,q].astype(int),5).astype(bool) for q in (0,1)]
        # only the toe stands: the foot turns round the ball
        fl=h&t;an=h|t;i=0
        while i<N:
            if not an[i]:i+=1;continue
            j=i
            while j<N and an[j]:j+=1
            if j-i>=3:segs.append((f,i,j))
            else:an[i:j]=fl[i:j]=False
            i=j
        flat[:,f]=fl;tc[:,f]=an
        # while it stands the direction hardly changes: a pivot is slow and round
        i=0
        while i<N:
            if not an[i]:i+=1;continue
            j=i
            while j<N and an[j]:j+=1
            y=yaw[i:j,f];yaw[i:j,f]=np.median(y)+(0 if y.max()-y.min()<.35 else 1)*(gf(y,3,mode='nearest')-np.median(y));i=j
        yaw[:,f]=gf(yaw[:,f],1.0)
        # flat weight, soft at the ends. Standing on the ball only counts when the heel is clearly up in the film
        hup=np.einsum('nij,j->ni',rf[:,f],HEEL-BALL)[:,1];fl=an&(fl|(hup<.030));w=gf(fl.astype(float),1.2);w=np.clip(w*1.3,0,1);C[:,f]=an
        for i in range(N):
            r=R.from_rotvec([0,yaw[i,f]-yaw0[i,f],0])*R.from_matrix(rf[i,f]);r2=R.from_rotvec([0,yaw[i,f],0]);RF[i,f]=(r*R.from_rotvec((r.inv()*r2).as_rotvec()*w[i])).as_matrix()
    dl=np.zeros((N,2,3));kn=np.zeros((N,2),bool)
    ball=A+np.einsum('nfij,j->nfi',RF,BALL)
    for f,i,j in segs:
        y=np.median(yaw[i:j,f]);p=np.median(ball[i:j,f],0);p[1]=0;dl[i:j,f]=p-ball[i:j,f];kn[i:j,f]=True
    for f in (0,1):
        t=np.arange(N);q=kn[:,f]
        if q.any():
            for c in range(3):dl[~q,f,c]=np.interp(t[~q],t[q],dl[q,f,c])
    A=A+dl
    for f in (0,1):                                                    # a foot that travels is lifted, it does not skate
        i=0
        while i<N:
            if kn[i,f]:i+=1;continue
            j=i
            while j<N and not kn[j,f]:j+=1
            a,b=max(i-1,0),min(j,N-1);ds=np.linalg.norm((A[b,f]-A[a,f])[[0,2]]);tr=np.linalg.norm(np.diff(A[a:b+1,f][:,[0,2]],axis=0),axis=1).sum();h=min(.042,.010+.24*max(ds,tr*.6)) if tr>.012 else 0;u=(np.arange(a,b+1)-a)/max(1,b-a);bp=h*np.sin(np.pi*np.clip(u,0,1))**.7
            if (i==0 or j==N) and tr<.03:bp*=0
            sole=np.minimum((A[a:b+1,f]+RF[a:b+1,f]@HEEL)[:,1],(A[a:b+1,f]+RF[a:b+1,f]@BALL)[:,1]);A[a:b+1,f,1]+=np.maximum(0,bp-np.maximum(sole,0));i=j
    low=np.minimum((A+np.einsum('nfij,j->nfi',RF,HEEL))[...,1],(A+np.einsum('nfij,j->nfi',RF,BALL))[...,1]);A[...,1]-=np.minimum(low,0)
    root=root+gf(dl.mean(1),3,axis=0)*[1,.5,1]
    AJ,RFJ,rootJ,GJ=[jnp.asarray(a,jnp.float32) for a in (A,RF,root,Gf)];wr=[ix['LeftHand'],ix['RightHand']];dw=np.linalg.norm(Tf[:,wr[0]]-Tf[:,wr[1]],axis=1);near=np.clip((.30-dw)/.15,0,1);near=gf(near,1.5);vw=jnp.asarray((Tf[:,wr[0]]-Tf[:,wr[1]])*1.0,jnp.float32);nearJ=jnp.asarray(near,jnp.float32)
    thf[:,0:3]=root;x0=thf.astype(np.float64);thJ=jnp.asarray(thf);W=np.ones(20)*1.;W[[7,8,11,12]]=1.2;W[[9,13]]=.8;W[[16,19]]=0;W[[14,15,17,18]]=.25;W=jnp.asarray(W,jnp.float32)
    h_=lambda S,n:jnp.asarray((P0[S+n]-P0[S+'Hand']),jnp.float32)
    def loss(x):
        th=x.reshape(N,NP);G,T=fk(th,jnp.asarray(ONE));E=((G-GJ)**2).sum((-1,-2));L=(E*W).sum();L+=30*((T[:,0]-rootJ)**2*jnp.array([1,2.,1])).sum()
        for f in (0,1):L+=4000*((T[:,foot[f]]-AJ[:,f])**2).sum()+3*((G[:,foot[f]]-RFJ[:,f])**2).sum()
        e=th-thJ;L+=.8*((e[2:]-2*e[1:-1]+e[:-2])**2).sum()*4+.2*((e[1:]-e[:-1])**2).sum()
        hd=T[:,5]+jnp.einsum('nij,j->ni',G[:,5],jnp.array([0,.078,.004]));col=0.
        for s,S in ((0,'Left'),(1,'Right')):
            b=7+4*s;sh,el,wrp,GH=T[:,b],T[:,b+1],T[:,b+2],G[:,b+2];pts=[(wrp,.025),(wrp+jnp.einsum('nij,j->ni',GH,h_(S,'HandMiddle1')),.027),(wrp+jnp.einsum('nij,j->ni',GH,h_(S,'HandMiddle3')*.95),.018),(wrp+jnp.einsum('nij,j->ni',GH,h_(S,'HandThumb3')),.014),((el+wrp)/2,.038),(el,.052)]
            for i,(p,r) in enumerate(pts):
                if i<5:q=jnp.einsum('nji,nj->ni',G[:,5],p-hd);rz_=jnp.where(q[:,2]>0,.50,.108)+r;rx_=jnp.where(q[:,2]>0,.120,.100)+r;u=jnp.sqrt((q[:,0]/rx_)**2+(q[:,1]/(.112+r))**2+(q[:,2]/rz_)**2+1e-6);col+=(jnp.maximum(1-u,0)**2).sum()*.05
                # jacket: an oval along the back, from hips to shoulders
                a,b2=T[:,0],T[:,4];k_=jnp.clip(((p-a)*(b2-a)).sum(-1)/((b2-a)**2).sum(-1),-.35,.92);c_=a+(b2-a)*k_[:,None];m=jnp.where(k_[:,None,None]>.35,G[:,2],G[:,0]);q=jnp.einsum('nji,nj->ni',m,p-c_);rx=jnp.where(k_>.15,.108,.122)+r*(1. if i<5 else .55);rz=.088+r;u=jnp.sqrt((q[:,0]/rx)**2+(q[:,2]/rz)**2+1e-6);inside=jax.nn.sigmoid((k_+.34)*60)*jax.nn.sigmoid((.90-k_)*60);col+=(jnp.maximum(1-u,0)**2*inside).sum()*.012
                if i<4:                                                    # legs
                    for g in (14,17):
                        a,b2=T[:,g],T[:,g+1];k_=jnp.clip(((p-a)*(b2-a)).sum(-1)/((b2-a)**2).sum(-1),0,1);d_=jnp.sqrt(((p-a-(b2-a)*k_[:,None])**2).sum(-1)+1e-8);col+=(jnp.maximum(.078+r-d_,0)**2).sum()*1.
        L+=col*3e3
        D=T[:,wr[0]]-T[:,wr[1]];L+=120*(nearJ[:,None]*(D-vw)**2).sum();m1=T[:,wr[0]]+jnp.einsum('nij,j->ni',G[:,wr[0]],h_('Left','HandMiddle1'));m2=T[:,wr[1]]+jnp.einsum('nij,j->ni',G[:,wr[1]],h_('Right','HandMiddle1'));L+=800*(jnp.maximum(.055-jnp.sqrt(((m1-m2)**2).sum(-1)+1e-8),0)**2).sum()
        ex=lambda v,lo,hi:(jnp.maximum(lo-v,0)**2+jnp.maximum(v-hi,0)**2).sum();L+=20*(ex(th[:,29],.03,2.5)+ex(th[:,31],.03,2.5)+ex(th[:,43:45],.06,2.3)+ex(th[:,33:37],-1.1,1.1))
        return L
    vg=jax.jit(jax.value_and_grad(loss));t0=time.time();r=minimize(lambda v:(lambda a:(float(a[0]),np.asarray(a[1],np.float64)))(vg(jnp.asarray(v,jnp.float32))),x0.ravel(),jac=True,method='L-BFGS-B',options=dict(maxiter=700,maxcor=20))
    th=jnp.asarray(r.x.reshape(N,NP),jnp.float32);G,T=map(np.asarray,fk(th,jnp.asarray(ONE)));af=np.degrees(np.arccos(np.clip((np.einsum('nkij,nkij->nk',G,Gf)-1)/2,-1,1))).mean(0)
    print(name,'cost',round(r.fun,2),'steps',r.nit,round(time.time()-t0),'s | mean turn away from the film, deg:',{J[i]:round(float(af[i]),1) for i in (0,3,5,7,8,9,11,12,13)},'| stands L/R',kn.mean(0).round(2),flush=True)
    # toe bend: ball on the floor and heel up
    pitch=np.arcsin(np.clip(-RF[...,1,2]*1.0,-1,1));up=(A+np.einsum('nfij,j->nfi',RF,HEEL))[...,1]-(A+np.einsum('nfij,j->nfi',RF,BALL))[...,1];bl=(A+np.einsum('nfij,j->nfi',RF,BALL))[...,1];toe=np.clip(np.arcsin(np.clip(up/.147,0,.8)),0,.8)*np.clip(1-bl/.05,0,1)
    cu,sp=fingers(name,N,fps);F=np.load(f'mo/{name}.face.npz',allow_pickle=True);nm=list(F['names']);B=F['B'][:N];t=np.arange(N);g=lambda *n:np.mean([np.interp(t,t[~np.isnan(B[:,0])],B[~np.isnan(B[:,0]),nm.index(q)]) for q in n],0)
    face=np.stack([gf(g('mouthSmileLeft','mouthSmileRight'),1.5),gf(g('browInnerUp','browOuterUpLeft','browOuterUpRight'),1.5),g('eyeBlinkLeft','eyeBlinkRight'),gf(g('jawOpen'),1)],1)
    np.savez(f'mo/{name}.her.npz',G=G,root=T[:,0],ank=A,rf=RF,toe=toe,curl=cu,spread=sp,face=face,stand=kn,fps=fps)
if __name__=='__main__':
    for n in sys.argv[1:]:run(n)
