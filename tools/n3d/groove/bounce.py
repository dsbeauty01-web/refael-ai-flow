import cv2,sys,numpy as np,mediapipe as mp
from mediapipe.tasks.python import vision,BaseOptions
f=sys.argv[1];o=sys.argv[2]
L=vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path='models/heavy.task'),running_mode=vision.RunningMode.VIDEO))
c=cv2.VideoCapture(f);fps=c.get(5);R=[];i=0
while 1:
    ok,im=c.read()
    if not ok:break
    im=cv2.resize(im,None,fx=.6,fy=.6)
    r=L.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=im[:,:,::-1].copy()),int(i*1000/fps));i+=1
    h,w=im.shape[:2]
    R.append([[p.x*w,p.y*h,p.z*w,p.visibility] for p in r.pose_landmarks[0]] if r.pose_landmarks else np.full((33,4),np.nan))
np.save(o,np.array(R));print(o,len(R),fps)
