# Her LIVE voice as page files for the teaching lines (lane n20, 30 Dec 2026). Voice 5M9SaChLWlWweuNDT6ax, eleven_flash_v2_5, 896 credits for 5 batches (one line a paragraph).
# The speech tool gives every word its second; this file cuts the batches into lines, puts the marked words where the moves need them, draws the mouth from the letters, and writes l_*.mp3 + lines.json.
#   python3 live-pack.py <folder with <id>.mp3 + <id>.json (prompt, words)> <public/n3d/live>
import sys, json, glob, os, re, subprocess, numpy as np, soundfile as sf
SRC, LIVE = sys.argv[1:3]; SR = 24000
# text in the batch -> [(folder, name, text on the screen, marks {name: word}, {gap before word: seconds}, even gap between counted words)]
W, U = 'voice-wave2', 'voice-up2'
def w(n, t=None, k=None, g=None, ev=0): return (W, n, t, k or {}, g or {}, ev)
def u(n, t=None, k=None, g=None, ev=0): return (U, n, t, k or {}, g or {}, ev)
MAP = {
 "Today, the arm wave. Watch me!": [w('l_v_today', k={'watch': 'watch'})], "It travels through your arm, like water. One part at a time.": [w('l_v_water', "It travels through your arm like water. One part at a time.", {'travels': 'travels', 'water': 'water', 'one': 'one'}, {'one': .35})],
 "Put the phone down. Step back until I see your arms.": [w('l_n_down')], "Try one with me!": [w('l_v_try')], "There you are!": [w('l_n_there')], "That's the wave! Now, which arm?": [w('l_v_that')], "Good! Now, which arm?": [w('l_v_good')],
 "Up... up... up!": [w('l_v_up', None, {'w1': 0, 'w2': 1, 'w3': 2}, None, 1.15)], "Lift... lift... lift!": [w('l_v_lift', None, {'w1': 0, 'w2': 1, 'w3': 2}, None, 1.15)],
 "Me first, then you.": [w('l_s_me'), u('l_me')], "Which arm?": [w('l_v_which')], "Just the wrist. Three times.": [w('l_v_1', None, {'three': 'three'}, {'three': .2})], "Your turn!": [w('l_s_you'), u('l_you')], "Yes, that's it!": [w('l_v_1P')],
 "Now just the elbow. Like lifting a heavy bucket.": [w('l_v_2', None, {'elbow': 'elbow', 'lifting': 'lifting', 'bucket': 'bucket'}, {'like': .25})], "You lift it!": [w('l_v_you2')], "Wow, heavy bucket!": [w('l_v_2P')],
 "Just the shoulder. Up to your ear.": [w('l_v_3', None, {'shoulder': 'shoulder', 'ear': 'ear'}, {'up': .25})], "Now you!": [w('l_s_you3'), u('l_you3')], "You got all three!": [w('l_v_3P')], "And that's the shoulder.": [w('l_v_3P0')],
 "Now all in one. Wrist, elbow, shoulder.": [w('l_v_4', "Now all in one. Wrist... elbow... shoulder.", {'wrist': 'wrist', 'elbow': 'elbow', 'shoulder': 'shoulder'}, {'wrist': .35, 'elbow': .45, 'shoulder': .45})], "Go!": [w('l_s_go'), u('l_go')], "Other arm!": [w('l_v_other')], "Hand to hand!": [w('l_v_5')], "You!": [w('l_s_you2'), u('l_you2')],
 "Catch my wave, and send it back!": [w('l_v_6', "Catch my wave... and send it back!", {'catch': 'catch', 'wave': 'wave', 'send': 'send', 'back': 'back'}, {'and': .25})], "You made a wave!": [w('l_v_end')], "That was the arm wave. Thanks for trying it with me!": [w('l_v_end0', g={'thanks': .25})],
 "Let's do it together!": [w('l_s_tog'), u('l_tog')], "Next one!": [w('l_s_next'), u('l_next')], "Let's try the next one.": [w('l_s_try'), u('l_try2')], "Again, or a new game?": [w('l_s_again'), u('l_again')], "Once more, from the start!": [w('l_r_again')], "Slower this time.": [w('l_r_slow')],
 "Just like that!": [w('l_f_3'), u('l_f3')], "Ha! You did it!": [w('l_f_4'), u('l_f4')], "That one counts!": [w('l_f_5'), u('l_f5')], "I caught it!": [w('l_c_got')], "My turn!": [w('l_c_mine')], "Send it back!": [w('l_c_send')],
 "Want the music now?": [w('l_w_music')], "There it is!": [w('l_f_1'), u('l_f1')], "I saw that one!": [w('l_f_2'), u('l_f2')], "Ooh, you're close! Let's do the small wave. Elbow by your side, hand up.": [w('l_wd_desk', g={'lets': .2, 'elbow': .2})], "Lift one arm, or say left, or right.": [w('l_r_pick2')], "Elbow by your side, hand up.": [w('l_wd_arm')], "One sec!": [w('l_onesec'), u('l_onesec')],
 "Just the knees. Bend, and up!": [u('l_k', "Just the knees. Bend... and up!", {'bend': 'bend', 'up': 'up'}, {'bend': .3, 'and': .75})], "Now the hips. Like a push from the floor.": [u('l_h', None, {'push': 'push'}, {'like': .3})], "Just the chest. Like a big breath in.": [u('l_c', None, {'breath': 'breath'}, {'like': .25})],
 "Shoulders to your ears.": [u('l_s', None, {'to': 'to', 'ears': 'ears'})], "Last one, the head. A little chin up.": [u('l_d', None, {'chin': 'chin', 'up': 'up'}, {'a': .3})], "There's the bounce!": [u('l_kP')], "Hips are awake!": [u('l_hP')], "Big chest!": [u('l_cP')], "Up on the click!": [u('l_click')], "Pick two!": [u('l_two')], "Any two you like. Just say them!": [u('l_two2', g={'just': .2})],
 "Now all of it. From the knees, to the head!": [u('l_all', None, {'knees': 'knees', 'head': 'head'}, {'from': .2, 'to': .35})], "Music! Groove with me!": [u('l_jam')], "Yes, like that!": [u('l_j1')], "Keep it going!": [u('l_j2')], "You kept the beat!": [u('l_end')], "That was the up groove. Thanks for dancing with me!": [u('l_end0', g={'thanks': .25})],
 "I can see your top half. Let's play with your chest, shoulders, and head!": [u('l_sTop', g={'lets': .2})], "Put the phone down, and step back until I see your knees.": [u('l_down', "Put the phone down and step back until I see your knees.")], "Staying close? Then we use chest, shoulders, head.": [u('l_stay', g={'then': .2})], "I can't see you. Step into the picture!": [u('l_sNobody', g={'step': .2}), w('l_u_sNobody', g={'step': .2})] }
