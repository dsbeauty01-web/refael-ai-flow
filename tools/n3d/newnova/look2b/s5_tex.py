"""Stage 5: paints every texture with numbers (weave, knit ribs, stitches, folds, hair strands, skin). Run with the normal python (numba).
-> build/tex/*.png and new UVs in build/model_uv.pkl"""
import sys,os,pickle,time; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import numpy as np, numba as nb
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt, map_coordinates
from PIL import Image
from layout import *
W='/dev/shm/newnova'; os.makedirs(W+'/build/tex',exist_ok=True); M=pickle.load(open(W+'/build/model.pkl','rb')); P=M['parts']; PP=M['cloth']; ONLY=set(sys.argv[1:])
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
@nb.njit(cache=True)
def raster(tuv,ta,h,w,out,idx):
    n=ta.shape[2]
    for t in range(len(tuv)):
        x0,y0=tuv[t,0];x1,y1=tuv[t,1];x2,y2=tuv[t,2]; d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(d)<1e-12: continue
        for y in range(max(0,int(min(y0,y1,y2)-1)),min(h,int(max(y0,y1,y2)+2))):
            for x in range(max(0,int(min(x0,x1,x2)-1)),min(w,int(max(x0,x1,x2)+2))):
                px,py=x+.5,y+.5; a=((x1-px)*(y2-py)-(x2-px)*(y1-py))/d; b=((x2-px)*(y0-py)-(x0-px)*(y2-py))/d; c=1-a-b
                if a>-.02 and b>-.02 and c>-.02:
                    if idx[y,x]>=0 and not(a>=0 and b>=0 and c>=0): continue
                    idx[y,x]=t
                    for k in range(n): out[y,x,k]=a*ta[t,0,k]+b*ta[t,1,k]+c*ta[t,2,k]
@nb.njit(cache=True)
def h3(i,j,k,s):
    n=(i*374761393+j*668265263+k*1274126177+s*1442695041)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff)/65535.
@nb.njit(cache=True)
def vnoise(p,s):
    o=np.empty(len(p))
    for q in range(len(p)):
        x,y,z=p[q]; i,j,k=int(np.floor(x)),int(np.floor(y)),int(np.floor(z)); fx,fy,fz=x-i,y-j,z-k; fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz); v=0.
        for a in(0,1):
            for b in(0,1):
                for c in(0,1): v+=h3(i+a,j+b,k+c,s)*(fx if a else 1-fx)*(fy if b else 1-fy)*(fz if c else 1-fz)
        o[q]=v
    return o
def fbm(p,f,oc=3,s=0): return sum(vnoise(p*f*2**i,s+i)/2**i for i in range(oc))/sum(1/2**i for i in range(oc))-.5
def normals(v,f):
    n=np.zeros_like(v)
    for q in f:
        a=np.cross(v[q[1]]-v[q[0]],v[q[2]]-v[q[0]]) if len(q)==3 else np.cross(v[q[2]]-v[q[0]],v[q[3]]-v[q[1]])
        for i in q: n[i]+=a
    return unit(n)
