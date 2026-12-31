"""All model changes of lane n43 as one script that can run again on a new base (the face lane may bring a new nova-star.glb): python3 apply.py [base.glb] [out.glb]
Default: public/n3d/puppet/nova-star.glb -> public/n3d/puppet/nova-film.glb. Steps: unpack.mjs (plain arrays) -> hair.py (tail rebuilt from its drawn shape, three levels) -> cloth.py (loose weights of the trouser legs)
-> bake.py (dark places in Blender Cycles, standing pose) -> build.mjs (pack). About 1 minute, no graphics card.
Needs: W (work folder, default /dev/shm/w) with npm/node_modules (@gltf-transform/core, extensions, functions, meshoptimizer, sharp, gl-matrix) and bl/ = the Python module bpy (pip install --target W/bl bpy).
It stops with a clear word when the base has changed so far that a step no longer fits (no tail bones, other mesh names): then read the step's own text."""
import subprocess,sys,os,shutil
H=os.path.dirname(os.path.abspath(__file__)); W=os.environ.get('W','/dev/shm/w'); P=os.path.join(H,'../../../public/n3d/puppet/'); base=sys.argv[1] if len(sys.argv)>1 else P+'nova-star.glb'; out=sys.argv[2] if len(sys.argv)>2 else P+'nova-film.glb'; NF=os.path.join(W,'nf'); shutil.rmtree(NF,ignore_errors=True); os.makedirs(NF); os.makedirs(W+'/tmp',exist_ok=True)
env=dict(os.environ,NF=NF,HOME=os.environ.get('NFHOME',W+'/home'),TMPDIR=W+'/tmp')
def run(what,cmd,cwd=None,e=env):
    print('--',what,flush=True); r=subprocess.run(cmd,cwd=cwd,env=e,capture_output=True,text=True); t=[l for l in (r.stdout+r.stderr).splitlines() if 'quantize' not in l and 'prune' not in l and 'Fra:' not in l]
    print('\n'.join(t[-8:]))
    if r.returncode: sys.exit('STOPPED at: '+what)
for f in ('unpack','build'): shutil.copy(f'{H}/{f}.mjs',f'{W}/npm/nf_{f}.mjs')
run('unpack',['node','nf_unpack.mjs',os.path.abspath(base),NF],cwd=W+'/npm')
import json; m=json.load(open(NF+'/meta.json')); need=[j for j in ('Head','Pony1','Pony2','Pony3','Pony4','LeftLeg','RightLeg') if j not in m['joints']]+[x for x in ('Hair','Jacket','Trousers','Face','Neck','Hands') if x not in m['meshes']]
if need: sys.exit('STOPPED: the base has no '+', '.join(need))
run('hair',[sys.executable,H+'/hair.py']); run('cloth',[sys.executable,H+'/cloth.py']); run('bake (Blender Cycles)',[sys.executable,H+'/bake.py','128'],e=dict(env,PYTHONPATH=W+'/bl'))
run('build',['node','nf_build.mjs',NF,os.path.abspath(out)],cwd=W+'/npm'); print('written',out)
