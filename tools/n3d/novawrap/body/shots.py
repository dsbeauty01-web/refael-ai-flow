"""NOVA-WRAP body (run B): job file for take.cjs: the same stills of several page configs. python3 shots.py OUTDIR cfg1 cfg2 ... > jobs.json   (whole body front, three-quarter back, torso)"""
import sys,json
o=sys.argv[1]; J=[]
for c in sys.argv[2:]:
    for n,cam in (('body',{"at":[0,0.7,0],"h":1.55,"fov":20}),('back',{"at":[0,0.7,0],"h":1.55,"fov":20,"yaw":140}),('torso',{"at":[0,0.85,0],"h":0.75,"fov":20}),('legs',{"at":[0,0.35,0],"h":0.8,"fov":20,"yaw":-25})):
        J.append({"out":f"{o}/{c}-{n}.jpg","cfg":c,"size":[384,692],"stills":[2.0],"cam":cam,"init":"if(window.REAL)REAL.api.do('stop')","fresh":n=="body","extra":"&seed=5"})
print(json.dumps(J))
