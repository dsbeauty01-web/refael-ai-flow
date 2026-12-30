# film -> 133 whole-body points in 3D (RTMW3D-x, Apache 2.0, processor only). python3 cap3.py film.mp4 mediapipe.npz out.npz
import sys,cv2,numpy as np,onnxruntime as ort,time
src,mpz,out=sys.argv[1:4]
so=ort.SessionOptions();so.intra_op_num_threads=2
S=ort.InferenceSession('/home/claude/w/rtmw3d.onnx',so,providers=['CPUExecutionProvider']);inp=S.get_inputs()[0].name
I=np.load(mpz)['img'];N=len(I)
from scipy.ndimage import gaussian_filter1d as gf
W,H=288,384
c=cv2.VideoCapture(src);fw,fh=c.get(3),c.get(4)
lo=I.min(1);hi=I.max(1)
ctr=np.median((lo+hi)/2,0);h=(hi[:,1].max()-lo[:,1].min())*1.22;w=max(h*.75,(hi[:,0].max()-lo[:,0].min())*1.12);h=w/.75
x0,y0=ctr[0]-w/2,(hi[:,1].max()+lo[:,1].min())/2-h/2
M=np.float32([[W/w,0,-x0*W/w],[0,H/h,-y0*H/h]])
mean=np.array([123.675,116.28,103.53]);std=np.array([58.395,57.12,57.375])
def dec(a,sig=2):  # soft peak: centre of mass round the highest bin
    k=a.argmax(-1);s=a.max(-1);r=np.arange(-6,7);ii=np.clip(k[...,None]+r,0,a.shape[-1]-1);v=np.take_along_axis(a,ii,-1);v=np.maximum(v-s[...,None]*.25,0);return (v*ii).sum(-1)/(v.sum(-1)+1e-9),s
FL=None;R=[];t=time.time()
for i in range(N):
    ok,f=c.read()
    if not ok:break
    im=cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_AREA if w>W*1.5 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    if w>W*2: # proper shrink, no alias
        k=w/W;g=cv2.GaussianBlur(f,(0,0),k*.4);im=cv2.warpAffine(g,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    x=((im[...,::1].astype(np.float32)-mean)/std).transpose(2,0,1)[None].astype(np.float32)
    o=S.run(None,{inp:x});X,sx=dec(o[0][0]);Y,sy=dec(o[1][0]);Z,sz=dec(o[2][0])
    R.append(np.stack([X/2/M[0,0]*1+x0,Y/2/M[1,1]+y0,(Z/2/(H/2)-1)*2.1744869,np.minimum(sx,sy),sz],-1))
    if i==10:print('s/frame',(time.time()-t)/11,flush=True)
np.savez(out,k=np.array(R),fps=c.get(5));print(out,np.array(R).shape,'score',np.array(R)[:,:17,3].mean().round(2))
