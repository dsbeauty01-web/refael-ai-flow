"""MOTION (lane n49), step 2. Copy of realbody/fit.py with three changes: sizes of the character come from CHAR (nova | rio), the smoothness price keeps edges (a hit costs like |a|, not a*a: env EDGE, 0 = old),
and shoulders and spine are held less stiffly (env FREE). Film -> the body. Fits Nova's own skeleton to a film: picture points (RTMW3D) are the truth, depth from two trackers is a hint, feet that stand stay on the floor.
python3 fit.py NAME [NAME..]  reads mo/NAME.npz (cap.py) mo/NAME.w.npz (cap3.py) mo/NAME.face.npz (face.py), writes mo/NAME.fit.npz: G [frames, joints, 3, 3] = turn of every joint from the T-pose, root, feet."""
import sys,os,json,numpy as np,jax,jax.numpy as jnp,time
from scipy.optimize import minimize
from scipy.ndimage import gaussian_filter1d as gf,median_filter
jax.config.update('jax_enable_x64',False)
TILT=float(os.environ.get("TILT",".05"))
CHAR=os.environ.get('CHAR','nova');EDGE=float(os.environ.get('EDGE','.05'));FREE=float(os.environ.get('FREE','1'));YAWDP=os.environ.get('YAWDP','1')=='1';YAWP=float(os.environ.get('YAWP','20'));HEADLIM=float(os.environ.get('HEADLIM','3'));TRUNKS=float(os.environ.get('TRUNKS','1'));AWS=float(os.environ.get('AWS','1'))   # TRUNKS: price of change for hips, spine, neck, head and collar bones (1 = as before; lower keeps head and chest pops sharper and lets more tracker shake through)   # round 6: turns (YAWDP=0 = the old start for the body's turn)
CP_=dict(ellie=dict(toe=(-.010,-.068,.128),toe2=(.040,-.066,.100),heel=(0,-.068,-.045),ear=(.095,.078,0),eye=(.041,.106,.080),nose=(0,.072,.108)),nova=dict(toe=(-.012,-.072,.125),toe2=(.036,-.072,.095),heel=(0,-.072,-.05),ear=(.088,.06,-.005),eye=(.030,.065,.075),nose=(0,.035,.095)),rio=dict(toe=(-.008,-.064,.118),toe2=(.036,-.064,.090),heel=(0,-.064,-.05),ear=(.094,.085,-.005),eye=(.032,.088,.070),nose=(0,.060,.100)))[CHAR]
RS=json.load(open('m/rest.json'));P0={k:np.array(v['p']) for k,v in RS.items()}
J=['Hips','Spine','Spine1','Spine2','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot']
ix={n:i for i,n in enumerate(J)};PAR=[-1]+[ix[RS[n]['par']] for n in J[1:]]
OFF=np.array([P0[n]-(P0[J[p]] if p>=0 else 0) for n,p in zip(J,PAR)],np.float32)
# groups of bone lengths that may differ in the film body (one number each, whole film)
SG=['torso','shw','hipw','ua','fa','hand','th','sh','foot','head','neck'];sg={n:i for i,n in enumerate(SG)}
LEN={'Spine':'torso','Spine1':'torso','Spine2':'torso','LeftShoulder':'torso','RightShoulder':'torso','Neck':'torso','Head':'neck','LeftArm':'shw','RightArm':'shw','LeftForeArm':'ua','RightForeArm':'ua','LeftHand':'fa','RightHand':'fa','LeftUpLeg':'hipw','RightUpLeg':'hipw','LeftLeg':'th','RightLeg':'th','LeftFoot':'sh','RightFoot':'sh'}
LI=np.array([sg[LEN[n]] if n in LEN else -1 for n in J])
# points on the body that the tracker knows: (tracker number, joint, offset, scale group)
f3=lambda *a:np.array(a,np.float32);PT=[]
for s,S,o in ((1,'Left',0),(-1,'Right',1)):
    PT+=[(5+o,S+'Arm',f3(0,0,0),'shw'),(7+o,S+'ForeArm',f3(0,0,0),'ua'),(9+o,S+'Hand',f3(0,0,0),'fa'),(11+o,S+'UpLeg',f3(0,0,0),'hipw'),(13+o,S+'Leg',f3(0,0,0),'th'),(15+o,S+'Foot',f3(0,0,0),'sh'),
     (17+3*o,S+'Foot',f3(CP_['toe'][0]*s,*CP_['toe'][1:]),'foot'),(18+3*o,S+'Foot',f3(CP_['toe2'][0]*s,*CP_['toe2'][1:]),'foot'),(19+3*o,S+'Foot',f3(*CP_['heel']),'foot'),(3+o,'Head',f3(CP_['ear'][0]*s,*CP_['ear'][1:]),'head'),(1+o,'Head',f3(CP_['eye'][0]*s,*CP_['eye'][1:]),'head')]
    h=91 if s>0 else 112
    for k,fg in ((5,'Index'),(9,'Middle'),(13,'Ring'),(17,'Pinky')):PT.append((h+k,S+'Hand',(P0[S+'Hand'+fg+'1']-P0[S+'Hand']).astype(np.float32),'hand'))
