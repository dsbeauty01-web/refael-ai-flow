# head, eyes, mouth, arms, neck, ankles
FACE={'sh':{}}
def dropf(name,keep):
    d=D[name]; u=d['uv']; f=d['faces']; st=np.r_[0,np.cumsum([len(q) for q in f])]; kf=[i for i,q in enumerate(f) if keep(i,q)]
    used=np.unique(np.concatenate([f[i] for i in kf])); re=-np.ones(len(d['w']),int); re[used]=np.arange(len(used))
    return used,[tuple(re[list(f[i])]) for i in kf],(np.vstack([u[st[i]:st[i+1]] for i in kf]) if u is not None else None),[d['mat'][i] for i in kf]
neutral=D['head']['shapes']['neutral']
TOOTH={'teethT':(0,-.001,-.0075),'gumsT':(0,-.001,-.0075),'teethB':(0,.001,-.004),'gumsB':(0,.001,-.004)}
def shapes(n,used,extra=(0,0,0),warp=True):
    d=D[n]['shapes']; b=head_xf(d['neutral'][used]+np.array(extra),warp); out={}
    for k,c in d.items():
        if k=='neutral': continue
        e=head_xf(c[used]+np.array(extra),warp)-b
        if np.abs(e).max()>2e-5: out[k]=e
    return b,out
used,f,uv,mt=dropf('head',lambda i,q:(lambda c:not((c[2]<1.388 and c[1]>-.042) or (D['head']['mat'][i]==1 and ((c[2]<1.424 and c[1]>-.03) or c[2]<1.409))))(head_xf(neutral[list(q)]).mean(0))); v,sh=shapes('head',used)
# ears a little smaller and closer to the head
rp_=head_xf(neutral[used],False); ek=ss(.091,.101,np.abs(rp_[:,0]))*ss(1.425,1.436,rp_[:,2])*(1-ss(1.525,1.538,rp_[:,2]))*(rp_[:,1]>-.035); ev=ek>.5; ec=np.array([.093,v[ev,1].min()+.35*np.ptp(v[ev,1]),(v[ev,2].min()+v[ev,2].max())/2]); q_=np.c_[np.abs(v[:,0]),v[:,1:]]; q_=q_+ek[:,None]*((q_-ec)*([.70,.84,.84])+ec-q_); v=np.c_[np.sign(v[:,0])*q_[:,0],q_[:,1:]]
hw=wcloth(v,'head'); t=ss(1.385,1.425,v[:,2]+.35*np.clip(-.02-v[:,1],0,.06)); hw={'Neck':1-t,'Head':t}
add('head',v,f,uv,'skin',hw,sh=sh,fm=mt,rp=head_xf(neutral[used],False))
def soft(v,f,sh):
    '''one step of smoothing, the face shapes go along'''
    b,g=subdiv(v,f); return b,g,{k:subdiv(v+e,f)[0]-b for k,e in sh.items()}
def mouthgap(k,xs):
    '''upper edge and height of the open mouth at every x, for a face shape'''
    h=OUT['head']; V_=h['v']+h['sh'][k]; T=BVHTree.FromPolygons([tuple(x) for x in V_],h['f']); o=[]
    for x in xs:
        zz=np.arange(1.455,1.385,-.0004); y=[]
        for z in zz: q=T.ray_cast((x,-.3,z),(0,1,0)); y.append(q[0][1] if q[0] is not None else 9)
        y=np.array(y); lip=np.min(y[(zz<1.445)]); op=[i for i in range(len(zz)) if y[i]>lip+.011+.35*abs(x)**1.0*.6 and zz[i]<1.44]
        o.append((zz[op[0]],zz[op[0]]-zz[op[-1]]) if op else (np.nan,0))
    return np.array(o)
