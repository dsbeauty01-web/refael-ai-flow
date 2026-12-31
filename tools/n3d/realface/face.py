"""New Nova, face round (lane n32): forms, lids, new UV with 3x more picture on the face, skin paint. base.glb -> dict of meshes + textures"""
from g import *
from numba import njit
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt
U=.069; Y0=1.1796; ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1)); G_=lambda u,m,s:np.exp(-((u-m)/s)**2); mix=lambda a,b,k:a+(b-a)*np.asarray(k)[...,None]; rgb=lambda *c:np.array(c,float)/255
from scipy.interpolate import PchipInterpolator as Pc
VM=Pc([-3,-1,-.2,0,.35,.51,.69,.80,.90,.98,1.10,1.4,3],[-3,-1,-.2,0,.345,.505,.70,
 .820,.925,1.015,1.115,1.40,3.13])
WX=Pc([-3,-.3,0,.3,.5,.72,.9,1.0,1.12,1.25,1.5,3],[1,1,.985,.96,.945,.985,1.07,1.15,1.20,1.16,1.0,1.0])
def warp(p):
    p=np.array(p,float); x,y,z=p.T; ax=np.abs(x)/U; v=(Y0-y)/U; fr=ss(-.030,.035,z); v2=v+(VM(np.clip(v,-3,3))-v)*fr; w=1+(WX(np.clip(v2,-3,3))-1)*fr*ss(.30,.72,ax)
    # the mouth a little wider
    w*=1+.10*G_(v2,.72,.14)*fr*(1-ss(.45,.75,ax)); x2=x*w
    z2=z.copy(); nose=fr*(z>.05)
    z2+=nose*(.0030*G_(ax,0,.10)*G_(v2,.10,.20)+.0022*G_(ax,0,.13)*G_(v2,.40,.10)+.0012*G_(ax,.17,.07)*G_(v2,.45,.07))      # bridge, tip, wings
    x2=x2*(1+.10*nose*G_(v2,.46,.07)*(1-ss(.20,.30,ax)))
    z2+=fr*(.0035*G_(ax,.62,.24)*G_(v2,.44,.19)+.0030*G_(ax,0,.30)*G_(v2,1.06,.13)-.0015*G_(ax,0,.3)*G_(v2,.90,.05))                     # cheeks, chin, dip under the lip
    z2+=fr*.0045*G_(ax,.35,.6)*G_(v2,-.95,.40)                                                                                           # rounder forehead
    z2+=nose*(.0022*G_(ax,0,.28)*G_(v2,.655,.050)+.0024*G_(ax,0,.26)*G_(v2,.775,.050))                                                    # fuller lips
    o=np.stack([x2,Y0-v2*U,z2],1)
    for sg in(1,-1):                                                                                                                        # bigger eyes
        e=np.array([.0360*sg,Y0+.001]); d=o[:,:2]-e; k=BIG*np.exp(-(np.linalg.norm(d,axis=1)/.030)**4)*(z>.03); o[:,:2]+=d*k[:,None]
    return push(o)
BIG=.13; BALL=.0312
def push(q,R=None):
    '''nothing of the face goes into the eyeball'''
    R=R or BALL+.0004; q=q.copy()
    for sg in(1,-1):
        c=np.array([.02886*sg,1.17963,.04507]); d=q-c; l=np.linalg.norm(d,axis=1); k=(l<R)&(d[:,2]>.004)&(np.abs(q[:,1]-1.18)<.03); q[k]+=d[k]*((R-l[k])/l[k])[:,None]
    return q
def clear(o):
    '''lids never touch the ball, open, half closed or closed'''
    for n in('eyeBlinkLeft','eyeBlinkRight'):
        c=np.array([.02886*(1 if 'Left' in n else -1),1.17963,.04507]); t=o['T'][n]; mv=np.linalg.norm(t,axis=1)>.002; q=o['POSITION']+t; d=q-c; l=np.linalg.norm(d,axis=1); k=mv&(l<.0328)&(d[:,2]>.005); t[k]+=d[k]*((.0328-l[k])/l[k])[:,None]
