import torch,cv2,numpy as np,sys,imageio,time
from transformers import AutoModelForImageSegmentation
m=AutoModelForImageSegmentation.from_pretrained('/workspace/bi',trust_remote_code=True).to('cuda').half().eval()
M=torch.tensor([.485,.456,.406],device='cuda')[None,:,None,None]; S=torch.tensor([.229,.224,.225],device='cuda')[None,:,None,None]
for n in sys.argv[1].split(','):
    t=time.time(); fr=[f for f in imageio.get_reader(f'/workspace/o_{n}.mp4')]; h,w=fr[0].shape[:2]; A=[]
    for i in range(0,len(fr),4):
        x=torch.stack([torch.from_numpy(cv2.resize(f,(1024,1024))) for f in fr[i:i+4]]).permute(0,3,1,2).cuda().float()/255
        with torch.no_grad(): a=m(((x-M)/S).half())[-1].sigmoid()[:,0].float().cpu().numpy()
        A+=[cv2.resize(q,(w,h)) for q in a]
    wr=imageio.get_writer(f'/workspace/m_{n}.mp4',fps=24,quality=None,macro_block_size=2,ffmpeg_params=['-crf','8'])
    for a in A: wr.append_data(np.repeat((a*255).round().astype(np.uint8)[:,:,None],3,2))
    wr.close(); print('MATTE',n,len(fr),round(time.time()-t,1),flush=True)
