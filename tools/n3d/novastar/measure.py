"""how far the points of her face are from the same points in her picture, in % of the face height"""
import sys; sys.path.insert(0,'/dev/shm/w/s'); import star,fitface as f,numpy as np; from g import *; import face as F0
g=G('m/base.glb'); from scipy.spatial import cKDTree; F0.HAIRTREE=star.HAIRTREE=cKDTree(g.get('Hair')['POSITION']); M,_=F0.make(g); Fc=M['Face']; D=star.field(Fc['POSITION']+sum(v*Fc['T'][k] for k,v in {'smileOpen':.92,'eyeSquintLeft':.3,'eyeSquintRight':.3}.items()))
T=np.array([f.PT[n][1] for n in star.N],float); e0=np.linalg.norm(f.proj(star.q,star.X)-T,axis=1)/10.65; e=np.linalg.norm(f.proj(star.q,D(star.X))-T,axis=1)/10.65
gr=lambda k:np.array([n[:2] in k for n in star.N])
for n,k in(('eyes',('eo','ei','et','eb')),('nose',('nt','nb','nw')),('mouth',('mc','ui','uo','li','lo')),('chin and jaw',('ch','j1','j2','j3','j4')),('ears',('ea',))): print(n,'before',e0[gr(k)].mean().round(2),'now',e[gr(k)].mean().round(2),'worst',e[gr(k)].max().round(2))
ne=~gr(('ea',)); print('all without ears: before',e0[ne].mean().round(2),'now',e[ne].mean().round(2),'| with ears',e.mean().round(2))
