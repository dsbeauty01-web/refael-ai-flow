"""Rio stage 2: bends Snow's face into Rio's, adds the brow shapes -> build/head.pkl"""
import pickle,sys,os,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from rio_layout import *
W='/dev/shm/friends'; D=pickle.load(open(W+'/build/snow.pkl','rb'))
FACE=('head','eyes','brows','teethT','teethB','gumsT','gumsB','tongue')
for k in FACE:
    S=D[k]['shapes']; n=S['neutral'].copy(); wn=warp(n); e=sm(1.575,1.60,n[:,2])[:,None]        # eyelids: true bend; mouth and jaw: moves keep their own size
    for s in list(S): d=S[s]-n; S[s]=e*warp(S[s])+(1-e)*(wn+d*[1.03,1.055,1.055])
eye=D['eyes']['shapes']['neutral']; E=[eye[eye[:,0]*s>0] for s in(1,-1)]; EC=[ (e.min(0)+e.max(0))/2 for e in E]; print('eyes',np.round(EC,4),[np.round(e.max(0)-e.min(0),4) for e in E])
# brows: thicker, softer arch, then five brow shapes for skin and hair together
B=D['brows']['shapes']['neutral']; bz=B[:,2].mean(); print('brow z',bz,B.min(0),B.max(0))
def browmove(c,inner,mid,outer,side=0,inw=0.):
    a=np.abs(c[:,0]); f=sm(-.05,-.09,c[:,1])*np.exp(-np.clip(np.abs(c[:,2]-bz)-.006,0,1)**2/.013**2)*(1-sm(.088,.105,a))
    v=np.interp(a,[0,.022,.050,.078],[inner*.8,inner,mid,outer]); 
    if side: f=f*sm(-.012,.012,side*c[:,0])
    o=np.zeros_like(c); o[:,2]=v*f; o[:,0]=-np.sign(c[:,0])*inw*f*np.clip(a/.02,0,1); o[:,1]=np.abs(o[:,2])*.12*0; return o
BS={'browInnerUp':(.0125,.004,-.001,0),'browOuterUpLeft':(.004,.0115,.011,1),'browOuterUpRight':(.004,.0115,.011,-1),'browDownLeft':(-.0085,-.0065,-.002,1,.0025),'browDownRight':(-.0085,-.0065,-.002,-1,.0025)}
# friendlier rest: inner ends up a little
# calmer eyes: the upper lid rests on the iris
for k in('head',):
    S=D[k]['shapes']; n=S['neutral']; r=.26*((S['eyeSquintLeft']-n)+(S['eyeSquintRight']-n)); up=(n[:,2]>EC[0][2]-.006)[:,None]; r=r*up; ab=('eyeBlinkLeft','eyeBlinkRight')
    side=lambda s:np.where((n[:,0]*(1 if s=='eyeBlinkLeft' else -1)>0)[:,None],0,1)
    for s in list(S): S[s]=S[s]+(r*side(s) if s in ab else r)
REST=(.0045,.0035,-.0010)
for k in('head','brows'):
    S=D[k]['shapes']; n0=S['neutral'].copy(); r=browmove(n0,*REST)
    for s in S: S[s]=S[s]+r
    n1=S['neutral']
    for s,p in BS.items(): S[s]=n1+browmove(n0,*p)
c=D['brows']['shapes']['neutral']
for k in FACE: d=D[k]['shapes']; print(k,np.round(d['neutral'].min(0),3),np.round(d['neutral'].max(0),3))
D['eyec']=EC; pickle.dump(D,open(W+'/build/head.pkl','wb'))