LID=.065; LOW=.16; SM=.0
def reshape(o,face=True):
    P=o['POSITION']; T=o['T']; z0=np.zeros_like(P); g=lambda n:T.get(n,z0)
    lid=LID*(g('eyeBlinkLeft')+g('eyeBlinkRight')); up=np.minimum(lid[:,1],0)[:,None]; lid=lid+LOW*(g('eyeSquintLeft')+g('eyeSquintRight'))*(1+0*up)
    t=T.get('smileOpen') if face else None; v=(Y0-P[:,1])/U; T['smileOpen']=t*(1-.80*(1-ss(.18,.42,v)))[:,None]*np.array([.62,.94,1]) if t is not None else T['smileOpen']   # her eyes stay open in the big smile
    b=warp(P+lid); o['T']={n:warp(P+(0 if n.startswith('eyeBlink') else 1)*lid+(lid*(np.sign(P[:,:1])!=(1 if 'Left' in n else -1)) if n.startswith('eyeBlink') else 0)+t)-b for n,t in T.items()}; o['POSITION']=b; clear(o)
# ---------- UV: the middle of the old layout is blown up
UU=Pc([0,.30,.36,.5,.64,.70,1],[0,.05,.13,.5,.87,.95,1]); UVV=Pc([0,.36,.43,.60,.77,.84,1],[0,.07,.15,.53,.88,.94,1])
newuv=lambda uv:np.stack([UU(np.clip(uv[:,0],0,1)),UVV(np.clip(uv[:,1],0,1))],1)
@njit
def raster(uv,I,S):
    idx=-np.ones((S,S),np.int32); bar=np.zeros((S,S,3),np.float32)
    for t in range(len(I)):
        a,b,c=uv[I[t,0]]*S,uv[I[t,1]]*S,uv[I[t,2]]*S; d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(d)<1e-9: continue
        for y in range(max(0,int(min(a[1],b[1],c[1])-1)),min(S,int(max(a[1],b[1],c[1])+2))):
            for x in range(max(0,int(min(a[0],b[0],c[0])-1)),min(S,int(max(a[0],b[0],c[0])+2))):
                px,py=x+.5,y+.5; w0=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/d; w1=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/d; w2=1-w0-w1
                if min(w0,w1,w2)>-.02 and (idx[y,x]<0 or min(w0,w1,w2)>=0): idx[y,x]=t; bar[y,x]=(w0,w1,w2)
    return idx,bar
def sample(im,uv):
    S=im.shape[0]; x=np.clip(uv[...,0]*S-.5,0,S-1.001); y=np.clip(uv[...,1]*S-.5,0,S-1.001); i,j=x.astype(int),y.astype(int); fx,fy=(x-i)[...,None],(y-j)[...,None]; return (im[j,i]*(1-fx)+im[j,i+1]*fx)*(1-fy)+(im[j+1,i]*(1-fx)+im[j+1,i+1]*fx)*fy
def vn(p,seed):
    p=np.asarray(p); i=np.floor(p).astype(np.int64); f=p-i; f=f*f*(3-2*f); r=0
    for dx in(0,1):
        for dy in(0,1):
            h=((i[...,0]+dx)*374761393+(i[...,1]+dy)*668265263+seed*974711)&0xffffffff; h=((h^(h>>13))*1274126177)&0xffffffff; h=((h^(h>>16))&0xffff)/65535.; r=r+h*(f[...,0] if dx else 1-f[...,0])*(f[...,1] if dy else 1-f[...,1])
    return r*2-1
