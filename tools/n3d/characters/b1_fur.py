# Bobo's fur: colour of every point + thousands of small soft hair cards that lie like short plush, run inside b1_model.py
C255=lambda *c:np.array(c)/255.
VIO,BLU,LBL,MIN,PLUM=C255(103,88,186),C255(82,102,206),C255(118,178,212),C255(150,222,192),C255(138,66,122)
lp=lambda a,b,t:a*(1-t[:,None])+b*t[:,None]
def furcol(p,kind,tt=None,inn=None):
    n=len(p); q=sym(p); c=np.tile(VIO,(n,1))
    if kind=='head':
        front=np.exp(-((q[:,0]/.085)**2+((p[:,2]-1.03)/.13)**2))*ss(-.02,-.12,p[:,1]) if False else np.exp(-((q[:,0]/.090)**2+((p[:,2]-1.03)/.14)**2))*(1-ss(-.10,-.02,p[:,1])); c=lp(c,BLU,np.clip(front*1.1,0,1)); mz=np.exp(-((q[:,0]/.075)**2+((p[:,2]-.952)/.040)**2))*(1-ss(-.13,-.06,p[:,1])); c=lp(c,LBL,np.clip(mz*1.15,0,1)); mm=np.exp(-((q[:,0]/.050)**2+((p[:,2]-.965)/.018)**2))*(1-ss(-.14,-.08,p[:,1])); c=lp(c,MIN*.98,np.clip(mm*.75,0,1)); ch=np.exp(-((q[:,0]/.09)**2+((p[:,2]-.885)/.03)**2))*(1-ss(-.10,-.02,p[:,1])); c=lp(c,LBL,ch*.6)
    elif kind=='ear': c=lp(c,MIN,ss(.52,.86,tt)); c=lp(c,PLUM,np.clip(inn,0,1)**2*(1-ss(.45,.75,tt))*.75)
    else:
        be=np.exp(-((q[:,0]/.085)**2+((p[:,2]-.52)/.13)**2))*(1-ss(-.06,.0,p[:,1])); c=lp(c,BLU,np.clip(be,0,1)); s=(q-J['LeftForeArm'])@fd; arm=(q[:,0]>.18)&(q[:,2]>.45); c=lp(c,MIN,ss(.050,.135,s)*arm); lg=(1-ss(.30,.40,p[:,2]))*(~arm); c=lp(c,LBL*.96,lg*.85)
    return np.clip(c,0,1)
aoc=lambda n:OUT[n]['ao'][:,None]**V(1.1,1.05,.85)
OUT['head']['col']=furcol(OUT['head']['v'],'head')*aoc('head'); HCOL=OUT['head']['col'].copy(); k=OUT['head']['bag']>0; OUT['head']['col'][k]=C255(66,18,30); OUT['head']['col'][:NC*2]=C255(40,8,16)
lipk=np.arange(len(H0c)); rr0=(lipk>=NC*3)&(lipk<NC*5); OUT['head']['col'][rr0]=C255(62,26,54)
for s in 'LR': OUT['ear'+s]['col']=furcol(OUT['ear'+s]['v'],'ear',OUT['ear'+s]['tt'],OUT['ear'+s]['inn'])*aoc('ear'+s)
OUT['body']['col']=furcol(bv,'body')*aoc('body')
for s,sg in(('Left',1),('Right',-1)):
    for n in('lidU','lidD'): p=OUT[n+s[0]]; d_,i_=cKDTree(H0c[NC*7:c0]).query(EYE[s]+unit(p['v']-EYE[s])*(EYER+.016),k=4); c=OUT['head']['col'][NC*7:c0][i_].mean(1)*.96; p['col']=lp(c,C255(34,22,54),ss(.86,.99,p['rim'])*(1. if n=='lidU' else .30))
