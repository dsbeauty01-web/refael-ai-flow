"""The same tracker (MediaPipe Pose, heavy) on a Kling film and on her own picture, the same numbers from both (taken from lane n39, tools/n3d/riofilm/measure.py, unchanged but for this line). python3 measure.py LABEL=film.mp4[:t0:t1] ...   env TASK = pose_landmarker_heavy.task
All lengths in shoulder widths of the figure itself (median), so size does not matter. Speeds a second."""
import sys,os,numpy as np,cv2,mediapipe as mp; from mediapipe.tasks import python as P; from mediapipe.tasks.python import vision as V; from scipy.ndimage import gaussian_filter1d as gf
def track(f,t0,t1,crop=None):
    L=V.PoseLandmarker.create_from_options(V.PoseLandmarkerOptions(base_options=P.BaseOptions(model_asset_path=os.environ.get('TASK','/dev/shm/w/pose_heavy.task')),running_mode=V.RunningMode.VIDEO,num_poses=1)); c=cv2.VideoCapture(f); fps=c.get(5); K=[]; i=-1
    while 1:
        ok,g=c.read(); i+=1
        if not ok: break
        if i/fps<t0 or i/fps>=t1: continue
        if crop=='r': g=g[:,g.shape[1]//2:]
        if crop=='l': g=g[:,:g.shape[1]//2]
        g=np.ascontiguousarray(g); r=L.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(g,cv2.COLOR_BGR2RGB)),int(i*1000/fps)); h,w=g.shape[:2]; K.append([[p.x*w,-p.y*h] for p in r.pose_landmarks[0]] if r.pose_landmarks else (K[-1] if K else np.zeros((33,2))))
    return np.array(K,float),fps
def numbers(K,fps):
    s=fps*.09; k=gf(K,s,axis=0); u=np.median(np.linalg.norm(k[:,11]-k[:,12],axis=1)); k/=u; m=lambda a,b:(k[:,a]+k[:,b])/2; hip,sh,ft=m(23,24),m(11,12),m(27,28); T=len(k)/fps; sp=lambda q:np.linalg.norm(np.gradient(q,axis=0),axis=1)*fps; o={}
    x=hip[:,0]-gf(ft[:,0],fps*2); o['hips travel side to side, middle 90 %']=np.ptp(np.percentile(x,[5,95])); xs=gf(x-np.median(x),fps*.12); lim=.05*1.; st=0; n=0
    for v in xs:
        if v>lim and st!=1: n+=st!=0; st=1
        elif v<-lim and st!=-1: n+=st!=0; st=-1
    o['weight goes to the other foot, times in 10 s']=n/T*10
    ang=lambda a,b,c:np.degrees(np.arccos(np.clip(((k[:,a]-k[:,b])*(k[:,c]-k[:,b])).sum(1)/np.linalg.norm(k[:,a]-k[:,b],axis=1)/np.linalg.norm(k[:,c]-k[:,b],axis=1),-1,1))); kn=np.minimum(180-ang(23,25,27),180)*.5+np.minimum(180-ang(24,26,28),180)*.5; o['knees bent, degrees in the picture']=np.median(kn)
    he=[k[:,29+i][:,1]-k[:,31+i][:,1] for i in(0,1)]; o['a heel lifts, part of the time']=np.mean([(h-np.percentile(h,15)>.06) for h in he])
    w=[k[:,15+i]-k[:,23+i] for i in(0,1)]; o['hands beside the hips, distance']=np.mean([np.median(np.abs(a[:,0])) for a in w]); o['hands move, speed']=np.mean([sp(k[:,15+i]-hip).mean() for i in(0,1)]); o['hands, biggest quiet stretch s']=longest(np.max([sp(k[:,15+i]-hip) for i in(0,1)],0)<.10,fps)
    a=np.degrees(np.arctan2(k[:,11,1]-k[:,12,1],np.abs(k[:,11,0]-k[:,12,0]))); o['shoulder line tilts, degrees (90 %)']=np.ptp(np.percentile(a,[5,95])); hd=k[:,0]-sh; o['head moves on the shoulders, speed']=sp(hd).mean()
    d=lambda q:gf(np.gradient(q)*fps,2); A,B=d(hip[:,0]),d(k[:,0,0]); best=max(range(-3,13),key=lambda j:np.corrcoef(A[max(0,-j):len(A)-max(0,j)],B[max(0,j):len(B)-max(0,-j)])[0,1]); o['head comes after the hips, s']=best/fps; C=(k[:,11,0]+k[:,12,0])/2; best=max(range(-3,13),key=lambda j:np.corrcoef(A[max(0,-j):len(A)-max(0,j)],d(C)[max(0,j):len(A)-max(0,-j)])[0,1]); o['shoulders come after the hips, s']=best/fps
    al=np.max([sp(q) for q in(hip,sh,k[:,0],k[:,15],k[:,16])],0); o['something moves, part of the time']=(al>.12).mean(); return o,T
def longest(b,fps):
    m=n=0
    for v in b: n=n+1 if v else 0; m=max(m,n)
    return m/fps
if __name__=='__main__':
    R=[]
    for a in sys.argv[1:]:
        l,f=a.split('=',1); q=f.split(':'); K,fps=track(q[0],float(q[1]) if len(q)>1 else 0,float(q[2]) if len(q)>2 else 1e9,q[3] if len(q)>3 else None); o,T=numbers(K,fps); R.append((l,o,T))
    print('| |'+'|'.join(f'{l} ({T:.0f} s)' for l,_,T in R)+'|'); print('|---|'+'---|'*len(R))
    for k in R[0][1]: print('| '+k+' |'+'|'.join(f' {o[k]:.2f} ' for _,o,_ in R)+'|')
