import sys,os,time,copy,json,glob; sys.path.insert(0,'/workspace/wan22/wan/modules/animate/preprocess')
import torch,cv2,numpy as np,imageio
from pose2d import Pose2d
from pose2d_utils import AAPoseMeta
from utils import get_face_bboxes
from human_visualization import draw_aapose_by_meta_new
from retarget_pose import get_retarget_pose
from PIL import Image
D='/workspace/pc/process_checkpoint/'; det=Pose2d(checkpoint=D+'pose2d/vitpose_h_wholebody.onnx',detector_checkpoint=D+'det/yolov10m.onnx'); print('POSEMODEL',flush=True)
rgb=lambda p: cv2.imread(p)[:,:,::-1]
from diffusers import WanAnimatePipeline
from diffusers.schedulers import FlowMatchEulerDiscreteScheduler
p=WanAnimatePipeline.from_pretrained('/workspace/m1',torch_dtype=torch.bfloat16); print('loaded',flush=True); p.transformer.to('cuda')
p.load_lora_weights('/workspace/lx/loras/Wan21_I2V_14B_lightx2v_cfg_step_distill_lora_rank64.safetensors',adapter_name='lx'); p.set_adapters(['lx'],[1.0]); print('lora',flush=True)
p.scheduler=FlowMatchEulerDiscreteScheduler(shift=5.0); p.to('cuda'); print('READY',round(torch.cuda.memory_allocated()/1e9),flush=True)
def job(j):
    W,H=j['W'],j['H']; t=time.time(); R=cv2.resize(rgb(f"/workspace/{j['ref']}"),(W,H),interpolation=cv2.INTER_AREA); rm=det([R])[0]; tm=det([cv2.resize(rgb('/workspace/tpl0.png'),(W,H),interpolation=cv2.INTER_AREA)])[0]
    vis=draw_aapose_by_meta_new(R.copy(),AAPoseMeta.from_humanapi_meta(copy.deepcopy(rm))); cv2.imwrite(f"/workspace/rp_{j['n']}.jpg",vis[:,:,::-1])
    fr=[cv2.resize(f,(W,H),interpolation=cv2.INTER_AREA) for i,f in enumerate(imageio.get_reader(f"/workspace/{j['src']}.mp4")) if j['a']<=i<j['b']]; ms=det(fr); face=[]
    for f,m in zip(fr,ms):
        x1,x2,y1,y2=get_face_bboxes(m['keypoints_face'][:,:2],scale=1.3,image_shape=(H,W)); face.append(cv2.resize(f[y1:y2,x1:x2],(512,512)))
    if j.get('open'):   # calm open eyes: only the frames where the player's eyes are open, played back and forth
        u,v=j['open']; qf=[cv2.resize(f,(W,H),interpolation=cv2.INTER_AREA) for i,f in enumerate(imageio.get_reader('/workspace/A.mp4')) if u<=i<v]; q=[]
        for f,m in zip(qf,det(qf)):
            x1,x2,y1,y2=get_face_bboxes(m['keypoints_face'][:,:2],scale=1.3,image_shape=(H,W)); q.append(cv2.resize(f[y1:y2,x1:x2],(512,512)))
        L=len(q); face=[q[(lambda k: k if k<L else 2*L-1-k)(i%(2*L))] for i in range(len(face))]; imageio.imwrite(f"/workspace/face_{j['n']}.png",np.hstack(q[::3]))
    rt=get_retarget_pose(copy.deepcopy(tm),copy.deepcopy(rm),ms,None,None); pose=[draw_aapose_by_meta_new(np.zeros((H,W,3),np.uint8),m) for m in rt]; imageio.mimwrite(f"/workspace/pose_{j['n']}.mp4",pose,fps=24,macro_block_size=2); tp=time.time()-t
    if j.get('poseonly'): print('DONE',j['n'],'pose',flush=True); return
    with torch.no_grad(): e,_=p.encode_prompt(j['prompt'],do_classifier_free_guidance=False,device='cuda')
    o=p(image=Image.fromarray(R),pose_video=[Image.fromarray(x) for x in pose],face_video=[Image.fromarray(x) for x in face],prompt_embeds=e,height=H,width=W,segment_frame_length=77,guidance_scale=1.0,num_inference_steps=j['steps'],mode='animate',generator=torch.Generator('cuda').manual_seed(j.get('seed',7)),output_type='np').frames[0]
    o=(np.asarray(o)*255).round().clip(0,255).astype(np.uint8)[:len(fr)]; imageio.mimwrite(f"/workspace/o_{j['n']}.mp4",list(o),fps=24,quality=None,macro_block_size=2,ffmpeg_params=['-crf','12']); print('DONE',j['n'],len(o),'prep',round(tp,1),'total',round(time.time()-t,1),'GB',round(torch.cuda.max_memory_allocated()/1e9),flush=True)
os.makedirs('/workspace/jobs',exist_ok=True); seen=set()
while True:
    for f in sorted(glob.glob('/workspace/jobs/*.json')):
        if f in seen: continue
        seen.add(f)
        try: job(json.load(open(f)))
        except Exception as x:
            import traceback; print('FAIL',f,repr(x)[:300],traceback.format_exc()[-900:],flush=True)
    time.sleep(1)