def paint(o,uv0,old,S=2048):
    idx,bar=raster(o['TEXCOORD_0'].astype(np.float64),o['I'],S); m=idx>=0; I=o['I'][idx[m]]; b=bar[m][:,:,None]; at=lambda a:(a[I]*b).sum(1); r=at(o['POSITION']); ou=at(uv0); sp=sample(old,ou); x,y,z=r.T; ax=np.abs(x)/U; v=(Y0-y)/U; fr=ss(.0,.045,z)
    def soft(k,sig): a=np.zeros((S,S)); a[m]=k; w=gf(m.astype(float),sig); return (gf(a,sig)/np.maximum(w,1e-3))[m]
    ins=(ou[:,1]<.27)&(ou[:,0]>.36)&(ou[:,0]<.64)                                            # inside of the mouth
    scal=soft(((sp[:,0]<.78)&(sp[:,0]-sp[:,2]<.36)&(sp[:,0]-sp[:,1]>.30)&((v<-.75)|(z<.02))&~ins)*1.,3)
    n1,n2=vn(np.c_[x+z*.4,y+z*.3]*55,1),vn(np.c_[x+z*.4,y+z*.3]*190,2)
    c=np.tile(rgb(243,189,154),(len(r),1)); c*=1+.020*n1[:,None]*[.5,1,1.2]+.016*n2[:,None]*[.4,1,1.1]
    c=mix(c,rgb(252,214,178),G_(ax,0,.55)*G_(v,-.85,.35)*fr*.55); c=mix(c,rgb(252,212,176),G_(ax,0,.07)*G_(v,.15,.30)*fr*.5)      # light forehead, bridge
    c=mix(c,rgb(236,168,130),fr*np.clip(ss(.75,1.0,ax)*.55+ss(1.02,1.25,v)*.5,0,1)*.6)                                                  # edge of the face warmer
    # blush: big and soft over the cheeks, a touch over the nose
    bl=np.exp(-(((ax-.68)/.31)**2+((v-.45)/.22)**2))*fr; c=mix(c,rgb(240,128,108),np.clip(bl*(.60+.08*n1),0,1)); c=mix(c,rgb(240,140,112),G_(ax,0,.20)*G_(v,.40,.10)*fr*.55); c=mix(c,rgb(238,146,116),np.exp(-((ax/.45)**2+((v-.30)/.09)**2))*fr*.22)
    c=mix(c,rgb(240,150,124),((np.abs(x)>.074)&(z<.03)&(v>-.6)&(v<.6))*.45)
    # eyelids: warm shade over the eye, light rim line
    ex=ax-.52; c=mix(c,rgb(216,146,112),np.exp(-((ex/.34)**4+((v+.30+.10*ex*ex)/.060)**2))*fr*.38); c=mix(c,rgb(214,132,112),np.exp(-((ex/.34)**4+((v-.215)/.045)**2))*fr*.30); c=mix(c,rgb(228,160,128),np.exp(-(((ax-.17)/.10)**2+((v+.18)/.16)**2))*fr*.45)
    # nostrils, wing line, shade under nose and lip
    for sx in(-1,1): c=mix(c,rgb(120,48,40),np.exp(-(((x/U-sx*.115)/.036)**2+((v-.507-.25*(ax-.115))/.0165)**2))*(z>.05)*.85)
    c=mix(c,rgb(214,132,106),np.exp(-(((ax-.205)/.022)**2+((v-.455)/.05)**2))*(z>.05)*.45); c=mix(c,rgb(222,146,116),G_(ax,0,.16)*G_(v,.575,.028)*fr*.35); c=mix(c,rgb(222,140,112),G_(ax,0,.20)*G_(v,.905,.035)*fr*.55)
    # freckles
    rng=np.random.default_rng(12); fk=np.zeros(len(r)); from scipy.spatial import cKDTree; sel=np.where((fr>.6)&(v>.1)&(v<.65)&(ax<1))[0]; tr=cKDTree(np.c_[x/U,v][sel])
    for i in range(120):
        s_=rng.choice([-1,1]); fx=s_*abs(rng.normal(.55,.20)) if rng.random()<.8 else rng.normal(0,.16); fv=.36+rng.normal(0,.075)-(.05 if abs(fx)<.25 else 0)
        if abs(fx)>.95: continue
        rad=rng.uniform(.0070,.0130); al=rng.uniform(.36,.70); k=sel[tr.query_ball_point([fx,fv],rad*2)]
        if len(k): fk[k]=np.maximum(fk[k],(1-ss(rad*.4,rad*1.6,np.hypot(x[k]/U-fx,v[k]-fv)))*al)
    c=mix(c,rgb(176,86,52),fk)
    # lips: mask found in the old picture, our own colour
    rg=sp[:,0]-sp[:,1]; near=(ax<.55)&(v>.55)&(v<.98)&(z>.05)&~ins; lip=soft(ss(.27,.40,rg)*near*(sp[:,2]<.62),2.8); lm=.715; cr=vn(np.c_[x*2600,y*260],4); L=np.where((v<lm)[:,None],rgb(200,82,86),rgb(228,104,108))*(1+.05*cr[:,None]); L=mix(L,rgb(252,176,164),G_(v,.79,.022)*G_(ax,0,.17)*.6); L=mix(L,rgb(150,52,58),G_(v,lm,.012)*.55); c=mix(c,L,np.clip(lip*2.1,0,1)*.94)
    # brows: thick, dark, made of fine strokes
    bx=np.array([.165,.22,.32,.48,.64,.78,.90]); bv=Pc(bx,[-.445,-.462,-.495,-.530,-.525,-.465,-.365]); bh=Pc(bx,[.040,.060,.064,.058,.046,.030,.006]); q=np.clip(ax,.165,.90); d=(v-bv(q))/bh(q); st=vn(np.c_[(ax*.75+v*.65)*95,(v-bv(q)-(ax-.16)*.10)*70*1.0],7)*.5+vn(np.c_[ax*40,(v-bv(q)+ax*.25)*210],8)*.5
    bm=(1-ss(.70,1.18,np.abs(d)+.20*st))*ss(.150,.205,ax+.018*st)*(1-ss(.86,.905,ax))*fr; c=mix(c,rgb(84,38,42)*(1+.22*st[:,None]),soft(bm,.7)*.95)
    # lash line painted soft along the lid rim (where the lash mesh sits)
    hd=HAIRTREE.query(r,distance_upper_bound=.03)[0]; hd=np.where(np.isfinite(hd),hd,.03); c=mix(c,rgb(206,128,96),soft(1-ss(.002,.017,hd),5)*fr*(v<.1)*.72)
    ny=at(o['NORMAL'].astype(float))[:,1]; c=mix(c,rgb(204,130,98),np.clip(ss(.35,.95,-ny)*ss(.80,1.2,v)*ss(-.04,.04,z)*.6+ss(1.32,1.5,v)*.5,0,1)*(v<3))
    c=mix(c,rgb(170,46,92),np.clip(scal*1.3,0,1)*.97)
    c=np.where(ins[:,None],rgb(84,20,24)*np.ones((len(r),1))*(.7+.6*sp[:,:1]),c)
    im=np.zeros((S,S,3)); im[m]=c; ii=distance_transform_edt(~m,return_distances=False,return_indices=True); return im[ii[0],ii[1]],dict(m=m,r=r,lip=lip,ins=ins,idx=idx[m],bar=bar[m])
