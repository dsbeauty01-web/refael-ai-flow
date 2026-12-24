cd /workspace; rm -rf m; export HF_HOME=/workspace/hf HF_XET_HIGH_PERFORMANCE=1
git clone -q --depth 1 https://github.com/Wan-Video/Wan2.2.git wan22
pip install -q onnxruntime-gpu loguru moviepy matplotlib pandas >> p2.log 2>&1
python3 - > dl2.log 2>&1 <<'P'
from huggingface_hub import snapshot_download as s, hf_hub_download as h, list_repo_files as l
from concurrent.futures import ThreadPoolExecutor as T
with T(3) as t:
    a=t.submit(s,"Wan-AI/Wan2.2-Animate-14B-Diffusers",local_dir="/workspace/m1",max_workers=16)
    b=t.submit(s,"Wan-AI/Wan2.2-Animate-14B",local_dir="/workspace/pc",allow_patterns=["process_checkpoint/det/*","process_checkpoint/pose2d/*"],max_workers=16)
    c=t.submit(h,"lightx2v/Wan2.1-I2V-14B-480P-StepDistill-CfgDistill-Lightx2v","loras/Wan21_I2V_14B_lightx2v_cfg_step_distill_lora_rank64.safetensors",local_dir="/workspace/lx")
    print(a.result(),b.result(),c.result())
P
echo OK > setup2.done
