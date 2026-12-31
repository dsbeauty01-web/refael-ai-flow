"""Rio stage 5: every piece of Rio as a light mesh with UVs, skin weights and painter coordinates -> build/model.pkl"""
import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); exec(open(HERE+'/lib_parts.py').read())
import re
SNOW=pickle.load(open(W+'/build/snow.pkl','rb')); rng=np.random.default_rng(4)
def norms(v,f):
    n=np.zeros_like(v)
    for q in f:
        a=np.cross(v[q[1]]-v[q[0]],v[q[2]]-v[q[0]]) if len(q)==3 else np.cross(v[q[2]]-v[q[0]],v[q[3]]-v[q[1]])
        for i in q: n[i]+=a
    return unit(n)
def flip(f,u,four=True): return [q[::-1] for q in f],np.concatenate([u[i:i+len(q)][::-1] for i,q in zip(np.r_[0,np.cumsum([len(q) for q in f])[:-1]],f)])
# ================= head
def dropf(name,keep):
    d=D[name]; u=d['uv']; f=d['faces']; st=np.r_[0,np.cumsum([len(q) for q in f])]; kf=[i for i,q in enumerate(f) if keep(i,q)]
    used=np.unique(np.concatenate([f[i] for i in kf])); r=-np.ones(len(d['w']),int); r[used]=np.arange(len(used))
    return used,[tuple(r[list(f[i])]) for i in kf],np.vstack([u[st[i]:st[i+1]] for i in kf]),[d['mat'][i] for i in kf]
def shapes(n,used,fix=None):
    d=D[n]['shapes']; b=d['neutral'][used].copy(); o={}
    for k,c in d.items():
        if k=='neutral': continue
        e=c[used]-b; e=e if fix is None else e*fix[:,None]
        o[k]=e if np.abs(e).max()>2e-5 else np.zeros_like(e)
    return b,o
hn=D['head']['shapes']['neutral']; used,f,uv,mt=dropf('head',lambda i,q:np.mean(hn[list(q),2])>1.312); v,sh=shapes('head',used)
r=np.hypot(v[:,0],(v[:,1]-.011)/.95); k=np.minimum(1,np.interp(v[:,2],[1.30,1.33,1.350,1.365,1.38,1.395],[.056,.052,.049,.050,.056,.3])/r); v[:,0]*=k; v[:,1]=.011+(v[:,1]-.011)*k
hw=wcloth(v,'head'); t=ss(1.365,1.425,v[:,2]+.45*np.clip(-.02-v[:,1],0,.10)); hw={'Neck':(1-t)*ss(1.30,1.36,v[:,2]),'Spine2':(1-t)*(1-ss(1.30,1.36,v[:,2])),'Head':t}
add('head',v,f,uv,'skin',hw,sh=sh,fm=mt,rp=v.copy())
# brows: thick inside, thin tail
used,f,uv,mt=dropf('brows',lambda i,q:True); v,sh=shapes('brows',used); a=np.abs(v[:,0]); bi=np.round(a,3); xs=np.linspace(a.min(),a.max(),9); mid=np.interp(a,xs,[v[np.abs(a-x)<.007,2].mean() for x in xs]); th=np.interp(a,[.010,.030,.055,.078],[1.15,1.35,1.0,.40]); th=th*np.sqrt(np.clip((a-a.min()+.0015)/.012,0,1)); v[:,2]=mid+(v[:,2]-mid)*th; v[:,1]-=.0004
add('brows',v,f,uv,'brow',one(len(v),'Head'),sh=sh,rp=v.copy())
for n in('teethT','teethB','gumsT','gumsB'):
    vn=D[n]['shapes']['neutral']; used,f,uv,mt=dropf(n,lambda i,q:np.mean(vn[list(q),1])<-.085 and not(n=='teethT' and np.mean(np.abs(vn[list(q),0]))<.0012)); v,sh=shapes(n,used); 
    if n=='teethT':                    # the small gap between his two front teeth
        a=np.abs(v[:,0]); s_=np.sign(v[:,0]); v[:,0]=s_*(a+np.where(a<.018,.0*(1-a/.018),0)); v[:,0]=np.where((a<.009),s_*np.maximum(np.abs(v[:,0]),.0007),v[:,0]); zt=v[:,2].max(); v[:,2]=zt+(v[:,2]-zt)*(1+.22*np.exp(-(a/.016)**2))
    add(n,v,f,uv,'teeth' if n[0]=='t' else 'gum',one(len(v),'Head'),sh=sh)