def make(g):
    global HAIRTREE; from scipy.spatial import cKDTree; HAIRTREE=cKDTree(g.get('Hair')['POSITION']); M={}; F=g.get('Face'); uv0=F['TEXCOORD_0'].astype(float); old=g.tex('skin_color'); reshape(F); F['TEXCOORD_0']=newuv(uv0); F['NORMAL']=normals(F['POSITION'],F['I']); tex,info=paint(F,uv0,old); M['Face']=F
    # [n34] no seam from jaw to neck: near the neck the face takes the neck's own turn of light and one colour, the neck starts in that colour, a little in the shade of the chin, and gets lighter going down
    N=g.get('Neck'); NP=N['POSITION']; tr=cKDTree(NP); d,ix=tr.query(F['POSITION'],k=6); w=1/(d+.002); w/=w.sum(1,keepdims=True); under=ss(-.2,.35,-F['NORMAL'][:,1])*(F['POSITION'][:,1]<Y0-1.02*U)+(F['POSITION'][:,2]<-.005)*(F['POSITION'][:,1]<Y0-.75*U); kf=(1-ss(.004,.022,d[:,0]))*np.clip(under+(d[:,0]<.006),0,1); nn=(N['NORMAL'][ix]*w[...,None]).sum(1); F['NORMAL']=F['NORMAL']*(1-kf[:,None])+nn*kf[:,None]; F['NORMAL']/=np.linalg.norm(F['NORMAL'],axis=1,keepdims=True)+1e-9
    SH=rgb(210,138,104); S=2048; I=F['I'][info['idx']]; kk=(kf[I]*info['bar'][:,:,None][...,0]).sum(1); mm=info['m']; cc=tex[mm]; tex[mm]=mix(cc,SH,np.clip(kk*.95,0,1)); print('jaw to neck points',(kf>.3).sum())
    k=int(.985*2048); n=2048-k; q=np.linspace(0,1,n)[:,None]; tex[k:,k:]=mix(SH,rgb(230,164,126),ss(.15,.85,q[:,0]))[:,None,:]*np.ones((1,n,1)); y=NP[:,1]; N['TEXCOORD_0'][:,0]=.9925; N['TEXCOORD_0'][:,1]=.987+.011*np.clip((y.max()-y)/.05,0,1); M['Neck']=N
    P=mouth(lashes(g.get('FaceParts'))); isl=islands(P['POSITION'],P['I']); u=P['TEXCOORD_0'].round(3); brow=np.abs(u[:,0]-.967)<.004; keep=~brow[P['I']].any(1); used=np.unique(P['I'][keep]); re=np.full(len(brow),-1); re[used]=np.arange(len(used)); P['I']=re[P['I'][keep]]
    for a in list(P):
        if a not in('I','T','mat'): P[a]=P[a][used]
    P['T']={n:t[used] for n,t in P['T'].items()}; reshape(P,False); M['FaceParts']=P
    return M,{'skin_color':tex}
