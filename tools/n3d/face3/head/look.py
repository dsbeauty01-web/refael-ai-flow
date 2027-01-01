"""clay pictures of welded skin stages against the Tripo head: python3 look.py OUT.jpg KEY [KEY..] (keys of fit.npz / rest.npz: Y0 Ya Y1 X1 ...)"""
from common import *
sys.path.insert(0,'/home/claude/refael-ai-flow/tools/n3d/face'); import sculpt
WH='/dev/shm/nw/head/'; M=sculpt.Model(WH+'m/nova',['Face','FaceParts']); tp=np.load(WH+'tp.npz'); TX=tp['X'].astype(float); TFc=tp['F']; Tuv_=tp['uv'].astype(float)
D={}
for f in ('fit.npz','rest.npz'):
    try: D.update(np.load(WH+f))
    except FileNotFoundError: pass
S=520; sc=S/.26; c0=np.array([0,1.17,.02]); rows=[]
views=[('front',np.eye(3)),('q',rotY(np.radians(-40))),('side',rotY(np.radians(-90))),('low',rotX(np.radians(-35))@rotY(np.radians(-25)))]
def pic(Pp,Ff,Rv,**k):
    Q=(Pp-c0)@Rv.T; p2=np.stack([Q[:,0]*sc+S/2,-Q[:,1]*sc+S/2],1); fid,bar,zb=rast(p2,Q[:,2],Ff,S,S); return shade(fid,bar,Ff,**k)
keep=np.where(np.linalg.norm(TX[TFc].mean(1)-c0,axis=1)<.2)[0]; TNn=vnormals(TX,TFc)
rows.append(np.concatenate([pic(TX,TFc[keep],Rv,uv=Tuv_,img=timg) for _,Rv in views],1)); rows.append(np.concatenate([pic(TX,TFc[keep],Rv,N=TNn@Rv.T) for _,Rv in views],1))
for k in sys.argv[2:]:
    Y=M.Pw if k=='P' else D[k]; N=M.wnormals(Y); rows.append(np.concatenate([pic(np.concatenate([Y,E]),np.concatenate([M.Iw,EF+len(Y)]),Rv,N=np.concatenate([N,vnormals(E,EF)])@Rv.T,col=np.concatenate([np.ones((len(Y),3))*[.85,.75,.7],eyecol(E)])) for _,Rv in views],1))
Image.fromarray((np.clip(np.concatenate(rows,0),0,1)*255).astype(np.uint8)).save(sys.argv[1],quality=86)
