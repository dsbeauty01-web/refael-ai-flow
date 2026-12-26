import numpy as np,sys
from scipy.signal import find_peaks
for F in sys.argv[1:]:
  d=np.load(F+'.npz');I=d['img'];f=float(d['fps']);print('==',F,len(I))
  h=-(I[:,23,1]+I[:,24,1])/2; sh=-(I[:,11,1]+I[:,12,1])/2; w=np.percentile(np.abs(I[:,11,0]-I[:,12,0]),90)
  for n,s in(('hip',h),('sh',sh),('wrL',-I[:,15,1]),('wrR',-I[:,16,1]),('hipx',(I[:,23,0]+I[:,24,0])/2)):
    K=int(f*1.5)|1; x=s-np.convolve(np.pad(s,K//2,'edge'),np.ones(K)/K,'valid'); a=np.correlate(x,x,'full')[len(x)-1:]; a/=a[0]
    p,_=find_peaks(a[5:int(f*2.5)],height=.1); print(n,'std/w',(x.std()/w).round(3),'periods',[(round((q+5)/f,2),round(a[q+5],2)) for q in p][:6]); 
    pk,_=find_peaks(-x,distance=int(f*.28),prominence=x.std()*.6); print('  lows at',(pk/f).round(2)[:60])