used,f,uv,mt=dropf('tongue',lambda i,q:np.mean(D['tongue']['shapes']['neutral'][list(q),1])<-.05); v,sh=shapes('tongue',used); add('tongue',v,f,uv,'tongue',one(len(v),'Head'),sh=sh)
# eyes: own eyeballs, a half ball that follows the front of the old eye, with a small clear bulge over the iris
EYE={}; en=D['eyes']['shapes']['neutral']
from scipy.spatial import cKDTree
for s,sg in(('Left',1),('Right',-1)):
    q=en[en[:,0]*sg>0]; c=(q.min(0)+q.max(0))/2; ra=(q.max(0)-q.min(0))/2*[1,1,1]; EYE[s]=c+[0,.006,0]; gz=np.radians(3.5)*0
    rings=np.r_[0,.10,.20,.29,.37,.42,.52,.68,.88,1.10,1.32,1.5]; m=26; V_=[];U_=[]
    for th in rings:
        for j in range(m): a=2*np.pi*j/m; d=np.array([np.sin(th)*np.cos(a),-np.cos(th),np.sin(th)*np.sin(a)]); b=.0011*(1-ss(.30,.46,th)); V_.append(c+d*(ra+b)); U_.append((.5+th/3.1*np.cos(a),.5+th/3.1*np.sin(a)))
    V_=np.array(V_); U_=np.array(U_); F_=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(1,len(rings)-1) for j in range(m)]+[(0,m+(j+1)%m,m+j)[::-1] for j in range(m)]
    F_=[q[::-1] for q in F_]
    keep=np.unique(np.concatenate([list(q) for q in F_])); re_=-np.ones(len(V_),int); re_[keep]=np.arange(len(keep)); F_=[tuple(re_[list(q)]) for q in F_]; V_=V_[keep]; U_=U_[keep]
    n=norms(V_,F_); 
    if np.sum(n*(V_-c))<0: F_=[q[::-1] for q in F_]
    add('eye'+s[0],V_,F_,np.vstack([U_[list(q)] for q in F_]),'eye',one(len(V_),s+'Eye'))
# ================= hands (Snow's), right one becomes the white glove
b=SNOW['body']; bv=b['shapes']['neutral']; BN=SNOW['bones']; SW=np.array(BN['Wrist.L'][0]); SE=np.array(BN['Forearm.L'][0]); sx=unit(SW-SE); sy=unit(np.cross([0,0,1.],sx)); sz=np.cross(sx,sy); rx=fd; ry=unit(np.cross([0,0,1.],rx)); rz=np.cross(rx,ry); LF=np.linalg.norm(SW-SE); HAND=.86
def hand_xf(c):
    c=np.atleast_2d(np.asarray(c,float)); q=c-SW; a,b_,z=q@sx,q@sy,q@sz; k=ss(-.09,.0,a); rad=.86*(1-k)+HAND*k; a=np.where(a<0,a*.232/LF,a*HAND); return J['LeftHand']+a[:,None]*rx+(b_*rad)[:,None]*ry+(z*rad)[:,None]*rz
FJ={}
for F in FING:
    for i in(1,2,3): h,t=BN[f'Finger_{F}{i}.L']; FJ[f'LeftHand{F}{i}']=(hand_xf(h)[0],hand_xf(t)[0])
