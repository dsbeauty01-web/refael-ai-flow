"""film A: blink, look, smile, 60 pictures a second slowed 4x, before | now, Nova over Rio. python3 proof.py OUT nova_look_time"""
import json,subprocess,sys,os
os.chdir('/dev/shm/w'); OUT=sys.argv[1]; NL=float(sys.argv[2]); NOWN=sys.argv[3] if len(sys.argv)>3 else 'nova-star'; S=[480,440]
def job(name,cfg,port,extra,skip,dur,do,h,x=0): return dict(out=f'out/pf_{name}.mp4',cfg=cfg,port=port,extra=extra,skip=skip,dur=dur,do=do,film=True,fps=60,slow=4,size=S,cam=dict(h=h,x=x),fresh=True,init='window.LIFE&&(LIFE.quiet=true)')
q="LIFE.quiet=true;"; J=[]
for who,cb,cn,port,h,bl,lk,sm in (('n','nova-real',NOWN,8978,.29,2.52,NL-.25,"REAL.api.do('hello')"),('r','rio-life','rio-life',8979,.31,8.82,4.05,"RIO.joy=1")):
    eb='' if who=='n' else '&life=0'
    J+=[job(who+'b1',cb,port,eb,bl,1.0,[],h),job(who+'b2',cb,port,eb,lk,1.4,[],h),job(who+'b3',cb,port,eb,0,1.8,[[.2,sm]],h),
        job(who+'n1',cn,port,'',1.2,1.0,[[0,q+"LIFE.look('eyeL',9)"],[.2,"LIFE.blink('asked','full')"]],h),job(who+'n2',cn,port,'',1.2,1.4,[[0,q+"LIFE.look('eyeL',9)"],[.25,"LIFE.thinkSide=-1;LIFE.look('away',9)"]],h),job(who+'n3',cn,port,'',.8,1.8,[[0,q+"LIFE.mood('rest');LIFE.look('eyeL',9)"],[.2,"LIFE.act('joy',2)"]],h)]
J=[j for j in J if not os.environ.get('ONLY') or __import__('re').search(os.environ['ONLY'],j['out'])]; json.dump(J,open('pf.json','w')); subprocess.run(['node','s/take.cjs','pf.json'],check=True)
F="fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:fontcolor=0x34205f"
for k,t in enumerate(('A blink','A look away','A smile'),1):
    i=' '.join(f'-i out/pf_{a}{k}.mp4' for a in('nb','nn','rb','rn'))
    subprocess.run(f'''ffmpeg -v error -y {i} -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack,pad=960:960:0:80:0xeee8f8,drawtext={F}:text='Before':fontsize=26:x=240-tw/2:y=44,drawtext={F}:text='Now':fontsize=26:x=720-tw/2:y=44,drawtext={F}:text='{t}, 4 times slower':fontsize=30:x=(w-tw)/2:y=8" -c:v libx264 -crf 18 -pix_fmt yuv420p out/pfc{k}.mp4''',shell=True,check=True)
open('out/pf.txt','w').write(''.join(f"file 'pfc{k}.mp4'\n" for k in(1,2,3))); subprocess.run(f'ffmpeg -v error -y -f concat -safe 0 -i out/pf.txt -c copy -movflags +faststart {OUT}',shell=True,check=True)
