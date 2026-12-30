#!/usr/bin/env python3
# The page keys of Freeze and Energy (lane n23) and the shared lines of the voice folder live/voice-fe. Run it again after a merge: python3 tools/n3d/fe/keys.py
import json, os, shutil
L = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/'); up = json.load(open(L + 't-up.json')); V = os.environ.get('VFE', L + 'voice-fe/'); os.makedirs(V, exist_ok=True)
W = json.load(open(V + 'lines.json')) if os.path.exists(V + 'lines.json') else {}
SH = ['n_hi', 'n_hi2', 'n_meet', 'n_back', 'n_ok', 'n_down', 'n_there', 'n_stay', 's_you', 's_you2', 's_you3', 's_tog', 's_next', 's_try', 's_again', 'u_sDark', 'u_sClose', 'u_sNobody', 'l_down', 'l_stay', 'l_you', 'l_you2', 'l_you3', 'l_tog', 'l_next', 'l_try', 'l_again', 'l_sNobody', 'l_onesec']
U2 = json.load(open(L + 'voice-up2/lines.json'))
for n in SH: W[n] = U2[n]; shutil.copy(f'{L}voice-up2/{n}.mp3', V)
for n, d in (('u_sFingerF', 'voice-up'), ('u_sFingerE', 'voice-up'), ('freeze', 'voice')): W[n] = json.load(open(f'{L}{d}/lines.json'))[n]; shutil.copy(f'{L}{d}/{n}.mp3', V)
if 'l_n_here' in W: W['l_here'] = W['l_n_here']; shutil.copy(V + 'l_n_here.mp3', V + 'l_here.mp3')
json.dump(W, open(V + 'lines.json', 'w'))
for c, today, ctoday, how, about, song in (
    ('t-freeze', 'z_today', 'Today, freeze. Watch me!', 'dance while the music plays; when the music stops and FREEZE comes, stand still like a statue until it goes on. Shapes to freeze in: star, strong, one leg, low. One freeze comes early, the last one is long.', 'v_freezeall', {'file': './freeze-song.mp3', 'off': 0, 'len': 32, 'bps': 2}),
    ('t-energy', 'e_today', 'Today, energy. Watch my light!', 'his own movement fills a light. A small move is a small light, a big move is a big light. First only the arms, then a bounce, then everything, then a dance together.', 'v_energyall', {'file': './energy-song.mp3', 'off': 0, 'len': 64 / 2.1, 'bps': 2.1})):
    j = json.load(open(f'{L}{c}.json')); g = 'freeze' if c == 't-freeze' else 'energy'
    j['voice'] = './voice-fe/'; j['motions'] = True; j['song'] = song
    j['say'] = [n for n in W if n not in ('l_onesec',) and (not n.startswith(('z_', 'l_z_', 'freeze', 'l_freeze')) or g == 'freeze') and (not n.startswith(('e_', 'l_e_')) or g == 'energy')]
    j['show'] = [{'mod': g}, {'part': 'done', 'done': True}]
    m = [x for x in j['mods'] if x not in ('extra', 'start')]; m.insert(m.index('listen') + 1, 'start'); j['mods'] = m; j.pop('extra', None)
    j['start'] = {'today': today, 'meet': 'n_meet', 'down': 'n_down', 'wide': 'u_sClose', 'stay': 'u_sClose', 'downText': 'Put the phone down. Step back until I see your knees.', 'stayText': 'only the top half', 'self': 40}
    j['listen'] = up['listen']; j['live'] = {'game': g, 'about': about, 'turn': 's_you', 'long': 4}; j['title'] = 'Nova: ' + g
    j['shotsSplit'] = {'alive': [0, 668, 805], 'ask': [0, 528, 600, 250], 'game': [0, 606, 920, 700], 'dance': [0, 606, 920, 700]}
    b = j['brain']; b.update({k: up['brain'][k] for k in ('noAsk', 'consentBoth') if k in up['brain']}); b.update({'how': how, 'direct': True, 'consent': True, 'consentText': up['brain']['consentText'], 'hello': {'ask': "Hi, I'm Nova! What's your name?", 'known': 'Hi {name}! ' + ctoday, 'named': '{name}! ' + ctoday, 'today': ctoday}})
    if g == 'energy': j['energy'] = {'e0': .22, 'e1': .45, 'fill': 5, 'drain': 14, 'levels': 3, 'script': {}}
    if c == 't-up': j['say'] += [n for n in ('n_here', 'l_here') if n not in j['say']]
    if c == 't-wave': m = j['wave']['more']['./voice-wave2/']; m += [n for n in ('f_1', 'f_2', 'f_3', 'f_4', 'f_5', 'c_got', 'c_mine', 'c_send', 'n_here', 'l_n_here') if n not in m]
    json.dump(j, open(f'{L}{c}.json', 'w'), ensure_ascii=False)
# "Okay, we play right here!" (nobody waits longer than 40 s at the card) for the other two games, and the Wave's short words in the recorded voice
for V2, a, b in (('voice-up2', 'n_here', 'l_here'), ('voice-wave2', 'n_here', 'l_n_here')):
    if 'n_here' in W and 'l_n_here' in W:
        O = json.load(open(f'{L}{V2}/lines.json'))
        for src, dst in (('n_here', a), ('l_n_here', b)): O[dst] = W[src]; shutil.copy(f'{V}{src}.mp3', f'{L}{V2}/{dst}.mp3')
        json.dump(O, open(f'{L}{V2}/lines.json', 'w'))
# Up Groove and Wave: no "new friend" cards over the dance, their music as loud as the other two
for c in ('t-up', 't-wave'):
    j = json.load(open(f'{L}{c}.json')); j['mods'] = [x for x in j['mods'] if x != 'extra']; j.pop('extra', None)
    for k, v in (('song', .75), ('song2', .72)):
        if k in j: j[k]['vol'] = v
    if c == 't-up': j['say'] += [n for n in ('n_here', 'l_here') if n not in j['say']]
    if c == 't-wave': m = j['wave']['more']['./voice-wave2/']; m += [n for n in ('f_1', 'f_2', 'f_3', 'f_4', 'f_5', 'c_got', 'c_mine', 'c_send', 'n_here', 'l_n_here') if n not in m]
    json.dump(j, open(f'{L}{c}.json', 'w'), ensure_ascii=False)
