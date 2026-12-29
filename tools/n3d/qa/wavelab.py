# WAVE LAB, reading side (n14, 29 Dec 2026). For every clip of wavelab.cjs: the biggest value that stayed up .16 s, in shoulder widths, after the page's own smoothing.
#   still arm: the highest shake (max) and the usual shake of one second (q); a moved joint: the top of each of the first repeats.
#   dev+ / dev- = wrist out of the line elbow to finger, up / down · elb = elbow out of the line shoulder to wrist · sh = shoulder to ear · fore = wrist over the upper arm's line · rise = wrist over elbow · lift = the smaller of fore and rise
import json,math,numpy as np,sys
D=json.load(open(sys.argv[1])); A=.75
wr=lambda x:(x+math.pi)%(2*math.pi)-math.pi
def raw(P):
    # order 7,8,11..16,19,20 ; screen-right arm = 12,14,16,20
    p=lambda i:np.array([(1-P[i][0])*A,-P[i][1]])
    sw=np.hypot((P[2][0]-P[3][0])*A,P[2][1]-P[3][1])
    o=[]
    for g,(s,e,w,t,r) in ((-1,(2,4,6,8,0)),(1,(3,5,7,9,1))):
        S,E,W,T,R=[p(i) for i in (s,e,w,t,r)]
        def off(a,m,c):
            d=c-a;l=np.hypot(*d) or 1;return ((m[0]-a[0])*-d[1]+(m[1]-a[1])*d[0])/l*g
        an=lambda a,c:math.atan2(c[1]-a[1],(c[0]-a[0])*g)
        fl=np.hypot(*(W-E))*math.sin(wr(an(E,W)-an(S,E)))
        o+= [off(E,W,T)/swm,off(S,E,W)/swm,-(R[1]-S[1])/swm,fl/swm,(W[1]-E[1])/swm,an(S,W)]
    return o
def proc(rows):
    global swm
    R=[r for r in rows if r]; swm=np.median([math.hypot((r[2][2][0]-r[2][3][0])*A,r[2][2][1]-r[2][3][1]) for r in R])
    X=np.array([raw(r[2]) for r in R]); s=X.copy()
    for i in range(1,len(s)): s[i]=s[i-1]*.45+X[i]*.55
    return np.array([r[0] for r in R]),np.array([r[1] for r in R]),s
def rel(t,x,q):
    return np.array([x[i]-np.percentile(x[max(0,i-126):i+1],q) for i in range(len(x))])
held=lambda x,n=4:np.array([x[max(0,i-n+1):i+1].min() for i in range(len(x))])
for k,rows in D.items():
    t,l,s=proc(rows); vn,kind,amp,o=k.split(); n0=int(1.5*18)
    a=s[:,6:]  # right arm
    sg={'dev+':rel(t,a[:,0],50),'dev-':-rel(t,a[:,0],50),'dev20':rel(t,a[:,0],20),'elb':rel(t,a[:,1],20),'sh':rel(t,a[:,2],20),'fore':rel(t,a[:,3],20),'rise':rel(t,a[:,4],20)}
    sg['lift']=np.minimum(sg['fore'],sg['rise'])
    # quiet noise = 25th pct of 1 s ranges
    rng=lambda x:np.percentile([np.ptp(x[i:i+18]) for i in range(0,len(x)-18,3)],25)
    if kind=='still': print('%-18s'%k,' '.join('%s max %.3f q%.3f'%(n,held(v)[n0:].max(),rng(v)) for n,v in sg.items())); continue
    # reps
    D_={'full':6.6,'r1':3.8}.get(kind,1.9);W={'full':1.6,'r1':1.6}.get(kind,2.2); out=[]
    for n,v in sg.items():
        h=held(v); pk=[]
        i=0
        while 2+i*(D_+W)+D_<t[-1]:
            m=(t>=2+i*(D_+W))&(t<2+i*(D_+W)+D_+.3); pk.append(h[m].max()); i+=1
        out.append('%s %s q%.3f'%(n,'/'.join('%.3f'%p for p in pk[:4]),rng(v)))
    print('%-18s'%k,' '.join(out))
