"""overlay pictures: her head (today or wrapped) against the aligned Tripo head. python3 over.py ALIGN.json OUT.jpg [her_pos.npy]"""
from common import *; import json
al=json.load(open(sys.argv[1])); s,R,t=al['s'],np.array(al['R']),np.array(al['t']); X=s*TP@R.T+t
HP=np.load(sys.argv[3]) if len(sys.argv)>3 else P
tc=np.load('tcol.npy'); skin=(tc[:,0]>tc[:,2]*1.25)&(tc[:,1]>tc[:,2]*.95)&(tc[:,0]>.45)
S=700; sc=S/.30; c0=np.array([0,1.19,.01]); outs=[]
def sl(im,Q,col,ax,at,th,u,v):
    m=np.abs(Q[:,ax]-at)<th; x=((Q[m,u]-c0[u])*sc+S/2).astype(int); y=(-(Q[m,v]-c0[v])*sc+S/2).astype(int); ok=(x>=0)&(x<S)&(y>=0)&(y<S); im[y[ok],x[ok]]=col
# 1 front: tripo picture + her wire points
N=vnormals(HP,F)
for nm,Rv in (('front',np.eye(3)),('side',rotY(np.radians(-90))),('top',rotX(np.radians(90)))):
    Q=(X-c0)@Rv.T; p2=np.stack([Q[:,0]*sc+S/2,-Q[:,1]*sc+S/2],1); keep=np.where(np.linalg.norm(X[TF].mean(1)-c0,axis=1)<.25)[0]; fid,bar,zb=rast(p2,Q[:,2],TF[keep],S,S); im=shade(fid,bar,TF[keep],uv=Tuv,img=timg)
    Qh=(HP-c0)@Rv.T; h2=np.stack([Qh[:,0]*sc+S/2,-Qh[:,1]*sc+S/2],1); fh,bh,zh=rast(h2,Qh[:,2],F,S,S); imh=shade(fh,bh,F,N=N@Rv.T); m=fh>=0
    infront=m&(zh>zb); im2=im.copy(); im2[m]=im[m]*.5+imh[m]*np.array([.3,.6,1.])*.5; im3=im.copy(); im3[infront]=im[infront]*.35+np.array([.1,.5,1.])*.65   # blue = her skin lies outside the Tripo surface
    outs.append(np.concatenate([im2,im3],0))
# slices
im=np.ones((S*2,S,3))
for k,(ax,at,u,v,lab) in enumerate(((0,0,2,1,'mid slice x=0 (z right, y up)'),(1,1.178,0,2,'slice at eye height (x right, z up)'))):
    sub=im[k*S:(k+1)*S]; sl(sub,X[skin],(1,.3,.3),ax,at,.0012,u,v); sl(sub,X[~skin],(1,.6,1),ax,at,.0012,u,v)
    # her: dense samples
    rng=np.random.default_rng(0); bc=rng.dirichlet([1,1,1],(len(F),30)); D=(HP[F][:,None]*bc[...,None]).sum(2).reshape(-1,3); sl(sub,D,(0,0,.9),ax,at,.0006,u,v)
    ED=E; sl(sub,ED,(0,.6,0),ax,at,.003,u,v)
outs.append(im)
Image.fromarray((np.clip(np.concatenate(outs,1),0,1)*255).astype(np.uint8)).save(sys.argv[2],quality=88)
