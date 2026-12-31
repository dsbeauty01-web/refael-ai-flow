import json,struct,numpy as np,io
from PIL import Image
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class G:
    def __init__(s,fn):
        b=open(fn,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; s.j=json.loads(b[20:20+n]); s.b=b[28+n:]; s.over={}
        s.mesh={m['name']:m for m in s.j['meshes']}
    def bv(s,i): v=s.j['bufferViews'][i]; o=v.get('byteOffset',0); return s.b[o:o+v['byteLength']]
    def acc(s,i):
        if i in s.over: return s.over[i]
        a=s.j['accessors'][i]; t=CT[a['componentType']]; c=NC[a['type']]; n=a['count']
        if 'bufferView' in a:
            v=s.j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0); sz=np.dtype(t).itemsize*c
            if st and st!=sz: x=np.stack([np.frombuffer(s.b,t,c,o+k*st) for k in range(n)])
            else: x=np.frombuffer(s.b,t,n*c,o).reshape(n,c)
        else: x=np.zeros((n,c),t)
        if 'sparse' in a:
            x=x.copy(); q=a['sparse']; m=q['count']; iv=s.j['bufferViews'][q['indices']['bufferView']]; ix=np.frombuffer(s.b,CT[q['indices']['componentType']],m,iv.get('byteOffset',0)+q['indices'].get('byteOffset',0)); vv=s.j['bufferViews'][q['values']['bufferView']]; x[ix]=np.frombuffer(s.b,t,m*c,vv.get('byteOffset',0)+q['values'].get('byteOffset',0)).reshape(m,c)
        x=x.astype(np.float32)/np.iinfo(t).max if a.get('normalized') else x.copy(); return x
    def get(s,name):
        """a mesh as plain arrays"""
        m=s.mesh[name]; p=m['primitives'][0]; o={k:s.acc(i) for k,i in p['attributes'].items()}; o['I']=s.acc(p['indices']).reshape(-1,3).astype(int); tn=(m.get('extras')or{}).get('targetNames') or []; o['T']={n:s.acc(t['POSITION']).astype(np.float64) for n,t in zip(tn,p.get('targets',[]))}; o['POSITION']=o['POSITION'].astype(np.float64); o['mat']=p['material']; return o
    def tex(s,name): 
        for im in s.j['images']:
            if im.get('name')==name: return np.asarray(Image.open(io.BytesIO(s.bv(im['bufferView']))).convert('RGB'),float)/255
def normals(P,I,merge=True):
    if merge: 
        _,ix,inv=np.unique(np.round(P,6),axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    else: inv=np.arange(len(P))
    f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); n=np.zeros((inv.max()+1,3))
    for k in range(3): np.add.at(n,inv[I[:,k]],f)
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; return n[inv]
def islands(P,I,weld=5):
    _,inv=np.unique(np.round(P,weld),axis=0,return_inverse=True); inv=inv.ravel(); up=np.arange(inv.max()+1)
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    e=inv[np.vstack([I[:,:2],I[:,1:]])]; n=len(up); c=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),False)[1]; return c[inv]
def write(src,fn,meshes,texs={}):
    """src G, meshes {name:dict of arrays}, texs {name: float RGB(A) array}; everything else is kept"""
    j=json.loads(json.dumps(src.j)); B=[];off=0; bvs=[]; accs=[]
    def put(raw):
        nonlocal off
        raw=raw+b'\0'*(-len(raw)%4); B.append(raw); bvs.append(dict(buffer=0,byteOffset=off,byteLength=len(raw))); off+=len(raw); return len(bvs)-1
    def acc(x,ct,ty,mm=False,norm=False):
        x=np.ascontiguousarray(x); a=dict(bufferView=put(x.tobytes()),componentType=ct,count=len(x),type=ty); 
        if mm: a['min']=[float(q) for q in x.min(0)]; a['max']=[float(q) for q in x.max(0)]
        if norm: a['normalized']=True
        accs.append(a); return len(accs)-1
    TY={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4'}
    for m in j['meshes']:
        d=meshes.get(m['name']) or src.get(m['name']); p=m['primitives'][0]; at={}
        for k,x in d.items():
            if k in('I','T','mat'): continue
            if k=='JOINTS_0': at[k]=acc(x.astype(np.uint16),5123,'VEC4')
            else: at[k]=acc(x.astype(np.float32).reshape(len(x),-1),5126,TY[x.reshape(len(x),-1).shape[1]],k=='POSITION')
        p['attributes']=at; p['indices']=acc(d['I'].astype(np.uint32).reshape(-1,1),5125,'SCALAR'); p['material']=d['mat']
        if d['T']: p['targets']=[{'POSITION':acc(x.astype(np.float32),5126,'VEC3',True)} for x in d['T'].values()]; m['extras']={'targetNames':list(d['T'])}; m['weights']=[0]*len(d['T'])
    for sk in j['skins']:
        sk['inverseBindMatrices']=acc(src.acc(sk['inverseBindMatrices']).astype(np.float32),5126,'MAT4')
    for im in j['images']:
        if im.get('name') in texs:
            b=io.BytesIO(); Image.fromarray((np.clip(texs[im['name']],0,1)*255+.5).astype(np.uint8)).save(b,'PNG'); im['mimeType']='image/png'; raw=b.getvalue()
        else: raw=src.bv(im['bufferView'])
        im['bufferView']=put(raw)
    j['bufferViews']=bvs; j['accessors']=accs; bb=b''.join(B); j['buffers']=[dict(byteLength=len(bb))]; js=json.dumps(j).encode(); js+=b' '*(-len(js)%4)
    open(fn,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(bb))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(bb),0x4E4942)+bb)

