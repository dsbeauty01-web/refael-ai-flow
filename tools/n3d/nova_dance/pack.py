# pictures -> small web files. pack.py <outdir> [names...]
import cv2,numpy as np,json,os,sys,subprocess,glob,re
D='/dev/shm/dl/'; O=sys.argv[1]; os.makedirs(O,exist_ok=True); names=sys.argv[2:] or ['listen','talk','hello','cheer','dance1','dance2']
MP=O+'/meta.json'; meta=json.load(open(MP)) if os.path.exists(MP) else {'mouth':{}}
def enc(out,W,H,crf): return subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 24 -i - -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -preset slow -crf {crf} -g 24 -bf 0 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart {out}'.split(),stdin=subprocess.PIPE)
def cut(p):
    im=cv2.imread(p,-1); a=im[:,:,3].astype(np.float32)/255; c=im[:,:,:3].astype(np.float32); a2=np.clip(cv2.GaussianBlur(a,(3,3),.7),0,1); a2=np.where(a>.98,np.maximum(a2,a*.0+a2),a2)
    # colour pushed out over the edge, so no dark line around her hair
    w=np.maximum(a,1e-4)[:,:,None]; bl=cv2.GaussianBlur(c*w,(0,0),2)/np.maximum(cv2.GaussianBlur(a,(0,0),2),1e-3)[:,:,None]; c=np.where((a>.6)[:,:,None],c,np.clip(bl,0,255))
    return (c*a2[:,:,None]).clip(0,255).astype(np.uint8),(a2*255).astype(np.uint8)
for n in names:
    d=D+'nv_'+n+'/'; fs=sorted(int(re.match(r'(\d+)\.png',os.path.basename(f)).group(1)) for f in glob.glob(d+'[0-9][0-9][0-9][0-9].png'))
    if not fs: print('no',n); continue
    N=dict(listen=96,talk=144,hello=60,cheer=54,dance1=216,dance2=96)[n]; t=n in('talk','hello','cheer'); H=1080 if t else 960; bx=json.load(open(d+'box.json')) if t else None; fs=[f for f in fs if not t or os.path.exists(f'{d}{f:04d}_3.png')]; p=enc(f'{O}/{n}.mp4',1440,H,19); mb=[]
    for i in range(1,N+1):
        f=min(fs,key=lambda x:abs(x-i)); c,a=cut(f'{d}{f:04d}.png'); F=np.zeros((H,1440,3),np.uint8); F[:960,:720]=c; F[:960,720:]=a[:,:,None]
        if t:
            for k in range(4): F[960:1080,k*176:(k+1)*176]=cv2.imread(f'{d}{f:04d}_{k}.png')[:,:,:3]
            mb.append(bx[str(f)])
        p.stdin.write(F.tobytes())
    p.stdin.close(); p.wait(); print(n,len(fs),'/',N,os.path.getsize(f'{O}/{n}.mp4')//1024,'KB')
    if t: meta['mouth'][n]=mb
for cn in ('cr_c_idle','cr_w_dance'):
    d=D+cn+'/'
    if not os.path.exists(d+'box.json'): continue
    j=json.load(open(d+'box.json')); N=j['N']; it=[]; x=0; B={}
    for n,(bxx,by,w,h) in j['boxes'].items():
        x0,y0,x1,y1=max(0,bxx),max(0,by),min(1707,bxx+w),min(960,by+h); it.append(dict(n=n,x=x0,y=y0,w=x1-x0,h=y1-y0,sx=x,sy=0)); x+=x1-x0+8
    W=(x+15)//16*16; H=(max(i['h'] for i in it)+15)//16*16; p=enc(f'{O}/{cn}.mp4',W,2*H,20); fr=sorted({int(f[-7:-4]) for f in glob.glob(d+'*_???.png')})
    fr=[f for f in fr if all(os.path.exists(f"{d}{i['n']}_{f:03d}.png") for i in it)]
    if not fr: continue
    for i in range(N):
        f=min(fr,key=lambda q:abs(q-i)); F=np.zeros((2*H,W,3),np.uint8)
        for q in it: c,a=cut(f"{d}{q['n']}_{f:03d}.png"); h_,w_=a.shape; F[:h_,q['sx']:q['sx']+w_]=c; F[H:H+h_,q['sx']:q['sx']+w_]=a[:,:,None]
        p.stdin.write(F.tobytes())
    p.stdin.close(); p.wait(); meta[cn]=dict(W=W,H=2*H,items=it); print(cn,len(fr),'/',N,os.path.getsize(f'{O}/{cn}.mp4')//1024,'KB')
for k in 'wc': cv2.imwrite(f'{O}/plate_{k}.jpg',cv2.imread(f'{D}plate_{k}.png'),[1,90])
for i,n in enumerate(('flamingo','bear','frog','star'),1):
    f=f'{D}nv_poses/{i:04d}.png'
    if os.path.exists(f): c,a=cut(f); F=np.zeros((960,1440,3),np.uint8); F[:,:720]=c; F[:,720:]=a[:,:,None]; cv2.imwrite(f'{O}/pose_{n}.jpg',F,[1,92])
    if os.path.exists(f'{D}floor_{i}.png'): cv2.imwrite(f'{O}/floor_{n}.jpg',cv2.imread(f'{D}floor_{i}.png')[:,:,:3],[1,92])
meta['floor']=[454,640,800,300]; json.dump(meta,open(MP,'w'))
