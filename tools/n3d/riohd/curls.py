# part of face.py: his curls. Every curl is a soft lock that rolls up: root on the head, then a snail with a clear shine band. Colour attribute: r shade, g teal, b own number, a how loose it swings.
HC=np.array([.004,1.618,.016]); HR=np.array([.116,.108,.138]); rc=np.random.default_rng(11)
def snail(c,nrm,flow,R,W,turns,seed,seg=18,side=7):
    # a lock that lies round on the head: seen from outside it is a clear C or ring
    n=nm(nrm); t=nm(flow-n*np.dot(flow,n)); v=np.cross(n,t); a0=rc.uniform(0,6.28); hand=rc.choice([-1,1]); th=np.linspace(0,turns*2*np.pi,seg); s=np.linspace(0,1,seg); rad=R*(1-.60*s**1.1); sp=c+np.outer(rad*np.cos(a0+hand*th),t)+np.outer(rad*np.sin(a0+hand*th),v)+np.outer(R*(-.55+.95*ss(0,.55,s)-.15*s),n)
    return tube(sp,n,W*np.clip(np.sin(np.pi*np.clip(.07+.93*s,0,1)),0,1)**.55*(1-.22*s),turns,seed,s,seg,side,1.05,.85)
def tube(sp,axd,w,turns,seed,s,seg,side,ka,kb):
    tg=nm(np.gradient(sp,axis=0)); V=[];N=[];U=[];Ta=[];f=[]
    for i in range(seg):
        a=nm(axd-tg[i]*np.dot(axd,tg[i])); b=np.cross(tg[i],a)
        for j in range(side+1): q=j/side*2*np.pi; V.append(sp[i]+a*np.cos(q)*w[i]*ka+b*np.sin(q)*w[i]*kb); N.append(nm(a*np.cos(q)/ka+b*np.sin(q)/kb)); U.append([seed+j/side,s[i]*turns*2]); Ta.append(tg[i])
    for i in range(seg-1):
        for j in range(side): p=i*(side+1)+j; f+=[[p,p+1,p+side+1],[p+1,p+side+2,p+side+1]]
    return np.array(V),np.array(N),np.array(U),np.array(Ta),np.array(f),np.repeat(s,side+1)
def curl(c,nrm,flow,R,W,turns,teal,shade,seed,seg=13,side=6,drift=.010):
    n=nm(nrm); t=nm(flow-n*np.dot(flow,n)); axd=np.cross(n,t); th=np.linspace(0,turns*2*np.pi,seg); s=np.linspace(0,1,seg); rad=R*(1-.52*s**1.15); sp=c+np.outer(rad*np.sin(th)-0*s,t)+np.outer(-rad*np.cos(th)+R*.25,n)+np.outer((s-.5)*drift,axd)   # rolls from the root outward and over
    sp[0]-=n*.004; tg=nm(np.gradient(sp,axis=0)); w=W*np.clip(np.sin(np.pi*np.clip(.06+.94*s,0,1)),0,1)**.55*(1-.25*s); V=[];N=[];U=[];Ta=[]
    for i in range(seg):
        a=nm(axd-tg[i]*np.dot(axd,tg[i])); b=np.cross(tg[i],a)
        for j in range(side+1):
            q=j/side*2*np.pi; V.append(sp[i]+a*np.cos(q)*w[i]*1.25+b*np.sin(q)*w[i]*.78); N.append(nm(a*np.cos(q)/1.25+b*np.sin(q)/.78)); U.append([seed+j/side,s[i]*turns*2]); Ta.append(tg[i])
    f=[]
    for i in range(seg-1):
        for j in range(side): p=i*(side+1)+j; f+=[[p,p+1,p+side+1],[p+1,p+side+2,p+side+1]]
    V=np.array(V); ss_=np.repeat(s,side+1)
    return V,np.array(N),np.array(U),np.array(Ta),np.array(f),ss_

HV=[];HN=[];HU=[];HT=[];HI=[];HK=[];hoff=0
def add(r,teal,rnd,lo):
    global hoff
    V,N,U,Ta,f,s=r; d=np.linalg.norm((V-HC)/HR,axis=1); sh=np.clip((d-.80)/.36,0,1)**.9; HV.append(V);HN.append(N);HU.append(U);HT.append(Ta);HI.append(f+hoff);hoff+=len(V); HK.append(np.stack([.22+.78*sh,np.clip(teal*ss(.0,.45,s+.25*teal),0,1),np.full(len(V),rnd),lo*np.clip((d-.75)/.5,0,1)],1))
