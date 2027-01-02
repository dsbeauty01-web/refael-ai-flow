"""Puts the voice folder of the Robot Battle together: her new lines (voice.py) and the lines she already had (copied, not changed). python3 pack.py -> live/battle/voice/ (lines.json) and live/battle/chat/ (her small answers, three of them about this game)"""
import json, os, shutil
H = os.path.dirname(os.path.abspath(__file__)); L = H + '/../../../public/n3d/live/'; O = L + 'battle/voice/'; C = L + 'battle/chat/'; os.makedirs(C, exist_ok=True); N = json.load(open(O + 'new.json')); R = {k: v for k, v in N.items() if not k.startswith('x_')}
S = {**{k: 'voice-fe/' + k for k in ['n_hi', 'n_hi2', 'n_meet', 'n_back', 'n_down', 'n_there', 'n_here', 'n_stay', 'u_sNobody', 'u_sDark', 'u_sClose', 's_you', 'l_down', 'l_sNobody', 'l_you']}, 'n_ok': 'voice-fe/n_ok', 'k_go': 'voice-live/v_ready', 'bye': 'voice-together/bye', 'l_again': 'voice-wave2/l_r_again', 'l_there': 'voice-wave2/l_n_there'}
def src(p):
    d, n = p.split('/'); j = json.load(open(L + d + '/lines.json'))[n]; f = L + d + '/' + n + '.mp3'
    return (f if os.path.exists(f) else os.path.normpath(L + d + '/' + j['file'])), {k: j[k] for k in ('t', 'd', 'm')}
for k, p in S.items(): f, j = src(p); shutil.copyfile(f, O + k + '.mp3'); R[k] = j
json.dump(R, open(O + 'lines.json', 'w'), separators=(',', ':'))
K = json.load(open(L + 'voice-chat/lines.json'))
for k in list(K): shutil.copyfile(L + 'voice-chat/' + k + '.mp3', C + k + '.mp3')
if 'x_battle' in N:
    for k in ('x_battle', 'k_help', 'k_copy', 'k_help2'): shutil.copyfile(O + 'x_battle.mp3', C + k + '.mp3'); K[k] = N['x_battle']
for k in N:
    if k.startswith('x_'): shutil.copyfile(O + k + '.mp3', C + k + '.mp3'); K[k] = N[k]
json.dump(K, open(C + 'lines.json', 'w'), separators=(',', ':')); print(len(R), 'lines', sum(os.path.getsize(O + f) for f in os.listdir(O)) // 1024, 'KB;', len(K), 'answers')
W = json.load(open(H + '/lines.json')); print('not made yet:', [k for k in W if k not in N])
