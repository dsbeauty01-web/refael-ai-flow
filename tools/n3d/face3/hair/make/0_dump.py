"""step 0: the two raw generated models (NOT in the repo) -> plain arrays and colour pictures in /dev/shm/f3/hair/tmp"""
import numpy as np,trimesh,os
T='/dev/shm/f3/hair/tmp/'; os.makedirs(T,exist_ok=True)
for f in ['face','body']:
    s=trimesh.load(f'/dev/shm/f3/raw/nova-{f}-tripo.glb',process=False); g=list(s.geometry.values())[0]
    np.savez(T+f+'.npz',V=np.asarray(g.vertices),F=np.asarray(g.faces),UV=np.asarray(g.visual.uv),N=np.asarray(g.vertex_normals)); g.visual.material.baseColorTexture.convert('RGB').save(T+f+'_col.png'); print(f,len(g.faces),'triangles')
