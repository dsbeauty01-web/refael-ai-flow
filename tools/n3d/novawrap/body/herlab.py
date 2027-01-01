"""NOVA-WRAP body (run B): names (lab.py) for the points of her own body meshes, read from her own pictures and her bones. herlabels() -> {mesh: labels}"""
import numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from g import *; from lab import *
from PIL import Image
def texcol(mesh,tex):
    A=np.asarray(Image.open(D+f'tex_{tex}.webp').convert('RGB'),np.float64)/255; uv=arr(mesh,'TEXCOORD_0'); h,w=A.shape[:2]; u=np.clip((uv[:,0]%1)*w-.5,0,w-1); v=np.clip((uv[:,1]%1)*h-.5,0,h-1); return A[np.round(v).astype(int),np.round(u).astype(int)]
def herlabels():
    o={}
    C=texcol('Jacket','A_color2'); hh,s,v=hsv(C); L=np.full(len(C),2); L[(hh>240)&(hh<300)&(v>.6)&(s<.5)]=3; L[(hh>30)&(hh<62)&(s>.45)]=4; o['Jacket']=smooth(L,arr('Jacket','I'))
    P=skin('Trousers'); Jn=arr('Trousers','JOINTS_0').astype(int); Wt=arr('Trousers','WEIGHTS_0'); foot=[JI[n] for n in ('LeftFoot','LeftToeBase','RightFoot','RightToeBase')]; wf=(Wt*np.isin(Jn,foot)).sum(1)/Wt.sum(1); C=texcol('Trousers','B_color2'); hh,s,v=hsv(C)
    L=np.full(len(P),5); L[(wf>.5)&~((v<.3))]=6; o['Trousers']=smooth(L,arr('Trousers','I'),2)
    for m in ('Hands','Neck'): o[m]=np.zeros(len(arr(m,'POSITION')),int)
    return o
if __name__=='__main__':
    for m,L in herlabels().items(): print(m,[(NAMES[i],int((L==i).sum())) for i in range(8) if (L==i).any()])