NM = {'Knees': 'k', 'Hips': 'h', 'Chest': 'c', 'Shoulders': 's', 'head': 'd', 'knees': 'k', 'hips': 'h', 'chest': 'c', 'shoulders': 's'}
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()); LET = dict(a='D', e='C', i='C', o='E', u='F', w='F', q='F', y='B', m='A', b='A', p='A', f='G', v='G', l='H', r='E')
OUT = {f: json.load(open(f'{LIVE}/{f}/lines.json')) for f in (W, U)}; seen = set()
for jf in sorted(glob.glob(SRC + '/*.json')):
    J = json.load(open(jf)); P = re.sub(r'<break[^>]*>', '\n\n', J['prompt']); lines = [' '.join(x.split()) for x in re.split(r'\n\s*\n', P) if x.strip()]; ws = [x for x in J['words'] if x['type'] == 'word' and norm(x['text']) and not re.search(r'break|time=|/>', x['text'])]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', jf[:-5] + '.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout; A = np.frombuffer(raw, np.float32).astype(np.float64); env = np.convolve(np.abs(A), np.ones(240) / 240, 'same'); i = 0
    low = lambda a, b: (lambda p, q: p + int(np.argmin(env[p:q])) if q > p else p)(int(max(0, a) * SR), int(min(len(A) / SR, b) * SR))
    for t in lines:
        n = len(t.split()); q = ws[i:i + n]; assert norm(''.join(x['text'] for x in q)) == norm(t), (t, [x['text'] for x in q]); prev, nxt = ws[i - 1] if i else None, ws[i + n] if i + n < len(ws) else None; i += n
        todo = MAP.get(t); m = re.match(r'(\w+) and (\w+)!$', t)
        if not todo and m: todo = [u('l_' + NM[m[1]] + NM[m[2]])]
        assert todo, t; seen.add(t)
        for F, name, text, marks, gaps, ev in todo:
            cut = [low(prev['end'] - .03, q[0]['start'] + .03) if prev else 0] + [low(max(a['end'] - .04, (a['start'] + a['end']) / 2), min(b['start'] + .04, (b['start'] + b['end']) / 2)) for a, b in zip(q, q[1:])] + [low(q[-1]['end'] - .03, nxt['start'] + .03) if nxt else len(A)]
            o, pos, at = [], 0, []
            for k, x in enumerate(q):
                p = A[cut[k]:cut[k + 1]].copy(); h = min(int(.006 * SR), len(p) // 3); p[:h] *= np.linspace(0, 1, h); p[-h:] *= np.linspace(1, 0, h); on = x['start'] - cut[k] / SR
                e = env[cut[k]:cut[k + 1]]; v = int(np.argmax(e > .5 * e.max())) / SR   # the vowel: where the word is heard
                pad = max(0, (at[0][1] + k * ev) - pos / SR - v) if ev and k else gaps.get(norm(x['text']), 0) if k else 0
                z = np.zeros(int(pad * SR)); o += [z, p]; pos += len(z); at.append((max(0, pos / SR + on), pos / SR + v, (x['end'] - x['start']), x['text'])); pos += len(p)
            a = np.concatenate(o); first = max(0, int(np.argmax(np.abs(a) > .015)) - int(.02 * SR)); a = a[first:]; d0 = first / SR; ee = np.convolve(np.abs(a), np.ones(480) / 480, 'same'); a = a[:int(np.flatnonzero(ee > .010)[-1]) + int(.05 * SR)]; r = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)); a = np.tanh(a * .17 / r * 1.05) / 1.05; a = np.concatenate([a, np.zeros(int(.09 * SR))])
            cues = [[0, 'X']]
            for (s, v, d, tx) in at:
                L = [c for c in tx.lower() if c.isalpha()]
                for j, c in enumerate(L):
                    s_ = LET.get(c, 'B'); y = round(max(0, s - d0 + d * j / len(L)), 2)
                    if cues[-1][1] != s_ and (y - cues[-1][0] >= .04 or s_ == 'A'): cues.append([y, s_])
                cues.append([round(s - d0 + d, 2), 'X'])
            cues = [c for j, c in enumerate(cues) if j + 1 == len(cues) or cues[j + 1][0] - c[0] > .015]
            K = {k: round((at[x] if isinstance(x, int) else next(z for z in at if norm(z[3]) == x))[1] - d0, 3) for k, x in marks.items()}
            L = dict(t=text or t, d=round(len(a) / SR, 2), m=cues); K and L.update(k=K); OUT[F][name] = L
            sf.write('/dev/shm/tmp/p.wav', a, SR); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '/dev/shm/tmp/p.wav', '-ac', '1', '-b:a', '72k', f'{LIVE}/{F}/{name}.mp3'], check=True); print(F[-5:], name, L['d'], K, L['t'][:50])
for f, o in OUT.items(): json.dump(o, open(f'{LIVE}/{f}/lines.json', 'w'))
