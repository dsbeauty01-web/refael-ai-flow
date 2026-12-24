import cv2,numpy as np,json,re,os,glob
src=open('/dev/shm/dl/pack.py').read(); pre=src.split("for n in names:")[0].replace("sys.argv[1]","'/home/claude/refael-ai-flow/public/n3d/film'").replace("sys.argv[2:] or","")
exec(pre)
T=270; HH=1500
for cn,dn in (('cr_c_idle','c2_c_idle'),('cr_w_dance','c2_w_dance')):
    d=D+dn+'/'; j=json.load(open(d+'box.json')); N=j['N']; it=[]; x=0
    for n,(bx,by,w,h) in j['boxes'].items():
        x0,y0,x1,y1=max(0,bx),max(0,by),min(1707,bx+w),min(HH,by+h); it.append(dict(n=n,x=x0,y=y0-T,w=x1-x0,h=y1-y0,sx=x,sy=0)); x+=x1-x0+8
    W=(x+15)//16*16; H=(max(i['h'] for i in it)+15)//16*16; p=enc(f'{O}/{cn}.mp4',W,2*H,20)
    for i in range(N):
        F=np.zeros((2*H,W,3),np.uint8)
        for q in it: c,a=cut(f"{d}{q['n']}_{i:03d}.png"); h_,w_=a.shape; F[:h_,q['sx']:q['sx']+w_]=c; F[H:H+h_,q['sx']:q['sx']+w_]=a[:,:,None]
        p.stdin.write(F.tobytes())
    p.stdin.close(); p.wait(); meta[cn]=dict(W=W,H=2*H,items=it); print(cn,it,os.path.getsize(f'{O}/{cn}.mp4')//1024)
meta['room']={'top':T,'h':HH}
def clean(im):   # the black holes where her boots stand: she moves her feet now
    m=np.zeros(im.shape[:2],np.uint8); y0,y1,x0,x1=1050,1096,755,950; r=im[y0:y1,x0:x1].max(2); m[y0:y1,x0:x1]=cv2.dilate((r<120).astype(np.uint8)*255,np.ones((9,9))); return cv2.inpaint(im,m,7,cv2.INPAINT_TELEA)
w=clean(cv2.imread(D+'plate2_w.png')); cv2.imwrite(O+'/plate_w.jpg',w,[1,90]); cv2.imwrite('/dev/shm/k/wcl.jpg',w[1000:1150,650:1050])
c=cv2.imread(D+'plate2_c.png'); cv2.imwrite(O+'/plate_c.jpg',c,[1,90]) if c is not None else print('no c yet')
json.dump(meta,open(MP,'w'))
