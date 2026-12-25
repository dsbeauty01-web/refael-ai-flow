import json,struct,numpy as np,time
b=open('ellie_big.glb','rb').read(); jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); bn=b[20+jl+8:]
CT={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=j['accessors'][i]; n=NC[a['type']]; o=np.zeros((a['count'],n),CT[a['componentType']])
    if 'bufferView' in a:
        v=j['bufferViews'][a['bufferView']]; dt=np.dtype(CT[a['componentType']]); o=np.ndarray((a['count'],n),dt,bn,v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride',dt.itemsize*n),dt.itemsize)).copy()
    if 'sparse' in a:
        s=a['sparse']; vi=j['bufferViews'][s['indices']['bufferView']]; ix=np.frombuffer(bn,CT[s['indices']['componentType']],s['count'],vi.get('byteOffset',0)+s['indices'].get('byteOffset',0)); vv=j['bufferViews'][s['values']['bufferView']]; o[ix]=np.frombuffer(bn,CT[a['componentType']],s['count']*n,vv.get('byteOffset',0)+s['values'].get('byteOffset',0)).reshape(-1,n)
    return o
COL={'nova_lips':(.60,.17,.17),'x_ellie.handkerchief':(.95,.52,.06),'x_ellie.shorts':(.05,.06,.12),'nova_top':(.20,.085,.56),'nova_top_in':(.40,.28,.72),'nova_hair':(.86,.25,.42),'nova_hairline':(.80,.22,.38),'x_ellie.shoes_leather':(.42,.26,.80),'x_ellie.shoes_laces':(.95,.9,.98),'x_ellie.socks':(.95,.62,.12),'x_ellie.shoes_soles_side':(.85,.82,.86),'x_ellie.shoes_soles_underneath':(.8,.78,.8),'x_ellie.earrings':(.75,.05,.66),'nova_scrunchie':(1,.66,.10),'nova_brows':(.36,.07,.16),'nova_iris':(.035,.02,.015)}
GR={'nova_skin':'skin','nova_head':'head','nova_hair':'hair','nova_scrunchie':'hair','nova_hairline':'hairline','nova_eyewhite':'eyes','nova_iris':'eyes','nova_highlight':'eyes','nova_teeth':'eyes','x_ellie.shoes_leather':'cloth'}
G={}; 
for mi,m in enumerate(j['meshes']):
    for p in m['primitives']:
        mt=j['materials'][p['material']]; nm=mt['name']
        if 'pins' in nm: continue
        k=(mi,GR.get(nm,'cloth' if m['name']=='NovaBody' else 'mouth')); A=p['attributes']; g=G.setdefault(k,dict(P=[],N=[],U=[],J=[],W=[],C=[],I=[],T=[],n=0,mat=nm)); n=j['accessors'][A['POSITION']]['count']
        g['P'].append(acc(A['POSITION'])); g['N'].append(acc(A['NORMAL'])); g['U'].append(acc(A['TEXCOORD_0']) if 'TEXCOORD_0' in A else np.zeros((n,2),np.float32)); g['J'].append(acc(A['JOINTS_0']).astype(np.uint8)); g['W'].append(acc(A['WEIGHTS_0'])); c=COL.get(nm,mt['pbrMetallicRoughness'].get('baseColorFactor',[1,1,1])[:3]); g['C'].append(np.tile(np.array(c,np.float32),(n,1))); g['I'].append(acc(p['indices']).astype(np.uint32)+g['n']); g['n']+=n; g.setdefault('SH',[]).append(np.full(n,nm=='x_ellie.shorts'))
        g['T'].append([acc(t['POSITION']) for t in p.get('targets',[])])
for g in G.values():
    for k in 'PNUJWCI': g[k]=np.concatenate(g[k])
    g['sh']=np.concatenate(g['SH'])
    g['T']=[np.concatenate([t[i] for t in g['T']]) for i in range(len(g['T'][0]))]
print({k:(g['n'],len(g['I'])//3,len(g['T'])) for k,g in G.items()})
nm0=[j['nodes'][i]['name'] for i in j['skins'][0]['joints']]; HJ,LU,RU=[nm0.index(x) for x in('Hips','LeftUpLeg','RightUpLeg')]
g=G[(0,'cloth')]; m=g['sh']; P=g['P'][m]; print('shorts',m.sum(),P.min(0).round(2),P.max(0).round(2)); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); dn=1-sm(.545,.665,P[:,1]); sd=sm(-.022,.022,P[:,0]); dn*=1-.35*np.exp(-(P[:,0]/.02)**2)
J4=np.zeros((m.sum(),4),np.uint8); J4[:,0]=HJ; J4[:,1]=LU; J4[:,2]=RU; W4=np.stack([1-dn,dn*sd,dn*(1-sd),0*dn],1).astype(np.float32); g['J'][m]=J4; g['W'][m]=W4
# a warm closed smile, made here: the corners go up and out, lips, skin and teeth move together
lp=[]
for m_ in j['meshes']:
    for p_ in m_['primitives']:
        if j['materials'][p_['material']]['name']=='nova_lips': lp.append(acc(p_['attributes']['POSITION']))
lp=np.concatenate(lp); lo_,hi_=lp.min(0),lp.max(0); mc=(lo_+hi_)/2; hw=(hi_[0]-lo_[0])/2; print('lips',lo_.round(3),hi_.round(3))
for k,g in G.items():
    if k[0]!=1: continue
    P=g['P']; u=(P[:,0]-mc[0])/hw; v=(P[:,1]-mc[1])/hw; mask=np.exp(-np.maximum(0,abs(u)-.9)**2/.55)*np.exp(-(v/.95)**2)*(P[:,2]>mc[2]-.05); mask*=(k[1]!='eyes') | (abs(v)<1.2)
    d=np.zeros_like(P); a_=np.minimum(1.25,abs(u)); d[:,1]=hw*.60*(a_**1.9)*mask-hw*.12*mask; d[:,0]=np.sign(u)*hw*.30*a_*mask; d[:,2]=-hw*.10*a_**2*mask; g['T'].append(d.astype(np.float32))
for m_ in j['meshes']:
    if 'extras' in m_ and 'targetNames' in m_['extras']: m_['extras']['targetNames'].append('smileSoft'); m_.get('weights',[]).append(0)
# ponytail: 3 extra bones, so it can swing by itself
sk0=j['skins'][0]; names=[j['nodes'][i]['name'] for i in sk0['joints']]; hj=names.index('Head'); IB=acc(sk0['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
g=G[(0,'hair')]; P=g['P']; PT=np.array([[-.10,1.30,-.08],[-.19,1.30,-.11],[-.225,1.13,-.14],[-.20,.98,-.15]]); 
from collections import defaultdict
I3=g['I'].reshape(-1,3); par=np.arange(g['n']); key={}; 
def fd(x):
    while par[x]!=x: par[x]=par[par[x]]; x=par[x]
    return x
for i,p in enumerate(np.round(P,4)):
    k=tuple(p); 
    if k in key: par[fd(i)]=fd(key[k])
    else: key[k]=i
for t in I3:
    x=fd(t[0]); par[fd(t[1])]=x; par[fd(t[2])]=x
rt_=np.array([fd(i) for i in range(g['n'])]); pony=np.zeros(g['n'],bool)
for r in np.unique(rt_):
    m=rt_==r; lo,hi=P[m].min(0),P[m].max(0); print('piece',m.sum(),lo.round(2),hi.round(2))
    if lo[0]<-.19: pony|=m
sd=PT[1:]-PT[:-1]; ln=np.linalg.norm(sd,axis=1); cu=np.concatenate([[0],np.cumsum(ln)]); best=np.full(g['n'],9.); tt=np.zeros(g['n'])
for i in range(3):
    u=np.clip(((P-PT[i])@sd[i])/ln[i]**2,0,1); d=np.linalg.norm(P-PT[i]-u[:,None]*sd[i],axis=1); m=d<best; best[m]=d[m]; tt[m]=(cu[i]+u*ln[i])[m]
nj=len(names); w=np.zeros((g['n'],4)); jn=np.zeros((g['n'],4),np.uint8); jn[:,0]=hj; jn[:,1:]=[nj,nj+1,nj+2]
c=[ln[0]/2,cu[1]+ln[1]/2,cu[2]+ln[2]/2]
w[:,0]=np.clip(1-tt/c[0],0,1); w[:,1]=np.where(tt<c[0],tt/c[0],np.clip(1-(tt-c[0])/(c[1]-c[0]),0,1)); w[:,2]=np.where(tt<c[1],np.clip((tt-c[0])/(c[1]-c[0]),0,1),np.clip(1-(tt-c[1])/(c[2]-c[1]),0,1)); w[:,3]=np.clip((tt-c[1])/(c[2]-c[1]),0,1); w/=w.sum(1,keepdims=True)
g['J'][pony]=jn[pony]; g['W'][pony]=w[pony].astype(np.float32); print('pony points',pony.sum())
TR=lambda p:np.block([[np.eye(3),np.array(p)[:,None]],[np.zeros((1,3)),np.ones((1,1))]]); IB2=np.concatenate([IB]+[TR(-PT[i])[None] for i in range(3)]).astype(np.float32); L0=IB[hj]@TR(PT[0]); b0=len(j['nodes'])
j['nodes']+=[dict(name='Pony1',matrix=L0.T.ravel().tolist(),children=[b0+1]),dict(name='Pony2',translation=(PT[1]-PT[0]).tolist(),children=[b0+2]),dict(name='Pony3',translation=(PT[2]-PT[1]).tolist())]
hn=sk0['joints'][hj]; j['nodes'][hn]['children']=j['nodes'][hn]['children']+[b0]; sk0['joints']=sk0['joints']+[b0,b0+1,b0+2]
# soft shade in the folds: how much open sky every point sees
V=[];F=[];o=0
for k,g in G.items():
    if k[1]=='eyes': continue
    V.append(g['P']); F.append(g['I'].reshape(-1,3)+o); o+=g['n']
import ctypes as ct_
L=ct_.CDLL('./ao.so'); fp=ct_.POINTER(ct_.c_float); pp=lambda x:x.ctypes.data_as(fp); TT=np.concatenate(V).astype(np.float32)[np.concatenate(F).astype(np.int64)].reshape(-1,9).copy(); TT=np.ascontiguousarray(TT); L.init(pp(TT),len(TT)); L.cast.argtypes=[fp,fp,ct_.c_int,ct_.c_float,fp]; rng=np.random.default_rng(1); S=48; t0=time.time()
D=rng.normal(size=(S,3)); D/=np.linalg.norm(D,axis=1,keepdims=True)
for k,g in G.items():
    n=g['N']/np.maximum(1e-6,np.linalg.norm(g['N'],axis=1,keepdims=True)); oc=np.zeros(g['n']); R=.30 if k[1] in('hair','cloth','hairline') else .22
    for d in D:
        dd=n+d*.98; dd/=np.linalg.norm(dd,axis=1,keepdims=True); oo=np.ascontiguousarray((g['P']+n*.0025).astype(np.float32)); dq=np.ascontiguousarray(dd.astype(np.float32)); dist=np.empty(len(oo),np.float32); L.cast(pp(oo),pp(dq),len(oo),R,pp(dist)); hit=dist<R; oc[hit]+=(1-dist[hit]/R)**.6
    ao=1-oc/S; ao=np.where(ao<.03,.5,ao) if 0 else ao; g['ao']=ao; print(k,'ao',ao.mean().round(2),ao.min().round(2))
    lo={'hair':.10,'cloth':.12,'skin':.42,'head':.55,'hairline':.3,'eyes':.62,'mouth':.5}[k[1]]; a=lo+(1-lo)*np.clip(ao,0,1)**1.25; tint=np.array([1,.80,.86]) if k[1] in('skin','head') else np.array([1,.86,1.0]); a3=a[:,None]**(1/np.array(tint)); g['C']=np.clip(g['C']*a3,0,1)
    if k[1]=='hair':   # strand streaks + darker roots
        h=np.sin(g['P'][:,0]*190+g['P'][:,1]*60)*np.sin(g['P'][:,2]*170+g['P'][:,1]*45); g['C']*=(1+.10*h)[:,None]
print('ao s',round(time.time()-t0))
B=bytearray(); BV=[];AC=[]
def put(a,t,mm=False,norm=False,target=None):
    while len(B)%4: B.append(0)
    BV.append({k:v for k,v in dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes,target=target).items() if v}|{'buffer':0}); B.extend(a.tobytes()); ct={'float32':5126,'uint16':5123,'uint32':5125,'uint8':5121}[a.dtype.name]; x=dict(bufferView=len(BV)-1,componentType=ct,count=len(a),type=t)
    if norm: x['normalized']=True
    if mm: x['min']=a.min(0).tolist(); x['max']=a.max(0).tolist()
    AC.append(x); return len(AC)-1
mats=[];meshes=[]; tex={'skin':0,'head':1}; RO=dict(skin=.55,head=.5,hair=.42,hairline=.6,cloth=.78,eyes=.12,mouth=.5)
for mi,m in enumerate(j['meshes']):
    ps=[]
    for (a,k),g in G.items():
        if a!=mi: continue
        mt=dict(name='p_'+k,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=RO[k]),doubleSided=k in('cloth','hair','hairline','mouth'))
        if k in tex: mt['pbrMetallicRoughness']['baseColorTexture']=dict(index=tex[k])
        mats.append(mt); c=np.concatenate([np.round(g['C']*65535),np.full((g['n'],1),65535)],1).astype(np.uint16)
        A=dict(POSITION=put(g['P'],'VEC3',True),NORMAL=put(g['N'],'VEC3'),JOINTS_0=put(g['J'],'VEC4'),WEIGHTS_0=put(g['W'],'VEC4'),COLOR_0=put(c,'VEC4',norm=True))
        if k in tex: A['TEXCOORD_0']=put(g['U'],'VEC2')
        p=dict(attributes=A,indices=put(g['I'].reshape(-1,1),'SCALAR'),material=len(mats)-1)
        if g['T']: p['targets']=[dict(POSITION=put(t.astype(np.float32),'VEC3',True)) for t in g['T']]
        ps.append(p)
    meshes.append(dict(name=m['name'],primitives=ps,**({k:m[k] for k in('extras','weights') if k in m})))
sk=[]
for s in j['skins']: s=dict(s); s['inverseBindMatrices']=put(IB2.transpose(0,2,1).reshape(-1,16).copy(),'MAT4'); sk.append(s)
im=[]
for i in j['images']: v=j['bufferViews'][i['bufferView']]; d=np.frombuffer(bn,np.uint8,v['byteLength'],v.get('byteOffset',0)); 
for i in j['images']:
    v=j['bufferViews'][i['bufferView']]
    while len(B)%4: B.append(0)
    BV.append(dict(buffer=0,byteOffset=len(B),byteLength=v['byteLength'])); B.extend(bn[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]); im.append(dict(mimeType=i['mimeType'],name=i.get('name'),bufferView=len(BV)-1))
out=dict(asset=dict(version='2.0',generator='nova puppet build',copyright='Ellie Rig (CC) Blender Foundation | studio.blender.org, CC-BY 4.0, restyled'),scene=0,scenes=j['scenes'],nodes=j['nodes'],meshes=meshes,skins=sk,materials=mats,textures=j['textures'],images=im,samplers=j.get('samplers',[]),accessors=AC,bufferViews=BV,buffers=[dict(byteLength=len(B))])
while len(B)%4: B.append(0)
s=json.dumps(out).encode(); s+=b' '*(-len(s)%4); open('puppet_raw.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(s)+len(B))+struct.pack('<II',len(s),0x4E4F534A)+s+struct.pack('<II',len(B),0x004E4942)+bytes(B)); print('raw MB',round(len(B)/1e6,1),'prims',sum(len(m['primitives']) for m in meshes))
