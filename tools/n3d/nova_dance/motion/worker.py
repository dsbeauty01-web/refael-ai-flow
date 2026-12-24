import re,json,glob,os,time
s=open('/workspace/gen2.py').read()
head,rest=s.split("J={}\n"); prep,gen=rest.split("del det\nif os.environ.get('POSEONLY'): sys.exit()\n"); load,loop=gen.split("for n in names:\n    t=time.time()")
import sys; sys.argv=['x','576','768','none','4']
exec(load.replace("PR=","PR=",1).replace("from PIL","from PIL")) if False else None
exec(head.split("rgb=lambda")[0]); exec("rgb=lambda p: cv2.imread(p)[:,:,::-1]"); exec(load); print('READY',flush=True)
FACE=[]
def mkface():
    fr=[cv2.resize(f,(576,768)) for i,f in enumerate(imageio.get_reader('/workspace/g2_s.mp4')) if i<44]
    for f,m in zip(fr,det(fr)):
        x1,x2,y1,y2=get_face_bboxes(m['keypoints_face'][:,:2],scale=1.3,image_shape=(768,576)); FACE.append(cv2.resize(f[y1:y2,x1:x2],(512,512)))
    imageio.imwrite('/workspace/face.png',np.hstack(FACE[::11]))
mkface()
def job(j):
    W,H=j['W'],j['H']; t=time.time(); ref=cv2.resize(rgb('/workspace/ref.png'),(W,H),interpolation=cv2.INTER_AREA); rm=det([ref])[0]; tm=det([cv2.resize(rgb('/workspace/tpl0.png'),(W,H))])[0]
    rd=imageio.get_reader(f"/workspace/{j['src']}.mp4"); fr=[cv2.resize(f,(W,H)) for i,f in enumerate(rd) if j['a']<=i<j['b']]; ms=det(fr); face=[]
    for f,m in zip(fr,ms):
        x1,x2,y1,y2=get_face_bboxes(m['keypoints_face'][:,:2],scale=1.3,image_shape=(H,W)); face.append(cv2.resize(f[y1:y2,x1:x2],(512,512)))
    rt=get_retarget_pose(copy.deepcopy(tm),copy.deepcopy(rm),ms,None,None); pose=[draw_aapose_by_meta_new(np.zeros((H,W,3),np.uint8),m) for m in rt]; tp=time.time()-t
    
    if FACE: face=[FACE[(lambda q,L: q if q<L else 2*L-1-q)(i%(2*len(FACE)),len(FACE))] for i in range(len(fr))]
    o=p(image=Image.fromarray(ref),pose_video=[Image.fromarray(x) for x in pose],face_video=[Image.fromarray(x) for x in face],prompt_embeds=e,height=H,width=W,segment_frame_length=77,guidance_scale=1.0,num_inference_steps=j['steps'],mode='animate',generator=torch.Generator('cuda').manual_seed(j.get('seed',7)),output_type='np').frames[0]
    o=(np.asarray(o)*255).round().clip(0,255).astype(np.uint8)[:len(fr)]; imageio.mimwrite(f"/workspace/o_{j['n']}.mp4",list(o),fps=24,quality=None,macro_block_size=2,ffmpeg_params=['-crf','12']); print('DONE',j['n'],len(o),round(tp,1),round(time.time()-t,1),flush=True)
os.makedirs('/workspace/jobs',exist_ok=True); seen=set()
while True:
    for f in sorted(glob.glob('/workspace/jobs/*.json')):
        if f in seen: continue
        seen.add(f)
        try: job(json.load(open(f)))
        except Exception as x: print('FAIL',f,repr(x)[:300],flush=True)
    time.sleep(1)