RIM=np.array([[16.3,1178.3,73.3],[17.5,1181.4,74.0],[19.6,1184.6,74.6],[23.8,1188.6,75.0],[29.5,1191.0,75.0],[36.,1192.0,74.4],[42.5,1191.4,71.8],[48.,1190.2,69.],[52.5,1187.9,66.3],[55.2,1185.7,64.0],[57.8,1183.2,61.6],[59.8,1180.8,59.8]])/1000
def lashes(P):
    """one soft dark band on the lid with short thick lashes, longer to the outside; replaces the thin spikes"""
    from scipy.interpolate import CubicSpline; from scipy.spatial import cKDTree
    isl=islands(P['POSITION'],P['I']); u=P['TEXCOORD_0'].round(3); la=np.abs(u[:,0]-.935)<.004; src=np.where(la&np.isin(isl,[i for i in np.unique(isl[la]) if (isl==i).sum()>60]))[0]; keep=~la[P['I']].any(1); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(RIM,axis=0),axis=1))]; L/=L[-1]; cs=CubicSpline(L,RIM); V=[];I=[]
    for sg in(1,-1):
        def frame(t): p=cs(t); d=cs(t,1); d/=np.linalg.norm(d); o=np.array([-d[1],d[0],0]); o/=np.linalg.norm(o); return p,d,o
        n=26; ts=np.linspace(.09,1,n); b=len(V); th=np.interp(ts,[.09,.2,.45,.75,1],[.0001,.0011,.0023,.0033,.0025])
        for t,h in zip(ts,th): p,d,o=frame(t); V+=[p-o*min(.0006,h)+[0,0,-.0004],p+o*h*.45+[0,0,.0011],p+o*h+[0,0,.0005]]
        for i in range(n-1):
            for q in(0,1): a=b+i*3+q; I+=[(a,a+3,a+4),(a,a+4,a+1)]
        rng=np.random.default_rng(3); m=4
        for i in range(m):
            t=.70+.30*i/(m-1); p,d,o=frame(t); ln=np.interp(t,[0,.3,.6,.85,1],[.002,.003,.0044,.0058,.0062]); lean=np.interp(t,[0,.35,.7,1],[-.2,.1,.60,1.05]); k=o+d*lean+np.array([0,0,.55]); k/=np.linalg.norm(k); up=np.array([0,1.,.15]); w=np.interp(t,[0,.5,1],[.0009,.0013,.0013]); b=len(V)
            for s_ in(0,.4,.75): c=p+o*th[min(n-1,int(t*(n-1)))]*.4+[0,0,.0006]+k*ln*s_+up*ln*.40*s_*s_; ww=w*(1-s_)**.8; V+=[c-d*ww,c+d*ww]
            V.append(p+k*ln+up*ln*.42+[0,0,.0004])
            for q in(0,2): I+=[(b+q,b+q+1,b+q+3),(b+q,b+q+3,b+q+2)]
            I.append((b+4,b+5,b+6))
        if sg<0: V[h0:]=[np.array(v)*[-1,1,1] for v in V[h0:]]; I[i0:]=[f[::-1] for f in I[i0:]]
        else: h0=len(V); i0=len(I)
    V=np.array(V); d,ix=cKDTree(P['POSITION'][src]).query(V,k=14); w=1/(d+.0025)**2; w/=w.sum(1,keepdims=True); ix=src[ix]; n0=len(P['POSITION']); r={}
    for a in P:
        if a=='I': r[a]=np.vstack([P[a][keep],np.array(I)+n0])
        elif a=='T': r[a]={k:np.vstack([t,(t[ix]*w[...,None]).sum(1)]) for k,t in P[a].items()}
        elif a=='mat': r[a]=P[a]
        elif a=='POSITION': r[a]=np.vstack([P[a],V])
        else: r[a]=np.vstack([P[a],P[a][ix[:,0]]])
    return r
