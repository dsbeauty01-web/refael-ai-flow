import sys; sys.path.insert(0,'/dev/shm/w/s'); import os; os.chdir('/dev/shm/w')
from g import *; from rr import *
g=G('m/star.glb'); o=g.get('Face'); tx=g.tex('skin_color'); S=tx.shape[0]; u=np.clip(o['TEXCOORD_0'],0,.999); col=tx[(u[:,1]*S).astype(int),(u[:,0]*S).astype(int)]; out=[]
for b,c in((0,col),(1,col),(1,np.full_like(col,.8)),(.5,np.full_like(col,.8))):
    P=posed(o,{'eyeBlinkLeft':b,'eyeBlinkRight':b}); im,_=view([(P,o['I'],c)],rot(0,0,0),np.array([.040,1.178,0]),11000,560,560,(280,280)); out.append(im)
Image.fromarray((np.hstack(out)*255).astype(np.uint8)).save('out/lid.jpg')
