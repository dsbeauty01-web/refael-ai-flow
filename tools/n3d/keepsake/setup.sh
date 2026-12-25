cd /workspace; export HF_HOME=/workspace/hf HF_XET_HIGH_PERFORMANCE=1; date > setup.t0
git clone -q --depth 1 https://github.com/Wan-Video/Wan2.2.git wan22
pip install -q "diffusers>=0.36" "transformers>=4.56,<5" accelerate peft ftfy sentencepiece "imageio[ffmpeg]" opencv-python-headless onnxruntime-gpu loguru moviepy matplotlib pandas decord timm kornia einops hf_xet "huggingface_hub>=0.34" > pip.log 2>&1; echo pip $? >> pip.log
python3 - > dl.log 2>&1 <<'P'
from huggingface_hub import snapshot_download as s, hf_hub_download as h
from concurrent.futures import ThreadPoolExecutor as T
import time; t0=time.time()
def g(n,f,*a,**k):
    try: r=f(*a,**k); print(n,'ok',round(time.time()-t0),flush=True)
    except Exception as e: print(n,'FAIL',repr(e)[:300],flush=True)
with T(5) as t:
    t.submit(g,'klein',s,"black-forest-labs/FLUX.2-klein-4B",local_dir="/workspace/klein",ignore_patterns=["flux-2-klein-4b.safetensors","*.png","*.jpg"],max_workers=8)
    t.submit(g,'bi',s,"ZhengPeng7/BiRefNet",local_dir="/workspace/bi",max_workers=4)
    t.submit(g,'pre',s,"Wan-AI/Wan2.2-Animate-14B",local_dir="/workspace/pc",allow_patterns=["process_checkpoint/det/*","process_checkpoint/pose2d/*"],max_workers=16)
    t.submit(g,'lora',h,"lightx2v/Wan2.1-I2V-14B-480P-StepDistill-CfgDistill-Lightx2v","loras/Wan21_I2V_14B_lightx2v_cfg_step_distill_lora_rank64.safetensors",local_dir="/workspace/lx")
    t.submit(g,'wan',s,"Wan-AI/Wan2.2-Animate-14B-Diffusers",local_dir="/workspace/m1",max_workers=16)
P
echo OK > setup.done
