"""RIOWRAP step 1 (a): TripoSR (MIT, Stability AI and Tripo AI) on a CPU. python tsr_run.py NAME... (reads s1/NAME_grey.png)
The weights use the old names of the picture encoder; they are renamed at load for today's transformers."""
import sys, time, re, torch, numpy as np
sys.path.insert(0,'/dev/shm/wrap/shim'); sys.path.insert(0,'/home/claude/wrapbig/TripoSR')
from PIL import Image
_load=torch.load
def load(*a,**k):
    sd=_load(*a,**k)
    if isinstance(sd,dict) and any(x.startswith('image_tokenizer.model.encoder.layer') for x in sd):
        R=[('attention.attention.query','attention.q_proj'),('attention.attention.key','attention.k_proj'),('attention.attention.value','attention.v_proj'),('attention.output.dense','attention.o_proj'),('intermediate.dense','mlp.fc1'),('output.dense','mlp.fc2')]
        o={}
        for key,v in sd.items():
            key=key.replace('image_tokenizer.model.encoder.layer.','image_tokenizer.model.layers.')
            for a_,b_ in R:
                if a_ in key: key=key.replace(a_,b_); break
            o[key]=v
        return o
    return sd
torch.load=load
from tsr.system import TSR
t=time.time()
m=TSR.from_pretrained('stabilityai/TripoSR',config_name='config.yaml',weight_name='model.ckpt')
m.renderer.set_chunk_size(8192); m.to('cpu'); print('loaded',time.time()-t,flush=True)
for name in sys.argv[1:]:
    im=Image.open(f's1/{name}_grey.png').convert('RGB').resize((512,512))
    t=time.time()
    with torch.no_grad():
        codes=m([im],device='cpu')
        print(name,'codes',time.time()-t,flush=True)
        mesh=m.extract_mesh(codes,resolution=256)[0]
    mesh.export(f's1/tsr_{name}.glb')
    print(name,'mesh',len(mesh.vertices),len(mesh.faces),time.time()-t,flush=True)