PT.append((0,'Head',f3(*CP_['nose']),'head'))
KI=np.array([p[0] for p in PT]);KJ=np.array([ix[p[1]] for p in PT]);KO=np.array([p[2] for p in PT]);KS=np.array([sg[p[3]] for p in PT])
WP=np.array([{'Arm':1,'ForeArm':1,'Hand':1,'UpLeg':.2,'Leg':1,'Foot':1,'Head':.5}[p[1].replace('Left','').replace('Right','')]*(.45 if p[3]=='hand' else .55 if p[3]=='foot' and p[1].endswith('Foot') and p[2].any() else 1) for p in PT],np.float32)
FT=[i for i,p in enumerate(PT) if p[0] in (17,18,19,20,21,22)];CP=[[PT.index(next(p for p in PT if p[0]==k)) for k in g] for g in ((19,17),(22,20))]   # heel, toe
def rv(v):                                                     # turn vector -> matrix
    t2=(v*v).sum(-1)[...,None,None];t=jnp.sqrt(t2+1e-9);K=jnp.zeros(v.shape[:-1]+(3,3)).at[...,0,1].set(-v[...,2]).at[...,0,2].set(v[...,1]).at[...,1,0].set(v[...,2]).at[...,1,2].set(-v[...,0]).at[...,2,0].set(-v[...,1]).at[...,2,1].set(v[...,0])
    return jnp.eye(3)+jnp.sin(t)/t*K+(1-jnp.cos(t))/t2.clip(1e-9)*(K@K)