def mouth(P):
    """teeth: a little narrower and less high in the big smile; a tongue"""
    u=P['TEXCOORD_0'].round(3); te=np.abs(u[:,0]-.806)<.004; up=te&(P['POSITION'][:,1]>1.1295); isl=islands(P['POSITION'],P['I']); hi=np.zeros(len(u),bool)
    for i in np.unique(isl[te]):
        k=isl==i
        if P['POSITION'][k][:,1].min()>1.1235: hi|=k
    P['T']['smileOpen'][hi]+=[0,.0012,0]; P['T']['smileOpen'][hi,0]-=P['POSITION'][hi,0]*.06
    # clean upper row: one curved band with soft teeth, moves like the old row
    from scipy.spatial import cKDTree
    q=P['POSITION'][hi]; tq={k:t[hi] for k,t in P['T'].items()}; xs=np.linspace(-.0262,.0262,43); zf=.0806-.036*(np.abs(xs)/.0289)**2.0; V=[];I=[]; ph=np.abs(((xs/.0066+.5)%1)-.5)*2
    for r_,(y,dz) in enumerate(((1.1372,-.0010),(1.1330,.0002),(1.1290,.0004),(1.1268,.0001),(1.1262,-.0014))): V.append(np.stack([xs,y+(r_>2)*(.0016*(np.abs(xs)/.0272)**2+.0005*ph**6),zf+dz-.0006*ph**8*(r_<4)],1))
    V=np.vstack(V); m=len(xs)
    for a in range(4):
        for b in range(m-1): c=a*m+b; I+=[(c,c+m,c+m+1),(c,c+m+1,c+1)]
    I=np.array(I); I=I if np.cross(V[I[60,1]]-V[I[60,0]],V[I[60,2]]-V[I[60,0]])[2]>0 else I[:,::-1]; d,ix=cKDTree(q[:,:1]).query(V[:,:1],k=30); n0=len(u); tooth=np.where(hi)[0][0]; keep=~hi[P['I']].any(1); r={}
    for a in P:
        if a=='I': r[a]=np.vstack([P[a][keep],I+n0])
        elif a=='T': r[a]={k:np.vstack([t,tq[k][ix].mean(1)*[1,1,1]]) for k,t in P[a].items()}
        elif a=='mat': r[a]=P[a]
        elif a=='POSITION': r[a]=np.vstack([P[a],V])
        else: r[a]=np.vstack([P[a],np.repeat(P[a][tooth:tooth+1],len(V),0)])
    P=r; hi=np.r_[hi,np.ones(len(V),bool)]; te=np.r_[te,np.ones(len(V),bool)]; u=P['TEXCOORD_0']
    lo=te&~hi; j=np.argmin(np.linalg.norm(P['POSITION']-np.array([0,1.12,.070]),axis=1)+9*~lo); V=[];I=[]; na,nb=12,6
    for a in range(nb+1):
        for b in range(na): t=np.pi*a/nb; f=2*np.pi*b/na; V.append([.0135*np.sin(t)*np.cos(f),.0050*np.cos(t)-.0010*np.sin(t)*(np.cos(f)**2<.05),.0165*np.sin(t)*np.sin(f)])
    for a in range(nb):
        for b in range(na): p,q=a*na+b,a*na+(b+1)%na; I+=[(p,q,q+na),(p,q+na,p+na)]
    V=np.array(V)+[0,1.1222,.0615]; n0=len(u); r={}
    for a in P:
        if a=='I': r[a]=np.vstack([P[a],np.array(I)+n0])
        elif a=='T': r[a]={k:np.vstack([t,np.repeat(t[j:j+1]*[0,.40,.4],len(V),0)]) for k,t in P[a].items()}
        elif a=='mat': r[a]=P[a]
        elif a=='POSITION': r[a]=np.vstack([P[a],V])
        elif a=='TEXCOORD_0': r[a]=np.vstack([P[a],np.tile(TONGUE,(len(V),1))])
        else: r[a]=np.vstack([P[a],np.repeat(P[a][j:j+1],len(V),0)])
    r['NORMAL']=normals(r['POSITION'],r['I']); return r
