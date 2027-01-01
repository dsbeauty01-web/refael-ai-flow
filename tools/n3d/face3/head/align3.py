from common import *; import json
from scipy.optimize import least_squares
from scipy import ndimage as ndi
a=np.load('align1.npz'); s,R,t=float(a['s']),a['R'],a['t']; RAD=.0238
S=1000; sc=S/.12
def eyes(s,R,t,say=None):
    X=s*TP@R.T+t; cen=X[TF].mean(1); keep=np.where((np.abs(cen[:,1]-1.178)<.05)&(cen[:,2]>0)&(np.abs(cen[:,0])<.07))[0]
    p2=np.stack([X[:,0]*sc+S/2,-(X[:,1]-1.178)*sc+S/4],1); fid,bar,zb=rast(p2,X[:,2],TF[keep],S,S//2); im=shade(fid,bar,TF[keep],uv=Tuv,img=timg); r,g,b=im[...,0],im[...,1],im[...,2]
    mx=im.max(2); mn=im.min(2); ball=((mx-mn<.16)&(mx>.5))|((g>r*1.04)&(g>b*1.1)); ball&=fid>=0; ball=ndi.binary_opening(ball,iterations=2); lab,n=ndi.label(ball); C=[]; info=[]
    yy,xx=np.mgrid[0:S//2,0:S]; wx=(xx-S/2)/sc; wy=1.178-(yy-S/4)/sc
    for e in ec:
        px,py=int(e[0]*sc+S/2),S//4; cnt=np.bincount(lab[(np.abs(xx-px)<.03*sc)&(np.abs(yy-py)<.03*sc)].ravel(),minlength=n+1); cnt[0]=0; big=np.where(cnt>cnt.max()*.08)[0]; m=np.isin(lab,big)&(np.abs(xx-px)<.03*sc)
        pts=np.argwhere(m)[:,::-1].astype(np.int32); hull=cv2.convexHull(pts); hm=np.zeros((S//2,S),np.uint8); cv2.fillConvexPoly(hm,hull,1); hm=hm.astype(bool)&(fid>=0)
        x0,x1=wx[hm].min(),wx[hm].max(); y0,y1=wy[hm].min(),wy[hm].max(); cx,cy=(x0+x1)/2,(y0+y1)/2; inner=ndi.binary_erosion(hm,iterations=6)
        qx,qy,qz=wx[inner],wy[inner],zb[inner]; f=lambda z:np.sqrt(np.maximum(RAD**2-(qx-cx)**2-(qy-cy)**2,1e-9))+z-qz; sol=least_squares(f,[e[2]],loss='soft_l1',f_scale=.0008); C.append([cx,cy,sol.x[0]])
        gm=hm&(g>r*1.04)&(g>b*1.1); dark=hm&(mx<.16); ir=gm|dark; ir=ndi.binary_opening(ir,iterations=3); info.append(dict(open_w=(x1-x0)*1e3,open_h=(y1-y0)*1e3,resid_med=np.median(np.abs(sol.fun))*1e3,resid_p90=np.percentile(np.abs(sol.fun),90)*1e3,iris_x=[wx[ir].min(),wx[ir].max()],iris_y=[wy[ir].min(),wy[ir].max()],x=[x0,x1],y=[y0,y1]))
        if say: cv2.polylines(im,[hull],True,(0,0,1),1); cv2.circle(im,(px,py),int(RAD*sc),(1,0,0),1); cv2.circle(im,(px,py),int(RAD*.462*sc),(1,0,0),1); im[ir]=im[ir]*.6+np.array([.4,.4,0])
    if say: Image.fromarray((im*255).astype(np.uint8)).save(say)
    return np.array(C),info
for it in range(7):
    C,info=eyes(s,R,t); d=C[0]-C[1]; L=np.linalg.norm(d); k=(ec[0,0]-ec[1,0])/L; u=d/L; v=np.cross(u,[1,0,0]); sn=np.linalg.norm(v); c=u[0]
    if sn>1e-9:
        v/=sn; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); Rd=np.eye(3)+sn*K+(1-c)*K@K
    else: Rd=np.eye(3)
    mid=C.mean(0); bm=ec.mean(0); print(it,'scale step',round(k,4),'turn deg',round(np.degrees(np.arcsin(sn)),3),'eye err mm',np.round((C-ec)*1e3,2).tolist()); s,R,t=k*s,Rd@R,k*Rd@(t-mid)+bm
C,info=eyes(s,R,t,'out/align3.jpg'); print('final eye err mm',np.round((C-ec)*1e3,3).tolist())
for i in info: print({k:(np.round(v,4).tolist() if np.ndim(v) else round(float(v),2)) for k,v in i.items()})
print('s',s,'R',R.tolist(),'t',t.tolist())
json.dump({'s':s,'R':R.tolist(),'t':t.tolist()},open('align_try.json','w'))