# simple flat UVs for the furry skin (a repeating strand picture): around x along
def limbuv(v,f,kind):
    if kind=='head': d=unit(v-HC); a=np.arctan2(d@eV,d@eU)/(2*np.pi); r=np.arccos(np.clip(d@dM,-1,1))*RR; U=np.stack([a*8,r*9],1); per=8
    else:
        a=np.arctan2(v[:,0],-v[:,1])/(2*np.pi); U=np.stack([a*7,-v[:,2]*9],1); per=7; q_=sym(v); arm_=(q_[:,0]>.150)&(q_[:,2]>.45); r_=q_-J['LeftForeArm']; ua=np.arctan2(r_@fy,r_@up_)/(2*np.pi); hx=(q_-J['LeftHand'])@fd; flat_=np.where((r_@up_)>0,r_@fy,-(r_@fy)+.5)
        U[arm_]=np.where((hx>.01)[:,None],np.stack([flat_*9,-(r_@fd)*9],1),np.stack([ua*3,-(r_@fd)*9],1))[arm_]; pera=3
    o=[]
    for q in f:
        u=U[list(q)].copy(); 
        pp_=per
        if kind!='head':
            nh=sum(arm_[i] for i in q)
            if 0<nh<len(q): u=np.stack([v[list(q),0]*9,-v[list(q),2]*9],1)
            elif nh and any(hx[i]>.01 for i in q): u=np.stack([(r_[list(q)]@fy)*9,-(r_[list(q)]@fd)*9],1); pp_=99
            elif nh: pp_=pera
        if u[:,0].max()-u[:,0].min()>pp_/2: u[u[:,0]<0,0]+=pp_
        o.append(u)
    return np.vstack(o)
OUT['head']['uv']=limbuv(H0c,OUT['head']['f'],'head'); OUT['body']['uv']=limbuv(bv,OUT['body']['f'],'body')
for s in 'LR': OUT['ear'+s]['uv']=OUT['ear'+s]['uv']*V(3,9)
for n in('lidUL','lidUR','lidDL','lidDR'): p=OUT[n]; c_=EYE['Left' if n[-1]=='L' else 'Right']; b_=p['v']+p['sh']['eyeBlink'+('Left' if n[-1]=='L' else 'Right')]-c_; an_=np.arctan2(b_[:,2],-b_[:,1]); p['uv']=np.vstack([np.stack([b_[list(q),0]*9,-an_[list(q)]*EYER*9],1) for q in p['f']])
# ---- cards
fr=np.random.default_rng(77); CARDS={}
def flow(p,kind,tt=None):
    if kind=='head': d=unit(p-HC); r=d-(d@dM)[:,None]*dM; w=unit(r)+V(0,.0,-.35); up=ss(1.10,1.20,p[:,2])[:,None]; return unit(w*(1-up)+up*(unit(r)*.8+V(0,.5,.0)))
    q=sym(p); s=np.sign(p[:,0]); arm=((q[:,0]>.155)&(q[:,2]>.45))[:,None]; return np.where(arm,np.stack([s*fd[0],np.full(len(p),fd[1]),np.full(len(p),fd[2])],1),V(0,0,-1.))
bign=np.random.default_rng(3)
def clump(p,f):          # soft patches of lighter and darker fur
    a=np.zeros(len(p))
    for k in range(9): d=unit(bign.normal(size=3)); a+=np.sin(p@d*f*bign.uniform(.7,1.4)+bign.uniform(0,6))
    return a/4.5