ax=lambda i,a:rv(jnp.stack([a if k==i else jnp.zeros_like(a) for k in range(3)],-1))
#        what: [start,size]
LAY=dict(root=(0,3),yaw=(3,1),hip=(4,3),sp1=(7,3),sp2=(10,3),neck=(13,3),head=(16,3),clL=(19,2),clR=(21,2),uaL=(23,3),uaR=(26,3),elL=(29,2),elR=(31,2),wrL=(33,2),wrR=(35,2),thL=(37,3),thR=(40,3),kn=(43,2),ftL=(45,3),ftR=(48,3));NP=51
def fk(th,ls):
    g=lambda n:th[:,LAY[n][0]:LAY[n][0]+LAY[n][1]];L={}
    L['Hips']=ax(1,g('yaw')[:,0])@rv(g('hip'));L['Spine']=rv(g('sp1'));L['Spine1']=rv(g('sp2')*.5);L['Spine2']=L['Spine1'];L['Neck']=rv(g('neck'));L['Head']=rv(g('head'))
    for S,s in (('Left',1.),('Right',-1.)):
        c=g('cl'+S[0]);z=jnp.zeros_like(c[:,0]);L[S+'Shoulder']=rv(jnp.stack([z,-s*c[:,1],s*c[:,0]],-1))
        L[S+'Arm']=rv(g('ua'+S[0]));e=g('el'+S[0]);L[S+'ForeArm']=ax(1,-s*e[:,0])@ax(0,e[:,1]);w=g('wr'+S[0]);L[S+'Hand']=rv(jnp.stack([z,s*w[:,1],-s*w[:,0]],-1))
        L[S+'UpLeg']=rv(g('th'+S[0]));L[S+'Leg']=ax(0,g('kn')[:,0 if s>0 else 1]);L[S+'Foot']=rv(g('ft'+S[0]))
    G=[None]*len(J);T=[None]*len(J);of=OFF*jnp.where(LI>=0,ls[LI],1.)[:,None]
    for i,n in enumerate(J):
        p=PAR[i]
        if p<0:G[i]=L[n];T[i]=g('root')
        else:G[i]=G[p]@L[n];T[i]=T[p]+jnp.einsum('nij,j->ni',G[p],of[i])
    return jnp.stack(G,1),jnp.stack(T,1)
