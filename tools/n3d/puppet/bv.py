import numpy as np, sys
def load(f):
    L=open(f).read().split('\n'); J=[];st=[];i=0
    for i,l in enumerate(L):
        w=l.split()
        if not w: continue
        if w[0] in('ROOT','JOINT'): J.append(dict(n=w[1],p=st[-1] if st else -1,ch=[],off=None)); st.append(len(J)-1)
        elif w[0]=='End': J.append(dict(n=J[st[-1]]['n']+'_end',p=st[-1],ch=[],off=None)); st.append(len(J)-1)
        elif w[0]=='OFFSET': J[st[-1]]['off']=np.array(list(map(float,w[1:])))
        elif w[0]=='CHANNELS': J[st[-1]]['ch']=w[2:]
        elif w[0]=='}': st.pop()
        elif w[0]=='MOTION': break
    n=int(L[i+1].split()[1]); dt=float(L[i+2].split()[-1]); D=np.array([list(map(float,l.split())) for l in L[i+3:] if l.strip()]); return J,D,dt
def R(a,d):
    a=np.radians(d);c,s=np.cos(a),np.sin(a);o=np.ones_like(c);z=0*c
    return np.stack({'X':[o,z,z,z,c,-s,z,s,c],'Y':[c,z,s,z,o,z,-s,z,c],'Z':[c,-s,z,s,c,z,z,z,o]}[a0:=AX[0]],-1).reshape(-1,3,3)
AX=['X']
def fk(J,D):
    k=0;G=[];P=[]
    for j in J:
        r=np.tile(np.eye(3),(len(D),1,1)); t=np.tile(j['off'],(len(D),1)).astype(float)
        for c in j['ch']:
            v=D[:,k];k+=1
            if c.endswith('position'): t[:,'XYZ'.index(c[0])]=t[:,'XYZ'.index(c[0])]*0+v
            else: AX[0]=c[0]; r=r@R(None,v)
        if j['p']<0: G.append(r);P.append(t)
        else: g=G[j['p']]; G.append(g@r); P.append(P[j['p']]+np.einsum('nij,nj->ni',g,t))
    return np.stack(G,1),np.stack(P,1)
if __name__=='__main__':
    import cv2
    rows=[]
    for f in sys.argv[1:]:
        J,D,dt=load(f+'.bvh'); G,P=fk(J,D[1:]); n=len(P); N=[j['n'] for j in J]
        if f==sys.argv[1]: print(N)
        l,r=N.index('LeftUpLeg'),N.index('RightUpLeg'); h=P[:,l]-P[:,r]; yaw=np.degrees(np.arctan2(-h[:,2],h[:,0])); print(f,'sec',round(n*dt,1),'yaw',np.round(np.degrees(np.unwrap(np.radians(yaw)))[::max(1,int(1/dt))]).astype(int).tolist())
        im=np.full((210,110*16,3),255,np.uint8)
        for q in range(16):
            p=P[min(n-1,int(q*.75/dt))]; y0=0; hip=p[0]
            X=lambda a:(int(110*q+55+(a[0]-hip[0])*2.6),int(195-a[1]*2.6))
            for a,j in enumerate(J):
                if j['p']>=0: cv2.line(im,X(p[j['p']]),X(p[a]),(200,60,60) if 'Left' in j['n'] else (60,60,200) if 'Right' in j['n'] else (0,0,0),2,cv2.LINE_AA)
        cv2.putText(im,f,(4,14),0,.5,(0,0,0)); rows.append(im)
    cv2.imwrite('sheet.png',np.vstack(rows))
