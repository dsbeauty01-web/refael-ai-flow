"""a short film with her voice: python3 film.py OUT cfg [size]"""
import json,subprocess,sys,os; os.chdir('/dev/shm/w'); OUT,cfg=sys.argv[1:3]; L='r/public/n3d/live/'
N=dict(h=.80,y=-.12,x=.03,fix=.045); do=[[0,"REAL.api.do('stop');window.LIFE&&(LIFE.quiet=true)"],[1.6,"window.LIFE&&LIFE.tell('seen')"],[2.2,"__n.api.say('n_back')"],[5.6,"window.LIFE&&LIFE.small('sleeve')"],[11.7,"window.LIFE&&LIFE.small('weight')"],[8.4,"REAL.api.do('talk')"],[14.2,"window.LIFE&&LIFE.tell('nearly')"],[16.4,"window.LIFE&&LIFE.tell('got')"]]
json.dump([dict(out='out/_f.mp4',cfg=cfg,cam=N,size=[560,630],film=True,fps=30,dur=18.6,do=do,pre=1.5,init='window.LIFE&&(LIFE.quiet=true)',say='out/_say.json')],open('film.json','w')); subprocess.run(['node','s/take.cjs','film.json'],check=True)
S=[s for s in json.load(open('out/_say.json')) if os.path.exists(L+f'voice-real/{s[0]}.mp3')]; print(S); t=0; Q=[]; LN=json.load(open(L+'voice-real/lines.json'))
inp=' '.join(f'-i {L}voice-real/{n}.mp3' for n,_ in S); fl=';'.join(f'[{i+1}:a]adelay={int(t*1000)}:all=1[a{i}]' for i,(n,t) in enumerate(S))+';'+''.join(f'[a{i}]' for i in range(len(S)))+f'amix=inputs={len(S)}:normalize=0,apad[a]'
subprocess.run(f'ffmpeg -v error -y -i out/_f.mp4 {inp} -filter_complex "{fl}" -map 0:v -map "[a]" -shortest -c:v copy -c:a aac -movflags +faststart {OUT}',shell=True,check=True)
