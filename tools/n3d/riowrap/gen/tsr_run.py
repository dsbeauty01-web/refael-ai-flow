import sys, time, torch, numpy as np
sys.path.insert(0,'/dev/shm/wrap/shim'); sys.path.insert(0,'/home/claude/wrapbig/TripoSR')
from PIL import Image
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
        mesh=m.extract_mesh(codes,True,resolution=256)[0]
    mesh.export(f's1/tsr_{name}.glb'); mesh.export(f's1/tsr_{name}.ply')
    print(name,'mesh',len(mesh.vertices),len(mesh.faces),time.time()-t,flush=True)
