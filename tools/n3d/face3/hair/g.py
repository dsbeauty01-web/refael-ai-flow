"""Shared by the novafilm tools: read the unpacked model (unpack.mjs), put her into a pose, write arrays back."""
import numpy as np,json,os
D=os.environ.get('NF','/dev/shm/f3/hair/ap')+'/'
M=json.load(open(D+'meta.json')); J=M['joints']; JI={n:i for i,n in enumerate(J)}; PAR=[JI.get(M['rest'][n]['par'],-1) for n in J]
WREST=np.array([np.array(M['rest'][n]['m'],np.float64).reshape(4,4).T for n in J])      # joint -> room, at rest
def arr(mesh,a):
    if a=='I': return np.fromfile(D+f'{mesh}_I.bin',np.uint32).reshape(-1,3)
    if a=='IBM': return np.fromfile(D+f'{mesh}_IBM.bin',np.float32).reshape(-1,4,4).transpose(0,2,1).astype(np.float64)
    return np.fromfile(D+f'{mesh}_{a}.bin',np.float32).reshape(-1,M['meshes'][mesh]['attr'][a])
def rot(ax,a):
    ax=np.asarray(ax,float); ax/=np.linalg.norm(ax); x,y,z=ax; c,s=np.cos(a),np.sin(a); C=1-c; return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def posed(turns=None):
    """joint -> room after turning joints in the room round their own start: {name: (axis, radians)}; children follow"""
    W=WREST.copy()
    for n,(ax,a) in (turns or {}).items():
        j=JI[n]; R4=np.eye(4); R4[:3,:3]=rot(ax,a); p=W[j,:3,3].copy(); T=np.eye(4); T[:3,3]=p; Ti=np.eye(4); Ti[:3,3]=-p; X=T@R4@Ti
        kids=[j]; 
        for k in range(len(J)):
            q=PAR[k]
            while q>=0 and q!=j: q=PAR[q]
            if q==j: kids.append(k)
        for k in kids: W[k]=X@W[k]
    return W
def skin(mesh,W=None,normals=False):
    """every point of a mesh in the room, in the pose W (rest when None)"""
    W=WREST if W is None else W; P=arr(mesh,'POSITION').astype(np.float64); Jn=arr(mesh,'JOINTS_0').astype(int); Wt=arr(mesh,'WEIGHTS_0').astype(np.float64); Wt/=Wt.sum(1,keepdims=True); B=arr(mesh,'IBM'); S=np.einsum('jab,jbc->jac',W,B)
    Mv=np.einsum('vk,vkab->vab',Wt,S[Jn]); o=np.einsum('vab,vb->va',Mv[:,:3,:3],P)+Mv[:,:3,3]
    if not normals: return o
    N=arr(mesh,'NORMAL').astype(np.float64); n=np.einsum('vab,vb->va',Mv[:,:3,:3],N); return o,n/np.linalg.norm(n,axis=1,keepdims=True)
def head_T(mesh='Hair'):
    """room -> the squeezed box of a mesh for points that ride on the head"""
    return np.linalg.inv(WREST[JI['Head']]@arr(mesh,'IBM')[JI['Head']])
if __name__=='__main__':
    for m in M['meshes']: p=skin(m); print(m,p.min(0).round(3),p.max(0).round(3))
