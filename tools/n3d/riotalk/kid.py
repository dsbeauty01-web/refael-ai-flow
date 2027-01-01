"""The pretend child of the talk film (a made-up voice, Kokoro af_bella pitched up; no real child). V=... PYTHONPATH=... python3 kid.py OUT"""
import json,os,sys,subprocess,soundfile as sf
from kokoro_onnx import Kokoro
V=os.environ['V'];H=os.path.dirname(os.path.abspath(__file__));K=Kokoro(V+'/kokoro-v1.0.int8.onnx',V+'/voices-v1.0.bin')
for i,x in enumerate(json.load(open(H+'/kid.json'))):
    a,sr=K.create(x['say']+('?' if x['say'].startswith(('who','can')) else '.'),voice='af_bella',speed=.85,lang='en-us');sf.write('/dev/shm/w/tmp/k.wav',a,sr);subprocess.run(['ffmpeg','-y','-v','error','-i','/dev/shm/w/tmp/k.wav','-af',f'asetrate={int(sr*1.25)},aresample={sr},silenceremove=start_periods=1:start_threshold=-40dB,volume=1.3',f'{sys.argv[1]}/{i}.wav'],check=True)