for s,sg in(('Left',1),('Right',-1)):
    fs=b['faces']; st=np.r_[0,np.cumsum([len(q) for q in fs])]; kf=[i for i,q in enumerate(fs) if np.mean(bv[list(q),0])*sg>.494]; used=np.unique(np.concatenate([fs[i] for i in kf])); r=-np.ones(len(bv),int); r[used]=np.arange(len(used)); f=[tuple(r[list(fs[i])]) for i in kf]
    uv=np.vstack([b['uv'][st[i]:st[i+1]] for i in kf]); 
    lo=uv[:,0]<2; u2=uv.copy(); base=2.505 if sg>0 else 2.005; u2[~lo,0]=(uv[~lo,0]-base)/.49; u2[~lo,1]=uv[~lo,1]*.80+.20
    x0=1.751 if sg>0 else 1.054; u2[lo,0]=.02+(uv[lo,0]-x0)/.1945*.60; u2[lo,1]=.005+(uv[lo,1]-.1915)/.2135*.19
    c=bv[used]; q=hand_xf(c if sg>0 else mx(c)); base_=warm(q,'Left'); acc={}; pre='.L' if sg>0 else '.R'
    for i,k in enumerate(used):
        for g_,x in b['w'][k]:
            m=re.match(r'DEF-Finger_(Thumb|Index|Middle|Ring|Pinky)(\d|_Carpal)'+re.escape(pre),g_)
            if m: acc.setdefault('LeftHand'+(m[1]+m[2] if m[2][0]!='_' else ''),np.zeros(len(used)))[i]+=x
            elif g_=='DEF-Wrist'+pre: acc.setdefault('LeftHand',np.zeros(len(used)))[i]+=x
    tot=sum(acc.values()); h=(q-J['LeftHand'])@fd; far=ss(.004,.03,h)*(tot>.1); o={k:x*(1-far) for k,x in base_.items()}
    for k,x in acc.items(): o[k]=o.get(k,0)+far*x/np.maximum(tot,1e-6)
    ff=f if sg>0 else [q_[::-1] for q_ in f]
    if s=='Right':
        n=norms(q,ff); glove=ss(-.050,-.040,h); q=q+n*(.0036*glove)[:,None]
    if s=='Right': o={k.replace('Left','Right'):x for k,x in o.items()}; v=mx(q)
    else: v=q
    print(s,'arm from t=',((q-J['LeftForeArm'])@fd).min()/.232); add('arm'+s[0],v,f,u2,'hand',smooth_w(o,f,2),h=h)
def ringband(t0,prof,s,name,m=30,per=1.,squash=.86,rect=None):
    """ring round the forearm; t0 = distance from the wrist"""
    a=np.linspace(0,2*np.pi,m,endpoint=False); rows=[J['LeftHand']+fd*(t0+dt)+r*(np.cos(a)[:,None]*ry+squash*np.sin(a)[:,None]*rz) for r,dt in prof]; v,f,u=strip(rows,True)
    if s=='Right': v=mx(v)
    n=norms(v,f); c=(J['LeftHand'] if s=='Left' else mx(J['LeftHand']))+0
    if np.sum(n*(v-(c+((v-c)@(fd if s=='Left' else mx(fd)))[:,None]*(fd if s=='Left' else mx(fd)))))<0: f,u=flip(f,u)
    add(name,v,f,u,rect or name,warm(v,s),rp=v.copy())
