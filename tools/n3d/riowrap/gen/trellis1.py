import sys, shutil, time
from gradio_client import Client, handle_file
name, img = sys.argv[1], sys.argv[2]
c = Client('trellis-community/TRELLIS', verbose=False); t = time.time()
try: c.predict(api_name='/start_session')
except Exception as e: print('start_session', repr(e)[:200])
r = c.predict(image=handle_file(img), multiimages=[], seed=0, ss_guidance_strength=7.5, ss_sampling_steps=12, slat_guidance_strength=3.0, slat_sampling_steps=12, multiimage_algo='stochastic', mesh_simplify=0.9, texture_size=1024, api_name='/generate_and_extract_glb')
print('result', r, time.time() - t); shutil.copy(r[2] or r[1], f'/dev/shm/wrap/s1/{name}.glb')
