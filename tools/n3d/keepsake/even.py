# the model slowly darkens a film and steps at every 77-frame joint: bring every frame back to the first ones, measured on the still background
import sys; exec(open('comp.py').read())
for n in sys.argv[1:]:
    F=rd(f'o_{n}.mp4'); a=[np.concatenate([cv2.resize(f[0:300,0:36],(6,50),interpolation=cv2.INTER_AREA),cv2.resize(f[0:300,684:],(6,50),interpolation=cv2.INTER_AREA)]).astype(np.float32) for f in F]
    A=n[-1]=='A'; s=2 if A else 4; ref=np.median(a[s:s+8],0) if A else np.load(f'ref_{n[:-2]}.npy'); 
    if A: np.save(f'ref_{n[:-2]}.npy',ref)
    g=np.array([np.median(ref/np.maximum(x,4),(0,1)) for x in a]); print(n,'gain first/last/max',g[s].round(2),g[-1].round(2),g[s:].max(0).round(2),'biggest step',float(abs(np.diff(g[s:],axis=0)).max().round(3)))
    g=np.clip(g,.7,1.6); p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 720x960 -r 24 -i - -c:v libx264 -crf 10 -preset fast -pix_fmt yuv420p e_{n}.mp4'.split(),stdin=subprocess.PIPE)
    for f,q in zip(F,g):
        x=np.arange(256)/255.; lut=[np.clip(255*(1-(1-np.clip(x*k,0,1.35))**1) if k<=1 else 255*(x*k/(1+(k-1)*x**2)),0,255).astype(np.uint8) for k in q]; p.stdin.write(cv2.merge([cv2.LUT(c,l) for c,l in zip(cv2.split(f),lut)]).tobytes())
    p.stdin.close(); p.wait()
