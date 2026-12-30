import sys,json,numpy as np
from scipy.spatial.transform import Rotation as R
for n in sys.argv[1:]:
    d=np.load(f'mo/{n}.her.npz');G=d['G'].copy();G[:,[16,19]]=d['rf'];o=[]
    f=lambda a:np.round(a,4).tolist()
    for i in range(len(G)):o.append(dict(q=f(R.from_matrix(G[i]).as_quat().ravel()),r=f(d['root'][i]),f=f(d['ank'][i]),t=f(d['toe'][i]),c=f(d['curl'][i]),s=f(d['spread'][i])))
    json.dump(o,open(f'out/{n}.pose.json','w'))