def scatter(v,f,col,num,kind,skip,name,ln,wd,W_=None,sh=None,tt=None,lean=.36,dirs=None,sink=.0025,short=None,out=None):
    T=np.array([(q[0],q[i],q[i+1]) for q in f for i in range(1,len(q)-1)]); a,b,c=v[T[:,0]],v[T[:,1]],v[T[:,2]]; cr=np.cross(b-a,c-a); ar=np.linalg.norm(cr,axis=1)/2; cen=(a+b+c)/3; ar=np.where(skip(cen),0,ar); t=fr.choice(len(T),num,p=ar/ar.sum()); u_=fr.random((num,2)); k=u_.sum(1)>1; u_[k]=1-u_[k]; bc=np.c_[1-u_.sum(1),u_]; I=T[t]; at=lambda A:(A[I]*bc[...,None]).sum(1); p=at(v); nv=norms(v,f); n=unit(at(nv)); n=n if out is None else unit(p-out); fl=dirs(at) if dirs else flow(p,kind); fl=unit(fl-(np.sum(fl*n,1))[:,None]*n+fr.normal(0,.17,(num,3))); hk0=0; d=unit(fl*(1-lean*.45)+n*lean*fr.uniform(.7,1.35,(num,1))); sd=unit(np.cross(d,n)); tw=fr.normal(0,.22,(num,1)); sd=unit(sd*np.cos(tw)+np.cross(d,sd)*np.sin(tw)); L_=ln*fr.uniform(.75,1.3,(num,1)); w=wd*fr.uniform(.8,1.2,(num,1)); hk_=(ss(.085,.125,(sym(p)-J['LeftForeArm'])@fd)*((np.abs(p[:,0])>.2)&(p[:,2]>.40)))[:,None]*(kind=='body'); L_=L_*(1-.45*hk_); w=w*(1-.42*hk_); L_=L_*(short(p)[:,None] if short else 1); r0=p-n*sink*(1-hk_)*(short(p)[:,None]**2 if short else 1)-d*L_*.10; bend=-n*L_*.10
    Q=np.stack([r0-sd*w,r0+sd*w,r0+d*L_+sd*w*.85+bend,r0+d*L_-sd*w*.85+bend],1); g=np.cross(Q[:,1]-Q[:,0],Q[:,3]-Q[:,0]); fp=np.sum(g*n,1)<0; F_=np.arange(num*4).reshape(-1,4); F_[fp]=F_[fp][:,::-1]; var=fr.integers(0,8,num)*.125; uv=np.stack([np.stack([var+.002,np.zeros(num)+.01],1),np.stack([var+.123,np.zeros(num)+.01],1),np.stack([var+.123,np.ones(num)],1),np.stack([var+.002,np.ones(num)],1)],1); uv[fp]=uv[fp][:,::-1]; c_=at(col)*(fr.uniform(.92,1.08,(num,1))+.10*clump(p,230)[:,None]*(kind!='lid')); C_=np.repeat(c_,4,0); tip=np.tile([0,0,1,1],num)[:,None]; C_=C_*(.97+.06*tip)
    part=dict(v=Q.reshape(-1,3),f=[tuple(x) for x in F_],uv=uv.reshape(-1,2),mat='card',col=np.clip(C_,0,1),nrm=np.repeat(unit(n+d*.12+V(0,0,.10)),4,0)); part['w']={k_:np.repeat(at(x[:,None])[:,0],4) for k_,x in W_.items()}
    if sh is not None: part['sh']={k_:np.repeat(at(x),4,0) for k_,x in sh.items()}
    OUT[name]=part; print(name,num,'cards'); return part
eyes_=[EYE['Left'],EYE['Right']]
def skiphead(c):
    k=np.zeros(len(c),bool)
    for e in eyes_: k|=np.linalg.norm(c-e,axis=1)<EYER+.0065
    k|=cKDTree(np.vstack([OUT['browL']['v'],OUT['browR']['v']])).query(c+V(0,0,-.006))[0]<.0125
    d=np.arccos(np.clip(unit(c-HC)@dM,-1,1)); g=np.min([np.linalg.norm(c-x,axis=1) for x in H0[4*NC:5*NC]],0); ni=cKDTree(H0c).query(c)[1]; k|=(ni<NC*7)|(ni>=c0)&(ni<c0+1); return k|(g<.0055)|(np.linalg.norm(c-dM*.05-H0[4*NC:5*NC].mean(0),axis=1)<.0)|(headf(c)<-.012)|(np.linalg.norm((c-V(0,-.19,.996))/V(.026,.06,.017),axis=1)<1)
hv=OUT['head']; mv=np.max([np.linalg.norm(x,axis=1) for x in SHH.values()],0)
near=lambda c:np.array([mv[i].mean() for i in cKDTree(H0c).query(c,k=3)[1]])
scatter(H0c,hv['f'],HCOL,2700,'head',lambda c:skiphead(c)|(near(c)<.0012),'furFace',.021,.0086,hv['w'],SHH,short=lambda p:.42+.58*ss(.004,.034,np.min([np.linalg.norm(p-x,axis=1) for x in H0[4*NC:5*NC]],0)))
scatter(H0c,hv['f'],HCOL,3900,'head',lambda c:skiphead(c)|(near(c)>=.0012),'furHead',.029,.0112,hv['w'])
vb=cKDTree(np.vstack([VV,OUT['warmL']['v'],OUT['warmR']['v']]))
scatter(bv,bf,OUT['body']['col'],4600,'body',lambda c:(vb.query(c)[0]<.030)&(c[:,2]>.30)&((np.abs(c[:,0])>edge(c[:,2])+.012)|(c[:,1]>0))|(c[:,2]<.262)|(c[:,2]>.845)|((np.linalg.norm((sym(c)-J['LeftHand'])@np.stack([fd,fy,up_],1)*V(1,1,1),axis=1)<0)),'furBody',.028,.0112,BW)
for s in('Left','Right'):
    e=OUT['ear'+s[0]]; T_=np.vstack([np.repeat(unit(np.gradient(EC*V(1 if s=='Left' else -1,1,1),axis=0)),14,0),[[0,0,1.]],[[0,0,-1.]]]); scatter(e['v'],e['f'],e['col'],2100,'ear',lambda c:headf(c)<.0,'fur'+s+'Ear',.040,.0135,e['w'],dirs=lambda at:unit(at(T_)),lean=.46)
