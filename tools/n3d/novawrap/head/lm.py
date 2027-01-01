import numpy as np, mediapipe as mp
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
_d=None
def detect(img):
    """img float rgb (h,w,3) -> (478,2) pixel coords or None"""
    global _d
    if _d is None: _d=V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(base_options=P.BaseOptions(model_asset_path='/dev/shm/nw/head/mp/face_landmarker.task'),num_faces=1,min_face_detection_confidence=.2,min_face_presence_confidence=.2))
    a=np.ascontiguousarray((np.clip(img,0,1)*255).astype(np.uint8)); r=_d.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=a))
    if not r.face_landmarks: return None
    h,w=a.shape[:2]; return np.array([[l.x*w,l.y*h] for l in r.face_landmarks[0]])
def lift(L,fid,bar,F,P):
    """2D marks -> 3D points on the mesh (nan where the pixel is empty), plus triangle and weights"""
    x=np.clip(np.round(L[:,0]).astype(int),0,fid.shape[1]-1);y=np.clip(np.round(L[:,1]).astype(int),0,fid.shape[0]-1);f=fid[y,x];b=bar[y,x];o=(P[F[f]]*b[:,:,None]).sum(1);o[f<0]=np.nan;return o,f,b
