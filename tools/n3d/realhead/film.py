"""Moving pictures from the real page: python3 film.py CFG OUTDIR : 10 s of acting and talking (close), 5 s of dance (whole body), each with a sheet of stills."""
import json, subprocess, sys, os
W = os.environ.get('W', '/dev/shm/w/'); T = W+'tmp/'; cfg, O = sys.argv[1], sys.argv[2].rstrip('/')+'/'; A = dict(port=int(os.environ.get('PORT', 8978)), extra='&px=3&bot=1&voice=off&hair=0', cfg=cfg)
acts = [[.3, "LIFE.blink('t','full')"], [1.0, "LIFE.look('handL',.8)"], [2.0, "LIFE.look('away',.7)"], [3.0, "LIFE.look('eyes',2);LIFE.act('joy',1.6)"], [4.9, "LIFE.blink('t','double')"], [5.2, "LIFE.act('laugh',1.2)"], [6.6, "REAL.api.do('talk')"]]
J = [dict(out=O+cfg+'_act.mp4', film=True, fps=30, every=2, slow=1, dur=10, size=[480, 560], cam=dict(h=.42, y=-.0, fix=.05), do=acts, **A), dict(out=O+cfg+'_dance.mp4', film=True, fps=30, every=2, slow=1, dur=5, size=[384, 692], cam=dict(h=1.95, y=-.80, room=1, fov=24, fix=.1), do=[[0, "REAL.api.do('dance')"]], fresh=True, pre=2, **A)]
json.dump(J, open(T+'f.json', 'w')); subprocess.run(['node', os.path.dirname(os.path.abspath(__file__))+'/shot.cjs', T+'f.json'])
for j in J: f = j['out']; a = 'act' in f; subprocess.run(f"ffmpeg -v error -y -i {f} -vf \"fps={'2.4' if a else '2.4'},scale={240 if a else 200}:-1,tile={'8x3' if a else '6x2'}\" -frames:v 1 -q:v 3 {f[:-4]}.jpg", shell=True)