def points(G,T,ls):return T[:,KJ]+jnp.einsum('nkij,kj->nki',G[:,KJ],KO*ls[KS][:,None])
rob=lambda r2,c:c*c*jnp.log1p(r2/(c*c))
def run(name,W=None):
    W=W or {};d=np.load(f'mo/{name}.w.npz');K=d['k'].astype(np.float32);fps=float(d['fps']);mp=np.load(f'mo/{name}.npz');N=min(len(K),len(mp['img']));K=K[:N];Wi,Hi=float(mp['W']),float(mp['H']);fo=1.5*Hi
    F=np.load(f'mo/{name}.face.npz')['M'][:N].astype(np.float32);fok=~np.isnan(F[:,0,0]);F=np.where(fok[:,None,None],F,np.eye(3,dtype=np.float32))
    k2=K[:,KI,:2];cf=np.clip((K[:,KI,3]-.15)/.5,0,1);z=-K[:,KI,2]                               # to the camera = +
    mw=mp['world'][:N].astype(np.float32);MI=[(11,5),(12,6),(13,7),(14,8),(15,9),(16,10),(23,11),(24,12),(25,13),(26,14),(27,15),(28,16)];mv=mp['vis'][:N]
    sel=np.array([list(KI).index(b) for a,b in MI]);mz=-mw[:,[a for a,b in MI],2];mc=np.clip((mv[:,[a for a,b in MI]]-.3)/.6,0,1)
    bone=[(list(KI).index(a),list(KI).index(b)) for a,b in ((5,7),(7,9),(6,8),(8,10),(11,13),(13,15),(12,14),(14,16),(5,6),(11,12),(11,5),(12,6),(15,17),(16,20),(9,100),(10,121),(3,4),(96,108),(117,129))];Ba=np.array([b[0] for b in bone]);Bb=np.array([b[1] for b in bone])
    wb=np.array([1,1,1,1,1,1,1,1,1.2,1.2,.25,.25,.6,.6,.4,.4,.6,.5,.5],np.float32)
    sx=(k2[:,list(KI).index(5)]-k2[:,list(KI).index(6)]);dz=(z[:,list(KI).index(5)]-z[:,list(KI).index(6)]);mzs=mz[:,0]-mz[:,1];px=np.median(np.abs(k2[:,list(KI).index(5),1]-k2[:,list(KI).index(15),1]));sc=.90/px
    yaw=np.arctan2(-(median_filter(dz*.9+mzs*.4,5)),sx[:,0]*sc*1.0);turned=np.zeros(N,np.float32)
    if YAWDP:                                                   # a body seen from the side or the back (round 6): how far it is turned comes from the width of the shoulder line in the picture,
        c_=np.clip(sx[:,0]/np.percentile(np.abs(sx[:,0]),90),-1,1);side=np.abs(c_)<.6   # which way from the depth hint (MediaPipe first: RTMW's depth flips sign there) and from the pictures before and after.
        if side.any():                                          # before, one wrong depth sign sent the turn the wrong way round: the body flipped by 170 degrees in 4 pictures and unwound backwards
            mag=np.arccos(c_);hint=np.clip(-(median_filter(mzs,5)+.3*median_filter(dz,5))/.10,-1,1);cand=np.where(side[:,None],np.stack([mag,-mag],1),yaw[:,None]);un=np.where(side[:,None],np.stack([-hint,hint],1),0.)
            wr_=lambda a:(a+np.pi)%(2*np.pi)-np.pi;cost=un[0].copy();back=np.zeros((N,2),int)
            for i in range(1,N):
                m=cost[:,None]+3.*wr_(cand[i][None,:]-cand[i-1][:,None])**2;back[i]=m.argmin(0);cost=m.min(0)+un[i]
            k_=int(cost.argmin());pth=np.zeros(N)
            for i in range(N-1,-1,-1):pth[i]=cand[i,k_];k_=back[i,k_]
            yaw=pth;turned=np.clip((.75-c_)/.25,0,1).astype(np.float32)
            i=0                                                 # a face "seen" for one or two pictures while the back is to the camera is a guess: dropped
            while i<N:
                if not fok[i]:i+=1;continue
                j=i
                while j<N and fok[j]:j+=1
                if j-i<3 and turned[i:j].max()>.5:fok[i:j]=False
                i=j
    yaw=np.unwrap(yaw);yaw-=2*np.pi*np.round(np.median(yaw)/(2*np.pi));yaw=gf(yaw,1.5);yaw0J=jnp.asarray(yaw,jnp.float32);turnedJ=jnp.asarray(turned)
    th=np.zeros((N,NP),np.float32);th[:,3]=yaw;D=fo*sc;gy=np.percentile(k2[:,FT,1],96);hipi=(k2[:,list(KI).index(11)]+k2[:,list(KI).index(12)])/2
    th[:,0]=(hipi[:,0]-Wi/2)*sc;th[:,1]=(gy-hipi[:,1])*sc;th[:,25]=-1.2;th[:,28]=1.2;th[:,29]=th[:,31]=.4;th[:,43]=th[:,44]=.15
    cam=np.array([D,(gy-Hi/2)*sc,0.,1.,1.,0.,0.],np.float32);ls=np.ones(len(SG),np.float32)          # distance, height, pitch, depth scales
    con=np.zeros((N,2,2),np.float32)
    def proj(X,cam):
        y=X[...,1]-cam[1];zc=-X[...,2];c,s=jnp.cos(cam[2]),jnp.sin(cam[2]);yy=c*y+s*zc;zz=cam[0]+c*zc-s*y;return jnp.stack([Wi/2+fo*X[...,0]/zz,Hi/2-fo*yy/zz],-1)
    lam=dict(rot=W.get('rot',.010),root=W.get('root',1.6),pr=.0006)
    aw=np.ones(NP,np.float32)*lam['rot'];aw[0:3]=lam['root'];aw[[4,5,6]]*=2.2;aw[7:13]*=2.6;aw[3]*=2;aw[13:19]*=1.5;aw[19:23]*=3;aw[29:33]*=.5;aw[33:37]*=.6;aw[45:51]*=.8;aw[4:23]*=TRUNKS;aw*=AWS
    pw=np.zeros(NP,np.float32);pw[4:7]=.6;pw[7:13]=2./FREE;pw[13:19]=.6;pw[19:23]=5/FREE**2;pw[[23,26]]=.25;pw[29:33]=.05;pw[[30,32]]=.5;pw[33:37]=.9;pw[37:43]=.12;pw[[38,41]]=.8;pw[45:51]=.7
    p0=np.zeros(NP,np.float32);p0[[43,44]]=.1;ec=np.ones(NP,np.float32)*max(EDGE,1e-6);ec[0:3]=max(EDGE,1e-6)*.2
    def loss(x,con,cw,zw):
        th=x[:N*NP].reshape(N,NP);cam_=x[N*NP:N*NP+7]*jnp.array([D,1,.1,1,1,1,1]);ls=x[N*NP+7:];G,T=fk(th,ls);X=points(G,T,ls);uv=proj(X,cam_);r2=((uv-k2)**2).sum(-1)*sc*sc
        L=(rob(r2,.035)*cf*WP).sum()*60
        Z=X[...,2];mz_=(Z[:,Ba]-Z[:,Bb]);ky=-(k2[...,1])*sc;kz=(z[:,Ba]-z[:,Bb])*cam_[3]*.9+cam_[5]*(ky[:,Ba]-ky[:,Bb]);L+=zw*(rob((mz_-kz)**2,.10)*wb*cf[:,Ba]*cf[:,Bb]).sum()
        a=np.array([0,1,2,3,0,6,7,8,9,6,0,1]);b=np.array([2,3,4,5,1,8,9,10,11,7,6,7]);zz=Z[:,sel];kk=ky[:,sel];L+=zw*.7*(rob(((zz[:,a]-zz[:,b])-(mz[:,a]-mz[:,b])*cam_[4]*.75-cam_[6]*(kk[:,a]-kk[:,b]))**2,.10)*mc[:,a]*mc[:,b]).sum()
        hd=G[:,ix['Head']];L+=.6*(((hd-F)**2).sum((-1,-2))*fok).sum()*.10
        a_=th[2:]-2*th[1:-1]+th[:-2];L+=(((a_*a_) if EDGE<=0 else 2*ec*(jnp.sqrt(a_*a_+ec*ec)-ec))*aw).sum()*(fps/24)**2*6;L+=(((th-p0)**2)*pw).sum()*.006
        ex=lambda v,lo,hi:(jnp.maximum(lo-v,0)**2+jnp.maximum(v-hi,0)**2).sum()
        L+=4*(ex(th[:,29],.03,2.5)+ex(th[:,31],.03,2.5)+ex(th[:,43:45],.02,2.3)+ex(th[:,[30,32]],-1.5,1.5)+ex(th[:,33:37],-1.0,1.0)+ex(th[:,7:13],-.45,.45)+ex(th[:,13:19],-.6,.6)+ex(th[:,19:23],-.3,.5)+ex(th[:,45:51],-.7,.7)+ex(th[:,[38,41]],-.6,.6))
        fz=(T[:,ix['LeftFoot'],2]+T[:,ix['RightFoot'],2])/2+.035;com=.45*T[:,0,2]+.35*T[:,ix['Spine2'],2]+.2*T[:,ix['Head'],2]-fz
        L+=3*(com**2).sum()+8*(jnp.maximum(jnp.abs(com)-.06,0)**2).sum()+N*20*((T[:,ix['Head'],2]-fz).mean()-.02)**2+N*20*((T[:,0,2]-fz).mean()+.02)**2
        L+=60*((ls-1)**2).sum()+600*((ls[6:8]-.97)**2).sum()+N*60*(cam_[2]-TILT)**2+20*((cam_[3:5]-1)**2).sum()+4*(cam_[5:7]**2).sum()
        # a real arm does not whip round in one picture: a flip of depth does
        L+=YAWP*(turnedJ*(1-jnp.cos(th[:,3]-yaw0J))).sum()      # while turned away, the body's turn stays near the path found above (0 for a body that faces the camera)
        dG=((G[1:]-G[:-1])**2).sum((-1,-2));L+=HEADLIM*(jnp.maximum(dG[:,ix['Head']]-.35,0)*jnp.maximum(turnedJ[1:],turnedJ[:-1])).sum()   # a head does not flip in one picture (24 degrees a picture is the limit), checked only while the body is turned away
        L+=1.2*(jnp.maximum(dG[:,np.array([ix['LeftArm'],ix['RightArm']])]-.55,0)).sum()+1.2*(jnp.maximum(dG[:,np.array([ix['LeftForeArm'],ix['RightForeArm']])]-.95,0)).sum()+.8*(jnp.maximum(dG[:,np.array([ix['LeftHand'],ix['RightHand']])]-1.3,0)).sum()
        for f in (0,1):
            C=X[:,np.array(CP[f])];v=C[1:]-C[:-1];c2=con[1:,f]*con[:-1,f];L+=cw*((v**2).sum(-1)*c2).sum()*400+cw*((C[...,1]-.014)**2*con[:,f]).sum()*60;L+=cw*(jnp.minimum(C[...,1]-.014,0)**2).sum()*60
        return L
    vg=jax.jit(jax.value_and_grad(loss));t=time.time()
    def opt(x,it,con,cw,zw):
        f=lambda v:tuple(np.asarray(q,dtype=np.float64) for q in vg(jnp.asarray(v,jnp.float32),con,cw,zw));r=minimize(lambda v:(lambda a,b:(float(a),b))(*f(v)),x,jac=True,method='L-BFGS-B',options=dict(maxiter=it,maxcor=25,maxfun=it*2));return r.x,r.fun
    x=np.concatenate([th.ravel(),cam/np.array([D,1,.1,1,1,1,1]),ls]).astype(np.float64);x,l=opt(x,900,con,0.,1.0);print(name,'first fit',round(l,2),round(time.time()-t),'s',flush=True)
    for rnd in range(2):
        th_=jnp.asarray(x[:N*NP].reshape(N,NP),jnp.float32);G,T=fk(th_,jnp.asarray(x[N*NP+7:],jnp.float32));X=np.asarray(points(G,T,jnp.asarray(x[N*NP+7:],jnp.float32)))
        for f in (0,1):
            for q,pt in enumerate(CP[f]):
                kp=gf(k2[:,pt]*sc,.8,axis=0);sp=np.linalg.norm(np.gradient(kp,axis=0),axis=1)*fps;y=X[:,pt,1]-np.percentile(X[:,pt,1],12);c=(sp<W.get('spd',.16))&(y<.035);c=median_filter(c.astype(np.float32),5);con[:,f,q]=c
        x,l=opt(x,900,con,1.,1.0);print(name,'with floor',round(l,2),round(time.time()-t),'s contact',con.mean((0,2)).round(2),flush=True)
    th=x[:N*NP].reshape(N,NP).astype(np.float32);ls=x[N*NP+7:].astype(np.float32);G,T=map(np.asarray,fk(jnp.asarray(th),jnp.asarray(ls)));X=np.asarray(points(G,T,jnp.asarray(ls)));uv=np.asarray(proj(jnp.asarray(X),jnp.asarray((x[N*NP:N*NP+7]*np.array([D,1,.1,1,1,1,1])).astype(np.float32))));e=np.linalg.norm(uv-k2,axis=-1)*sc
    print(name,'mean miss in cm:',{PT[i][1]+str(PT[i][0]):round(float(np.average(e[:,i],weights=cf[:,i]+1e-6)*100),1) for i in range(len(PT)) if PT[i][3] not in('hand','head')});print('  lengths',dict(zip(SG,ls.round(2))),'camera',(x[N*NP:N*NP+7]*[D,1,.1,1,1,1,1]).round(3))
    np.savez(f'mo/{name}.fit.npz',th=th,G=G,T=T,ls=ls,con=con,uv=uv,X=X,cam=x[N*NP:N*NP+7]*[D,1,.1,1,1,1,1],fps=fps,sc=sc,W=Wi,H=Hi)
if __name__=='__main__':
    for n in sys.argv[1:]:run(n)
