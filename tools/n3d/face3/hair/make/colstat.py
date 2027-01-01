import sys; sys.path.insert(0,'/dev/shm/f3/hair/c'); from tl import *
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255; c=a.reshape(-1,3); h,s,v=hsv(c); hs=(h+180)%360-180; m=(hs>-50)&(hs<-5)&(s>.45); q=c[m]; l=q@[.3,.59,.11]; o=np.argsort(l); n=len(o)
    print(f.split('/')[-1],'hair dots',n,'dark quarter',(q[o[:n//4]].mean(0)*255).round(0),'middle',(q[o[n//4:3*n//4]].mean(0)*255).round(0),'light quarter',(q[o[3*n//4:]].mean(0)*255).round(0))
