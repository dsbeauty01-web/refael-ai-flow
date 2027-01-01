# the play of a film as text (for a judge who cannot hear): python3 timeline.py <frames dir> > play.txt    her lines with their words, the music, every game sound
import json, sys, os
D = sys.argv[1]; R = json.load(open(D + '/r.json')); H = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(H + '/../../../public/n3d/live/voice-cool/lines.json')); T0 = R['from']; out = []; last = {}
NAME = dict(ck_boom='BOOM (deep drum)', ck_snare='snare crack', ck_tick='tick', ck_tss='soft breath (tss)', ck_servo='robot servo whirr', ck_beep='two-tone beep', ck_down='power-down slide', ck_ding='bright ding', ck_whoosh='whoosh', win='win chime', fin='end chime', tick='tick')
for t, kind, n, v in sorted(R['snd'], key=lambda e: e[0]):
    s = t - T0
    if kind == 'say': out.append((s, f'NOVA SAYS: "{L[n]["t"]}"' if n in L else f'NOVA SAYS line {n}'))
    elif kind == 'play': out.append((s, 'MUSIC ON'))
    elif kind == 'halt': out.append((s, 'music off'))
    elif kind == 'snd':
        if n in last and s - last[n][0] < 1.2 and n == 'ck_servo': last[n][1] += 1; last[n][0] = s; continue
        out.append((s, 'sound: ' + NAME.get(n, n))); last[n] = [s, 1]
seen = set()
for s, x in out:
    k = (round(s, 1), x)
    if k in seen: continue
    seen.add(k); print(f'{s:6.1f} s  {x}')
