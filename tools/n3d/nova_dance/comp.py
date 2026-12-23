import cv2,numpy as np,sys,subprocess,os
step=int(sys.argv[1]); out=sys.argv[2]; pl=cv2.imread('plate.png'); H,W=pl.shape[:2]; f0=cv2.imread('fr/0001.png'); h,w=f0.shape[:2]; x0=int(round(.14*W)); y0=int(round((1-.87)*H))
best=min(((abs(cv2.absdiff(pl[y:y+h,x:x+w][:60],f0[:60])).mean(),x,y) for x in range(x0-2,x0+3) for y in range(y0-2,y0+3))); print(best); _,x0,y0=best
X=np.minimum(np.arange(w),np.arange(w)[::-1]); Y=np.minimum(np.arange(h),np.arange(h)[::-1]); q=np.clip((np.minimum(X[None],Y[:,None])-3)/42.,0,1).astype(np.float32); m=(q*q*(3-2*q))[:,:,None]
EDGE=[]
def patch(o,ff):
    a,b=y0+int(h*.3),y0+int(h*.6); s=ff[a:b,:x0+60]; d=cv2.absdiff(s,pl[a:b,:x0+60]).max(2); k=cv2.morphologyEx((d>22).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); k=cv2.GaussianBlur(cv2.dilate(k,np.ones((9,9),np.uint8)).astype(np.float32),(7,7),2)[:,:,None]; o[a:b,:x0+60]=(s*k+o[a:b,:x0+60]*(1-k)+.5).astype(np.uint8); return o
p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r {24/step} -i - -i mus.wav -af loudnorm=I=-15:TP=-1.5 -ar 44100 -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 24 -c:a aac -b:a 192k -movflags +faststart -t 10 {out}'.split(),stdin=subprocess.PIPE)
for i in range(1,241,step):
    c=cv2.imread(f'fr/{i:04d}.png'); F_=f'full/{i:04d}.png'; mfull=os.path.exists(F_)
    if mfull: ff=cv2.imread(F_); c=ff[y0:y0+h,x0:x0+w]
    o=pl.copy(); r=o[y0:y0+h,x0:x0+w]; df=cv2.absdiff(c,r).max(2); df[int(h*.62):]=0; df[:int(h*.08)]=0; k=cv2.morphologyEx((df>22).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); k=cv2.dilate(k,np.ones((9,9),np.uint8)).astype(np.float32); k=cv2.GaussianBlur(k,(7,7),2)[:,:,None]; mm=np.maximum(m,k); xs=np.where((df>40)[:, :4].any(1))[0]; EDGE.append((i,len(xs))); o[y0:y0+h,x0:x0+w]=(c*mm+r*(1-mm)+.5).astype(np.uint8); o=(patch(o,ff) if mfull else o); o=cv2.resize(o,(1080,1920),interpolation=cv2.INTER_LANCZOS4); o=cv2.addWeighted(o,1.35,cv2.GaussianBlur(o,(0,0),2.2),-.35,0); p.stdin.write(cv2.cvtColor(o,cv2.COLOR_BGR2RGB).tobytes())
p.stdin.close(); print(p.wait())
print('cut at border',[e for e in EDGE if e[1]>2])