hv=OUT['armL']['v']; h=OUT['armL']['h']; q=hv-J['LeftHand']; R0=lambda t:np.percentile(np.hypot(q@ry,q@rz/.86)[np.abs(h-t)<.012],85)
print('wrist radius',R0(-.01),R0(-.04),R0(-.1),R0(-.2))
w0=R0(-.035); ringband(-.056,[(w0-.002,-.003),(w0+.006,-.001),(w0+.0095,.007),(w0+.0100,.016),(w0+.0095,.025),(w0+.006,.033),(w0-.002,.035)],'Left','wrist')
w0=R0(-.055); ringband(-.080,[(w0-.003,.004),(w0+.0035,-.001),(w0+.0055,.003),(w0+.0058,.014),(w0+.0052,.024),(w0+.0030,.028),(w0+.0015,.030),(w0+.0008,.040)],'Right','glovecuff')
# ================= t-shirt from the simulation, every second column
T_=C['tee']; m,nz=T_['m'],T_['n']; R_=T_['sim'].reshape(nz,m,3); r0=T_['rest'].reshape(nz,m,3); ri=np.unique(np.r_[np.arange(0,nz,2),nz-1]); hemin=[R_[0]*[.97,.97,1]+[0,0,.012],R_[0]*[.985,.985,1]+[0,0,-.0015]]
rows=[hemin[0][::2],hemin[1][::2]]+[R_[i][::2] for i in ri]; rr=[r0[0][::2]-[0,0,.004],r0[0][::2]-[0,0,.002]]+[r0[i][::2] for i in ri]
v,f,u=strip(rows,True); rp=np.vstack(rr); jt0=BVHTree.FromPolygons([tuple(x) for x in C['jack']['sim']],C['jack']['f'])
for i,p in enumerate(v):                 # never through the jacket
    c=np.array([0,.012,p[2]]); d=p-c; l=np.linalg.norm(d); h=jt0.ray_cast(Vc(c),Vc(d/l))
    if h[0] is not None and h[3]<l+.006: v[i]=c+d/l*(h[3]-.006)
    if p[2]<.95 and np.abs(np.arctan2(p[0],-(p[1]-.012)))>.70:
        h=jt0.ray_cast(Vc((0,.012,.953)),Vc(d/l))
        if h[0] is not None and h[3]<l+.017: v[i]=c+d/l*(h[3]-.017)
nv_=f; ph_=np.abs(np.arctan2(rp[:,0],-(rp[:,1]-.010))); kf_=[i for i,q in enumerate(f) if (max(ph_[k] for k in q)<1.30 and min(abs(rp[k,0]) for k in q)<PP['E0']+PP['E1']*(np.mean([rp[k,2] for k in q])-PP['HEM'])+(.022 if np.mean([rp[k,2] for k in q])>PP['HEM'] else 9)) or min(rp[k,2] for k in q)>1.285]; u=np.vstack([u[4*i:4*i+4] for i in kf_]); f=[f[i] for i in kf_]; us_=np.unique(np.concatenate([list(q) for q in f])); re_=-np.ones(len(v),int); re_[us_]=np.arange(len(us_)); f=[tuple(re_[list(q)]) for q in f]; vfull,ffull=v,nv_; v=v[us_]; rp=rp[us_]      # the back of the shirt is never seen
kb=1-ss(.90,.98,rp[:,2]); add('tee',v,f,u,'cloth',smooth_w(mixw((1-kb,wcloth(np.minimum(rp,[9,9,1.30]),'torso')),(kb,wcloth(rp,'jog'))),f,3),rp=rp,hi=subdiv(T_['sim'],T_['f'],None,1)); TV,TF=vfull,ffull
top=R_[-1][::2]; c0=np.array([0,.011]); d_=unit(np.c_[top[:,:2]-c0,np.zeros(len(top))]); rows=[top+d_*o+[0,0,z] for o,z in((.001,-.004),(.0028,-.002),(.0034,.004),(.0022,.010),(-.0004,.0125),(-.0032,.010),(-.004,.0))]
v,f,u=strip(rows,True); add('crew',v,f,u,'cloth',wcloth(np.minimum(v,[9,9,1.31]),'torso'),rp=v.copy())
# ================= trousers
g_=C['jog']['grid']; M,K,RU,RL=g_['M'],g_['K'],g_['RU'],g_['RL']; js=C['jog']['sim']; jr=C['jog']['rest']; ri=np.arange(0,RU+RL+1,2); ci=np.r_[np.arange(0,M+K,2),M+K]; vid={};lv=[];lf=[];lu=[]
for side in(0,1):
    vr=g_['vr'][side]
    def vi(i,j):
        q=vr[i,j%(M+K)]
        if q not in vid: vid[q]=len(lv); lv.append(q)
        return vid[q]
    for a_,i in enumerate(ri[:-1]):
        i2=ri[a_+1]
        for b_,j in enumerate(ci[:-1]):
            j2=ci[b_+1]
            if i<RU and j>=M: continue
            q=[(i,j),(i2,j),(i2,j2),(i,j2)]; q=q if side==0 else q[::-1]; lf.append(tuple(vi(*x) for x in q)); lu+=[((x[1]/(M+K))*.49+(.505 if side else .005),1-x[0]/(RU+RL)) for x in q]
