"""MOTION (lane n49), step 3. Copy of realbody/retarget.py; the film is the truth: no bigger groove, no deeper drop, hands are not lifted or pushed aside (only kept out of the body), a jump is found in any clip. Sizes from CHAR.
Film body -> the character's body (real bone lengths). Keeps the turns of the film, moves only what has to move: standing feet stay, hands stay out of head, jacket, legs and of each other,
hands that meet in the film meet. The correction is smooth, the hits of the film stay. python3 retarget.py NAME.. : mo/NAME.fit.npz -> mo/NAME.her.npz"""
import sys,os,numpy as np,jax,jax.numpy as jnp,time
from scipy.optimize import minimize
from scipy.ndimage import gaussian_filter1d as gf,median_filter
from scipy.spatial.transform import Rotation as R
import fit;from fit import *
jax.config.update('jax_enable_x64',True)   # whole numbers of 64 bits here: with 32 the solver stopped after a few steps once the hips were held hard
CH=dict(ellie=dict(sole=.086,ball=.070,rx=(.110,.118),rz=.085,leg=.062),nova=dict(sole=.086,ball=.092,rx=(.108,.122),rz=.088,leg=.078),rio=dict(sole=.0766,ball=.084,rx=(.120,.132),rz=.098,leg=.084))[CHAR];PURE=float(os.environ.get('PURE','1'));FACE=float(os.environ.get('FACE','.13'));W2D=float(os.environ.get('W2D','300'));ROOTK=float(os.environ.get('ROOTK','0'));ROOTW=float(os.environ.get('ROOTW','2000'));FYAW=float(os.environ.get('FYAW','1'));HDIR=float(os.environ.get('HDIR','0'));BODYK=float(os.environ.get('BODYK','0'));FMED=int(os.environ.get('FMED','5'))   # rounds 4 and 5 tried FYAW=.5 (less foot turn-out), HDIR=40 (hand direction from the picture), BODYK=1 (a bent arm's hand placed in trunk lengths), FMED=3: no gain in the score (85.6 against 85.4) and the judge then saw straight arms bend, so they are off
HEADK=float(os.environ.get('HEADK','0'));SPLIT=float(os.environ.get('SPLIT','.03'));SPLITV=float(os.environ.get('SPLITV','.10'))   # round 6: a foot on the floor that moves 3 cm or more at over 10 cm a second is a slide, not a stand (SPLIT=0 = old: nailed)
LOOPK=float(os.environ.get('LOOPK','0'));LOOPH=float(os.environ.get('LOOPH','1'));LOOPF=float(os.environ.get('LOOPF','1'));LOOPG=float(os.environ.get('LOOPG','1'));LOOPT=float(os.environ.get('LOOPT','1'));LOOPA=float(os.environ.get('LOOPA','1'));LOOPZ=float(os.environ.get('LOOPZ','.10'));LOOPW=float(os.environ.get('LOOPW','300'))   # round 9, the closed loop: mo/NAME.corr.npz (loop.py) holds what the QA still saw off on the filmed character; LOOPK 1 = the arm targets are moved by it, LOOPH = the hips too (0 = off, the state of round 6)
FOOTW=float(os.environ.get('FOOTW','0'))   # the page works the legs out from hips and ankles, so the leg chain need not reach the nailed foot here   # ROOTK 1 = the hips are pushed along with the nailed feet (old), 0 = the hips keep the film's path; ROOTW: how hard the hips are held on that path (old 30: the nailed feet dragged them)
ZK=float(os.environ.get('ZK','60'));KB=float(os.environ.get('KB','.70'));KX=float(os.environ.get('KX','.9'));PLACE=float(os.environ.get('PLACE','1'));XS=float(os.environ.get('XS','0'));OUT=float(os.environ.get('OUT','.03'));SOLE=CH['sole'];HEEL=np.array([0,-SOLE,-.055]);BALL=np.array([0,-SOLE,CH['ball']])
LEG=lambda ls:np.linalg.norm(P0['LeftUpLeg']-P0['LeftLeg'])*ls[6]+np.linalg.norm(P0['LeftLeg']-P0['LeftFoot'])*ls[7]
GROW={}
AMP={}      # her drop and side shift, 1 = as the film (the hoodie hides part of it, her thin legs show less)
ONE=np.ones(len(SG),np.float32)
DBG=[]
def fingers(name,N,fps):
    """how far each finger is closed, 0 open .. 1 fist, read in the picture: finger tip against its knuckle, both from the wrist (RTMW3D hand points). No snapping to "fist or open"; single wild pictures are removed by a median, nothing is blurred."""
    k=np.load(f'mo/{name}.w.npz')['k'][:N];c=np.zeros((N,10),np.float32);sp=np.zeros((N,2),np.float32);t=np.arange(N);O=np.array([float(v) for v in os.environ.get('FOPEN','1.55,1.85,1.85,1.85,1.85').split(',')]);S=np.array([float(v) for v in os.environ.get('FSPAN','.5,.75,.75,.75,.75').split(',')])
    for s in (0,1):
        h=91+21*s;w=k[:,h,:2];r=np.stack([np.linalg.norm(k[:,h+a,:2]-w,axis=1)/(np.linalg.norm(k[:,h+b,:2]-w,axis=1)+1e-6) for a,b in ((4,2),(8,5),(12,9),(16,13),(20,17))],1);ok=k[:,h:h+21,3].mean(1)>.4
        if ok.sum()>3:r=np.stack([np.interp(t,t[ok],r[ok,f]) for f in range(5)],1)
        c[:,s*5:s*5+5]=np.clip((O-median_filter(r,(FMED,1)))/S,0,1)
    return c,sp