ga=np.pi*(3-5**.5); LAY=[(112,1.02,.0190,.0088),(46,.88,.0180,.0095)]
for li,(NC,sc,R,W) in enumerate(LAY):
    for i in range(int(NC*1.9)):
        h=1-(i+.5)/(NC*1.9)*1.42; r=(1-h*h)**.5; a=i*ga+li; d=np.array([r*np.sin(a),h,r*np.cos(a)])+rc.normal(0,.05,3); d=nm(d); p=HC+HR*d*sc; side=abs(d[0])/(abs(d[2])+abs(d[0])+1e-6)
        low=np.interp(d[2],[-1,-.3,.25,.62,1],[1.612,1.640,1.648,1.628,1.622])-.012*(d[0]>.1)*(d[2]>.3)
        if p[1]<low: continue
        top=ss(.2,1,d[1]); fr=ss(.2,.9,d[2]); swell=1+.12*top+.10*ss(0,.8,d[0])*ss(-.2,.6,d[2]); p=HC+(p-HC)*swell+np.array([.004+.010*ss(-.2,.8,d[2]),0,.010*fr])
        flow=nm(np.array([.55*np.sign(d[0]+.25)+.35,-.55,.55*np.sign(d[2]+.35)])+rc.normal(0,.55,3)); size=rc.uniform(.82,1.28)*(1+.18*fr*top); pr=ss(-.05,.55,d[0]+.22*d[2]+.10*d[1])*.86+.05; teal=1. if rc.random()<pr*.60 else (.55 if rc.random()<pr*.6 else 0.)
        sn=rc.random()<.62; add(snail(p,d+rc.normal(0,.30,3),flow,R*size*1.02,W*size*.94,rc.uniform(1.0,1.35),i%9,*((18,7) if li==0 else (12,5))) if sn else curl(p,d+rc.normal(0,.22,3),flow,R*size,W*size*rc.uniform(.9,1.1),rc.uniform(1.05,1.45),teal,1,i%9,drift=.012*rc.choice([-1,1])*size),teal*rc.uniform(.8,1),rc.random(),1.)
print('curls',len(HV))
# the front fringe: a few big curls that fall over the forehead on his left
for x_,y_,z_,sz,tl in((-.070,1.634,.128,1.0,0),(-.040,1.630,.146,1.05,0),(-.010,1.627,.154,1.1,0),(.020,1.622,.156,1.15,1),(.048,1.614,.150,1.25,1),(.076,1.608,.134,1.25,1),(.098,1.612,.106,1.2,1),(.034,1.640,.160,1.2,0),(.068,1.634,.148,1.2,1),(-.090,1.632,.098,1.05,0),(-.055,1.618,.139,1.0,0),(-.024,1.612,.150,.95,0),(.112,1.632,.076,1.15,1)):
    q=np.array([x_,y_,z_]); n_=nm(np.array([x_*3.,.05,.9])); add(snail(q,n_+rc.normal(0,.25,3),np.array([.6,-1.,.1]),.0172*sz,.0080*sz,1.22,3) if rc.random()<.7 else curl(q,n_,np.array([.6,-1.,.1]),.0168*sz,.0080*sz,1.32,tl,1,3,drift=.012),tl*.95,rc.random(),1.2)
# the dark cap under the curls: no skin shines through
nu,nv=28,9; cv=[];cn=[];cf=[]
for j in range(nv+1):
    for i in range(nu+1): a=j/nv*np.pi*.50; b_=i/nu*2*np.pi; d=np.array([np.sin(a)*np.sin(b_),np.cos(a),np.sin(a)*np.cos(b_)]); q=HC+HR*d*[.93,.86,.95]; q[1]=max(q[1],1.628-.004*max(0,d[2])); cv.append(q); cn.append(d)
for j in range(nv):
    for i in range(nu): p=j*(nu+1)+i; cf+=[[p,p+nu+1,p+1],[p+1,p+nu+1,p+nu+2]]
cv=np.array(cv); HV.append(cv);HN.append(np.array(cn));HU.append(np.stack([cv[:,0]*40,cv[:,2]*40],1));HT.append(nm(np.cross(np.array(cn),[0,1,.01])));HI.append(np.array(cf)+hoff);HK.append(np.tile([.16,0,.5,0],(len(cv),1)))
hair=rig(dict(POSITION=np.vstack(HV),NORMAL=np.vstack(HN),TEXCOORD_0=np.vstack(HU),_TAN=np.vstack(HT),COLOR_0=np.vstack(HK),I=np.vstack(HI),T={},mat=mid['rio_hair']))