def write2(src,fn,meshes,mats,texs):
    """new file: meshes in this order, materials by name with a colour picture (array, or the name of a texture set of the source: colour + normal)"""
    j=dict(asset=dict(version='2.0',copyright='Snow Rig (CC-BY) Blender Foundation | studio.blender.org (changed by us)'),extensionsUsed=['EXT_texture_webp'],scene=0); off=0; B=[]; bvs=[]; accs=[]; ims=[]; tex=[]
    def put(raw):
        nonlocal off
        raw=bytes(raw); raw=raw+b'\0'*(-len(raw)%4); B.append(raw); bvs.append(dict(buffer=0,byteOffset=off,byteLength=len(raw))); off+=len(raw); return len(bvs)-1
    def acc(x,ct,ty,mm=False):
        x=np.ascontiguousarray(x); a=dict(bufferView=put(x.tobytes()),componentType=ct,count=len(x),type=ty)
        if mm: a['min']=[float(q) for q in x.min(0)]; a['max']=[float(q) for q in x.max(0)]
        accs.append(a); return len(accs)-1
    TY={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4'}
    def image(name,a=None):
        if a is not None: b=io.BytesIO(); Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(b,'PNG'); ims.append(dict(name=name,mimeType='image/png',bufferView=put(b.getvalue()))); tex.append(dict(source=len(ims)-1))
        else: i=next(q for q in src.j['images'] if q['name']==name); ims.append(dict(name=name,mimeType=i['mimeType'],bufferView=put(src.bv(i['bufferView'])))); tex.append(dict(extensions=dict(EXT_texture_webp=dict(source=len(ims)-1))))
        return len(tex)-1
    M=[]
    for n in mats:
        t=texs.get(n); m=dict(name=n,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.6))
        if isinstance(t,str): m['pbrMetallicRoughness']['baseColorTexture']=dict(index=image(t+'_color')); m['normalTexture']=dict(index=image(t+'_normal'))
        elif t is not None: m['pbrMetallicRoughness']['baseColorTexture']=dict(index=image(n+'_color',t))
        M.append(m)
    ms=[]
    for name,d in meshes.items():
        at={}
        for k,x in d.items():
            if k in('I','T','TN','mat'): continue
            at[k]=acc(x.astype(np.uint16),5123,'VEC4') if k=='JOINTS_0' else acc(np.asarray(x,np.float32).reshape(len(x),-1),5126,TY[np.asarray(x).reshape(len(x),-1).shape[1]],k=='POSITION')
        p=dict(attributes=at,indices=acc(d['I'].astype(np.uint32).reshape(-1,1),5125,'SCALAR'),material=d['mat']); m=dict(name=name,primitives=[p])
        if d['T']:
            p['targets']=[dict(POSITION=acc(x.astype(np.float32),5126,'VEC3',True),**({'NORMAL':acc(d['TN'][k].astype(np.float32),5126,'VEC3')} if 'TN' in d else {})) for k,x in d['T'].items()]; m['extras']={'targetNames':list(d['T'])}; m['weights']=[0]*len(d['T'])
        ms.append(m)
    sk=json.loads(json.dumps(src.j['skins'][0])); jn=set(sk['joints']); nodes=[]; re={}
    for i,n in enumerate(src.j['nodes']):
        if 'mesh' in n: continue
        re[i]=len(nodes); nodes.append({k:v for k,v in n.items()})
    for n in nodes:
        if 'children' in n: n['children']=[re[c] for c in n['children'] if c in re]
    root=[re[i] for i in src.j['scenes'][0]['nodes'] if i in re]; sk['joints']=[re[i] for i in sk['joints']]; sk.pop('skeleton',None); sk['inverseBindMatrices']=acc(src.acc(src.j['skins'][0]['inverseBindMatrices']).astype(np.float32),5126,'MAT4')
    top=root[0]; nodes[top].setdefault('children',[])
    for i,m in enumerate(ms): nodes.append(dict(name=m['name'],mesh=i,skin=0)); nodes[top]['children'].append(len(nodes)-1)
    j.update(nodes=nodes,scenes=[dict(nodes=root)],meshes=ms,skins=[sk],materials=M,images=ims,textures=tex,accessors=accs,bufferViews=bvs); bb=b''.join(B); j['buffers']=[dict(byteLength=len(bb))]; js=json.dumps(j).encode(); js+=b' '*(-len(js)%4)
    open(fn,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(bb))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(bb),0x4E4942)+bb)
