"""NOVA-FACE3: job file for take.cjs: the same face poses of several page configs. python3 faces.py OUTDIR PORT cfg1 cfg2 ... > jobs.json ; then montage rows per config.
Poses are forced shape values (take.cjs 'face'), so every config shows exactly the same expression."""
import sys,json
o,port=sys.argv[1],int(sys.argv[2]); J=[]
US={"mouthSmileLeft":.7,"mouthSmileRight":.65,"cheekSquintLeft":.3,"cheekSquintRight":.3}
P=[('rest',{},0),('smile',US,0),('open',{"smileOpen":1},0),('blink',{"eyeBlinkLeft":1,"eyeBlinkRight":1},0),('aa',{"viseme_aa":1},0),('rest34',{},35),('smile34',US,-35),('side',{},90)]
for c in sys.argv[3:]:
    for i,(n,f,yaw) in enumerate(P):
        J.append({"out":f"{o}/{c}-{n}.jpg","cfg":c,"port":port,"size":[384,480],"stills":[0.5],"cam":{"h":.36,"fov":14,"yaw":yaw,"y":-.01},"face":f or {"jawOpen":0},"extra":"&seed=5","fresh":i==0,"pre":4})
print(json.dumps(J))
