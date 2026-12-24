import sys,os,time,copy; sys.path.insert(0,'/workspace/wan22/wan/modules/animate/preprocess')
import torch,cv2,numpy as np,imageio
from pose2d import Pose2d
from pose2d_utils import AAPoseMeta
from utils import get_face_bboxes
from human_visualization import draw_aapose_by_meta_new
from retarget_pose import get_retarget_pose
from PIL import Image
W,H=int(sys.argv[1]),int(sys.argv[2]); names=sys.argv[3].split(','); steps=int(sys.argv[4]); seed=int(sys.argv[5]) if len(sys.argv)>5 else 7
D='/workspace/pc/process_checkpoint/'; det=Pose2d(checkpoint=D+'pose2d/vitpose_h_wholebody.onnx',detector_checkpoint=D+'det/yolov10m.onnx')
rgb=lambda p: cv2.imread(p)[:,:,::-1]
ref=cv2.resize(rgb('/workspace/ref.png'),(W,H),interpolation=cv2.INTER_AREA); rm=det([ref])[0]; t0=cv2.resize(rgb('/workspace/tpl0.png'),(W,H)); tm=det([t0])[0]
vis=draw_aapose_by_meta_new(ref.copy(),AAPoseMeta.from_humanapi_meta(copy.deepcopy(rm))); cv2.imwrite('/workspace/refpose.png',vis[:,:,::-1])
J={}
for n in names:
    fr=[cv2.resize(f,(W,H)) for f in imageio.get_reader(f'/workspace/{n}.mp4')]; ms=det(fr); face=[]
    for f,m in zip(fr,ms):
        x1,x2,y1,y2=get_face_bboxes(m['keypoints_face'][:,:2],scale=1.3,image_shape=(H,W)); face.append(cv2.resize(f[y1:y2,x1:x2],(512,512)))
    rt=get_retarget_pose(copy.deepcopy(tm),copy.deepcopy(rm),ms,None,None); pose=[draw_aapose_by_meta_new(np.zeros((H,W,3),np.uint8),m) for m in rt]; J[n]=(pose,face)
    imageio.mimwrite(f'/workspace/pose_{n}.mp4',pose,fps=24,macro_block_size=2); print('POSE',n,len(pose),flush=True)
del det
if os.environ.get('POSEONLY'): sys.exit()
from diffusers import WanAnimatePipeline
from diffusers.schedulers import UniPCMultistepScheduler,FlowMatchEulerDiscreteScheduler
p=WanAnimatePipeline.from_pretrained('/workspace/m1',torch_dtype=torch.bfloat16)
print('loaded',next(p.transformer.parameters()).dtype,flush=True); p.transformer.to('cuda'); print('cuda',flush=True)
p.load_lora_weights('/workspace/lx/loras/Wan21_I2V_14B_lightx2v_cfg_step_distill_lora_rank64.safetensors',adapter_name='lx'); p.set_adapters(['lx'],[1.0]); print('lora',flush=True)
p.scheduler=FlowMatchEulerDiscreteScheduler(shift=5.0); p.text_encoder.to('cuda'); 
PR="A 3D animated movie character, cute cartoon girl with fluffy pink hair, big round eyes, large magenta hoop earrings, yellow scarf, purple denim jacket, dark blue shorts and lilac lace-up boots is dancing happily. Plain solid green background, even studio light, no shadow."
with torch.no_grad(): e,_=p.encode_prompt(PR,do_classifier_free_guidance=False,device='cuda')
p.text_encoder=None; p.tokenizer=None if False else p.tokenizer; torch.cuda.empty_cache(); p.to('cuda')
for n in names:
    t=time.time(); pose,face=J[n]
    o=p(image=Image.fromarray(ref),pose_video=[Image.fromarray(x) for x in pose],face_video=[Image.fromarray(x) for x in face],prompt_embeds=e,height=H,width=W,segment_frame_length=77,guidance_scale=1.0,num_inference_steps=steps,mode='animate',generator=torch.Generator('cuda').manual_seed(seed),output_type='np').frames[0]
    o=(np.asarray(o)*255).round().clip(0,255).astype(np.uint8); imageio.mimwrite(f'/workspace/out_{n}.mp4',list(o),fps=24,quality=None,macro_block_size=2,ffmpeg_params=['-crf','12']); print('DONE',n,len(o),round(time.time()-t,1),round(torch.cuda.max_memory_allocated()/1e9,1),flush=True)
