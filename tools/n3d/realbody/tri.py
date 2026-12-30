# side by side: film | today's Nova | new Nova, same beat, with our song. python3 tri.py out.mp4 name:src:old.mp4:new.mp4 ..
import sys,cv2,numpy as np,subprocess,json
from scipy.interpolate import PchipInterpolator
BPS=110/60;L=dict(hype=([1.42,2.04,2.65,3.20,3.71,4.25,4.79,5.37,5.96,6.5,7.08,7.67,8.25,8.83,9.38,9.95],1,13),base=([.25,.79,1.42,1.92,2.38,2.88,3.38,3.88,4.35,4.85],2,6),step=([.32,.92,1.54,2.12,2.67,3.21,3.83,4.54,5.17,5.83,6.35,6.92,7.54,8.1],1,8),turn=(.7,),arms=(.7,),big=(.4,),step2=([.4,.92,1.40,1.88,2.38,2.92,3.38,3.83,4.38,4.84,5.42,6.,6.5,7.,7.5],2,8))
def T(n,t):
    m=L[n]
    if len(m)==1:return m[0]+t
    b=(t*BPS)%m[2];return float(PchipInterpolator(np.arange(len(m[0]))-m[1]+.5,m[0],extrapolate=True)(b))
H=716;out=sys.argv[1];vw=None;aud=[];tt=0
def rd(f):
    c=cv2.VideoCapture(f);o=[]
    while True:
        k,g=c.read()
        if not k:return o
        o.append(cv2.resize(g,(int(round(g.shape[1]*H/g.shape[0]/4))*4,H),interpolation=cv2.INTER_AREA))
for a in sys.argv[2:]:
    n,s,o,w=a.split(':');S=rd(f'src/{s}.mp4');O=rd(o) if o else None;W=rd(w);fps=24
    for i in range(len(W)):
        t=i/30;g=[S[min(len(S)-1,int(round(T(n,t)*24)))]]+([O[min(i,len(O)-1)]] if O else [])+[W[i]];fr=np.hstack(g);x=0
        for im,tx in zip(g,['Film']+(["Today's Nova"] if O else [])+['New Nova']):cv2.putText(fr,tx,(x+14,34),cv2.FONT_HERSHEY_SIMPLEX,.8,(40,20,60),5,cv2.LINE_AA);cv2.putText(fr,tx,(x+14,34),cv2.FONT_HERSHEY_SIMPLEX,.8,(255,255,255),2,cv2.LINE_AA);x+=im.shape[1]
        if vw is None:vw=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{fr.shape[1]//2*2}x{H}','-r','30','-i','-','-c:v','libx264','-crf','20','-preset','fast','-pix_fmt','yuv420p','out/_t.mp4'],stdin=subprocess.PIPE)
        vw.stdin.write(fr[:,:fr.shape[1]//2*2].tobytes())
    aud.append((tt,len(W)/30));tt+=len(W)/30
vw.stdin.close();vw.wait()
f=';'.join(f'[1:a]atrim=0:{d},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={d-.05:.3f}:d=0.05[a{i}]' for i,(t,d) in enumerate(aud))+';'+''.join(f'[a{i}]' for i in range(len(aud)))+f'concat=n={len(aud)}:v=0:a=1[a]'
subprocess.check_call(['ffmpeg','-v','error','-y','-i','out/_t.mp4','-i','song/real-song.mp3','-filter_complex',f,'-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart',out])
