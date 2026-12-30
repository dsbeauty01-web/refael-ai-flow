# high-top sneakers: rings that turn from flat (ankle opening) to upright (toe)
def shoe():
    ank=np.array([0,.0]); m=28; R=[]; U=[]
    # ring list: centre (y,z), tilt angle (0=flat, 90=upright), half width, half length (up/back .. down/front), squareness
    S_=[ # y, z, tilt, w, a_front, a_back
     (.018,.152,4,.041,.046,.050),(.018,.146,4,.0435,.050,.052),(.018,.132,6,.0425,.049,.051),(.016,.116,9,.0415,.049,.052),(.012,.100,14,.041,.050,.056),(.006,.086,22,.041,.050,.062),(-.004,.074,33,.041,.048,.070),(-.018,.064,46,.0415,.044,.075)]
    return S_
def ringpt(y,z,til,w,af,ab,m,fl=.027):
    t=np.linspace(0,2*np.pi,m,endpoint=False); c,s=np.cos(t),np.sin(t); r=np.where(c>0,af,ab)*np.sign(c)*np.abs(c)**.9; x=w*np.sign(s)*np.abs(s)**.85
    T=np.radians(til); p=np.stack([x,y-r*np.cos(T),z+r*np.sin(T)],1); return p
# upper as a height field over the footprint is simpler and cleaner: outline(y) and top line(y)
def fp(y,side):   # half width of the sole at y (heel .080 .. toe -.165), side +1 outer, -1 inner
    yy=[-.172,-.166,-.150,-.125,-.095,-.06,-.02,.02,.055,.075,.086,.090]; out=[0,.020,.037,.0465,.048,.0445,.0385,.036,.0355,.030,.018,0]; inn=[0,.021,.036,.043,.043,.038,.032,.0325,.034,.029,.018,0]
    return np.interp(y,yy,out if side>0 else inn)
def outline(n,grow=0,shr=1.):
    """closed outline of the sole, starts at the toe, goes over the outer side to the heel"""
    a=np.linspace(0,np.pi,400); y=-.041-.131*np.cos(a); xo=fp(y,1); xi=fp(y,-1)
    P=np.vstack([np.stack([xo,y],1),np.stack([-xi[::-1],y[::-1]],1)]); from scipy.ndimage import gaussian_filter1d as gf
    P=np.stack([gf(P[:,0],12,mode='wrap'),gf(P[:,1],12,mode='wrap')],1); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([P,P[:1]]),axis=0),axis=1))]; q=np.linspace(0,L[-1],n,endpoint=False)
    P=np.vstack([P,P[:1]]); P=np.stack([np.interp(q,L,P[:,0]),np.interp(q,L,P[:,1])],1); d=np.roll(P,-1,0)-np.roll(P,1,0); no=unit(np.stack([d[:,1],-d[:,0]],1)); no=no*np.sign(np.sum(no*(P-P.mean(0)),1))[:,None]*1; return P+no*grow,no
n=44; toe=lambda y:.010*np.clip((-.120-y)/.05,0,1)**2     # toe spring
rows=[];
def srow(g,z,flat=False): P,_=outline(n,g); return np.c_[P,z+toe(P[:,1])*(1. if not flat else 1)]
sole=[srow(-.030,.0015),srow(-.004,.0),srow(.0012,.002),srow(.0028,.008),srow(.0028,.0125),srow(.0014,.0135),srow(.0014,.0148),srow(.0026,.016),srow(.0022,.0265),srow(.0006,.0300),srow(-.004,.0305)]
v,f,u=strip(sole,True); c=len(v); v=np.vstack([v,[0,-.04,.0015]]); f+=[(c,(j+1)%n,j) for j in range(n)]; u=np.vstack([u,np.tile([.5,0],(3*n,1))])
SOLE=(v,f,u)
# upper: rings blend from the sole outline to the ankle opening
def upper():
    P0,_=outline(n,-.002); t=np.arange(n)/n
    ang=np.arctan2(P0[:,0],-(P0[:,1]-.02)); H=[]
    # path of each column: sole edge -> shoulder -> opening. ring k in 0..1
    op=np.stack([.0375*np.sin(ang)*np.abs(np.sin(ang))**-.08*1,.020-.047*np.cos(ang),np.full(n,.150)+.010*np.clip(np.cos(ang),0,1)+.004*np.clip(-np.cos(ang),0,1)**2],1)
    ks=np.linspace(0,1,17); rows=[]
    for k in ks:
        # straight blend in plan, with a height law that makes a low toe box, a ramp for the laces and a high collar
        y0=P0[:,1]; fr=np.clip((-.02-y0)/.14,0,1)                 # 1 at the toe
        s=k; xy=P0*(1-s)+op[:,:2]*s
        zlow=.028+toe(y0)
        rise_side=zlow+(.150-.012*np.sin(np.pi*np.clip((y0+.06)/.13,0,1))*k-zlow)*k**.95
        # toe columns: up over the toe box (z .072), along the tongue ramp, up to the collar
        kk=np.array([0,.10,.22,.36,.50,.64,.78,.90,1.]); zt=np.array([.028,.044,.054,.060,.070,.087,.109,.132,.152]); z_toe=np.interp(k,kk,zt)+toe(y0)*(1-k)
        z=rise_side*(1-fr**.7)+z_toe*fr**.7
        bul=np.sin(np.pi*min(1,k*2.2))*.0045*(k<.455); no=unit(np.c_[P0-[0,-.03]]); xy=xy+no*bul*(1-.3*fr)[:,None]
        if k>.5: heel=np.clip((y0-.03)/.05,0,1); xy[:,1]-= -.0*heel
        rows.append(np.c_[xy,z])
    # rolled padded collar and inside
    o=rows[-1].copy(); c=o.mean(0); d=unit(o-c); rows[-1]=o+d*.0025-[0,0,.003]; rows+= [o+d*.002+[0,0,.002],o-d*.004+[0,0,.0035],o-d*.0085+[0,0,-.002],o-d*.010+[0,0,-.03]]
    return rows
