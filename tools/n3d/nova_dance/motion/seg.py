# keep only the dancer (biggest person), plain light grey behind her
import torch,cv2,numpy as np,sys,imageio
from transformers import AutoModelForImageSegmentation
m=AutoModelForImageSegmentation.from_pretrained('/workspace/bi',trust_remote_code=True).to('cuda').half().eval()
for n in sys.argv[1].split(','):
    fr=imageio.get_reader(f'/workspace/{n}.mp4'); wr=imageio.get_writer(f'/workspace/{n}_s.mp4',fps=24,quality=9,macro_block_size=2); N=0
    for f in fr:
        h,w=f.shape[:2]; x=torch.from_numpy(cv2.resize(f,(1024,1024))).permute(2,0,1)[None].cuda().float()/255; x=(x-torch.tensor([.485,.456,.406],device='cuda')[None,:,None,None])/torch.tensor([.229,.224,.225],device='cuda')[None,:,None,None]
        with torch.no_grad(): a=m(x.half())[-1].sigmoid()[0,0].float().cpu().numpy()
        a=cv2.resize(a,(w,h)); c,l,s,ce=cv2.connectedComponentsWithStats((a>.5).astype(np.uint8)); 
        k=max(range(1,c),key=lambda i:s[i][4]*(1 if abs(ce[i][0]-w/2)<w*.3 else .2)); keep=cv2.dilate((l==k).astype(np.uint8),np.ones((9,9)))
        a=(a*keep)[:,:,None]; wr.append_data((f*a+np.array([206,206,206])*(1-a)).astype(np.uint8))
    wr.close(); print(n,'ok',flush=True)
