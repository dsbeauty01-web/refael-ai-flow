import json,subprocess,sys
T='/dev/shm/nw/tmp/'; J=[]; A=dict(port=8970,extra='&hair=0')
for c in ('nova-star','nova-face3'):
    J.append(dict(out=T+c+'_body.png',cfg=c,size=[384,693],cam=dict(h=1.95,y=-.80,room=1,fov=24),stills=[2.0],do=[[0,"window.FILM&&FILM.state('rest')"]],**A))
    J.append(dict(out=T+c+'_face.png',cfg=c,size=[384,384],cam=dict(h=.30,y=.0,face=1,eyes=[0,0]),stills=[0],face=dict(mouthSmileLeft=.35,mouthSmileRight=.3),**A))
    J.append(dict(out=T+c+'_34.png',cfg=c,size=[384,384],cam=dict(h=.36,y=.0,face=1,yaw=35),stills=[0],face={},**A))
    J.append(dict(out=T+c+'_back.png',cfg=c,size=[384,384],cam=dict(h=.62,y=-.10,yaw=140),stills=[0],face={},**A))
json.dump(J,open(T+'b.json','w')); subprocess.run(['node','/dev/shm/wt/tools/n3d/face3/run1/shot.cjs',T+'b.json'])
sh=lambda s:subprocess.run(s,shell=True,cwd=T,check=True)
sh("convert ../raw/target.png -resize 384x384 tb0.png; convert -size 384x693 xc:'#9c8ce0' tb0.png -gravity north -composite t_body.png; convert ../raw/target.png -crop 420x420+276+205 +repage -resize 384x384! t_face.png; convert ../raw/target.png -crop 700x700+162+40 +repage -resize 384x384! t_34.png; convert -size 384x384 xc:'#b9a6dc' t_back.png")
for r in ('body','face','34','back'): sh(f"convert nova-star_{r}.png nova-face3_{r}.png t_{r}.png +append row_{r}.png")
sh(f"convert -background '#2a1a4a' -fill white -pointsize 22 -size 384x34 -gravity center caption:'today (c=nova-star)' caption:'new (c=nova-face3)' caption:'target picture' +append hd.png; convert hd.png row_body.png row_face.png row_34.png row_back.png -append -quality 90 {sys.argv[1]}")
