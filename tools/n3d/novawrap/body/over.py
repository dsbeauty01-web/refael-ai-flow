"""NOVA-WRAP body (run B): picture check of fitpose.py: her posed meshes (coloured) inside the statue (grey) as one glb for view.cjs.  NF=.. python3 over.py T/tb.npz T/tl.npz POSE.npz OUT.glb"""
import numpy as np,sys,os,trimesh
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from rig import *
Zb=np.load(sys.argv[1]); Z=np.load(sys.argv[3]); x=Z['x']; T=Z['T']; W=pose(x[:NP]); g=x[NP:]; Rg=rodrigues(g[:3]); c=np.array([0,.8,0])
def full(p): return (p-c)@Rg.T*np.exp(g[6])+c+g[3:6]
Vs=[T]; Fs=[Zb['F']]; Cs=[np.tile([150,150,150,255],(len(T),1))]; base=len(T); pal={'Jacket':[200,60,220],'Trousers':[40,80,230],'Hands':[250,120,40],'Neck':[250,120,40],'Face':[250,200,40]}
only=os.environ.get('ONLY')
for m in pal:
    p=full(Skin(m)(W)); Vs.append(p); Fs.append(arr(m,'I').astype(np.int64)+base); base+=len(p); Cs.append(np.tile(pal[m]+[255],(len(p),1)))
if only=='her': Vs,Fs,Cs=Vs[1:],[f-len(T) for f in Fs[1:]],Cs[1:]
if only=='t': Vs,Fs,Cs=Vs[:1],Fs[:1],Cs[:1]
trimesh.Trimesh(np.concatenate(Vs),np.concatenate(Fs),vertex_colors=np.concatenate(Cs).astype(np.uint8),process=False).export(sys.argv[4])
