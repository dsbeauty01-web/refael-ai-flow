import cv2,numpy as np,subprocess
W_,H_=720,960
def enc(out,crf,pre=''): return subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1440x960 -r 24 -i - -vf {pre}scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -preset slow -crf {crf} -g 24 -bf 0 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart {out}'.split(),stdin=subprocess.PIPE)
def shadow(a):                 # soft contact shadow under whatever stands on the floor
    b=a[776:834]; p=(b*np.linspace(.25,1,b.shape[0])[:,None]).max(0); p=cv2.GaussianBlur(p[None,:].astype(np.float32),(0,0),9)[0]
    y=np.arange(H_,dtype=np.float32); f=np.exp(-((y-816)/10)**2)*.75+np.exp(-((y-820)/24)**2)*.25; return np.clip(f[:,None]*p[None,:],0,1)*.55
def key(im,gw,gh):
    f=im.astype(np.float32); b,g,r=f[:,:,0],f[:,:,1],f[:,:,2]; d=g-np.maximum(r,b); a=1-np.clip((d-12)/72,0,1); a=cv2.GaussianBlur(a,(5,5),.95); a=np.clip((a-.16)/.80,0,1)
    f[:,:,1]=np.minimum(g,np.maximum(r,b)+3)
    n,l,s,_=cv2.connectedComponentsWithStats((a>.4).astype(np.uint8)); keep=np.zeros_like(a)
    for i in range(1,n):
        if s[i][4]>60: keep[l==i]=1
    a*=cv2.dilate(keep,np.ones((5,5)))
    bl=cv2.GaussianBlur(f*a[:,:,None],(0,0),2)/np.maximum(cv2.GaussianBlur(a,(0,0),2),1e-3)[:,:,None]; f=np.where((a>.75)[:,:,None],f,np.clip(bl,0,255))
    k=1134/gw/1.8; M=np.float32([[k,0,45],[0,k,50]]); A=cv2.warpAffine(a,M,(W_,H_),flags=cv2.INTER_CUBIC); C=cv2.warpAffine(f,M,(W_,H_),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); return np.clip(C,0,255),np.clip(A,0,1)
def join(C,A):                 # -> colour | cut-out, shadow inside the cut-out
    s=shadow(A)*(1-A); o=np.clip(A+s,0,1); F=np.zeros((960,1440,3),np.uint8); F[:,:720]=(C*A[:,:,None]).clip(0,255); F[:,720:]=(o*255)[:,:,None]; return F