class Patch:
    """one part laid out in its own texture rectangle, with everything the painters need for each pixel"""
    def __init__(s,name,w,h,extra=None,uvs=None):
        p=P[name]; s.name=name; s.w,s.h=w,h; uv=p['uv'] if uvs is None else uvs; v=p['v']; N=normals(v,p['f']); rp=p.get('rp',v); A=[v,N,rp]+([extra] if extra is not None else []); A=np.hstack(A)
        T=[];K=[];st=0; tu=np.zeros_like(v);tv=np.zeros_like(v)
        for q in p['f']:
            u=uv[st:st+len(q)]
            for i in range(1,len(q)-1):
                T.append((q[0],q[i],q[i+1])); K.append((u[0],u[i],u[i+1]))
            st+=len(q)
        T=np.array(T);K=np.array(K); e1=v[T[:,1]]-v[T[:,0]];e2=v[T[:,2]]-v[T[:,0]]; a=K[:,1]-K[:,0];b=K[:,2]-K[:,0]; d=a[:,0]*b[:,1]-b[:,0]*a[:,1]; d=np.where(np.abs(d)<1e-12,1e-12,d)[:,None]
        Tu=(e1*b[:,1:]-e2*a[:,1:])/d; Tv=(e2*a[:,:1]-e1*b[:,:1])/d
        s.area=np.abs(d[:,0])
        ta=np.concatenate([A[T],np.repeat(Tu[:,None],3,1),np.repeat(Tv[:,None],3,1),np.repeat(K.mean(1)[:,None],3,1)*0+K],2)
        px=K*[w,-h]+[0,h]; out=np.zeros((h,w,ta.shape[2])); s.idx=-np.ones((h,w),np.int64); raster(px,ta,h,w,out,s.idx); s.m=s.idx>=0
        o=out[s.m]; s.p,s.n,s.r=o[:,:3],unit(o[:,3:6]),o[:,6:9]; ne=A.shape[1]-9; s.e=o[:,9:9+ne]; o=o[:,9+ne:]; s.Tu,s.Tv,s.uv=o[:,:3],o[:,3:6],o[:,6:8]
        s.lu,s.lv=np.linalg.norm(s.Tu,axis=1),np.linalg.norm(s.Tv,axis=1); s.col=None; s.hgt=np.zeros(len(s.p)); s.rough=np.full(len(s.p),.8); s.metal=np.zeros(len(s.p)); s.sn=s.n
        hi=p.get('hi')
        if hi is not None:                    # the fine folds of the simulated cloth
            hv,hf=hi[0],hi[1]; hn=normals(hv,hf); c=np.array([hv[list(q)].mean(0) for q in hf]); cn=unit(np.array([hn[list(q)].sum(0) for q in hf])); t=cKDTree(np.vstack([hv,c])); al=np.vstack([hn,cn]); dd,ii=t.query(s.p,k=8); w_=1/(dd+.0012)**2; nn=al[ii]; w_=w_*(np.einsum('ijk,ik->ij',nn,s.n)>.05); s.sn=unit(np.einsum('ij,ijk->ik',w_,nn)+s.n*1e-6)
            dn=s.sn-np.sum(s.sn*s.n,1)[:,None]*s.n; s.sn=unit(s.n*np.maximum(np.sum(s.sn*s.n,1),.2)[:,None]+dn*1.25)
            cav=np.zeros(len(hv)); tv=cKDTree(hv)
            for R,wt in((.010,.5),(.024,.8)):
                nb_=tv.query(hv,k=48 if R<.02 else 160,distance_upper_bound=R)[1]; pad_=np.vstack([hv,[np.nan]*3]); mn=np.nanmean(pad_[nb_],1); nm=np.vstack([hn,[0,0,0]])[nb_]; cav+=wt*np.sum((mn-hv)*hn,1)/R
            s.cav=np.clip((w_*np.r_[cav,cav[np.array([q[0] for q in hf])]][ii]).sum(1)/(w_.sum(1)+1e-12)*3.2,-.5,1)
    def img(s,x,fill=0.):
        a=np.full((s.h,s.w)+np.shape(x)[1:],fill,float); a[s.m]=x; return a
    def pad(s,a):
        i=distance_transform_edt(~s.m,return_distances=False,return_indices=True); return a[i[0],i[1]]
    def maps(s,strength=1.):
        H=s.pad(s.img(s.hgt)); gy,gx=np.gradient(H); dx=gx[s.m]/(s.lu/s.w+1e-9); dy=-gy[s.m]/(s.lv/s.h+1e-9)
        n=s.sn-strength*(dx[:,None]*unit(s.Tu)+dy[:,None]*unit(s.Tv)); n=unit(n)
        T=unit(s.Tu-np.sum(s.Tu*s.n,1)[:,None]*s.n); B=np.cross(s.n,T); B*=np.sign(np.sum(B*s.Tv,1))[:,None]
        t=np.stack([np.sum(n*T,1),np.sum(n*B,1),np.maximum(np.sum(n*s.n,1),.15)],1); t=unit(t)
        orm=np.stack([np.ones(len(s.p)),np.clip(s.rough,.04,1),s.metal],1)
        col=s.col if not hasattr(s,'cav') else s.col*np.where(s.cav>0,1-.40*s.cav,1-.20*s.cav)[:,None]
        return [s.pad(s.img(q)) for q in(np.clip(col,0,1),t*.5+.5,orm)]
