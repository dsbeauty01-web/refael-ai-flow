"""python3 sheet.py CFG OUT.jpg 'JSON poses' [h] [y] [yaws] : poses through the real page paint"""
import json,sys,subprocess,os
cfg,out,poses=sys.argv[1],sys.argv[2],json.loads(sys.argv[3]); h=float(sys.argv[4]) if len(sys.argv)>4 else .30; y=float(sys.argv[5]) if len(sys.argv)>5 else -.02; yaws=[float(v) for v in (sys.argv[6].split(',') if len(sys.argv)>6 else ['0','35'])]; J=[]; F=[]; COLS=int(os.environ.get('COLS',6))
for pn,face in poses.items():
    for yaw in yaws:
        cam={'yaw':yaw,'pitch':0,'h':h,'y':y,'face':1}; init=None
        if isinstance(face,dict) and '_cam' in face: cam.update(face.pop('_cam'))
        f=f'/dev/shm/f3/head/out/s_{cfg}_{pn.replace(" ","-")}_{int(yaw)}.png'; F+=['-label',pn+(' 3/4' if yaw else ''),f]; J.append({'out':f,'cfg':cfg,'port':int(os.environ.get('PORT',8970)),'extra':os.environ.get('EXTRA','&hair=0'),'size':[480,540],'cam':cam,'face':face,'stills':[0.05],'pre':1.0})
json.dump(J,open('/dev/shm/f3/head/job_sheet.json','w')); subprocess.run(['node',os.environ['NW']+'/head/shot.cjs','/dev/shm/f3/head/job_sheet.json'],check=True)
subprocess.run(['montage','-pointsize','20',*F,'-tile',f'{COLS}x','-geometry','+2+2','-quality','86',out],check=True)
