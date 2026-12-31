"""python3 judge.py ROUND : the judge's pictures for one round, both characters, the version before (c=*-star-old) and now, under the letters A and B (which is which: out/rN/key.json, never shown to the judge).
(a) every key expression at phone size, front and 3/4, through the real acting; (b) film strips at 60 pictures a second of blink, look change, smile, wow, talk, and the films themselves, also 4 times slower; speech mouths."""
import json, os, sys, subprocess, random
R = sys.argv[1]; W = os.environ.get('W', '/dev/shm/face/'); O = f'{W}out/r{R}/'; os.makedirs(O, exist_ok=True); H = os.path.dirname(os.path.abspath(__file__)); only = sys.argv[2:] or ['nova', 'rio']
HOLD = "LIFE.noBlink=1e9;LIFE.mAt=1e9;LIFE.noAway=1e9;"   # a still shows the feeling: no blink in it and no chance look away (thinking still looks away by itself)
EXP = [('rest', "LIFE.mood('rest')", 2.6), ('warm smile', "LIFE.mood('warm')", 2.6), ('proud', "LIFE.mood('proud')", 2.6), ('listening', "LIFE.mood('listening')", 2.6), ('calm sleepy', "LIFE.mood('sleepy')", 4.5),
       ('big open smile', "LIFE.mood('warm');LIFE.act('joy',3)", 1.0), ('laugh', "LIFE.act(LIFE.W.mood.laugh?'laugh':'joy',3)", 1.0), ('surprised wow', "LIFE.act('surprised',3)", .9), ('thinking', "LIFE.act('thinking',3)", 1.3),
       ('encouraging', "LIFE.act('encouraging',3)", 1.1), ('playful doubt', "LIFE.act('doubt',3)", 1.3), ('nearly', "LIFE.act('nearly',3)", .8), ('oops', "LIFE.act(LIFE.W.mood.oops?'oops':'nearly',3)", .6)]
CUES = [[0, 'X'], [.10, 'B'], [.22, 'C'], [.36, 'A'], [.46, 'D'], [.62, 'B'], [.74, 'E'], [.90, 'F'], [1.02, 'A'], [1.12, 'C'], [1.30, 'X'], [1.62, 'G'], [1.74, 'D'], [1.92, 'H'], [2.04, 'E'], [2.20, 'A'], [2.30, 'C'], [2.48, 'B'], [2.6, 'X']]
FILM = [[.5, "LIFE.blink('asked','full')"], [1.6, "LIFE.look('left',1.0)"], [3.4, "LIFE.act('joy',1.5)"], [6.0, "LIFE.act('surprised',1.3)"], [8.4, f"LIFE.say({{n:'t',d:2.6}},{json.dumps(CUES)})"]]
key = {}
for who in only:
    v = ['old', 'new']; random.Random(f'{R}{who}').shuffle(v); key[who] = {'A': v[0], 'B': v[1]}
    for L, ver in (('A', v[0]), ('B', v[1])):
        cfg = f'{who}-star' + ('-old' if ver == 'old' else ''); jobs = []; tiles = []
        for yaw in (0, 35):
            for i, (n, call, t) in enumerate(EXP):
                f = f'{W}tmp/j{who}{L}{yaw}_{i}.png'; tiles.append(f); jobs.append({'out': f, 'cfg': cfg, 'fresh': i == 0, 'size': [240, 290], 'cam': {'h': .225, 'yaw': yaw, 'y': -.018}, 'do': [[0, HOLD + call]], 'stills': [t], 'fps': 30, 'pre': 1 if i == 0 else 0, 'skip': 3.3 if i > 4 else 0})   # every act starts from a quiet face, in both versions
        # speech mouths and blink kinds as plain shapes
        MO = [('M B P', {'viseme_PP': 1}), ('F V', {'viseme_FF': 1}), ('AA', {'viseme_aa': 1}), ('E', {'viseme_E': 1}), ('O', {'viseme_O': 1}), ('U', {'viseme_U': 1}), ('S', {'viseme_SS': 1}), ('closed eyes', {'eyeBlinkLeft': 1, 'eyeBlinkRight': 1})]
        mt = []
        for i, (n, fa) in enumerate(MO):
            f = f'{W}tmp/j{who}{L}m_{i}.png'; mt.append(f); jobs.append({'out': f, 'cfg': cfg, 'extra': '&life=0', 'fresh': i == 0, 'size': [240, 290], 'cam': {'face': 1, 'h': .21, 'yaw': 0, 'y': -.018}, 'stills': [0], 'face': fa, 'pre': 1 if i == 0 else 0})
        jobs.append({'out': f'{O}{who}_{L}_film.mp4', 'cfg': cfg, 'fresh': True, 'size': [384, 460], 'cam': {'h': .27, 'y': -.02, 'fix': .35}, 'do': FILM, 'film': True, 'fps': 60, 'dur': 11.6, 'pre': 2})
        jf = f'{W}tmp/judge_{who}{L}.json'; json.dump(jobs, open(jf, 'w')); subprocess.run(['node', H + '/take.cjs', jf], check=True)
        lab = ' '.join(f"-label '{n}' {f}" for (n, _, _), f in zip(EXP + EXP, tiles)); subprocess.run(f"montage -background '#241a40' -fill white -pointsize 17 {lab} -tile {len(EXP)}x -geometry +2+2 -quality 92 {O}{who}_{L}_expressions.jpg", shell=True, check=True)
        lab = ' '.join(f"-label '{n}' {f}" for (n, _), f in zip(MO, mt)); subprocess.run(f"montage -background '#241a40' -fill white -pointsize 17 {lab} -tile {len(MO)}x -geometry +2+2 -quality 92 {O}{who}_{L}_mouths.jpg", shell=True, check=True)
        subprocess.run(f"ffmpeg -v error -y -i {O}{who}_{L}_film.mp4 -vf setpts=4*PTS -r 60 -c:v libx264 -crf 20 -preset veryfast -pix_fmt yuv420p {O}{who}_{L}_film_slow4.mp4", shell=True, check=True)
        # strips out of the 60 a second film: blink (every picture), look, smile, wow, talk (every 4th or 6th)
        for nm, t0, n, st in (('blink', .47, 20, 1), ('look', 1.56, 16, 2), ('smile', 3.36, 20, 6), ('wow', 5.96, 20, 4), ('talk', 8.3, 28, 6)):
            fr = ','.join(str(int(t0 * 60) + i * st) for i in range(n)); sel = '+'.join(f'eq(n\\,{x})' for x in fr.split(','))
            subprocess.run(f"ffmpeg -v error -y -i {O}{who}_{L}_film.mp4 -vf \"select='{sel}',crop=300:330:42:60,scale=200:-1,tile={10 if n <= 20 else 14}x{(n + 9) // 10 if n <= 20 else 2}\" -frames:v 1 -q:v 3 {O}{who}_{L}_strip_{nm}.jpg", shell=True, check=True)
json.dump(key, open(O + 'key.json', 'w')); print(key)
