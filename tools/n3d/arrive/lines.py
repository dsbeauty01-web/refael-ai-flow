"""Makes tools/n3d/magic/LINES.md from the one source public/n3d/live/arrive/lines.json: every line of the arrival and the ending, its characters, and what a recording would cost.
python3 tools/n3d/arrive/lines.py"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(os.path.join(H, '../../../public/n3d/live/arrive/lines.json')))
WHO = {'nova': 'Nova (old and New Nova share her voice)', 'rio': 'Rio'}; rows = {'nova': [], 'rio': []}
REC = L.get('rec', {})
def add(who, i, t, how):
    if how.startswith('STAND') and i in REC.get(who, {}) and REC[who][i].get('t') == t: how = 'recorded in the free voice: live/arrive/voice/%s/%s.mp3' % (who, i)
    rows[who].append((i, t, len(t), how))
for i, e in L['lines'].items():
    for who in ('nova', 'rio'):
        for n, p in enumerate(e.get(who) or e['nova']):
            own = who in e; use = p.get('use') if own or who == 'nova' else None
            add(who, i + (str(n + 1) if n else ''), p['t'], 'recorded, reused: live/' + use + '.mp3' if use else 'STAND-IN (silent bubble)')
def expand(t, f):
    if '{part}' in t: return [(p, t.replace('{part}', p)) for p in f['each']]
    if '{n}' in t: a, b = [int(x) for x in f['n'].split(' to ')]; return [(str(n), t.replace('{n}', str(n))) for n in range(a, b + 1)]
    return [('', t)]
for i, f in L['facts'].items():
    for which, pre in (('end', 'b_true_'), ('last', 'a_last_')):
        for k, t in expand(f[which], f):
            for who in ('nova', 'rio'): add(who, pre + i + ('_' + k if k else ''), t, 'STAND-IN (silent bubble)')
o = ['# Every line of the arrival and the ending (MAGIC, lane n40)', '', 'Made by `tools/n3d/arrive/lines.py` from `public/n3d/live/arrive/lines.json`. Do not edit by hand.', '',
     'A stand-in is silent: the words stand in the bubble for the time a voice would need and the mouth moves. To drop a recording in: save it as `public/n3d/live/arrive/voice/<nova|rio>/<id>.mp3`, and in lines.json add it under `"rec": {"<nova|rio>": {"<id>": {"t": the exact words, "d": seconds, "m": mouth cues}}}` (`tools/n3d/arrive/voice_rio.py` does all of it for the free voice of Rio and shows how cues are made).',
     'One credit = one character (ElevenLabs counts characters; the exact price depends on the plan and the model, so only characters are given here). Lines with a number ("I counted 14 lifts") need one recording per number, or a voice that says the number live.', '']
for who in ('nova', 'rio'):
    r = rows[who]; st = [x for x in r if x[3].startswith('STAND')]; fixed = [x for x in st if not any(c.isdigit() for c in x[1])]; num = [x for x in st if any(c.isdigit() for c in x[1])]
    o += ['## ' + WHO[who], '', '- lines in all: %d · already recorded and reused: %d · stand-ins: %d' % (len(r), len(r) - len(st), len(st)),
          '- stand-ins without a number: %d lines, **%d characters**' % (len(fixed), sum(x[2] for x in fixed)), '- stand-ins with a number (every number its own recording): %d lines, %d characters' % (len(num), sum(x[2] for x in num)),
          '- everything: **%d characters**' % sum(x[2] for x in st), '', '| Id | Words | Characters | Sound today |', '|---|---|---|---|']
    seen = set()
    for i, t, n, how in r:
        if any(c.isdigit() for c in t):
            k = i.rsplit('_', 1)[0]
            if k in seen: continue
            seen.add(k); grp = [x for x in r if x[0].rsplit('_', 1)[0] == k and any(c.isdigit() for c in x[1])]; o.append('| %s_<n> | %s (and every number: %d lines) | %d | %s |' % (k, t, len(grp), sum(x[2] for x in grp), how)); continue
        o.append('| %s | %s | %d | %s |' % (i, t, n, how))
    o.append('')
o += ['## Not her voice (plain words on the screen, no recording needed)', '', '- "Still coming. Tap the sparks while we wait!"', '- "Nova can\'t come right now. Ask a grown-up to try again." (Rio pages: "Rio can\'t come right now...")', '- "Tap for sound" · "Again" · "All games" · "For grown-ups" · "Next time: my secret move" · the names of the secret moves: ' + ', '.join(L['moves'].values()), '']
os.makedirs(os.path.join(H, '../magic'), exist_ok=True); open(os.path.join(H, '../magic/LINES.md'), 'w').write('\n'.join(o)); print('\n'.join(x for x in o if x.startswith('- ') or x.startswith('## ')))