def rgb(*c): return np.array(c,float)/255
def mix(a,b,t): t=np.asarray(t)[...,None]; return a*(1-t)+b*t
def dashes(d,al,width=.00055,per=.0062,duty=.62): 
    ph=np.abs(((al/per)%1)-.5)*per; e=np.maximum(ph-duty*per/2,0); q=np.sqrt(d**2+e**2); return 1-ss(width*.6,width*1.25,q)
def seam(s,d,al,mask,st=(),stc=rgb(226,214,238),depth=.0012,w=.0016,puck=True,dark=.45):
    """a sewn seam: a groove, slight puckers and rows of stitches at the given distances"""
    g=np.exp(-(d/w)**2)*mask; s.hgt-=depth*g; s.col=s.col*(1-dark*g[:,None])
    if puck: s.hgt+=.0006*np.sin(al*2*np.pi/.011+2*np.sin(al*90))*np.exp(-(np.abs(d)/.007)**2)*mask
    for o in st:
        q=dashes(d-o,al)*mask; s.hgt+=.00045*q-.0004*np.exp(-((d-o)/.0016)**2)*mask; s.col=mix(s.col,stc,q*.85); wear=np.exp(-((d-o)/.0035)**2)*mask*.10; s.col=s.col*(1+wear[:,None])
def seg(p,a,b):
    a,b=np.array(a),np.array(b); ab=b-a; t=np.clip(((p-a)@ab)/(ab@ab),0,1); return np.linalg.norm(p-a-t[:,None]*ab,axis=1),t*np.linalg.norm(ab)
def stard(x,y,R,k=.47):
    """distance-like value of a five point star, <0 inside"""
    a=(np.arctan2(x,y)%(2*np.pi/5)); a=np.minimum(a,2*np.pi/5-a); r=np.hypot(x,y); px,py=r*np.sin(a),r*np.cos(a); A=np.array([0,R]); B=np.array([R*k*np.sin(np.pi/5),R*k*np.cos(np.pi/5)]); e=B-A; n=np.array([-e[1],e[0]])/np.hypot(*e); n=n if n@(-A)<0 else -n; return (px-A[0])*n[0]+(py-A[1])*n[1]
AT={}
def atlas(n,S): AT[n]=dict(S=S,c=np.zeros((S,S,3))+.5,n=np.zeros((S,S,3))+[.5,.5,1],o=np.zeros((S,S,3))+[1,.8,0]); return AT[n]
def put(at,s,x,y,names,strength=1.):
    c,n,o=s.maps(strength); A=AT[at]; A['c'][y:y+s.h,x:x+s.w]=c; A['n'][y:y+s.h,x:x+s.w]=n; A['o'][y:y+s.h,x:x+s.w]=o; S=A['S']
    for q in names: u=P[q]['uv'].copy() if not hasattr(s,'uvs') else s.uvs; P[q]['uv2']=np.stack([(x+u[:,0]*s.w)/S,1-(y+(1-u[:,1])*s.h)/S],1); P[q]['atlas']=at
exec(open(HERE+'/t_cloth.py').read())
import gc; s=None
for k_ in [k for k,x in list(globals().items()) if isinstance(x,(Patch,np.ndarray)) and (isinstance(x,Patch) or x.nbytes>4e6)]: del globals()[k_]
gc.collect(); exec(open(HERE+'/t_skin_hair.py').read())
def save(n,a): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{W}/build/tex/{n}.png')
for n,A in AT.items(): save(n+'_color',A['c']); save(n+'_normal',A['n']); save(n+'_orm',A['o'])
pickle.dump(M,open(W+'/build/model_uv.pkl','wb')); print('textures done')
