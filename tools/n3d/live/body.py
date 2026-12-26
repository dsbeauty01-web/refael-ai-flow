# the creature's body: soft shapes melted together, turned into one skinned mesh with colour and fur length per point
import numpy as np,json,struct
from skimage.measure import marching_cubes
A=np.array
def ell(p,c,r): r=A(r); q=(p-A(c))/r; k=np.linalg.norm(q,axis=-1); g=np.linalg.norm(q/r,axis=-1); return k*(k-1)/np.maximum(g,1e-6)
def cap(p,a,b,ra,rb,sc=(1,1,1)): sc=A(sc); p,a,b=p*sc,A(a)*sc,A(b)*sc; d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1); return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def smin(a,b,k): h=np.maximum(k-abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def parts(p):
    m=p.copy(); m[...,0]=abs(m[...,0]); P={}
    t=smin(ell(p,(0,.43,0),(.128,.16,.108)),ell(p,(0,.345,.012),(.150,.115,.128)),.08); P['torso']=t
    h=ell(p,(0,.765,0),(.205,.180,.172)); h=smin(h,ell(m,(.095,.700,.070),(.085,.075,.085)),.06); h=smin(h,ell(p,(0,.712,.130),(.072,.052,.062)),.05); P['head']=h
    P['ear']=smin(cap(m,(.140,.890,-.03),(.215,.885,-.035),.026,.032,(1,1,1.5)),smin(cap(m,(.215,.885,-.035),(.258,.800,-.03),.032,.044,(1,1,1.5)),cap(m,(.258,.800,-.03),(.268,.700,-.02),.044,.022,(1,1,1.5)),.03),.03)
    P['arm']=smin(cap(m,(.095,.52,0),(.235,.52,0),.056,.047),cap(m,(.235,.52,0),(.345,.52,0),.046,.046),.03)
    P['hand']=smin(ell(m,(.392,.518,0),(.060,.046,.054)),cap(m,(.370,.525,.035),(.385,.535,.078),.022,.019),.03)
    P['leg']=smin(cap(m,(.075,.27,0),(.085,.17,.004),.074,.060),cap(m,(.085,.17,.004),(.088,.07,0),.058,.054),.03)
    P['foot']=ell(m,(.092,.048,.040),(.064,.047,.098)); P['tail']=ell(p,(0,.315,-.165),(.066,.066,.062)); return P
def S(p):
    P=parts(p); y,x=p[...,1],abs(p[...,0]); a=smin(P['torso'],P['arm'],.05); sw=1/(1+np.exp(-(y-.318)/.004))*1/(1+np.exp((x-.262)/.004)); a=a-.013*sw*(y<.62)     # the sweater stands off the fur a little
    a=smin(a,P['hand'],.03); b=smin(P['leg'],P['foot'],.035); a=smin(a,b,.04); a=smin(a,P['tail'],.03); return smin(smin(a,P['head'],.045),P['ear'],.035)
h=.0205; lo=A([-.52,-.03,-.30]); hi=A([.52,1.02,.30]); n=((hi-lo)/h).astype(int)+1
g=np.stack(np.meshgrid(*[lo[i]+h*np.arange(n[i]) for i in range(3)],indexing='ij'),-1); V,F,_,_=marching_cubes(S(g),0,spacing=(h,)*3); V=V+lo
def grad(p,e=.0015): return np.stack([S(p+e*np.eye(3)[i])-S(p-e*np.eye(3)[i]) for i in range(3)],-1)/(2*e)
from scipy.sparse import coo_matrix
E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); W=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(len(V),)*2).tocsr(); W.data[:]=1; deg=A(W.sum(1)).ravel()
for _ in range(12):    # even out the triangles, stay on the surface
    V=V+.5*((W@V)/deg[:,None]-V)
    for _ in range(2): G=grad(V); V=V-(S(V)[:,None]*G/np.maximum((G**2).sum(1),.05)[:,None])
