exec(open('comp.py').read()); import sys
X0,Y0,CW=384,300,940
from PIL import Image,ImageDraw,ImageFont
FP='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
import glob; q=[f for f in glob.glob('/usr/share/fonts/**/*',recursive=True) if any(k in f for k in('Poppins-Bold','Fredoka','Baloo','Inter-Bold','Montserrat-Bold','Quicksand-Bold')) and f.endswith('.ttf')]; FP=q[0] if q else FP
full=lambda f: cv2.resize(f,(1080,1440),interpolation=cv2.INTER_CUBIC)[75:1425]
src=rd('A.mp4'); fl=rd('e_fluff_A.mp4'); mo=rd('o_moss_A.mp4')
nova=Ch('nova',1.20,322,1112,(1.0,.95,.98)); cub=Ch('cub',1.16,752,1136,(1.02,.93,.99)); foot(nova); foot(cub)
def drift():
    d=[]
    for c in (nova,cub): d.append([np.average(np.arange(720),weights=m[600:].astype(np.float32).sum(0)+m[:600].astype(np.float32).sum(0)*.3+1e-3)-360 for m in c.m])
    d=np.mean(d,0); 
    for a,b in ((0,184),(184,len(d))):
        x=np.pad(d[a:b],60,mode='edge'); k=np.exp(-(np.arange(-40,41)/13.)**2/2); k/=k.sum(); d[a:b]=np.convolve(x,k,'same')[60:-60]
    return d
DR=drift(); print('drift',DR.min().round(),DR.max().round())
B=9.6; NF=int(32*B); HOLD=44; rng=np.random.default_rng(3)
def rm(j,cam): cam=(cam[0],-DR[j]*1.17*cam[0],cam[2]); o=room(cam); nova.draw(o,j,cam); cub.draw(o,j,cam); return o
P=[]  # sparkles
def spark(o):
    lay=np.zeros((H//2,W//2,3),np.uint8)
    for p in P:
        p[0]+=p[2]; p[1]+=p[3]; p[3]+=.10; p[4]-=1
        if p[4]>0: c=min(1,p[4]/14); cv2.circle(lay,(int(p[0]*8),int(p[1]*8)),int(p[5]*8*c),tuple(int(v*c) for v in p[6]),-1,cv2.LINE_AA,3)
    P[:]=[p for p in P if p[4]>0]; g=cv2.GaussianBlur(lay,(0,0),5); L=cv2.resize(cv2.add(cv2.add(lay,g),g),(W,H)); return cv2.add(o,L)
COL=[(120,220,255),(190,240,255),(235,190,255),(255,235,190)]
def wipe(a,b,k,col):          # a light edge travels over the body: behind it the new world
    e=k*k*(3-2*k); x=-140+e*(W+280); yy=np.linspace(-60,60,H,dtype=np.float32)[:,None]; d=(np.arange(W,dtype=np.float32)[None,:]-x+yy); m=np.clip(.5-d/36,0,1)[:,:,None]; o=(a*(1-m)+b*m); gl=np.exp(-(d/26)**2)*1.0+np.exp(-(d/95)**2)*.45; o=np.clip(o+gl[:,:,None]*np.array(col,np.float32),0,255).astype(np.uint8)
    for _ in range(9):
        y=rng.uniform(80,H-60); P.append([(x-y*120/H+60)/2,y/2,rng.uniform(-1.5,2.5),rng.uniform(-3,.6),int(rng.integers(10,30)),rng.uniform(1.1,3.2),COL[int(rng.integers(4))]])
    return o
def text(o,s,y,size,al,col=(255,255,255)):
    f=ImageFont.truetype(FP,size); im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im); w=d.textlength(s,font=f); d.text(((W-w)/2,y),s,font=f,fill=255); m=np.asarray(im); sh=cv2.GaussianBlur(m,(0,0),10).astype(np.float32)[:,:,None]/255*.55*al; m=m.astype(np.float32)[:,:,None]/255*al; o=o*(1-sh); return np.clip(o*(1-m)+np.array(col[::-1],np.float32)*m,0,255).astype(np.uint8)
def frame(i):
    b=i/B; a=min(183,1+i); 
    if b<18: j=a
    else: j=184+min(151,4+int(round((b-18)*B)))
    if i>=NF: j=184+min(151,4+int(round(14*B))+(i-NF)//3)
    W1,W2,W3,D=4,9.5,14,1.05
    def cam(b):
        z=1+.05*np.clip((b-14)/4,0,1) if b<18 else 1.0+.10*np.clip((b-18)/14,0,1); bob=.006*max(0,np.cos((b%1)*2*np.pi)); 
        if i>=NF: z=1.10+.02*(i-NF)/HOLD
        return (z+bob,0,(z-1)*60)
    if b<W1: o=full(src[a])
    elif b<W1+D: o=wipe(full(src[a]),full(fl[a]),(b-W1)/D,(90,190,255))
    elif b<W2: o=full(fl[a])
    elif b<W2+D: o=wipe(full(fl[a]),full(mo[a]),(b-W2)/D,(230,210,120))
    elif b<W3: o=full(mo[a])
    elif b<W3+D: o=wipe(full(mo[a]),rm(j,cam(b)),(b-W3)/D,(255,170,235))
    else: o=rm(j,cam(b))
    if b<W1+.5: o=text(o,'you',1190,74,np.clip(b*2,0,1)*np.clip((W1+.5-b)*2,0,1))
    if i==NF: 
        for _ in range(80): P.append([rng.uniform(0,W/2),rng.uniform(-60,H/4),rng.uniform(-1.2,1.2),rng.uniform(-1,3),int(rng.integers(22,44)),rng.uniform(1.2,3.6),COL[int(rng.integers(4))]])
    o=spark(o)
    if i>=NF: o=text(o,'you + Nova',1196,104,np.clip((i-NF)/6,0,1))
    return o
if __name__=='__main__':
    if len(sys.argv)>1:
        S=[int(x) for x in sys.argv[1].split(',')]; o=[]
        for i in range(max(S)+1):
            if i in S or any(0<=s-i<9 for s in S): f=frame(i)
            if i in S: o.append(cv2.resize(f,(432,540),interpolation=cv2.INTER_AREA))
        cv2.imwrite('chk.jpg',np.vstack([np.hstack(o[k:k+4]) for k in range(0,len(o)//4*4,4)]))
    else:
        p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 24 -i - -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart v.mp4'.split(),stdin=subprocess.PIPE)
        for i in range(NF+HOLD): p.stdin.write(frame(i).tobytes())
        p.stdin.close(); p.wait(); print('frames',NF+HOLD)
