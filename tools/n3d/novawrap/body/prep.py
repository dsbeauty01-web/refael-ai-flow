"""NOVA-WRAP body (run B), step 1: the raw generated body -> plain arrays in the work folder (never in the repo).  python3 prep.py RAW.glb OUTDIR
Writes OUTDIR/tb.npz: V (points, model space, world matrices applied), F, UV, N, C (colour at every point from the colour picture, 0..1) and OUTDIR/tb_color.png, tb_normal.png."""
import sys,io,json,struct,numpy as np
from PIL import Image
src,out=sys.argv[1],sys.argv[2]; b=open(src,'rb').read(); jl=struct.unpack('<I',b[12:16])[0]; G=json.loads(b[20:20+jl]); bin0=b[20+jl+8:]
def acc(i):
    a=G['accessors'][i]; bv=G['bufferViews'][a['bufferView']]; n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; dt={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]
    off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride'); 
    if st and st!=np.dtype(dt).itemsize*n: x=np.ndarray((a['count'],n),dt,bin0,off,(st,np.dtype(dt).itemsize)).copy()
    else: x=np.frombuffer(bin0,dt,a['count']*n,off).reshape(a['count'],n)
    if a.get('normalized'): x=x.astype(np.float64)/np.iinfo(np.dtype(dt)).max
    return x
print('nodes',[(n.get('name'),'mesh' in n,n.get('scale'),n.get('rotation'),n.get('translation'),'matrix' in n) for n in G['nodes']][:6]); print('materials',json.dumps(G.get('materials'))[:600]); print('images',[(i.get('name'),i.get('mimeType')) for i in G['images']])
def img(i):
    bv=G['bufferViews'][G['images'][i]['bufferView']]; return Image.open(io.BytesIO(bin0[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]))
def wm(i):
    n=G['nodes'][i]
    if 'matrix' in n: return np.array(n['matrix'],float).reshape(4,4).T
    M=np.eye(4); 
    if 'rotation' in n:
        x,y,z,w=n['rotation']; M[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
    if 'scale' in n: M[:3,:3]=M[:3,:3]*np.array(n['scale'])
    if 'translation' in n: M[:3,3]=n['translation']
    return M
par={}
for i,n in enumerate(G['nodes']):
    for c in n.get('children',[]): par[c]=i
Vs,Fs,UVs,Ns=[],[],[],[]; base=0
for i,n in enumerate(G['nodes']):
    if 'mesh' not in n: continue
    M=wm(i); k=i
    while k in par: k=par[k]; M=wm(k)@M
    for p in G['meshes'][n['mesh']]['primitives']:
        v=acc(p['attributes']['POSITION']).astype(float); v=v@M[:3,:3].T+M[:3,3]; f=acc(p['indices']).reshape(-1,3).astype(np.int64); Vs.append(v); Fs.append(f+base); base+=len(v); UVs.append(acc(p['attributes']['TEXCOORD_0']).astype(float)); nn=acc(p['attributes']['NORMAL']).astype(float)@np.linalg.inv(M[:3,:3]); Ns.append(nn); mat=G['materials'][p['material']]
V=np.concatenate(Vs); F=np.concatenate(Fs); UV=np.concatenate(UVs); N=np.concatenate(Ns); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-20
pbr=mat['pbrMetallicRoughness']; ci=G['textures'][pbr['baseColorTexture']['index']]['source']; col=img(ci).convert('RGB'); col.save(out+'/tb_color.png'); 
if 'normalTexture' in mat: img(G['textures'][mat['normalTexture']['index']]['source']).convert('RGB').save(out+'/tb_normal.png')
A=np.asarray(col,np.float64)/255; h,w=A.shape[:2]; u=np.clip((UV[:,0]%1)*w-.5,0,w-1); v=np.clip((UV[:,1]%1)*h-.5,0,h-1); C=A[np.round(v).astype(int),np.round(u).astype(int)]
np.savez(out+'/tb.npz',V=V,F=F,UV=UV,N=N,C=C); print('points',len(V),'triangles',len(F),'box',V.min(0).round(3),V.max(0).round(3),'picture',col.size)