UP=upper(); v,f,u=strip(UP,True); UPPER=(v,f,u)
# tongue, laces on the front ramp: the front middle column
ut=BVHTree.FromPolygons([tuple(x) for x in v],f)
def onramp(x,k):   # k 0 low .. 1 top, position on the shoe front
    y=-.095+.066*k; z=.30; h=ut.ray_cast(Vc((x,y-.12,.062+.075*k+.12)),Vc((0,.7071,-.7071))); 
    if h[0] is None: return None
    return np.array(h[0]),np.array(h[1])
TON=[]
for k in np.linspace(.50,1.0,7):
    p,no=onramp(0,k); TON.append([p+np.array([x,0,0])+np.array([0,-.55,.83])*(.0025-.18*abs(x)**1.2) for x in(-.017,-.010,0,.010,.017)])
top=np.array(TON[-1]); TON+= [top+[0,.003,.014],top+[0,.009,.018],top+[0,.013,.010]]
LAC=[]; ks=np.linspace(.10,.97,7)
for i,k in enumerate(ks):
    wd=.0165+.004*k
    for sg in(1,-1):
        P=[]
        for q in np.linspace(-1,1,9):
            kk=np.clip(k+(q*sg)*.045,0,1); r=onramp(q*wd,kk)
            if r is None: continue
            p,no=r; no=no if no[2]>0 else -no; P.append(p+no*(.0036+.0016*(1-q*q)+(.0010 if sg>0 else 0)))
        P=np.array(P); LAC.append(tube(P,.0036,.0014,6,N=np.tile([0,.55,.83],(len(P),1))*0+np.cross(unit(np.gradient(P,axis=0)),[0,-.55,.83]),vs=60,power=.8))
kt,no=onramp(0,.99)
for sg in(1,-1):
    b=kt+np.array([0,-.010,.006]); LAC.append(tube(catmull([b,b+[sg*.012,-.006,.004],b+[sg*.024,-.006,-.008],b+[sg*.018,-.008,-.018],b+[sg*.006,-.006,-.008],b],13),.0032,.0014,6,vs=60)); LAC.append(tube(catmull([b,b+[sg*.010,-.008,-.012],b+[sg*.017,-.012,-.030]],7),.0030,.0014,6,vs=60))
LAC.append(tube(np.array([b+[-.005,-.001,0],b+[.005,-.001,0]]),.0044,.0036,7,vs=60))
v,f,u=strip(np.array(TON)); TONGUE=(v,f,u)
def putshoe(v,s):
    a=np.radians(9); c,q=np.cos(a),np.sin(a); p=v@np.array([[c,-q,0],[q,c,0],[0,0,1]])          # toes a little outward
    p=v.copy(); p[:,0],p[:,1]=v[:,0]*c-v[:,1]*q,v[:,0]*q+v[:,1]*c; p=p*[1.14,1.12,1.10]; p+=[.1135,.004,0]; return p if s=='Left' else mx(p)
for s in('Left','Right'):
    for n_,(v,f,u),rect,mat in(('sole',SOLE,'sole','cloth'),('upper',UPPER,'upper','cloth'),('tongue',TONGUE,'tongue','cloth'),('laces',join(LAC),None,'lace')):
        p=putshoe(v,s); 
        nrm=0
        fl=f; uu=u
        if s=='Right': fl=[q[::-1] for q in f]; uu=np.concatenate([u[i:i+len(q)][::-1] for i,q in zip(np.r_[0,np.cumsum([len(q) for q in f])[:-1]],f)])
        w=wleg(p,s); g=ss(.110,.158,p[:,2]); w={k:x for k,x in w.items()}; tb=1-ss(-.112,-.068,p[:,1]); w={s+'Leg':.85*g,s+'Foot':(1-.85*g)*(1-tb),s+'ToeBase':(1-.85*g)*tb}
        add(n_+s[0],p,fl,uu,mat,w,**({'rp':v.copy(),'rect':rect} if rect else {}))