G=grad(V,.004); N=G/np.linalg.norm(G,axis=1,keepdims=True)
f=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); 
if (f*N[F[:,0]]).sum()<0: F=F[:,::-1]
P=parts(V); x,y,z=V.T; ax=abs(x)
# bones
B=dict(hips=(0,.30,0),chest=(0,.44,0),head=(0,.60,0),armL=(.115,.52,0),foreL=(.235,.52,0),armR=(-.115,.52,0),foreR=(-.235,.52,0),legL=(.078,.275,0),shinL=(.085,.17,.004),legR=(-.078,.275,0),shinR=(-.085,.17,.004),footL=(.088,.07,0),footR=(-.088,.07,0),earL=(.165,.89,-.03),earL2=(.250,.825,-.03),earR=(-.165,.89,-.03),earR2=(-.250,.825,-.03),tail=(0,.315,-.11))
PAR=dict(hips='',chest='hips',head='chest',armL='chest',foreL='armL',armR='chest',foreR='armR',legL='hips',shinL='legL',legR='hips',shinR='legR',footL='shinL',footR='shinR',earL='head',earL2='earL',earR='head',earR2='earR',tail='hips')
K=list(B); w=np.zeros((len(V),len(K))); sg=lambda a,s: 1/(1+np.exp(-a/s)); soft=lambda d,s=.012: np.exp(-np.maximum(d,0)/s)
hd=soft(np.minimum(P['head'],9)); er=soft(P['ear'])*sg(ax-.165,.012); hd=hd*(1-er); hd=hd*sg(y-.585,.010); tor=soft(P['torso']-.013,.014); arm=soft(np.minimum(P['arm'],P['hand'])-.013,.010)*sg(ax-.108,.014); tor=tor*(1-sg(ax-.13,.012)*(y>.45)); leg=soft(np.minimum(P['leg'],P['foot']),.010)*sg(.285-y,.014); tor=tor*sg(y-.235,.014); tl=soft(P['tail'])*sg(-z-.115,.010)
up=sg(y-.385,.022); w[:,0]=tor*(1-up)*(1-tl); w[:,1]=tor*up*(1-hd*.9); w[:,2]=hd; w[:,17]=tl
fo=sg(ax-.235,.012); sh=sg(.17-y,.012); ft=sg(.075-y,.008); e2=sg(.835-y,.02)
for s,a,b in ((x>0,3,4),(x<=0,5,6)): w[:,a]=arm*(1-fo)*s; w[:,b]=arm*fo*s
for s,a,b,c in ((x>0,7,8,11),(x<=0,9,10,12)): w[:,a]=leg*(1-sh)*s; w[:,b]=leg*sh*(1-ft)*s; w[:,c]=leg*ft*s
for s,a,b in ((x>0,13,14),(x<=0,15,16)): w[:,a]=er*(1-e2)*s; w[:,b]=er*e2*s
w+=1e-9; 
for _ in range(3): w=w*.5+.5*(W@w)/deg[:,None]
ix=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,ix,1); ww/=ww.sum(1,keepdims=True)
# colours: 0 main, 1 light (muzzle, belly of the ear, hands, feet), 2 sweater, 3 trousers; fur length in cm
sw=sg(y-.318,.004)*sg(.262-ax,.004)*(y<.60)*(np.minimum(P['torso'],P['arm'])<.03)*(P['head']>-.0)*sg(P['tail']-.012,.004); tr=(1-sw)*sg(y-.105,.004)*sg(.325-y,.004)*(np.minimum(P['leg'],P['torso'])<.02)*sg(P['tail']-.012,.004)*(P['hand']>.05)
lt=np.maximum.reduce([sg(.012-ell(V,(0,.700,.150),(.085,.060,.075)),.010),sg(.02-ell(V*A([0,1,1])+np.c_[ax,ax*0,ax*0],(.078,.800,.150),(.050,.060,.05)),.012)*.75,sg(ax-.350,.012)*(y<.60)*(y>.42),sg(.05-y,.012)*0+sg(.075-y,.010),((P['ear']<.03)&(N[:,2]>.25)&(ax>.205)&(y>.6)).astype(float)*.8])
face=np.exp(-(((ax-.078)/.075)**2+((y-.782)/.072)**2+((z-.15)/.09)**2)); mz=np.exp(-((x/.075)**2+((y-.70)/.055)**2+((z-.18)/.07)**2))
L=np.full(len(V),.030); L=L+.004*soft(P['ear'],.03)*(ax>.2)+.022*soft(P['tail'],.02)+.018*np.exp(-(((ax-.17)/.06)**2+((y-.69)/.07)**2))+.022*np.exp(-((x/.09)**2+((y-.955)/.06)**2)); L=L*(1-.90*np.clip(face*1.5,0,1))*(1-.88*np.clip(mz*1.5,0,1)); L=np.where(y<.075,L*.62,L); L=np.where(ax>.35,np.where(y<.6,L*.55,L),L); L=L*(1-sw)+.0065*sw; L=L*(1-tr)+.0045*tr
for _ in range(1): L=.5*L+.5*(W@L)/deg
print(len(V),'points',len(F),'triangles',V.min(0).round(2),V.max(0).round(2))
o=np.zeros((len(V),3),np.float32); o[:,0]=lt; o[:,1]=sw; o[:,2]=tr
b=V.astype('<f4').tobytes()+N.astype('<f4').tobytes()+np.c_[o,L*10].astype('<f4').tobytes()+ww.astype('<f4').tobytes()+ix.astype('<u2').tobytes()+F.astype('<u2').tobytes()
open('public/n3d/live/creature.bin','wb').write(b); json.dump(dict(v=len(V),f=len(F),bones=[[k,PAR[k],*B[k]] for k in K]),open('public/n3d/live/creature-body.json','w')); print(len(b))
