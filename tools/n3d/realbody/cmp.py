# joint speed on her against the film (99 of 100 pictures are slower than this), degrees a second
import json,numpy as np;from scipy.spatial.transform import Rotation as R
import fit
M=json.load(open('out/metric.json'));SP=dict(hype=1.043,base=.917,step=1.13,step2=.92)
for c,s in dict(hype='hype',base='active',turn='E2',arms='E1',step='D1',step2='D2',big='B1',big2='B2',calm='calm').items():
    G=np.load(f'mo/{s}.fit.npz');f=float(G['fps']);G=G['G'];o={}
    for k in M['clip '+c]['p99']:
        q=R.from_matrix(G[:,fit.ix[k]]);v=np.degrees((q[1:]*q[:-1].inv()).magnitude())*f;o[k]=(M['clip '+c]['p99'][k],round(float(np.percentile(v,99))))
    w=max(o,key=lambda k:o[k][0]/(o[k][1]+20));print(c.ljust(6),'worst ratio',w,round(o[w][0]/o[w][1],2),{k:v for k,v in o.items() if k in('Hips','Spine2','Head','LeftForeArm','RightHand','LeftLeg')})