lv=np.array(lv); tt0=BVHTree.FromPolygons([tuple(x) for x in TV],TF); js=js.copy()
for i,p in enumerate(js):                # the top of the trousers stays under the shirt
    if p[2]>.855:
        c=np.array([0,.010,max(p[2],.889)]); d=np.array([p[0],p[1]-.010,0]); l=np.linalg.norm(d)+1e-9; h=tt0.ray_cast(Vc(c),Vc(d/l))
        if h[0] is not None and h[3]<l+.012: k_=ss(.855,.882,p[2]); js[i,:2]=c[:2]+d[:2]/l*(l+(h[3]-.012-l)*k_)
add('joggers',js[lv],lf,lu,'cloth',smooth_w(wcloth(jr[lv],'jog'),lf,3),rp=jr[lv],hi=subdiv(js,C['jog']['f'],None,1)); PV,PF=js[lv],lf; PW=OUT['joggers']['w']
for s in('Left','Right'):
    c=np.array([.1178,.0185,PP['ZB']]); m=36; tt=np.linspace(0,2*np.pi,m,endpoint=False); cr_=lambda o,dz:np.stack([c[0]+(.049+o+.0011*np.cos(tt*18)*(o>.0015))*np.sin(tt),c[1]-(.049+o+.0011*np.cos(tt*18)*(o>.0015))*1.04*np.cos(tt),np.full(m,PP['ZB']+dz)],1)
    v,f,u=strip([cr_(*p) for p in((-.002,.012),(.0045,.008),(.0060,.000),(.0045,-.014),(.0025,-.030),(.0005,-.042),(-.003,-.044),(-.009,-.036))],True); 
    if s=='Right': v=mx(v); f,u=flip(f,u)
    add('cuff'+s[0],v,f,u,'cloth',wcloth(v,'leg'),rp=v.copy())
    rows=[np.stack([c[0]+r*np.sin(tt[::2]),c[1]+.004-r*1.1*np.cos(tt[::2]),np.full(m//2,z)],1) for z,r in((.200,.0405),(.186,.0415),(.165,.040),(.135,.040))]; v,f,u=strip(rows,True)
    if s=='Right': v=mx(v); f,u=flip(f,u)
    add('sock'+s[0],v,f,u,'cloth',one(len(v),s+'Leg'),rp=v.copy())
# cargo pockets: a bag and a flap standing off the outer thigh
pt=BVHTree.FromPolygons([tuple(x) for x in PV],PF)
def pocket(s,z0,z1,wd,a0,thick,n,m,name,edge=.25,flat=.0):
    rows=[];rps=[]; 
    for i in range(m):
        tv=i/(m-1); z=z0+(z1-z0)*tv; cx=np.interp(z,[.108,.48,.84],[.118,.108,.098]); row=[]
        for j in range(n):
            tu=j/(n-1); ang=a0+(tu-.5)*wd/.100; d=np.array([np.sin(ang),-np.cos(ang),0]); o=Vc((cx+d[0]*.3,.004+d[1]*.3,z)); h=pt.ray_cast(o,Vc(-d)); p=np.array(h[0]) if h[0] is not None else np.array([cx,0,z])+d*.1
            e=min(tu,1-tu,(tv)*.9*(m/n),(1-tv)*.9*(m/n)); rr_=ss(0,.10,e); row.append(p+d*(-.003+(thick+.003)*rr_+.0015*np.sin(tu*9+tv*5)*rr_)); 
        rows.append(row)
    rows=np.array(rows); k=np.array([.25,.5,.25]); R=rows.copy(); 
    for _ in range(3): R[1:-1,1:-1]=.5*R[1:-1,1:-1]+.125*(R[:-2,1:-1]+R[2:,1:-1]+R[1:-1,:-2]+R[1:-1,2:])
    v,f,u=strip(R); 
    if s=='Right': v=mx(v); f,u=flip(f,u)
    n_=norms(v,f); 
    if np.sum(n_[:,0])*(1 if s=='Left' else -1)<0: f,u=flip(f,u)
    K_=list(PW); A=np.stack([PW[k] for k in K_],1); w,_,_=bary(PV,PF,A,v); w=w*0+w.mean(0)*.5+w*.5; add(name+s[0],v,f,u,'cloth',{k:w[:,i] for i,k in enumerate(K_)},rp=v.copy())
for s in('Left','Right'):
    pocket(s,.560,.722,.112,np.radians(60),.021,11,11,'pock'); pocket(s,.678,.736,.122,np.radians(60),.027,11,7,'flap')
# ================= jacket, shoes, hair
exec(open(HERE+'/r5_jacket.py').read())
# standing collar, a little open at the front, with the zip running up its edge
nk=(np.abs(rest[:,2]-PP['NECK'])<.0015); np_=sim[nk]; cc_=np.array([0,.012]); na=np.arctan2(np_[:,0],-(np_[:,1]-cc_[1])); a0=np.sort(np.abs(na))[1]; NN=48; tn=np.linspace(a0-.02,2*np.pi-a0+.02,NN); na2=np.where(na<0,na+2*np.pi,na); k_=np.argsort(na2); Rn=gaussian_filter1d(np.interp(tn,na2[k_],np.linalg.norm(np_[k_][:,:2]-cc_,axis=1)),3,mode='nearest'); fr=np.clip(np.cos(tn),0,1)**1.5; bk=np.clip(-np.cos(tn),0,1)
def nring(o,dz): r=Rn+o*(1+1.9*fr)-.004*bk*dz/.05; return np.stack([r*np.sin(tn),cc_[1]-r*np.cos(tn),PP['NECK']+dz*(1-.20*fr+.10*bk)],1)
rows=np.array([nring(*p) for p in((-.003,-.012),(.003,.001),(.0095,.012),(.0165,.025),(.0235,.039),(.0285,.051),(.0285,.056),(.0250,.057),(.0205,.049),(.0130,.032),(.0045,.013),(-.0045,-.006))]); COL=rows
v,f,u=strip(rows); w,_,_=follow(np.minimum(v,[9,9,PP['NECK']-.004])); add('collar',v,f,u,'cloth',w,rp=v.copy())
for s,j_,sg in(('L',0,1),('R',-1,-1)):
    P=COL[1:7,j_]; q=COL[1:7,1 if j_==0 else -2]; t_=unit(P-q); n_=unit(P-np.c_[np.zeros((6,1)),np.full(6,.012),P[:,2]]); rows=np.array([P-t_*.003+n_*.0022,P+t_*.0012+n_*.0026,P+t_*.0050+n_*.0014,P+t_*.0050-n_*.0016,P+t_*.0005-n_*.004]); v,f,u=strip(rows); nn=norms(v,f)
    if np.sum(nn[:12]@n_[2])<0: f,u=flip(f,u)
    w,_,_=follow(np.minimum(v,[9,9,PP['NECK']-.004])); add('czip'+s,v,f,u,'cloth',w,rp=v.copy())
def poly(pts,h,bev=.0010):
    pts=np.asarray(pts,float); n=len(pts); ar=.5*np.sum(pts[:,0]*np.roll(pts[:,1],-1)-np.roll(pts[:,0],-1)*pts[:,1]); pts=pts if ar>0 else pts[::-1]
    d=unit(np.roll(pts,-1,0)-np.roll(pts,1,0)); no=np.stack([d[:,1],-d[:,0]],1); ins=pts-no*bev; v=np.vstack([np.c_[pts,np.zeros(n)],np.c_[pts,np.full(n,h*.6)],np.c_[ins,np.full(n,h)]]); f=[]
    for k in(0,1): f+=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for i in range(n)]
    from mathutils.geometry import tessellate_polygon
    X2=lambda a,b:a[0]*b[1]-a[1]*b[0]
    f+=[tuple(2*n+q for q in (t if X2(ins[t[1]]-ins[t[0]],ins[t[2]]-ins[t[0]])>0 else t[::-1])) for t in tessellate_polygon([[Vc((x,y,0)) for x,y in ins]])]
    lo,hi=pts.min(0),pts.max(0); U=(v[:,:2]-lo)/(hi-lo); return v,f,np.vstack([U[list(q)] for q in f])
jt=BVHTree.FromPolygons([tuple(x) for x in JV],JF)
def place(shape,x,z,rot,h=.0035):
    l=jt.ray_cast(Vc((x,-.6,z)),Vc((0,1,0))); nn=np.mean([np.array(jt.ray_cast(Vc((x+a,-.6,z+b)),Vc((0,1,0)))[1] or (0,-1,0)) for a in(-.014,0,.014) for b in(-.012,0,.012)],0); nn=nn if nn[1]<0 else -nn; nn=nn/np.linalg.norm(nn); X=unit(np.cross([0,0,1],nn)); Y=np.cross(nn,X); c,s=np.cos(rot),np.sin(rot); v,f,u=poly(shape,h); xy=v[:,:2]@np.array([[c,s],[-s,c]]); return np.array(l[0])+xy[:,:1]*X+xy[:,1:2]*Y+nn*(v[:,2:3]+.0020),f,u
rr=lambda w,h,r:[(sx_*(w-r)+r*np.cos(a),sy_*(h-r)+r*np.sin(a)) for sx_,sy_,a0_ in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)) for a in np.radians([a0_,a0_+45,a0_+90])]
bolt=np.array([(.004,.019),(-.0095,-.002),(-.0015,-.001),(-.006,-.019),(.0095,.004),(.001,.003),(.0085,.018)])*1.35
for n_,sh_,x,z,rot,m_ in(('pinTape',rr(.0235,.0158,.0030),.094,1.232,.16,'tape'),('pinBolt',bolt,.104,1.178,-.08,'gold')):
    v,f,u=place(sh_,x,z,rot); w,_,_=follow(v.mean(0)[None]); add(n_,v,f,u,m_,{k:np.full(len(v),x_[0]) for k,x_ in w.items()})
metal=[]
for sg in(1,-1):
    z_=OUT['zip'+('L' if sg>0 else 'R')]['v']; p=z_[z_[:,2]<PP['HEM']-.03].mean(0)+[0,-.004,0]
    for zc,wd,hh in((.012,.0050,.006),(-.008,.0036,.014)): metal.append(tube(np.array([p+[0,-.0014,zc+hh],p+[0,-.0018,zc-hh]]),wd,.0015,8,power=.6))
v,f,u=join(metal); w,_,_=follow(v); add('metal',v,f,u,'metal',w)
exec(open(HERE+'/r5_shoe.py').read())
for s in('Left','Right'):              # pull loops at the heel
    P=putshoe(np.array([[0,.066,.128],[0,.074,.142],[0,.074,.158],[0,.066,.166],[0,.058,.158],[0,.056,.146]]),'Left'); P=P if s=='Left' else mx(P); v,f,u=tube(catmull(P,10),.0085,.0016,6,N=np.tile([1.,0,0],(10,1)),power=.6); add('loop'+s[0],v,f,u,'loop',one(len(v),s+'Foot'))
exec(open(HERE+'/r5_hair.py').read())
tot=0; G={}
for k,p in OUT.items(): t=sum(len(q)-2 for q in p['f']); tot+=t; G[k]=t
print('TOTAL tris',tot,G)
pickle.dump(dict(parts=OUT,joints=JN,fingers=FJ,cloth=PP,eyes=EYE),open(W+'/build/model.pkl','wb'))