def run(name):
    d=np.load(f'mo/{name}.fit.npz');thf=d['th'].copy();N=len(thf);fps=float(d['fps']);Gf,Tf,ls,con=d['G'],d['T'],d['ls'],d['con'];g_=GROW.get(name,1.)
    if g_!=1.:                                                         # the groove a little bigger round its own middle: hips, waist, chest, head
        lo_=gf(thf[:,4:19],1.6*fps,axis=0,mode='nearest');thf[:,4:19]=lo_+(thf[:,4:19]-lo_)*g_;Gf,Tf=map(np.asarray,fk(jnp.asarray(thf),jnp.asarray(ls)));Gf=Gf.copy();Gf[:,[16,19]]=d['G'][:,[16,19]]
    L0=LEG(ONE);k=L0/LEG(ls)
    foot=[ix['LeftFoot'],ix['RightFoot']];zc=np.median(Tf[:,foot,2]);xc=np.median(Tf[:,foot,0])
    mv=lambda P:np.stack([(P[...,0]-xc)*k,(P[...,1]-SOLE)*k+SOLE,(P[...,2]-zc)*k],-1)
    root=mv(Tf[:,0]);st_=np.percentile(root[:,1],88);amp=AMP.get(name,1.0);root[:,1]=np.where(root[:,1]<st_,st_-(st_-root[:,1])*amp,root[:,1]);xm=gf(root[:,0],1.2*fps,mode='nearest');root[:,0]=xm+(root[:,0]-xm)*(1+(amp-1)*.6);fa=mv(Tf[:,foot])                               # hips and ankles in her size
    rf=Gf[:,foot].copy();on=con>.5
    # somebody who does not jump always has one foot on the floor: when the tracker lost both, the lower and slower one carries (it may turn on its ball)
    sol=np.minimum((fa+np.einsum('nfij,j->nfi',rf,HEEL))[...,1],(fa+np.einsum('nfij,j->nfi',rf,BALL))[...,1]);bl0=fa+np.einsum('nfij,j->nfi',rf,BALL);sp0=np.linalg.norm(np.gradient(gf(bl0,1,axis=0),axis=0)[...,[0,2]],axis=-1)*fps;score=gf(sol*4+sp0*.12,1.5,axis=0)
    for i in range(N):
        if not on[i].any() and sol[i].min()<.028:on[i,int(np.argmin(score[i])),1]=True
    # standing feet: flat on the floor, one place, one direction for the whole time they stand
    yaw=np.unwrap(np.arctan2(rf[:,:,0,2],rf[:,:,2,2]),axis=0);yaw0=yaw.copy();yaw=gf(median_filter(yaw,(5,1)),1.6*fps/24,axis=0);dy_=yaw-thf[:,3:4];yaw=yaw-(dy_-np.round(dy_/(2*np.pi))*2*np.pi)*(1-FYAW);   # (whole turns between foot and hips are not a turn-out)
    kt_=np.load(f'mo/{name}.w.npz')['k'][:N];tp_=np.stack([median_filter((kt_[:,17+3*f_,:2]+kt_[:,18+3*f_,:2])/2,(5,1)) for f_ in (0,1)],1)*float(d['sc'])*k   # the toes in the picture, in her metres
    glide=np.zeros((N,2),bool);flat=np.zeros((N,2),bool);A=fa.copy();RF=rf.copy();C=np.zeros((N,2));tc=np.zeros((N,2),bool);segs=[]
    for f in (0,1):
        h,t=[median_filter(on[:,f,q].astype(int),3).astype(bool) for q in (0,1)]
        # only the toe stands: the foot turns round the ball
        fl=h&t;an=h|t;i=0
        while i<N:
            if not an[i]:i+=1;continue
            j=i
            while j<N and an[j]:j+=1
            if j-i>=3:
                cuts=[]                                                # round 6: a foot that stays on the floor but MOVES along it (a slide, a glide, a dragged step) is not one stand. Before, the whole time was nailed to its middle place: slides were lost and the stance in depth with them
                if SPLIT>0:
                    b_=median_filter(bl0[i:j,f][:,[0,2]],(5,1));sp_=np.linalg.norm(np.gradient(b_,axis=0),axis=1)*fps if j-i>1 else np.zeros(j-i);m_=sp_>SPLITV;a_=0
                    while a_<j-i:
                        if not m_[a_]:a_+=1;continue
                        e_=a_
                        while e_<j-i and m_[e_]:e_+=1
                        d3=np.linalg.norm(b_[min(e_,j-i-1)]-b_[max(a_-1,0)]);d2=np.linalg.norm(tp_[min(i+e_,N-1),f]-tp_[max(i+a_-1,0),f])   # the toes must also move in the PICTURE (3 cm and a quarter of the way at least: a move in depth shows small). A heel swivel moved the fitted foot by 8 cm where the film's toes stay: that is no slide
                        if d3>=SPLIT and d2>=max(SPLIT,.25*d3):cuts.append((i+a_,i+e_))   # (thresholds set on the six test clips: a heel swivel with toes moving 1 to 2.5 cm stays nailed, a foot whose toes move 3 cm or more slides)
                        a_=e_
                p_=i
                for a_,e_ in cuts+[(j,j)]:
                    if a_-p_>=3:segs.append((f,p_,a_))
                    glide[a_:e_,f]=True;p_=e_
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
            a,b=max(i-1,0),min(j,N-1);ds=np.linalg.norm((A[b,f]-A[a,f])[[0,2]]);tr=np.linalg.norm(np.diff(A[a:b+1,f][:,[0,2]],axis=0),axis=1).sum();h=min(.024 if name=='E2' else .042,.010+.24*max(ds,tr*.6)) if tr>.012 else 0;u=(np.arange(a,b+1)-a)/max(1,b-a);bp=h*np.minimum(1,np.minimum(u,1-u)*3.4)**.8
            if (i==0 or j==N) and tr<.03:bp*=0
            if glide[i:j,f].mean()>.5:bp*=0                            # it slides on the floor in the film: it is not lifted here
            sole=np.minimum((A[a:b+1,f]+RF[a:b+1,f]@HEEL)[:,1],(A[a:b+1,f]+RF[a:b+1,f]@BALL)[:,1]);A[a:b+1,f,1]+=np.maximum(0,bp-np.maximum(sole,0));i=j
    # only a jump leaves the floor: in all other pictures the lower foot stands
    raw=np.minimum((fa+np.einsum('nfij,j->nfi',rf,HEEL))[...,1],(fa+np.einsum('nfij,j->nfi',rf,BALL))[...,1]);sole=np.minimum((A+np.einsum('nfij,j->nfi',RF,HEEL))[...,1],(A+np.einsum('nfij,j->nfi',RF,BALL))[...,1]);jump=median_filter(np.clip((raw.min(1)-.028)/.02,0,1),3);need=np.maximum(sole.min(1),0)*(1-jump);w2=1/(1+np.exp((sole-sole.min(1,keepdims=True)-.012)*300));A[...,1]-=need[:,None]*w2
    low=np.minimum((A+np.einsum('nfij,j->nfi',RF,HEEL))[...,1],(A+np.einsum('nfij,j->nfi',RF,BALL))[...,1]);A[...,1]-=np.minimum(low,0)
    root=root+gf(dl.mean(1),3,axis=0)*[1,.5,1]*ROOTK
    if LOOPK>0 and LOOPH>0 and os.path.exists(f'mo/{name}.corr.npz'):
        ch_=np.load(f'mo/{name}.corr.npz')['hip'][:N];root[:len(ch_),0]+=LOOPK*LOOPH*ch_[:,0];root[:len(ch_),1]-=LOOPK*LOOPH*ch_[:,1]/np.cos(float(d['cam'][2]))
    AJ,RFJ,rootJ,GJ=[jnp.asarray(a,jnp.float64) for a in (A,RF,root,Gf)];wr=[ix['LeftHand'],ix['RightHand']];dw=np.linalg.norm(Tf[:,wr[0]]-Tf[:,wr[1]],axis=1);near=np.clip((.17-dw)/.08,0,1);near=gf(near,1.5);vw=jnp.asarray((Tf[:,wr[0]]-Tf[:,wr[1]])*1.0,jnp.float64);nearJ=jnp.asarray(near,jnp.float64)
    # hands that are up in the film are as high beside her head as there: her neck is longer, so they come up a little
    thf[:,0:3]=root;G0,T0=map(np.asarray,fk(jnp.asarray(thf),jnp.asarray(ONE)));WT=T0[:,wr].copy();ET=T0[:,[8,12]].copy();SH=T0[:,[7,11]];up=np.clip((WT[...,1]-SH[...,1]+.06)/.14,0,1);up=gf(up*up*(3-2*up),1.2,axis=0);WT[...,1]+=.052*up*(1-PURE);ET[...,1]+=.040*up*(1-PURE);
    # beside the face, not in front of it: a fist at head height keeps a hand's width from the cheek
    hc_=T0[:,5]+np.einsum('nij,j->ni',G0[:,5],np.array([0,.06,0]));lx=G0[:,3,:,0]*np.array([1,0,1]);lx/=np.linalg.norm(lx,axis=1,keepdims=True)+1e-6
    for s_ in (0,1):
        sd=1 if s_==0 else -1;p=WT[:,s_]-hc_;x_=(p*lx).sum(1)*sd;hy_=np.clip((p[:,1]+.17)/.08,0,1);wd=.190;tx=np.where(x_<wd,wd-(wd-x_)*.12,x_);mv_=gf((tx-x_)*hy_*np.clip((x_+.16)/.10,0,1),1.0)*(1-PURE);WT[:,s_]+=lx*(mv_*sd)[:,None];ET[:,s_]+=lx*(mv_*sd*.55)[:,None]
        # an arm that crosses to the other side does it under the chin, not over the mouth
        cr=np.clip(((.20 if name=='E1' else .09)-x_)/.09,0,1)*np.clip((p*G0[:,3,:,2]).sum(1)/.05,0,1);tipy=p[:,1]+np.maximum(0,np.einsum('nij,j->ni',Gf[:,9+4*s_],P0[('Left','Right')[s_]+'HandMiddle3']-P0[('Left','Right')[s_]+'Hand'])[:,1]);dn=gf(cr*np.clip(tipy+.150,0,.17),1.4)*(1-PURE);WT[:,s_,1]-=dn;ET[:,s_,1]-=dn*.5
    HD=np.zeros((N,2));HY=np.zeros((N,2));HEADW=np.zeros((N,2));HT=np.zeros((N,2))
    if HEADK>0:                                                        # round 7: a hand that is up beside the head sits as high BETWEEN SHOULDER AND NOSE as in the film. With the same arm shape the character's fists sat at the top of the head where the film's are at the eyes (its trunk and neck are shorter against its arms). Only the height of the wrist moves; the elbow keeps the film's place, so straight arms stay straight
        kw_=np.load(f'mo/{name}.w.npz')['k'][:N];sc0=float(d['sc']);p0_=float(d['cam'][2]);sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
        for s_ in (0,1):
            nz=T0[:,5]+np.einsum('nij,j->ni',G0[:,5],np.array(CP_['nose']))-T0[:,7+4*s_];wv=T0[:,9+4*s_]-T0[:,7+4*s_];cy=lambda v:np.cos(p0_)*v[:,1]-np.sin(p0_)*v[:,2];spc=cy(nz);spf=(kw_[:,5+s_,1]-kw_[:,0,1])*sc0;phi=(kw_[:,5+s_,1]-kw_[:,9+s_,1])*sc0/np.maximum(spf,.05)
            w_=sm((phi+.1)/.25)*(1-sm((phi-1.25)/.35))*HEADK*np.clip((np.minimum(kw_[:,0,3],kw_[:,9+s_,3])-.3)/.4,0,1);HD[:,s_]=w_*(phi*spc-cy(wv));HY[:,s_]=cy(wv);HEADW[:,s_]=w_;HT[:,s_]=phi*spc;WT[:,s_,1]+=HD[:,s_]/np.cos(p0_)
    WT=jnp.asarray(WT-T0[:,3:4],jnp.float64);ET=jnp.asarray(ET-T0[:,3:4],jnp.float64);upJ=jnp.asarray(up,jnp.float64)
    # IK in the picture: elbow and wrist lie, seen from the film's camera, where the film's lie from the shoulder, in arm lengths (the character keeps its own arm length)
    kw=np.load(f'mo/{name}.w.npz')['k'][:N];sc_=float(d['sc']);pit=float(d['cam'][2]);cpi,spi=np.cos(pit),np.sin(pit);ln=lambda n:np.linalg.norm(P0[n]-P0[RS[n]['par']]);ZT=[];ZW=[];TW=[];CW=[];EW_=[];HV=[];HC=[]
    for s_,S in ((0,'Left'),(1,'Right')):
        u,f_=ln(S+'ForeArm'),ln(S+'Hand');lu=ls[sg['ua']];la=(u*ls[sg['ua']]+f_*ls[sg['fa']])/(u+f_);sh_,el_,wr_=5+s_,7+s_,9+s_
        rr=np.linalg.norm((kw[:,wr_,:2]-kw[:,sh_,:2])*sc_,axis=1)/((u+f_)*la);bk=np.clip((rr-.72)/.22,0,1);bk=bk*bk*(3-2*bk);kb=1/float(ls[sg['torso']]);ks=(kb+(1/la-kb)*bk)*BODYK+(1-BODYK)/la
        TW.append(np.stack([(kw[:,el_,:2]-kw[:,sh_,:2])*[1,-1]*sc_/lu,(kw[:,wr_,:2]-kw[:,sh_,:2])*[1,-1]*sc_*np.stack([ks*XS+(1-XS)/la,ks],1)],1));mx_=(kw[:,5,0]+kw[:,6,0])/2;hx_=(T0[:,7+4*s_,0]-(T0[:,7,0]+T0[:,11,0])/2);pl_=(kw[:,wr_,0]-mx_)*sc_*(KX-(KX-KB)*gf(((np.arange(N)/fps>8.95)&(np.arange(N)/fps<13.3)).astype(float),3))-hx_;TW[-1][:,1,0]=TW[-1][:,1,0]*(1-(1-bk)*PLACE)+pl_*(1-bk)*PLACE;pe_=(kw[:,el_,0]-mx_)*sc_*KX-hx_;TW[-1][:,0,0]=TW[-1][:,0,0]*(1-(1-bk)*PLACE)+pe_*(1-bk)*PLACE;ZT.append(np.stack([(Tf[:,8+4*s_,2]-Tf[:,7+4*s_,2])/lu,(Tf[:,9+4*s_,2]-Tf[:,7+4*s_,2])/la],1));ZW.append(1-bk);hang_=np.clip((-TW[-1][:,1,1]/(u+f_)-.55)/.25,0,1)[:,None];TW[-1][:,0,0:1]+=(1 if s_==0 else -1)*OUT*.5*hang_;TW[-1][:,1,0:1]+=(1 if s_==0 else -1)*OUT*hang_
        if HEADK>0:TW[-1][:,1,1]=TW[-1][:,1,1]*(1-HEADW[:,s_])+HEADW[:,s_]*HT[:,s_]
        EW_.append(1-.75*(1-bk)*BODYK)
        hv=(kw[:,91+21*s_+9,:2]-kw[:,wr_,:2])*[1,-1];HV.append(hv/(np.linalg.norm(hv,axis=1,keepdims=True)+1e-6));HC.append(np.clip((np.minimum(kw[:,91+21*s_+9,3],kw[:,wr_,3])-.35)/.3,0,1)*np.clip(np.linalg.norm(hv,axis=1)*sc_/.035-.6,0,1));CW.append(np.stack([np.clip((np.minimum(kw[:,el_,3],kw[:,sh_,3])-.3)/.4,0,1),np.clip((np.minimum(kw[:,wr_,3],kw[:,sh_,3])-.3)/.4,0,1)],1))
    if LOOPK>0 and os.path.exists(f'mo/{name}.corr.npz'):
        cr_=np.load(f'mo/{name}.corr.npz')['arm'][:N]
        for s_ in (0,1):TW[s_][:len(cr_)]+=LOOPK*cr_[:,s_]*[1,-1]
    ZT=jnp.asarray(np.stack(ZT,1),jnp.float64);ZW=jnp.asarray(np.stack(ZW,1),jnp.float64);TW=jnp.asarray(np.stack(TW,1),jnp.float64);CW=jnp.asarray(np.stack(CW,1),jnp.float64);EW_=jnp.asarray(np.stack(EW_,1),jnp.float64);HV=jnp.asarray(np.stack(HV,1),jnp.float64);HC=jnp.asarray(np.stack(HC,1),jnp.float64);HO=[jnp.asarray(P0[S+'HandMiddle1']-P0[S+'Hand'],jnp.float64) for S in ('Left','Right')];cpl=lambda v:jnp.stack([v[...,0],cpi*v[...,1]-spi*v[...,2]],-1)
    HCJ=None;NOSE=jnp.asarray(CP_['nose'],jnp.float64)
    if LOOPK>0 and LOOPT>0 and os.path.exists(f'mo/{name}.corr.npz') and 'head' in np.load(f'mo/{name}.corr.npz'):
        c_=np.load(f'mo/{name}.corr.npz');n_=min(N,len(c_['head']));hc_=np.zeros((N,2));cc_=np.zeros((N,2));hc_[:n_]=c_['head'][:n_]*LOOPK*LOOPT*[1,-1];cc_[:n_]=c_['chest'][:n_]*LOOPK*LOOPT*[1,-1];cp0=lambda v:np.stack([v[...,0],cpi*v[...,1]-spi*v[...,2]],-1)
        n0=T0[:,5]+np.einsum('nij,j->ni',G0[:,5],np.array(CP_['nose']))-(T0[:,7]+T0[:,11])/2;s0=(T0[:,7]+T0[:,11])/2-(T0[:,14]+T0[:,17])/2;on_=lambda c:np.clip(np.linalg.norm(c,axis=1)/.004,0,1)
        HCJ=[jnp.asarray(a_,jnp.float64) for a_ in (cp0(n0)+hc_,cp0(s0)+cc_,on_(hc_),on_(cc_))]
    x0=thf.astype(np.float64);thJ=jnp.asarray(thf);W=np.ones(20)*1.;W[[7,8,11,12]]=1.2;W[[9,13]]=.8;W[[16,19]]=0;W[[14,15,17,18]]=.25;W=jnp.asarray(W,jnp.float64)
    h_=lambda S,n:jnp.asarray((P0[S+n]-P0[S+'Hand']),jnp.float64)
    T0J=jnp.asarray(T0,jnp.float64);hd0=T0J[:,5]+jnp.einsum('nij,j->ni',GJ[:,5],jnp.array([0,.078,.004]))   # head and trunk as the film has them: a hand near the face moves the arm, never the head
    def loss(x):
        th=x.reshape(N,NP);G,T=fk(th,jnp.asarray(ONE));E=((G-GJ)**2).sum((-1,-2));L=(E*W).sum();L+=ROOTW*((T[:,0]-rootJ)**2*jnp.array([1,2.,1])).sum()
        for f in (0,1):L+=FOOTW*((T[:,foot[f]]-AJ[:,f])**2).sum()+3*((G[:,foot[f]]-RFJ[:,f])**2).sum()
        L+=420*(((T[:,jnp.array(wr)]-T[:,3:4]-WT)**2).sum(-1)*upJ).sum()+260*(((T[:,jnp.array([8,12])]-T[:,3:4]-ET)**2).sum(-1)*upJ).sum()
        for s_ in (0,1):
            b_=7+4*s_;hd_=cpl(jnp.einsum('nij,j->ni',G[:,b_+2],HO[s_]));hd_=hd_/jnp.sqrt((hd_**2).sum(-1,keepdims=True)+1e-4);L+=HDIR*(((hd_-HV[:,s_])**2).sum(-1)*HC[:,s_]).sum()*.01   # the hand points in the picture where the film's points (fingers up, sideways, down)
            L+=W2D*(((cpl(T[:,b_+1]-T[:,b_])-TW[:,s_,0])**2).sum(-1)*CW[:,s_,0]*EW_[:,s_]).sum()*.7+W2D*(((cpl(T[:,b_+2]-T[:,b_])-TW[:,s_,1])**2).sum(-1)*CW[:,s_,1]).sum()
        for s_ in (0,1):
            b_=7+4*s_;L+=ZK*((((T[:,b_+1,2]-T[:,b_,2])-ZT[:,s_,0])**2+((T[:,b_+2,2]-T[:,b_,2])-ZT[:,s_,1])**2)*ZW[:,s_]).sum()
        if HCJ is not None:                                               # round 9: nose from the middle of the shoulders and shoulders from the hips lie in the picture where the QA read the film's
            nz_=T[:,5]+jnp.einsum('nij,j->ni',G[:,5],NOSE)-(T[:,7]+T[:,11])/2;cs_=(T[:,7]+T[:,11])/2-(T[:,14]+T[:,17])/2;L+=LOOPW*(((cpl(nz_)-HCJ[0])**2).sum(-1)*HCJ[2]).sum()+LOOPW*(((cpl(cs_)-HCJ[1])**2).sum(-1)*HCJ[3]).sum()
        e=th-thJ;L+=.8*((e[2:]-2*e[1:-1]+e[:-2])**2).sum()*4+.2*((e[1:]-e[:-1])**2).sum()
        hd=T[:,5]+jnp.einsum('nij,j->ni',G[:,5],jnp.array([0,.078,.004]));col=0.
        for s,S in ((0,'Left'),(1,'Right')):
            b=7+4*s;sh,el,wrp,GH=T[:,b],T[:,b+1],T[:,b+2],G[:,b+2];pts=[(wrp,.025),(wrp+jnp.einsum('nij,j->ni',GH,h_(S,'HandMiddle1')),.027),(wrp+jnp.einsum('nij,j->ni',GH,h_(S,'HandMiddle3')*.95),.018),(wrp+jnp.einsum('nij,j->ni',GH,h_(S,'HandThumb3')),.014),((el+wrp)/2,.038),(el,.052)]
            for i,(p,r) in enumerate(pts):
                if i<5:q=jnp.einsum('nji,nj->ni',GJ[:,5],p-hd0);rz_=jnp.where(q[:,2]>0,.42 if PURE<.5 else FACE,.112)+r;rx_=jnp.where(q[:,2]>0,.120,.100)+r;u=jnp.sqrt((q[:,0]/rx_)**2+(q[:,1]/(.112+r))**2+(q[:,2]/rz_)**2+1e-6);col+=(jnp.maximum(1-u,0)**2+.12*jnp.maximum(1-u,0)).sum()*.12
                # jacket: an oval along the back, from hips to shoulders
                a,b2=T0J[:,0],T0J[:,4];k_=jnp.clip(((p-a)*(b2-a)).sum(-1)/((b2-a)**2).sum(-1),-.35,.92);c_=a+(b2-a)*k_[:,None];m=jnp.where(k_[:,None,None]>.35,GJ[:,2],GJ[:,0]);q=jnp.einsum('nji,nj->ni',m,p-c_);rx=jnp.where(k_>.15,CH['rx'][0],CH['rx'][1])+r*(1. if i<5 else .55);rz=CH['rz']+r;u=jnp.sqrt((q[:,0]/rx)**2+(q[:,2]/rz)**2+1e-6);inside=jax.nn.sigmoid((k_+.34)*60)*jax.nn.sigmoid((.90-k_)*60);col+=(jnp.maximum(1-u,0)**2*inside).sum()*.012
                if i<4:                                                    # legs
                    for g in (14,17):
                        a,b2=T[:,g],T[:,g+1];k_=jnp.clip(((p-a)*(b2-a)).sum(-1)/((b2-a)**2).sum(-1),0,1);d_=jnp.sqrt(((p-a-(b2-a)*k_[:,None])**2).sum(-1)+1e-8);col+=(jnp.maximum(CH['leg']+r-d_,0)**2).sum()*1.
        L+=col*3e3
        D=T[:,wr[0]]-T[:,wr[1]];L+=120*(nearJ[:,None]*(D-vw)**2).sum();m1=T[:,wr[0]]+jnp.einsum('nij,j->ni',G[:,wr[0]],h_('Left','HandMiddle1'));m2=T[:,wr[1]]+jnp.einsum('nij,j->ni',G[:,wr[1]],h_('Right','HandMiddle1'));L+=800*(jnp.maximum(.055-jnp.sqrt(((m1-m2)**2).sum(-1)+1e-8),0)**2).sum()
        ex=lambda v,lo,hi:(jnp.maximum(lo-v,0)**2+jnp.maximum(v-hi,0)**2).sum();L+=20*(ex(th[:,29],.03,2.5)+ex(th[:,31],.03,2.5)+ex(th[:,43:45],.06,2.3)+ex(th[:,33:37],-1.1,1.1))
        return L
    vg=jax.jit(jax.value_and_grad(loss));t0=time.time();r=minimize(lambda v:(lambda a:(float(a[0]),np.asarray(a[1],np.float64)))(vg(jnp.asarray(v,jnp.float64))),x0.ravel(),jac=True,method='L-BFGS-B',options=dict(maxiter=700,maxcor=20))
    th=jnp.asarray(r.x.reshape(N,NP),jnp.float64);G,T=map(np.asarray,fk(th,jnp.asarray(ONE)));af=np.degrees(np.arccos(np.clip((np.einsum('nkij,nkij->nk',G,Gf)-1)/2,-1,1))).mean(0)
    pen=0
    for s_,S in ((0,'Left'),(1,'Right')):
        for nm_,r_ in (('Hand',.0),('HandMiddle1',.0),('HandMiddle3',.0)):
            p=T[:,9+4*s_]+np.einsum('nij,j->ni',G[:,9+4*s_],P0[S+nm_]-P0[S+'Hand']);q=np.einsum('nji,nj->ni',G[:,5],p-T[:,5]-np.einsum('nij,j->ni',G[:,5],np.array([0,.078,.004])));pen=max(pen,(1-np.sqrt((q*q/np.array([.098,.118,.105])**2).sum(-1))).max())
    print(name,str(r.message)[:40],'hand inside head, worst:',round(float(pen),2),'cost',round(r.fun,2),'steps',r.nit,round(time.time()-t0),'s | mean turn away from the film, deg:',{J[i]:round(float(af[i]),1) for i in (0,3,5,7,8,9,11,12,13)},'| stands L/R',kn.mean(0).round(2),'| pictures sliding on the floor L/R',glide.sum(0),flush=True)
    CR=np.load(f'mo/{name}.corr.npz') if LOOPK>0 and os.path.exists(f'mo/{name}.corr.npz') else None
    if CR is not None and LOOPA>0 and 'ank' in CR:                     # round 9: the stance. A foot that stands is moved as a whole stand (it stays nailed): sideways, and in depth by how much higher or lower it reads in the picture (the camera looks down); a foot in the air is moved picture by picture
        ca_=CR['ank'][:N]*LOOPK*LOOPA;n_=len(ca_);pt_=float(d['cam'][2]);t_=np.arange(n_)
        for f in (0,1):
            dx=ca_[:,f,0];dyp=-ca_[:,f,1];air=np.stack([dx,dyp/np.cos(pt_),0*dx],1);std=np.zeros((n_,3));q=kn[:n_,f]
            for f2,i,j in segs:
                if f2==f and i<n_:std[i:j]=[np.median(dx[i:j]),0,np.clip(-np.median(dyp[i:j])/max(np.sin(pt_),.12),-LOOPZ,LOOPZ)]
            if q.any():
                for c in range(3):std[~q,c]=np.interp(t_[~q],t_[q],std[q,c])
            st_=gf(q.astype(float),1.)[:,None];A[:n_,f]+=std*st_+air*(1-st_)
        low=np.minimum((A+np.einsum('nfij,j->nfi',RF,HEEL))[...,1],(A+np.einsum('nfij,j->nfi',RF,BALL))[...,1]);A[...,1]-=np.minimum(low,0)
    if CR is not None and LOOPF>0 and 'foot' in CR:                    # round 9: heel and toe as high above the floor as the film's read (same tracker, same camera); never under the floor
        cf_=CR['foot'][:N]*LOOPK*LOOPF;n_=len(cf_);a_=np.clip((cf_[...,0]-cf_[...,1])/(.055+CH['ball']),-.6,.6)
        for f in (0,1):
            b0=RF[:n_,f]@BALL;RF[:n_,f]=RF[:n_,f]@R.from_rotvec(np.stack([a_[:,f],0*a_[:,f],0*a_[:,f]],1)).as_matrix();st_=gf(kn[:n_,f].astype(float),1.)[:,None]   # a foot that stands keeps its ball where it is nailed: only the heel may come up; a foot in the air is moved whole
            A[:n_,f]+=(b0-RF[:n_,f]@BALL)*st_;A[:n_,f,1]+=cf_[:,f].mean(-1)*(1-st_[:,0])
        low=np.minimum((A+np.einsum('nfij,j->nfi',RF,HEEL))[...,1],(A+np.einsum('nfij,j->nfi',RF,BALL))[...,1]);A[...,1]-=np.minimum(low,0)
    # toe bend: ball on the floor and heel up
    pitch=np.arcsin(np.clip(-RF[...,1,2]*1.0,-1,1));up=(A+np.einsum('nfij,j->nfi',RF,HEEL))[...,1]-(A+np.einsum('nfij,j->nfi',RF,BALL))[...,1];bl=(A+np.einsum('nfij,j->nfi',RF,BALL))[...,1];toe=np.clip(np.arcsin(np.clip(up/.147,0,.8)),0,.8)*np.clip(1-bl/.05,0,1)
    cu,sp=fingers(name,N,fps);F=np.load(f'mo/{name}.face.npz',allow_pickle=True);nm=list(F['names']);B=F['B'][:N];t=np.arange(N);g=lambda *n:np.mean([np.interp(t,t[~np.isnan(B[:,0])],B[~np.isnan(B[:,0]),nm.index(q)]) for q in n],0)
    if CR is not None and LOOPG>0 and 'hand' in CR:
        ch_=CR['hand'][:N]*LOOPK*LOOPG
        for s_ in (0,1):cu[:len(ch_),s_*5+1:s_*5+5]-=ch_[:,s_]/.75;cu[:len(ch_),s_*5]-=ch_[:,s_].mean(1)/.5
        cu=np.clip(cu,0,1)
    face=np.stack([gf(g('mouthSmileLeft','mouthSmileRight'),1.5),gf(g('browInnerUp','browOuterUpLeft','browOuterUpRight'),1.5),g('eyeBlinkLeft','eyeBlinkRight'),gf(g('jawOpen'),1)],1)
    np.savez(f'mo/{name}.her.npz',G=G,root=T[:,0],ank=A,rf=RF,toe=toe,curl=cu,spread=sp,face=face,stand=kn,fps=fps)
if __name__=='__main__':
    for n in sys.argv[1:]:run(n)
