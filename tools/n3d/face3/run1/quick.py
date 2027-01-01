"""quick.py OUT 'name:cfg:faceJSON:yaw:h:y' ... """
import sys,json,subprocess
J=[];F=[]
for i,a in enumerate(sys.argv[2:]):
    cfg,face,yaw,h,y=a.split('|'); f=f'/dev/shm/nw/tmp/q{i}.png'; F.append(f); J.append(dict(out=f,cfg=cfg,port=8970,extra='&hair=0',size=[600,680],cam=dict(yaw=float(yaw),pitch=float(__import__('os').environ.get('PITCH','8')),h=float(h),y=float(y),face=1,eyes=[0,0]),face=json.loads(face),stills=[.05],ss=2,pre=3.))
json.dump(J,open('/dev/shm/nw/tmp/q.json','w')); r=subprocess.run(['node','/dev/shm/wt/tools/n3d/face3/run1/shot.cjs','/dev/shm/nw/tmp/q.json']); subprocess.run(['montage',*F,'-tile','3x','-geometry','+2+2','-quality','90',sys.argv[1]])
