"""Stage 4: every piece of Nova as a light mesh with UVs, skin weights and the coordinates the painter needs -> build/model.pkl"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from common import *
import pickle,bmesh
from layout import *; from sdf import mx
from mathutils.bvhtree import BVHTree
D=pickle.load(open(W+'/build/parts.pkl','rb')); C=pickle.load(open(W+'/build/cloth.pkl','rb')); PP=C['P']
bpy.ops.wm.read_factory_settings(use_empty=True)
OUT={}
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def bm_obj(v,f):
    m=bpy.data.meshes.new('t'); m.from_pydata(np.asarray(v).tolist(),[],[tuple(map(int,q)) for q in f]); o=bpy.data.objects.new('t',m); bpy.context.scene.collection.objects.link(o); return o
def vco(m): c=np.empty(len(m.vertices)*3); m.vertices.foreach_get('co',c); return c.reshape(-1,3)
def subdiv(v,f,uvl=None,n=1,simple=False):
    o=bm_obj(v,f)
    if uvl is not None: o.data.uv_layers.new(name='UVMap').data.foreach_set('uv',np.asarray(uvl).ravel())
    md=o.modifiers.new('s','SUBSURF'); md.levels=n; md.subdivision_type='SIMPLE' if simple else 'CATMULL_CLARK'
    m=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); r=(vco(m),[tuple(p.vertices) for p in m.polygons])
    if uvl is not None: u=np.empty(len(m.loops)*2); m.uv_layers[0].data.foreach_get('uv',u); r+=(u.reshape(-1,2),)
    bpy.data.objects.remove(o); return r
def bary(src_v,src_f,attr,q):
    """attr (per point) of the surface, read at points q"""
    tris=[]; 
    for f in src_f:
        for i in range(1,len(f)-1): tris.append((f[0],f[i],f[i+1]))
    t=BVHTree.FromPolygons([tuple(x) for x in src_v],tris); out=np.empty((len(q),attr.shape[1])); nn=np.empty((len(q),3)); hit=np.empty((len(q),3))
    for i,p in enumerate(q):
        loc,no,idx,_=t.find_nearest(tuple(p)); a,b,c=(src_v[k] for k in tris[idx]); loc=np.array(loc)
        v0,v1,v2=b-a,c-a,loc-a; d00,d01,d11,d20,d21=v0@v0,v0@v1,v1@v1,v2@v0,v2@v1; de=d00*d11-d01*d01+1e-18; v=(d11*d20-d01*d21)/de; w=(d00*d21-d01*d20)/de
        ia,ib,ic=tris[idx]; out[i]=attr[ia]*(1-v-w)+attr[ib]*v+attr[ic]*w; nn[i]=no; hit[i]=loc
    return out,nn,hit
# ---------------- skin weights ----------------
JN=dict(J); 
for k in list(J):
    if k.startswith('Left'): JN[k.replace('Left','Right')]=mx(J[k])
def wtorso(z):
    names=['Hips','Spine','Spine1','Spine2','Neck','Head']; b=[J['Spine'][2],J['Spine1'][2],J['Spine2'][2],J['Neck'][2],J['Head'][2]]; hw=[.055,.05,.05,.035,.03]
    w={}; rest=np.ones(len(z))
    for i,n in enumerate(names):
        up=ss(b[i]-hw[i],b[i]+hw[i],z) if i<5 else np.zeros(len(z)); w[n]=rest*(1-up); rest=rest*up
    return w
def wleg(p,side):
    L=side
    kz,az,tz=J['LeftLeg'][2],J['LeftFoot'][2],J['LeftToeBase'][1]
    k=1-ss(kz-.055,kz+.055,p[:,2]); f=1-ss(az-.02,az+.035,p[:,2]); t=1-ss(tz-.022,tz+.022,p[:,1])
    return {L+'UpLeg':1-k,L+'Leg':k*(1-f),L+'Foot':k*f*(1-t),L+'ToeBase':k*f*t}
def warm(p,side):
    q=p if side=='Left' else mx(p); s=(q-J['LeftForeArm'])@ad; h=(q-J['LeftHand'])@fd
    k=ss(-.045,.045,s); hh=ss(-.022,.018,h); return {side+'Arm':1-k,side+'ForeArm':k*(1-hh),side+'Hand':k*hh}
def mixw(*ws):
    o={}
    for m,w in ws:
        for k,v in w.items(): o[k]=o.get(k,0)+m*v
    return o
def wcloth(p,kind):
    n=len(p); T=wtorso(np.minimum(p[:,2],1.345) if kind!='head' else p[:,2])
    if kind in('jog','band','leg'):
        # one leg up must fold at the front of the hip, not at the waist
        lim=.905-.045*ss(.0,-.09,p[:,1]-.012)*0-.055*(1-ss(.0,.09,np.abs(p[:,0])))
        g=1-ss(lim-.065,lim+.045,p[:,2]); 
        if kind=='band': g=g*0
        if kind=='leg': g=g*0+1
        sd=ss(-.022,.022,p[:,0]) if kind=='jog' else (p[:,0]>0)*1.
        return mixw((1-g,{'Hips':np.ones(n)} if kind!='band' else {'Hips':1-.35*ss(.99,1.05,p[:,2]),'Spine':.35*ss(.99,1.05,p[:,2])}),(g*sd,wleg(p,'Left')),(g*(1-sd),wleg(p,'Right')))
    if kind in('jacket','arm'):
        o=[]; tot=np.zeros(n)
        for side in('Left','Right'):
            q=p if side=='Left' else mx(p); r=q-J['LeftArm']; s=r@ad; dp=np.linalg.norm(r-s[:,None]*ad,axis=1)
            a=ss(-.045,.055,s)*(1-ss(.068,.102,dp)*(1-ss(.10,.16,s))) if kind=='jacket' else np.ones(n)
            a=a*(q[:,0]>.02); sh=ss(.03,.12,q[:,0])*ss(1.20,1.26,q[:,2])*.55*(1-a)
            o+= [(a,warm(p,side)),(sh,{side+'Shoulder':np.ones(n)})]; tot+=a+sh
        return mixw((1-tot,T),*o)
    return T
def smooth_w(w,f,it):
    n=len(next(iter(w.values()))); K=list(w); A=np.stack([w[k] for k in K],1); e=np.array([(q[i],q[(i+1)%len(q)]) for q in f for i in range(len(q))]); 
    for _ in range(it):
        s=np.zeros_like(A); c=np.zeros(n)
        np.add.at(s,e[:,0],A[e[:,1]]); np.add.at(s,e[:,1],A[e[:,0]]); np.add.at(c,e[:,0],1); np.add.at(c,e[:,1],1); A=.4*A+.6*s/np.maximum(c,1)[:,None]
    return {k:A[:,i] for i,k in enumerate(K)}
def flipall(f,uv):
    out=[];st=0
    for q in f: out.append(uv[st:st+len(q)][::-1]); st+=len(q)
    return [tuple(q[::-1]) for q in f],np.concatenate(out)
AXIS={'hem':0,'waist':0,'collar':0,'top':0,'scarf':0,'scuffL':1,'scuffR':1,'cuffL':1,'cuffR':1,'neck':0,'ankleL':1,'ankleR':1,'upperL':1,'upperR':1,'soleL':1,'soleR':1,'scrunchie':2,'cap':1,'jacket':3,'joggers':3}
def add(n,v,f,uv,mat,w,**kw):
    v=np.asarray(v,float); uv=np.asarray(uv,float)
    if n in AXIS and AXIS[n]<2:              # outside must be outside
        c=v.mean(0); s_=0
        for q in f:
            nn=np.cross(v[q[1]]-v[q[0]],v[q[2]]-v[q[0]]); d=v[list(q)].mean(0)-c; d=d*[1,1,0] if n!='cap' and 'scuff' not in n else d; r_=np.linalg.norm(d); s_+=(nn@d)*r_**3
        if s_<0: f,uv=flipall(f,uv); print('  turned',n)
    OUT[n]=dict(v=v,f=[tuple(map(int,q)) for q in f],uv=np.asarray(uv,float),mat=mat,w={k:np.asarray(x,float) for k,x in w.items()},**kw)
    print(f'{n:12s} points {len(v):6d} tris {sum(len(q)-2 for q in f)}')
one=lambda n,b:{b:np.ones(n)}
# ---------------- tubes: hair locks, laces, bands ----------------
def catmull(P,n):
    P=np.asarray(P,float); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; 
    from scipy.interpolate import CubicSpline
    return CubicSpline(L/L[-1],P)(np.linspace(0,1,n))
def frames(P,up=None):
    T=unit(np.gradient(P,axis=0)); n=np.cross(T[0],[0.3,1,.2]) if up is None else np.asarray(up,float); N=[]
    for t in T:
        n=n-(n@t)*t; n=n/np.linalg.norm(n); N.append(n.copy())
    N=np.array(N); return T,N,np.cross(T,N)
def tube(P,ra,rb,seg=8,N=None,close=False,cap=True,uo=0,vs=1.,us=1.,power=1.,roll=0.):
    """ra along N, rb along B"""
    P=np.asarray(P,float); n=len(P); ra=np.broadcast_to(ra,n); rb=np.broadcast_to(rb,n)
    T,N0,B0=frames(P) if N is None else (unit(np.gradient(P,axis=0)),None,None)
    if N is not None: N0=unit(N-np.sum(N*T,1)[:,None]*T); B0=np.cross(T,N0)
    a=np.linspace(0,2*np.pi,seg+1)+roll; ca,sa=np.cos(a),np.sin(a); ca=np.sign(ca)*np.abs(ca)**power; sa=np.sign(sa)*np.abs(sa)**power
    V_=[];F_=[];U_=[]; L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    for i in range(n): V_.append(P[i]+ca[:seg,None]*N0[i]*ra[i]+sa[:seg,None]*B0[i]*rb[i])
    V_=np.vstack(V_)
    for i in range(n-1):
        for j in range(seg):
            j2=(j+1)%seg; F_.append((i*seg+j,i*seg+j2,(i+1)*seg+j2,(i+1)*seg+j)); U_+= [(uo+us*j/seg,L[i]*vs),(uo+us*(j+1)/seg,L[i]*vs),(uo+us*(j+1)/seg,L[i+1]*vs),(uo+us*j/seg,L[i+1]*vs)]
    if cap:
        for e,i in((0,0),(1,n-1)):
            c=len(V_); V_=np.vstack([V_,P[i]])
            for j in range(seg):
                j2=(j+1)%seg; F_.append((c,i*seg+j2,i*seg+j) if e==0 else (c,i*seg+j,i*seg+j2)); u=(uo+us*(j+.5)/seg,L[i]*vs); U_+= [u,(uo+us*(j+1)/seg,L[i]*vs),(uo+us*j/seg,L[i]*vs)] if e==0 else [u,(uo+us*j/seg,L[i]*vs),(uo+us*(j+1)/seg,L[i]*vs)]
    return V_,F_,np.array(U_)
def join(L):
    v=[];f=[];u=[];o=0
    for a,b,c in L:
        vol=sum(np.dot(a[q[0]]-a[0],np.cross(a[q[i]]-a[0],a[q[i+1]]-a[0])) for q in b for i in range(1,len(q)-1))
        if vol<0 and len(c): b,c=flipall(b,np.asarray(c))
        v.append(a); f+=[tuple(np.array(q)+o) for q in b]; u.append(c); o+=len(a)
    return np.vstack(v),f,np.vstack(u)
def strip(rows,closed=False,uv=None):
    """rows: (n rows, m points, 3) grid -> mesh; uv grid (n,m,2)"""
    R=np.asarray(rows,float); n,m=R.shape[:2]; F_=[];U_=[]; mm=m if closed else m-1
    if uv is None:
        uu=np.linspace(0,1,m+closed); vv=np.linspace(0,1,n); uv=np.stack(np.meshgrid(uu,vv),-1)
    for i in range(n-1):
        for j in range(mm):
            j2=(j+1)%m; F_.append((i*m+j,i*m+j2,(i+1)*m+j2,(i+1)*m+j)); U_+= [uv[i,j],uv[i,j+1],uv[i+1,j+1],uv[i+1,j]]
    return R.reshape(-1,3),F_,np.array(U_)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'p_body.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'p_cloth.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'p_shoe.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'p_hair.py')).read())
# hair depth: every hair point looks around; where other locks are close it gets darker (stored in the point colours)
def hair_depth():
    hp=[n for n in OUT if OUT[n]['mat']=='hair']; v=[];f=[];o=0
    for n in hp+['head']: v.append(OUT[n]['v']); f+=[tuple(np.array(q)+o) for q in OUT[n]['f']]; o+=len(v[-1])
    T=BVHTree.FromPolygons(np.vstack(v).tolist(),f); g=np.random.default_rng(2).normal(size=(26,3)); g/=np.linalg.norm(g,axis=1)[:,None]; R=.075
    for n in hp:
        if n[:3]=='fly' or n=='ribh': continue
        V_=OUT[n]['v']; N=np.zeros_like(V_)
        for q in OUT[n]['f']:
            c=np.cross(V_[q[1]]-V_[q[0]],V_[q[2]]-V_[q[0]]); 
            for i in q: N[i]+=c
        N=unit(N); a=np.ones(len(V_))
        for i,(p,m) in enumerate(zip(V_,N)):
            s=0.;w=0.
            for d in g:
                c=d@m; d=d if c>0 else -d; c=abs(c); h=T.ray_cast(Vector(p+m*.0012),Vector(d),R); w+=c; s+=c*(1. if h[0] is None else (h[3]/R)**.8*.6)
            a[i]=max(s/w,.55 if n=='ribp' else 0) if w>0 else 1.
            continue
            a[i]=s/w if w>0 else 1.
        OUT[n]['shade']=np.asarray(OUT[n].get('shade',np.ones(len(V_))))**.5*(.26+.74*ss(.05,.85,a))*(.80+.26*N[:,2]*(1 if n!='braid' else .7))*1.08; print('depth',n,np.round(np.percentile(a,[5,50,95]),2))
hair_depth()
# the head sits a little lower on the neck
EYE0={k:e.copy() for k,e in EYE.items()}; DH=-.013; HK=.945; HC=np.array(J['Head']); mvh=lambda q:HC+(np.asarray(q,float)-HC)*HK+np.array([0,0,DH])   # and is a little smaller, as in the picture
for n,p in OUT.items():
    if n=='scarf': continue
    k=sum((x for b,x in p['w'].items() if b in('Head','LeftEye','RightEye') or b.startswith('Pony')),np.zeros(len(p['v']))); p['v'][:]+=((p['v']-HC)*(HK-1)+[0,0,DH])*k[:,None]
    if 'sh' in p: p['sh']={a:e*(1+(HK-1)*k)[:,None] for a,e in p['sh'].items()}
for b in('Head','HeadTop_End'): JN[b]=mvh(JN[b])
for b in EYE: EYE[b]=mvh(EYE[b])
PONY=[mvh(q) for q in PONY]
print('TOTAL tris',sum(sum(len(q)-2 for q in p['f']) for p in OUT.values()))
pickle.dump(dict(parts=OUT,joints=JN,fingers=FJ,cloth=PP,eyes=EYE,eyes0=EYE0,pony=PONY),open(W+'/build/model.pkl','wb'))
