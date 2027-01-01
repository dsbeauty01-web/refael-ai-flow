"""judge.py N : pictures for the judge of round N in /dev/shm/judge (A = today, B = new, T = target)"""
import json,subprocess,sys
n=sys.argv[1]; T='/dev/shm/nw/tmp/'; D='/dev/shm/judge/'; J=[]; A=dict(port=8970,extra='&hair=0',pre=3.,ss=2)
for c in (('nova-star','nova-face3') if n=='8' else ('nova-face3',)):
    k={'nova-star':'today'}.get(c,'new'+n)
    J.append(dict(out=T+k+'_f.png',cfg=c,size=[640,720],cam=dict(h=.325,y=.0,face=1,pitch=3,eyes=[0,0]),stills=[0],face={},**A))
    J.append(dict(out=T+k+'_s.png',cfg=c,size=[640,720],cam=dict(h=.325,y=.0,face=1,pitch=3,eyes=[0,0]),stills=[0],face=dict(smileOpen=.8,mouthSmileLeft=.2,mouthSmileRight=.2,eyeSquintLeft=.2,eyeSquintRight=.2),**A))
    J.append(dict(out=T+k+'_q.png',cfg=c,size=[640,720],cam=dict(h=.36,y=.0,face=1,pitch=3,yaw=35,eyes=[14,0]),stills=[0],face={},**A))
    J.append(dict(out=T+k+'_b.png',cfg=c,size=[384,692],cam=dict(h=1.95,y=-.80,room=1,fov=24),stills=[2.0],do=[[0,"window.FILM&&FILM.state('rest')"]],**A))
json.dump(J,open(T+'jg.json','w')); subprocess.run(['node','/dev/shm/wt/tools/n3d/face3/run1/shot.cjs',T+'jg.json'])
sh=lambda s:subprocess.run(s,shell=True,cwd=T,check=True)
sh("convert ../raw/target.png -crop 640x720+165+75 +repage T_f.png")
sh(f"convert today_f.png new{n}_f.png T_f.png +append -quality 92 {D}r{n}_close_today_new_target.jpg; convert today_s.png new{n}_s.png +append -quality 92 {D}r{n}_opensmile_today_new.jpg; convert today_q.png new{n}_q.png +append -quality 92 {D}r{n}_side_today_new.jpg; convert today_b.png new{n}_b.png +append -quality 92 {D}r{n}_body_today_new.jpg")
