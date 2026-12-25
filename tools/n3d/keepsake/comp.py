# keepsake compositor: characters (picture + cut-out) standing in Nova's room, soft floor shadows, room light on them
import cv2,numpy as np,subprocess,sys
W,H=1080,1350
plate=cv2.imread('plate_w.jpg'); X0,Y0,CW=334,200,1040; CH=CW*H//W   # crop of the room
def rd(p): 
    c=cv2.VideoCapture(p); o=[]
    while True:
        k,f=c.read()
        if not k: return o
        o.append(f)
def tone(f,mul,con=1.0): 
    lut=[np.clip(((np.arange(256)/255.-.5)*con+.5)*255*m,0,255).astype(np.uint8) for m in mul]; return cv2.merge([cv2.LUT(c,l) for c,l in zip(cv2.split(f),lut)])
class Ch:
    def __init__(s,n,scale,x,foot,mul): s.f=[g for a in 'AB' for g in rd(f'e_{n}_{a}.mp4')]; s.m=[g[:,:,0] for a in 'AB' for g in rd(f'm_{n}_{a}.mp4')]; s.k,s.x,s.foot,s.mul=scale,x,foot,mul; e=np.minimum(1,np.minimum(np.arange(720),719-np.arange(720))/26.).astype(np.float32); s.m=[np.clip(m*e[None,:],0,255).astype(np.uint8) for m in s.m]
    def draw(s,out,i,cam):
        f,m=s.f[i],s.m[i]; h,w=m.shape; m=cv2.LUT(m,np.clip((np.arange(256)-18)*255/215,0,255).astype(np.uint8))
        # colour of the edge pixels comes from inside the body, so the grey studio never shows
        er=cv2.erode(m,np.ones((5,5),np.uint8)); w1=cv2.GaussianBlur(er,(0,0),3).astype(np.float32)[:,:,None]+1; b=cv2.GaussianBlur(cv2.multiply(f,cv2.merge([er]*3),scale=1/255.),(0,0),3).astype(np.float32)*255/w1; e=(er[:,:,None]>250); f=np.where(e,f,np.clip(b,0,255).astype(np.uint8))
        f=tone(f,s.mul)
        kz=s.k*cam[0]; tx=(s.x-W/2)*cam[0]+W/2+cam[1]-w/2*kz; ty=(s.foot-H/2)*cam[0]+H/2+cam[2]-s.fy*kz; M=np.float32([[kz,0,tx],[0,kz,ty]])
        F=cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); A=cv2.warpAffine(m,M,(W,H),flags=cv2.INTER_LINEAR)
        # shadows: a soft one falling right + a dark one under the shoes
        yf=(s.foot-H/2)*cam[0]+H/2+cam[2]; S=np.zeros((H,W),np.uint8); q=.22; Ms=np.float32([[kz,-.30*0-.35*kz*1.0,tx+.35*kz*s.fy],[0,q*kz,yf-q*kz*s.fy]]); Ms[0,1]=-.45*kz; Ms[0,2]=tx+.45*kz*s.fy
        S=cv2.GaussianBlur(cv2.warpAffine(m,Ms,(W,H)),(0,0),11); band=A.copy(); y=int(yf); band[:max(0,y-46)]=0; C=cv2.GaussianBlur(cv2.warpAffine(band,np.float32([[1,0,0],[0,.45,y*.55+4]]),(W,H)),(0,0),7)
        sh=np.clip(S.astype(np.float32)*.30+C.astype(np.float32)*.62,0,200)/255; out[:]=(out*(1-sh[:,:,None]*np.array([.72,.86,.80]))).astype(np.uint8)
        a=A.astype(np.float32)[:,:,None]/255
        lw=cv2.GaussianBlur(out,(0,0),14).astype(np.float32); rim=(cv2.GaussianBlur(255-A,(0,0),6).astype(np.float32)[:,:,None]/255)*.42
        F=F.astype(np.float32)*(1-rim)+np.maximum(lw,F)*rim; out[:]=np.clip(out*(1-a)+F*a,0,255).astype(np.uint8)
def foot(c):
    ys=[np.where(m[:, :].max(1)>128)[0].max() for m in c.m[::6]]; c.fy=float(np.percentile(ys,50))
def room(cam): 
    k=W/CW*cam[0]; return cv2.warpAffine(plate,np.float32([[k,0,-X0*k-(W/2)*(cam[0]-1)+cam[1]],[0,k,-Y0*k-(H/2)*(cam[0]-1)+cam[2]]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