def lashset(v,f,sh):
    '''long lashes on the outer half of the upper lid: thin curved spikes that follow the lid'''
    from scipy.spatial import cKDTree
    L=[];S_=[];t=cKDTree(v)
    for sg in(-1,1):
        q=v[v[:,0]*sg>0]; e=np.array([.038*sg,0,1.4903]); a=np.degrees(np.arctan2(q[:,2]-e[2],(q[:,0]-e[0])*sg)); r=np.hypot(q[:,0]-e[0],q[:,2]-e[2])
        for ang,ln,w in((112,.0026,.0012),(100,.0032,.0013),(89,.0038,.0014),(79,.0044,.0015),(69,.0052,.0016),(60,.0062,.0018),(51,.0074,.0019),(43,.0088,.0020),(35,.0102,.0020),(26,.0110,.0021),(17,.0112,.0022),(8,.0095,.0020)):
            k=np.where(np.abs(((a-ang+180)%360)-180)<14)[0]
            if not len(k): print('no lid at',ang); continue
            k=k[np.argsort(r[k])[len(k)//3:max(len(k)//3+2,2*len(k)//3)]] if len(k)>5 else k; p0=q[k].mean(0); p0=q[k[np.argmin(np.linalg.norm(q[k]-p0,axis=1))]]
            o=np.array([sg*np.cos(np.radians(ang*.80)),-.55,np.sin(np.radians(ang*.80))]); o/=np.linalg.norm(o); up=np.array([0,-.15,1.]); s=np.linspace(0,1,5); P=p0+o*(ln*s)[:,None]+up*(ln*.62*s**2)[:,None]; P[0]-=o*.001
            L.append(tube(P,w*(1-s)**.7+.00012,w*.6*(1-s)**.7+.0001,5)); S_.append(np.full(len(L[-1][0]),t.query(p0)[1]))
    lv,lf,_=join(L); ix=np.concatenate(S_); n0=len(v); return np.vstack([v,lv]),f+[tuple(np.array(q)+n0) for q in lf],{k:np.vstack([e,e[ix]]) for k,e in sh.items()}
for n,m in(('lashes','dark'),):
    used,f,uv,mt=dropf(n,lambda i,q:True); v,sh=shapes(n,used); 
    v0_=v.copy(); v,f,sh=lashset(v,f,sh)
    add(n,v,f,np.tile([.5,.5],(sum(map(len,f)),1)),m,one(len(v),'Head'),sh=sh,root=v0_)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'p_brows.py')).read())
for n in('teethT','teethB'):                  # the gums poked through the cheeks and are never seen: left out
   
    vn=D[n]['shapes']['neutral']; used,f,uv,mt=dropf(n,lambda i,q:np.mean(vn[list(q),1])<-.072); v,sh=shapes(n,used,TOOTH[n]); wd_=.95 if n[-1]=='T' else .90; v[:,0]*=wd_
    for k_ in sh: sh[k_][:,0]*=wd_
    # the upper row follows the smiling lip, the lower row hides behind the lower lip
    if n=='teethT':
        xs=np.linspace(-.036,.036,37); gp=mouthgap('smileOpen',xs); ok=gp[:,1]>.0015; print('smile opening mm',np.round(gp[ok][:,1]*1000,1),'width',xs[ok][[0,-1]])
        edge=[]; V1=v+sh.get('smileOpen',0)
        for x in xs: k_=np.abs(V1[:,0]-x)<.005; edge.append(V1[k_,2].min() if k_.any() else np.nan)
        edge=np.array(edge); want=gp[:,0]-np.minimum(.0092,gp[:,1]*.64); ok&=~np.isnan(edge); c_=np.polyfit(xs[ok]**2,(want-edge)[ok],2); lim_=np.abs(xs[ok]).max(); dz=np.polyval(c_,np.minimum(np.abs(v[:,0]),lim_)**2); print('teeth shift mm',np.round((want-edge)[ok]*1000,1)); e=sh.get('smileOpen',np.zeros_like(v)); e[:,2]+=dz; sh['smileOpen']=e
        for k_ in('viseme_O','viseme_U','mouthPucker','viseme_CH'): e=sh.get(k_,np.zeros_like(v)).copy(); e[:,2]+=.0055 if k_!='viseme_CH' else 0; sh[k_]=e
    else: v[:,1]+=.003; v[:,2]-=.0022; sh['smileOpen'][:,2]-=.0065
    add(n,v,f,np.tile([.5,.5],(sum(map(len,f)),1)),'teeth' if n[0]=='t' else 'gum',one(len(v),'Head'),sh=sh)
# a dark curtain behind the teeth closes the mouth from every side; its lower part goes down with the jaw
xs=np.linspace(-.041,.041,13); G_=[]
for z_ in np.linspace(1.447,1.407,7): G_.append(np.stack([xs,-.090+.0235*(xs/.030)**2*.9,np.full(13,z_)],1))
v,f,u=strip(G_); c=np.cross(v[f[0][1]]-v[f[0][0]],v[f[0][2]]-v[f[0][0]]); f=f if c[1]<0 else [q[::-1] for q in f]
hv0,hs0=OUT['head']['v'],OUT['head']['sh']; chin=[int(np.argmin(np.linalg.norm(hv0-np.array([x_*.8,-.112,1.408]),axis=1)*1.0+(np.abs(hv0[:,1])<.095)*9)) for x_ in xs]; row=np.repeat(np.linspace(0,1,7)**1.0,13); col=np.tile(np.arange(13),7); sh={}
for k_,e in hs0.items():
    if k_[:3] in('jaw','smi','vis'): d_=np.zeros_like(v); d_[:,2]=np.minimum(e[np.array(chin)[6],2],0)*1.05*np.clip(row*1.6,0,1)*(1-.35*(np.abs(xs[col])/.041)**2); sh[k_]=d_
skinf=[q for q,m_ in zip(OUT['head']['f'],OUT['head']['fm']) if m_==0]
def inside(p,V_):               # never lower than the skin under the jaw
    T=BVHTree.FromPolygons([tuple(x) for x in V_],skinf); q=p.copy()
    for i,a_ in enumerate(p):
        h=T.ray_cast((a_[0],a_[1],1.30),(0,0,1)); lim=h[0][2]+.0055 if h[0] is not None else 1.425; q[i,2]=min(max(a_[2],lim),1.447)
    return q
