"""NOVA-WRAP body (run B): names for what a point is, read from its colour and height. Used for the generated body and for her own body, so that jacket goes to jacket and trousers to trousers.
0 skin, 1 hair, 2 jacket (purple), 3 top (lilac), 4 scarf (yellow), 5 trousers (navy and stripe), 6 shoes, 7 other (bands, patches)"""
import numpy as np, colorsys
NAMES=['skin','hair','jacket','top','scarf','trousers','shoes','other']
def hsv(C):
    C=np.asarray(C,float); mx=C.max(1); mn=C.min(1); d=mx-mn; h=np.zeros(len(C)); r,g,b=C.T; m=d>1e-9
    k=m&(mx==r); h[k]=((g-b)[k]/d[k])%6; k=m&(mx==g)&(mx!=r); h[k]=(b-r)[k]/d[k]+2; k=m&(mx==b)&(mx!=r)&(mx!=g); h[k]=(r-g)[k]/d[k]+4
    return h*60,np.where(mx>0,d/np.maximum(mx,1e-9),0),mx
def classify(C,yn):
    """C colours 0..1, yn height 0 (floor) .. 1 (top of head without tail). Rough; smooth it over the mesh afterwards"""
    h,s,v=hsv(C); L=np.full(len(C),7)
    skin=(h>8)&(h<42)&(s>.22)&(s<.72)&(v>.45); L[skin]=0
    yel=(h>=34)&(h<62)&(s>.5)&(v>.45); L[yel&(yn>.70)&(yn<.88)]=4
    pink=((h>300)|(h<8))&(s>.3); L[pink&(yn>.62)]=1; 
    pur=(h>240)&(h<300); L[pur&(yn>.50)&(yn<.86)&((v<.55)|(s>.45))]=2; L[pur&(yn>.50)&(yn<.86)&(v>=.55)&(s<=.45)]=3
    low=yn<.56; dark=(v<.36); L[low&(dark|pur)&(yn>.075)]=5
    L[(yn<.10)&((s<.25)&(v>.5)|pink)]=6; L[(yn<.055)]=6
    return L
def smooth(L,F,it=3,n=8):
    """majority of the neighbours, a few rounds"""
    e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; e=np.r_[e,e[:,::-1]]
    for _ in range(it):
        H=np.zeros((len(L),n)); np.add.at(H,(e[:,0],L[e[:,1]]),1); H[np.arange(len(L)),L]+=1.5; L=H.argmax(1)
    return L
