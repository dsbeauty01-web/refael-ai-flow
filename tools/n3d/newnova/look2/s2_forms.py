"""Stage 2: body form and the uncut cloth shapes (joggers, jacket) -> build/forms.pkl"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from common import *
from layout import *; import sdf, pickle
rng=np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
def obj(n,v,f,uv=None):
    m=bpy.data.meshes.new(n); m.from_pydata(np.asarray(v).tolist(),[],[tuple(map(int,q)) for q in f]); o=bpy.data.objects.new(n,m); s.collection.objects.link(o); m.shade_smooth(); return o
def co(o,m=None):
    m=m or o.data; c=np.empty(len(m.vertices)*3); m.vertices.foreach_get('co',c); return c.reshape(-1,3)
def noise(p,sc,seed):
    r=np.random.default_rng(seed); o=np.zeros(len(p))
    for i in range(7): k=r.normal(size=3)*sc; o+=np.sin(p@k+r.uniform(0,6.3))
    return o/7
legp=[J['LeftUpLeg'],J['LeftLeg'],J['LeftFoot']]; armp=[J['LeftArm'],J['LeftForeArm'],J['LeftHand']]
def bodyf(P,g=0):
    Q=np.abs(P[:,:1])*[1,0,0]+P*[0,1,1]
    d=sdf.body(P,BODY,g); d=sdf.smin(d,sdf.chain(Q,legp,[(a,b+g) for a,b in LEG]),.03); return sdf.smin(d,sdf.chain(Q,[V(.05,.014,1.262)]+armp,[(a,b+g) for a,b in ARM]),.025)
bv,bf=sdf.mesh(bodyf,(-.6,-.15,.02),(.6,.15,1.45),.008)
BODYO=obj('body',bv,bf)
for q in (1,): 
    md=BODYO.modifiers.new('sm','SMOOTH'); md.factor=.5; md.iterations=4
# ---------- joggers ----------
M,K,RU,RL=48,18,18,72
ZW,ZC,ZB=1.030,.838,.205                       # waistband lower edge, crotch
def leg_c(t): # centre line hip->ankle
    p=np.array(legp); z=p[0,2]+(p[2,2]-p[0,2])*t; return np.array([np.interp(-z,-p[:,2],p[:,0]),np.interp(-z,-p[:,2],p[:,1]),z])
def legr(z): return np.interp(z,[.205,.235,.29,.38,.50,.62,.75,.84],[.046,.062,.071,.073,.075,.082,.093,.102])
V0=[];uv0=[]
th=np.linspace(0,np.pi,M+1)            # front centre -> outer -> back centre
hip=[(.838,.160,.114,.012),(.88,.160,.116,.013),(.92,.154,.110,.012),(.97,.134,.092,.010),(1.0,.116,.082,.008),(1.03,.108,.078,.008)]
idx={}
for i in range(RU+1):
    z=ZW+(ZC+.012-ZW)*i/RU; a,b,cy=lerp(hip,z)
    for j,t in enumerate(th):
        c,sn=np.cos(t),np.sin(t); e=.9
        idx[i,j]=len(V0); V0.append((a*np.sign(sn)*abs(sn)**e,cy-b*np.sign(c)*abs(c)**.85,z)); uv0.append((j/(M+K),(ZW-z)))
top=np.array([V0[idx[RU,j]] for j in range(M+1)])
cr=[]                                  # crotch seam from back centre to front centre
for k in range(1,K):
    t=k/K; cr.append((0,top[-1,1]+(top[0,1]-top[-1,1])*t,top[0,2]-.040*np.sin(np.pi*t)**.6))
ring0=np.vstack([top,cr])              # M+1 + K-1 = M+K points
ang=np.linspace(0,2*np.pi,M+K,endpoint=False)
n0=len(V0); ring=[[idx[RU,j] for j in range(M+1)]+[]]
for k,c in enumerate(cr): ring[0].append(len(V0)); V0.append(c); uv0.append(((M+1+k)/(M+K),ZW-ZC))
# angle on the leg circle for each column: front centre column sits at the inner-front
a0=np.arctan2(top[0,0]-.09,-(top[0,1]-.012))
A=np.r_[np.linspace(-.75,np.pi+.75,M+1),np.linspace(np.pi+.75,2*np.pi-.75,K+1)[1:-1]]
for i in range(1,RL+1):
    z=ZC-(ZC-ZB)*i/RL; c=np.array([np.interp(z,[.108,.48,.84],[.110,.099,.088]),np.interp(z,[.108,.48,.84],[.020,.0,.010])]); r=legr(z)
    w=np.clip(i/11,0,1); w=w*w*(3-2*w); row=[]
    for j in range(M+K):
        circ=np.array([c[0]+r*np.sin(A[j]),c[1]-r*1.04*np.cos(A[j]),z])
        p0=ring0[j]*[1,1,0]+[0,0,ring0[j][2]-(ZC-z)]
        p=p0*(1-w)+circ*w; p[0]=max(p[0],.004); row.append(len(V0)); V0.append(tuple(p)); uv0.append((j/(M+K),ZW-z))
    ring.append(row)
F=[];FU=[]
for i in range(RU):
    for j in range(M): F.append((idx[i,j],idx[i+1,j],idx[i+1,j+1],idx[i,j+1])); FU.append((i,j))
for i in range(RL):
    for j in range(M+K):
        j2=(j+1)%(M+K); F.append((ring[i][j],ring[i+1][j],ring[i+1][j2],ring[i][j2])); FU.append((RU+i,j))
V0=np.array(V0); nh=len(V0); H=V0.copy()
vr=np.empty((RU+RL+1,M+K),int); vr[:]=-1
for i in range(RU+1): vr[i,:M+1]=[idx[i,j] for j in range(M+1)]
for i in range(RL+1): vr[RU+i,:]=ring[i]
# mirror: weld points of the centre seam
seam=set(idx[i,0] for i in range(RU+1))|set(idx[i,M] for i in range(RU+1))|set(ring[0][M+1:])
mir=np.arange(nh)+nh; allv=np.vstack([V0,sdf.mx(V0)])
for q in seam: mir[q]=q
F2=F+[tuple(mir[list(f)][::-1]) for f in F]
used=np.unique(np.array(F2)); re=-np.ones(2*nh,int); re[used]=np.arange(len(used)); jv=allv[used]; jf=[tuple(re[list(f)]) for f in F2]
jv+=np.stack([noise(jv,45,1),noise(jv,45,2),noise(jv,45,3)],1)*.0025
JO=obj('joggers',jv,jf)
grid={'vr':[np.where(vr>=0,re[np.maximum(vr,0)],-1),np.where(vr>=0,re[mir[np.maximum(vr,0)]],-1)],'M':M,'K':K,'RU':RU,'RL':RL}
# ---------- jacket body and sleeves (without bands) ----------
JK=[(1.02,.128,.104,.006),(1.05,.143,.116,.006),(1.10,.150,.119,.006),(1.16,.150,.117,.006),(1.21,.146,.112,.010),(1.245,.126,.096,.013),(1.275,.098,.078,.015),(1.300,.070,.064,.016),(1.322,.056,.055,.015),(1.35,.054,.053,.013)]
SL=[(0,.040),(.10,.050),(.22,.058),(.45,.056),(.60,.054),(.75,.049),(.8,.044),(1,.044)]
def jackf(P):
    Q=np.abs(P[:,:1])*[1,0,0]+P*[0,1,1]
    d=sdf.body(P,JK); return sdf.smin(d,sdf.chain(Q,[V(.055,.014,1.243)]+armp,SL),.03)
v,f=sdf.mesh(jackf,(-.62,-.17,.94),(.62,.17,1.36),.006)
JA=obj('jacket',v,f); sel(JA)
JA.data.remesh_voxel_size=.0088; bpy.ops.object.voxel_remesh()
md=JA.modifiers.new('s','SMOOTH'); md.iterations=8; md.factor=.5
print('raw',len(JA.data.vertices))
for n in('s',): bpy.ops.object.modifier_apply(modifier=n); print(n,len(JA.data.vertices))
import bmesh
def cut(o,pt,no):   # throws away the side the normal points to
    bm=bmesh.new(); bm.from_mesh(o.data); g=bm.verts[:]+bm.edges[:]+bm.faces[:]
    return bm,g
bm=bmesh.new(); bm.from_mesh(JA.data)
def bis(pt,no,test=None,remove=None):
    g=[x for x in bm.faces if test is None or test(x.calc_center_median())]; ge=set(e for q in g for e in q.edges); gv=set(e for q in g for e in q.verts)
    bmesh.ops.bisect_plane(bm,geom=g+list(ge)+list(gv),dist=1e-4,plane_co=pt,plane_no=no)
HEM=1.047; bis((0,0,HEM),(0,0,1))
CUFF_T=.36; cp=J['LeftForeArm']+(J['LeftHand']-J['LeftForeArm'])*CUFF_T; cd=J['LeftHand']-J['LeftForeArm']; cd/=np.linalg.norm(cd)
near=lambda sx:(lambda c:abs(c.x)>.3 and c.x*sx>0)
bis(cp,cd,near(1)); bis(sdf.mx(cp),sdf.mx(cd),near(-1))
NECK=1.322; bis((0,0,NECK),(0,0,1))
# open front: edge line x = +-(e0 + e1*(z-HEM))
E0,E1=.078,(.050-.078)/(1.31-HEM)
fr=lambda sx:(lambda c:c.y<-.02 and c.x*sx>-.001 and abs(c.x)<.14)
for sx in(1,-1): bis((sx*E0,0,HEM),(sx*1,0,-E1),fr(sx))
bm.faces.ensure_lookup_table(); kill=[]
for q in bm.faces:
    c=q.calc_center_median(); a=abs(c.x)
    if c.z<HEM or c.z>NECK or (c.y<-.02 and a<E0+E1*(c.z-HEM) and a<.14) or (a>.3 and (Vector((a,c.y,c.z))-Vector(cp)).dot(Vector(cd))>0): kill.append(q)
bmesh.ops.delete(bm,geom=kill,context='FACES'); bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.0002); print('after weld',len(bm.verts),len(bm.faces))
print('faces before,kill',len(bm.faces),len(kill)); bm.to_mesh(JA.data); bm.free()
jk0=co(JA).copy(); print('jacket points',len(jk0),'joggers',len(jv))
P=jk0+np.stack([noise(jk0,50,11),noise(jk0,50,12),noise(jk0,50,13)],1)*.0022; 
a=np.abs(jk0[:,0]); q=np.stack([a,jk0[:,1],jk0[:,2]],1)
bandpin=np.zeros(len(q)); bandpin[(q[:,2]<HEM+.004)&(a<.2)]=1; bandpin[(a>.3)&(np.abs((q-cp)@cd)<.004)]=1; bandpin[q[:,2]>NECK-.004]=1
edge=(q[:,1]<-.02)&(np.abs(a-(E0+E1*(q[:,2]-HEM)))<.003)&(a<.14); bandpin[edge]=1
z=jv[:,2]; jpin=((z>ZW-.004)|(z<ZB+.005)).astype(float)
pickle.dump(dict(body=(co(BODYO),bf),jog=dict(rest=jv,f=jf,grid=grid,pin=jpin),jack=dict(rest=jk0,start=P,f=[tuple(p.vertices) for p in JA.data.polygons],pin=bandpin,edge=edge),
  P=dict(HEM=HEM,E0=E0,E1=E1,cp=cp,cd=cd,NECK=NECK,ZW=ZW,ZC=ZC,ZB=ZB,JK=JK,SL=SL,hip=hip)),open(W+'/build/forms.pkl','wb'))
