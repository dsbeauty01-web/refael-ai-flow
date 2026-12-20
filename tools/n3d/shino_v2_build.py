"""Shino v2 build: purple top, pink bow, bigger mouth (x SCALE), upper teeth drop only while the mouth is open,
lower teeth pushed back, textures halved, sparse morphs. Run shino_recolor.py first (makes the two pngs).
usage: python3 shino_v2_build.py shino_pink.glb out.glb 1.15 -0.006 0.002"""
import sys, io, os, numpy as np
sys.path.insert(0,'/home/claude/refael-ai-flow/tools/n3d'); sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from glbio import load, save, acc_read, acc_write_inplace
from PIL import Image
SRC, OUT, SCALE, TDY, TDZ = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
j,b=load(SRC)
def put_image(i,data):
    while len(b)%4: b.append(0)
    off=len(b); b.extend(data); j['bufferViews'].append({'buffer':0,'byteOffset':off,'byteLength':len(data)})
    j['images'][i]['bufferView']=len(j['bufferViews'])-1; j['images'][i]['mimeType']='image/png'
put_image(17,open('tops_purple.png','rb').read()); put_image(18,open('acc_pink.png','rb').read())
face=[m for m in j['meshes'] if m['name']=='Face.baked'][0]; names=face['extras']['targetNames']
# bigger mouth: scale viseme + jawOpen deltas (dense in this source)
done=set()
for pr in face['primitives']:
    for ti,t in enumerate(pr.get('targets',[])):
        n=names[ti]
        if not ((n.startswith('viseme_') and n!='viseme_sil') or n=='jawOpen'): continue
        ai=t['POSITION']
        if ai in done: continue
        arr=acc_read(j,b,ai)*SCALE; acc_write_inplace(j,b,ai,arr); done.add(ai)
        j['accessors'][ai]['min']=[float(x) for x in arr.min(0)]; j['accessors'][ai]['max']=[float(x) for x in arr.max(0)]
# upper teeth: lower and push back (base positions are shared by all face primitives)
p0=face['primitives'][0]; pa=p0['attributes']['POSITION']
P=acc_read(j,b,pa); UV=acc_read(j,b,p0['attributes']['TEXCOORD_0'])
I=np.unique(acc_read(j,b,p0['indices']).ravel()); S=I[(UV[I,0]<0.5)&(UV[I,1]<0.5)]
up=S[P[S,1]>1.4165]; lo=S[P[S,1]<=1.4165]
P[lo,2]+=0.004  # lower teeth poked through the closed lips as a white dot: push them 4 mm back
acc_write_inplace(j,b,pa,P); j['accessors'][pa]['min']=[float(x) for x in P.min(0)]; j['accessors'][pa]['max']=[float(x) for x in P.max(0)]
# teeth drop only while the mouth is open: add the move into the open shapes, never into the resting face
TEETH={'viseme_aa':1.0,'jawOpen':1.0,'viseme_O':0.8,'viseme_E':0.7,'viseme_I':0.5,'viseme_U':0.35,'viseme_DD':0.5,'viseme_kk':0.5,'viseme_CH':0.4,'viseme_SS':0.4,'viseme_TH':0.5,'viseme_nn':0.4,'viseme_RR':0.4}
tdone=set()
for pr in face['primitives']:
    for ti,t in enumerate(pr.get('targets',[])):
        f=TEETH.get(names[ti]); ai=t['POSITION']
        if not f or ai in tdone: continue
        arr=acc_read(j,b,ai); arr[up,1]+=TDY*f; arr[up,2]+=TDZ*f; acc_write_inplace(j,b,ai,arr); tdone.add(ai)
        j['accessors'][ai]['min']=[float(x) for x in arr.min(0)]; j['accessors'][ai]['max']=[float(x) for x in arr.max(0)]
# halve big textures
for im in j['images']:
    bv=j['bufferViews'][im['bufferView']]; o=bv.get('byteOffset',0); img=Image.open(io.BytesIO(bytes(b[o:o+bv['byteLength']])))
    if max(img.size)>1024:
        img=img.resize((img.size[0]//2,img.size[1]//2),Image.LANCZOS); out=io.BytesIO(); img.save(out,'PNG',optimize=True)
        idx=j['images'].index(im); put_image(idx,out.getvalue())
# sparse morph targets
nb=bytearray(b)
def add(data):
    while len(nb)%4: nb.append(0)
    off=len(nb); nb.extend(data); j['bufferViews'].append({'buffer':0,'byteOffset':off,'byteLength':len(data)}); return len(j['bufferViews'])-1
targ=set()
for m in j['meshes']:
    for p in m['primitives']:
        for t in p.get('targets',[]): targ.update(t.values())
for ai in targ:
    a=j['accessors'][ai]
    if 'bufferView' not in a or 'sparse' in a: continue
    arr=acc_read(j,b,ai); nz=np.nonzero(np.abs(arr).max(1)>1e-7)[0]
    if len(nz)>0.4*a['count']: continue
    if len(nz)==0: nz=np.array([0])
    a.pop('bufferView'); a.pop('byteOffset',None)
    a['sparse']={'count':int(len(nz)),'indices':{'bufferView':add(nz.astype(np.uint32).tobytes()),'componentType':5125},'values':{'bufferView':add(np.ascontiguousarray(arr[nz],dtype=np.float32).tobytes())}}
used=set()
for a in j['accessors']:
    if 'bufferView' in a: used.add(a['bufferView'])
    sp=a.get('sparse')
    if sp: used|={sp['indices']['bufferView'],sp['values']['bufferView']}
for im in j['images']: used.add(im['bufferView'])
remap={}; out=bytearray(); nbv=[]
for i,bv in enumerate(j['bufferViews']):
    if i not in used: continue
    while len(out)%4: out.append(0)
    o=bv.get('byteOffset',0); d=dict(bv); d['byteOffset']=len(out); out.extend(nb[o:o+bv['byteLength']]); remap[i]=len(nbv); nbv.append(d)
j['bufferViews']=nbv
for a in j['accessors']:
    if 'bufferView' in a: a['bufferView']=remap[a['bufferView']]
    sp=a.get('sparse')
    if sp: sp['indices']['bufferView']=remap[sp['indices']['bufferView']]; sp['values']['bufferView']=remap[sp['values']['bufferView']]
for im in j['images']: im['bufferView']=remap[im['bufferView']]
j['buffers'][0]['byteLength']=len(out); save(OUT,j,out); print('ok',round(os.path.getsize(OUT)/1e6,1),'MB, upper teeth',len(up))
