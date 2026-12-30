# film -> head turn (4x4) and face shapes (blink, smile, brows) per picture
import sys,numpy as np,cv2,mediapipe as mp
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
for f in sys.argv[1:]:
    k=np.load(f'mo/{f}.npz')['img'];c=cv2.VideoCapture(f'src/{f}.mp4')
    L=V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(base_options=P.BaseOptions(model_asset_path='face.task'),output_face_blendshapes=True,output_facial_transformation_matrixes=True,num_faces=1,min_face_detection_confidence=.3,min_face_presence_confidence=.3))
    M=[];B=[];names=None;T=np.median(np.linalg.norm(k[:,11]-k[:,23],axis=1))
    for i in range(len(k)):
        ok,g=c.read()
        if not ok:break
        ctr=k[i,:11].mean(0);r=T*.62;A=np.float32([[1,0,-(ctr[0]-r)],[0,1,-(ctr[1]-r)]]);n=int(2*r);im=cv2.resize(cv2.warpAffine(g,A,(n,n),borderMode=cv2.BORDER_REPLICATE),(512,512))
        q=L.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(im,cv2.COLOR_BGR2RGB)))
        if q.face_landmarks:
            M.append(np.array(q.facial_transformation_matrixes[0])[:3,:3]);B.append([b.score for b in q.face_blendshapes[0]]);names=[b.category_name for b in q.face_blendshapes[0]]
        else:M.append(np.full((3,3),np.nan));B.append([np.nan]*52)
    np.savez(f'mo/{f}.face.npz',M=np.array(M),B=np.array(B),names=names);print(f,'face seen',(~np.isnan(np.array(M)[:,0,0])).mean().round(2),flush=True)
