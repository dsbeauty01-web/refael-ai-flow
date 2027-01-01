import json,subprocess,sys,os
T='/dev/shm/nw/tmp/'; cfg=sys.argv[1] if len(sys.argv)>1 else 'nova-face3'; O='/dev/shm/nw/out/'; A=dict(port=8970,extra='&hair=0',cfg=cfg); J=[]
acts=[[.3,"LIFE.blink('t','full')"],[1.0,"LIFE.look('handL',.8)"],[2.0,"LIFE.look('away',.7)"],[3.0,"LIFE.look('eyes',2);LIFE.act('joy',1.6)"],[4.9,"LIFE.blink('t','double')"],[5.2,"LIFE.act('laugh',1.2)"],[6.6,"REAL.api.do('talk')"]]
which=sys.argv[2] if len(sys.argv)>2 else 'both'
if which!='dance': J.append(dict(out=O+cfg+'_act.mp4',film=True,fps=30,every=2,slow=1,dur=10,size=[384,480],cam=dict(h=.50,y=-.04,fix=.05),do=acts,**A))
if which!='act':
    J.append(dict(out=O+cfg+'_dance.mp4',film=True,fps=30,every=2,slow=1,dur=5,size=[384,692],cam=dict(h=1.95,y=-.80,room=1,fov=24,fix=.1),do=[[0,"REAL.api.do('dance')"]],fresh=True,pre=2,**A))
    J.append(dict(out=O+cfg+'_danceb.mp4',film=True,fps=30,every=2,slow=1,dur=5,size=[384,480],cam=dict(h=.75,y=-.05,yaw=150,fix=.3),do=[],**A))
json.dump(J,open(T+'f.json','w')); subprocess.run(['node','/dev/shm/wt/tools/n3d/face3/run1/shot.cjs',T+'f.json'])
for j in J: f=j['out']; subprocess.run(f"ffmpeg -v error -y -i {f} -vf \"fps={'2.4' if 'act' in f else '2.4'},scale=300:-1,tile={'8x3' if 'act' in f else '6x2'}\" -frames:v 1 -q:v 3 {f[:-4]}.jpg",shell=True)
