# head, eyes, mouth, arms, neck, ankles
FACE={'sh':{}}
def dropf(name,keep):
    d=D[name]; u=d['uv']; f=d['faces']; st=np.r_[0,np.cumsum([len(q) for q in f])]; kf=[i for i,q in enumerate(f) if keep(i,q)]
    used=np.unique(np.concatenate([f[i] for i in kf])); re=-np.ones(len(d['w']),int); re[used]=np.arange(len(used))
    return used,[tuple(re[list(f[i])]) for i in kf],(np.vstack([u[st[i]:st[i+1]] for i in kf]) if u is not None else None),[d['mat'][i] for i in kf]
neutral=D['head']['shapes']['neutral']
TOOTH={'teethT':(0,-.001,-.0075),'gumsT':(0,-.001,-.0075),'teethB':(0,.001,-.004),'gumsB':(0,.001,-.004)}
def shapes(n,used,extra=(0,0,0)):
    d=D[n]['shapes']; b=head_xf(d['neutral'][used]+np.array(extra)); out={}
    for k,c in d.items():
        if k=='neutral': continue
        e=head_xf(c[used]+np.array(extra))-b
        if np.abs(e).max()>2e-5: out[k]=e
    return b,out
used,f,uv,mt=dropf('head',lambda i,q:(lambda c:not((c[2]<1.366 and c[1]>-.042) or (D['head']['mat'][i]==1 and ((c[2]<1.41 and c[1]>-.02) or c[2]<1.385))))(head_xf(neutral[list(q)]).mean(0))); v,sh=shapes('head',used)
# a rounder smile: the upper lip hangs in a soft bow, the lower lip makes a U
def bow(v,sh,head=True):
    e=sh['smileOpen']; p=v+e; a=np.abs(v[:,0]); fr=(v[:,1]<-.080); dz=v[:,2]-1.4139; w=np.exp(-(a/.030)**6)*fr
    up=w*np.exp(-(np.maximum(dz,0)/.0085)**2)*(dz>-.0002); lo=w*np.exp(-(np.minimum(dz,0)/.012)**2)*(dz<=-.0002)
    e[:,2]-=up*.0030*(1-np.clip(a/.021,0,1.2)**2); e[:,2]+=lo*(.0050*np.clip(a/.021,0,1.1)**2.2-.0012*(1-np.clip(a/.021,0,1)**2)); e[:,1]-=.0008*(up+lo)
bow(v,sh)
hw=wcloth(v,'head'); t=ss(1.385,1.425,v[:,2]+.35*np.clip(-.02-v[:,1],0,.06)); hw={'Neck':1-t,'Head':t}
add('head',v,f,uv,'skin',hw,sh=sh,fm=mt)
for n,m in(('lashes','dark'),):
    used,f,uv,mt=dropf(n,lambda i,q:True); v,sh=shapes(n,used); add(n,v,f,np.tile([.5,.5],(sum(map(len,f)),1)),m,one(len(v),'Head'),sh=sh)
EYEC={s_:head_xf(D[n_]['shapes']['neutral']).mean(0)+[0,.012,0] for n_,s_ in(('eyeL','Left'),('eyeR','Right'))}
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'p_facehair.py')).read())
for n in('teethT','teethB'):                  # the gums poked through the cheeks and are never seen: left out
   
    vn=D[n]['shapes']['neutral']; used,f,uv,mt=dropf(n,lambda i,q:np.mean(vn[list(q),1])<-.045); v,sh=shapes(n,used,TOOTH[n]); wd_=1.13 if n[-1]=='T' else .97; v[:,0]*=wd_
    for k_ in sh: sh[k_][:,0]*=wd_
    if n=='teethB' and 'smileOpen' in sh: sh['smileOpen'][:,2]-=.0042
    if n=='teethT' and 'smileOpen' in sh: sh['smileOpen'][:,2]-=.0012
    add(n,v,f,np.tile([.5,.5],(sum(map(len,f)),1)),'teeth' if n[0]=='t' else 'gum',one(len(v),'Head'),sh=sh)
EYE={}
for n,s in(('eyeL','Left'),('eyeR','Right')):
    vn=D[n]['shapes']['neutral']; cy=vn[:,1].mean(); used,f,uv,mt=dropf(n,lambda i,q:np.mean(vn[list(q),1])<cy+.004); v,sh=shapes(n,used)
    EYE[s]=head_xf(vn).mean(0); add(n,v,f,uv,'eye',one(len(v),s+'Eye'),fm=mt)
# neck under the scarf
a=np.linspace(0,2*np.pi,20,endpoint=False); rows=[]; hv_=OUT['head']['v']; ec_={}
for g_ in OUT['head']['f']:
    for i in range(len(g_)): e_=(min(g_[i],g_[(i+1)%len(g_)]),max(g_[i],g_[(i+1)%len(g_)])); ec_[e_]=ec_.get(e_,0)+1
bn_=np.unique([i for e_,k_ in ec_.items() if k_==1 for i in e_]); q=hv_[bn_]; q=q[(np.abs(q[:,0])<.06)&(q[:,2]<1.40)&(q[:,1]>-.045)]; cy0=(q[:,1].max()+q[:,1].min())/2; rx=np.abs(q[:,0]).max(); ry=(q[:,1].max()-q[:,1].min())/2; print('neck ring',rx,ry,cy0,q[:,2].min())
for z,k,cy in((1.408,.90,cy0),(1.392,.965,cy0),(1.376,1.0,cy0),(1.355,1.03,cy0+.001),(1.335,1.08,.015),(1.31,1.3,.016)): rows.append(np.stack([rx*k*np.sin(a),cy-ry*k*np.cos(a),np.full(20,z)],1))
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