v1=inside(v,hv0)
for k_ in sh: sh[k_]=inside(v+sh[k_],hv0+hs0[k_])-v1
v=v1; add('mouthbag',v,f,np.tile([.5,.5],(sum(map(len,f)),1)),'gum',one(len(v),'Head'),sh=sh)
EYE={}
for n,s in(('eyeL','Left'),('eyeR','Right')):
    vn=D[n]['shapes']['neutral']; cy=vn[:,1].mean(); used,f,uv,mt=dropf(n,lambda i,q:np.mean(vn[list(q),1])<cy+.004); v,sh=shapes(n,used,(0,0,0),False)
    EYE[s]=head_xf(vn,False).mean(0); add(n,v,f,uv,'eye',one(len(v),s+'Eye'),fm=mt)
# neck under the scarf
a=np.linspace(0,2*np.pi,20,endpoint=False); rows=[]; hv_=OUT['head']['v']; ec_={}
for g_ in OUT['head']['f']:
    for i in range(len(g_)): e_=(min(g_[i],g_[(i+1)%len(g_)]),max(g_[i],g_[(i+1)%len(g_)])); ec_[e_]=ec_.get(e_,0)+1
bn_=np.unique([i for e_,k_ in ec_.items() if k_==1 for i in e_]); q=hv_[bn_]; q=q[(np.abs(q[:,0])<.06)&(q[:,2]<1.415)&(q[:,1]>-.045)]; cy0=(q[:,1].max()+q[:,1].min())/2; rx=np.abs(q[:,0]).max(); ry=(q[:,1].max()-q[:,1].min())/2; print('neck ring',rx,ry,cy0,q[:,2].min())
for z,k,cy in((1.424,.92,cy0),(1.406,.970,cy0),(1.391,1.0,cy0),(1.374,1.012,cy0),(1.355,1.03,cy0+.001),(1.335,1.08,.015),(1.31,1.3,.016)): rows.append(np.stack([rx*k*np.sin(a),cy-ry*k*np.cos(a),np.full(20,z)],1))
v,f,u=strip(rows,True); add('neck',v,f,np.tile([.5,.5],(len(u),1)),'skinflat',{'Neck':1-ss(1.395,1.43,v[:,2])*.8,'Head':ss(1.395,1.43,v[:,2])*.8})
# arms
dv=D['arms']['shapes']['neutral']; FJ=finger_joints(D['bones'])
def armpart(side):
    sg=1 if side=='Left' else -1
    used,f,uv,_=dropf('arms',lambda i,q:np.mean(dv[list(q),0])*sg>0)
    c=dv[used]; v=hand_xf(c if sg>0 else mx(c)); s=v.copy(); v=v if sg>0 else mx(v)
    base=warm(v,side); W_={k:x.copy() for k,x in base.items()}; hnd=base[side+'Hand']; fw={}
    import re
    fing=np.zeros((len(used),0)); names=[]
    acc={}
    for i,q in enumerate(used):
        for g,x in D['arms']['w'][q]:
            m=re.match(r'fing_(thumb|ind|mid|ring|lit)_(\d)_def_'+('L' if sg>0 else 'R'),g)
            if m:
                F={b:a for a,b in FING.items()}[m[1]]; k=int(m[2])-(0 if m[1]=='thumb' else 1)
                b=side+'Hand'+(F+str(k) if k>0 else ''); acc.setdefault(b,np.zeros(len(used)))[i]+=x
            elif g=='hand_def_'+('L' if sg>0 else 'R'): acc.setdefault(side+'Hand',np.zeros(len(used)))[i]+=x
    tot=sum(acc.values()); ok=tot>.15; h=(s-J['LeftHand'])@fd; far=ss(.015,.04,h)*ok
    o={k:x*(1-far) for k,x in base.items()}
    for k,x in acc.items(): o[k]=o.get(k,0)+far*x/np.maximum(tot,1e-6)
    return v,f,uv,smooth_w(o,f,2)
for s in('Left','Right'):
    v,f,uv,w=armpart(s); add('arm'+s[0],v,f,uv,'hand',w)
    print('  arm starts at t=',(((v if s=='Left' else mx(v))-J['LeftForeArm'])@fd).min()/.232)
    c=np.array([.1105,.021]); rows=[]
    for z,r in((.212,.034),(.18,.033),(.15,.033),(.125,.035)): rows.append(np.stack([(c[0]+r*np.sin(a[::2])),c[1]-r*1.1*np.cos(a[::2]),np.full(10,z)],1))
    v,f,u=strip(rows,True); v=v if s=='Left' else mx(v); f=f if s=='Left' else [q[::-1] for q in f]; add('ankle'+s[0],v,f,np.tile([.5,.5],(len(u),1)),'skinflat',one(len(v),s+'Leg'))
