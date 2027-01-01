import numpy as np,json,sys
from scipy.ndimage import gaussian_filter1d as gf
d=np.load('w/ellie/mo/up.her.npz');y=d['root'][:,1];v=np.gradient(gf(y,.6))*30
R=np.load('pre.npy');Y=R[:len(y),:,1];sh=-(Y[:,11]+Y[:,12])/2/109.6*.1;s=gf((y-np.median(y))+ (sh-np.median(sh)),.6);v=np.gradient(s)*30
T=[];F=[];B=[];U=[]
for c in (.87,2.07,3.18,4.3,5.55,6.8,7.97,9.15,10.37,11.6,12.75,13.9,15.1,16.35,17.45,18.6,19.9,21.13):
    i=int(c*30);f=lambda q,lv,st,lim:next((j for j in range(q,lim,st) if abs(v[j])<lv*abs(v[q])),lim)
    a=i-14;a=max(a,2);k=a+np.argmin(v[a:i+4]);k2=i+np.argmax(v[i-1:i+16])-1
    sub=lambda j,lv,pk,st:j if j==0 else j-st*np.clip((lv*abs(v[pk])-abs(v[j]))/(abs(v[j-st])-abs(v[j])+1e-9),0,1)
    b=f(k,.25,1,i+8);F.append(sub(f(k,.15,-1,0),.15,k,-1)/30);B.append(sub(b,.25,k,1)/30);t=f(k2,.25,1,len(v)-1);T.append(sub(t,.25,k2,1)/30);U.append(sub(f(k2,.2,-1,0),.2,k2,-1)/30)
T=[max(0,T[0]-1.196)]+T;ADJ=json.load(open('adj.json'));T=[t+a/30 for t,a in zip(T,ADJ)];k=np.arange(1,len(T));p=np.polyfit(k,T[1:],1);print('top period %.4f'%p[0],'resid pictures',((np.array(T[1:])-np.polyval(p,k))*30).round(1))
print('fall',(np.array(B)-F).round(2));print('stop',(np.array(U)-B).round(2));print('rise',(np.array(T[1:])-U).round(2));print('hold',(np.array(F)-T[:-1]).round(2));print('depth cm',[(round((y[int(a*30)]-y[int(b*30)])*100,1)) for a,b in zip(F,B)])
i=2
M=dict(top=[round(float(x),4) for x in T],fall=[round(float(x),4) for x in F],bottom=[round(float(x),4) for x in B],rise=[round(float(x),4) for x in U],end=round(T[-1]+.5,3),teach=dict(top=round(T[i],4),fall=round(F[i],4),bottom=round(B[i],4),rise=round(U[i],4),next=round(T[i+1],4)),phrases=[['calm',0,4],['side',4,3],['hands on the hips',7,4],['deep',11,4],['side two',15,3]])
json.dump(M,open('beats.json','w'));print(M['top'])