TONGUE=np.array([.9995,.9995])
def eyes(g):
    """two clean balls (front part only); the iris is painted by the page (live/realface.js), so it is sharp at every size"""
    o=g.get('Eyes'); J=json.load(open('m/pose.json')); R=BALL; P=[];N=[];I=[];W=[];UV=[]; na,nr=28,14
    for s,sg in(('LeftEye',1),('RightEye',-1)):
        c=np.array(J[s]['p']); src=o['POSITION'][:,0]*sg>0; q=(o['POSITION'][:,0]*sg).argmax(); j=np.repeat(o['JOINTS_0'][q][o['WEIGHTS_0'][q].argmax()],4); print(s,j[0]); b=len(P)*0+sum(len(p) for p in P); n=[(0,0,1.)]
        for i in range(1,nr+1):
            t=np.radians(88)*(i/nr); n+=[(np.sin(t)*np.cos(a),np.sin(t)*np.sin(a),np.cos(t)) for a in np.arange(na)*2*np.pi/na]
        n=np.array(n); P.append(c+n*R); N.append(n); W.append(np.tile(j,(len(n),1))); UV.append(np.tile([.5*(1+sg),.5],(len(n),1))); f=[(0,1+i,1+(i+1)%na) for i in range(na)]
        for i in range(nr-1):
            for k in range(na): a,a2=1+i*na+k,1+i*na+(k+1)%na; f+=[(a,a+na,a2+na),(a,a2+na,a2)]
        I.append(np.array(f)+b)
    w=np.zeros((sum(map(len,P)),4)); w[:,0]=1; return dict(POSITION=np.vstack(P),NORMAL=np.vstack(N),TEXCOORD_0=np.vstack(UV),JOINTS_0=np.vstack(W),WEIGHTS_0=w,I=np.vstack(I),T={},mat=o['mat'])
def hair(g):
    """points along the strand (for the shine), no hair thinner than the screen can show"""
    o=g.get('Hair'); P=o['POSITION']; I=o['I']; uv=o['TEXCOORD_0'].astype(float); e1=P[I[:,1]]-P[I[:,0]]; e2=P[I[:,2]]-P[I[:,0]]; d1=uv[I[:,1]]-uv[I[:,0]]; d2=uv[I[:,2]]-uv[I[:,0]]; det=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1]; t=(e2*d1[:,:1]-e1*d2[:,:1])*np.sign(det)[:,None]; T=np.zeros_like(P)
    for k in range(3): np.add.at(T,I[:,k],t)
    T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-12; o['_TAN']=T; return o
if __name__=='__main__':
    g=G('m/base.glb'); M,TX=make(g); M['Eyes']=eyes(g); import hair2; M['Hair']=hair2.build(g,M['Face']); Q=g.get('Trousers'); il=islands(Q['POSITION'],Q['I']); sc=[i for i in np.unique(il) if Q['POSITION'][il==i][:,1].min()>1.22]; k=np.isin(il,sc); m=Q['POSITION'][k].mean(0); print('scrunchie',k.sum(),m); Q['POSITION'][k]=m+(Q['POSITION'][k]-m)*1.20; M['Trousers']=Q
    Jk=M.get('Jacket') or g.get('Jacket'); JP=Jk['POSITION']; fz=lambda x,y:np.sort(JP[(np.hypot(JP[:,0]-x,JP[:,1]-y)<.012)&(JP[:,2]>0)][:,2])[-3:].mean()
    for grp in((26,31,32,34),(28,),(35,)):
        k=np.isin(il,grp); m=Q['POSITION'][k].mean(0); n=m+[-.002,0,0]; n[2]+=fz(n[0],n[1])-fz(m[0],m[1])+.002; d=(Q['POSITION'][k]-m)*1.12; a=-.62; ca,sa=np.cos(a),np.sin(a); d=np.stack([d[:,0]*ca-d[:,2]*sa,d[:,1],d[:,0]*sa+d[:,2]*ca],1); Q['POSITION'][k]=n+d+np.array([-.0035,0,.0065])
    for sd in(1,-1):
        br=sorted([i for i in np.unique(il) if abs(Q['POSITION'][il==i][:,0].mean()*sd-.40)<.045 and .2<Q['POSITION'][il==i][:,1].mean()], key=lambda i:Q['POSITION'][il==i][:,0].mean()*sd); print('bracelets',len(br))
        for n,i in enumerate(br): Q['TEXCOORD_0'][il==i]=[.9935,(.905,.925,.945)[n%3]]
    import cloth; TX.update(cloth.run(g)); write(g,'m/e.glb',M,TX); Image.fromarray((np.clip(TX['skin_color'],0,1)*255).astype(np.uint8)).resize((1000,1000)).save('out/skin.jpg'); print('ok')
