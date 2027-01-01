import sys, shutil, time
from gradio_client import Client, handle_file
name, img, seed, res = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
c = Client('microsoft/TRELLIS.2', verbose=False); t = time.time()
try: c.predict(api_name='/start_session')
except Exception as e: print('start_session', repr(e)[:200])
r = c.predict(image=handle_file(img), seed=seed, resolution=res, decimation_target=300000, texture_size=2048, api_name='/generate_glb')
print('result', r, time.time() - t); shutil.copy(r, f'/dev/shm/wrap/s1/{name}.glb')