for s,sg in(('L',1),('R',-1)):               # the upper lids are furry too, seen when he blinks
    p=OUT['lidU'+s]; sc_='eyeBlink'+('Left' if s=='L' else 'Right'); vc=p['v']+p['sh'][sc_]; scatter(vc,p['f'],p['col'],260,'lid',lambda c:np.zeros(len(c),bool),'furFaceLid'+s,.013,.0075,p['w'],{k:x-p['sh'][sc_] for k,x in p['sh'].items()},dirs=lambda at:np.tile(V(0,-.2,-1.),(260,1)),lean=.50,sink=.0004,out=EYE['Left' if s=='L' else 'Right']); print('lid normals out:',np.mean(np.sum(norms(vc,p['f'])*(vc-EYE['Left' if s=='L' else 'Right']),1)>0)); p['nrm']=unit(vc-EYE['Left' if s=='L' else 'Right']); q=OUT['furFaceLid'+s]
    base_=-np.asarray(q['sh']['jawOpen'])*0+q['sh']['jawOpen']; q['v']=q['v']+base_; q['sh']={k:x-base_ for k,x in q['sh'].items()}
    p=OUT['lidD'+s]; scatter(p['v'],p['f'],p['col'],190,'lid',lambda c:np.zeros(len(c),bool),'furFaceLow'+s,.017,.0074,p['w'],p['sh'],dirs=lambda at:np.tile(V(0,-.1,-1.),(190,1)),out=EYE['Left' if s=='L' else 'Right'],sink=.0008); p['nrm']=unit(p['v']-EYE['Left' if s=='L' else 'Right'])
    p=OUT['brow'+s]; p['col']=np.tile(C255(66,54,80),(len(p['v']),1)); scatter(p['v'],p['f'],p['col'],110,'lid',lambda c:np.zeros(len(c),bool),'furFaceBrow'+s,.015,.0052,p['w'],p['sh'],lean=.30,dirs=lambda at:np.tile(V(sg*1.,0,.12),(110,1)))
# tuft on the top of the head: long curved blades
L=[];CC=[];NN=[]
for i in range(46):
    x=fr.normal(0,.026); y=fr.uniform(-.075,.03); D=unit(V(x,y,.19)); p=surf(D[None])[0]-D*.006; ln=fr.uniform(.070,.155); side_=V(.55+fr.normal(0,.35)+x*6,fr.normal(-.10,.25),1.); P=[p]; d=unit(D+side_*.35); bd=V(1.35+fr.normal(0,.4),fr.normal(0,.2),-.22)
    for k in range(5): P.append(P[-1]+unit(d+bd*k*.16)*ln/5)
    P=np.array(P); t=np.linspace(0,1,6); wd=.0150*np.interp(t,[0,.3,1],[1.0,1.05,.5]); T_=unit(np.gradient(P,axis=0)); nn=unit(np.cross(T_,V(0,1,0)*1.)+fr.normal(0,.35,3)); B=unit(np.cross(T_,nn)); R=np.stack([P-B*wd[:,None],P+B*wd[:,None]],1); v,f,u=strip(R); va=fr.integers(0,8)*.125; u=np.stack([va+.002+u[:,0]*.121,u[:,1]],1); L.append((v,f,u)); g=np.repeat(t,2)[:,None]; CC.append(np.clip(VIO*(.92+.16*g),0,1)); NN.append(np.tile(unit(D+V(0,-.3,0)),(12,1)))
v,f,u=join(L); f2,u2=flip(f,u); n0=len(v); f2=[tuple(np.array(q)+n0) for q in f2]; add('tuft',np.vstack([v,v]),f+f2,np.vstack([u,u2]),'card',one(2*n0,'Head'),col=np.vstack(CC+CC),nrm=np.vstack(NN+NN))      # two-sided, the other cards show only their front
