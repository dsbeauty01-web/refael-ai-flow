"""Puts the voice folder of Boss of the Dance together: her new lines (voice.py) and the lines she already had (copied, not changed). python3 pack.py -> live/boss/voice/ (lines.json) and live/boss/chat/ (her small answers, two of them about this game)"""
import json, os, shutil
H = os.path.dirname(os.path.abspath(__file__)); L = H + '/../../../public/n3d/live/'; O = L + 'boss/voice/'; C = L + 'boss/chat/'; os.makedirs(C, exist_ok=True); N = json.load(open(O + 'new.json')); R = {k: v for k, v in N.items() if k != 'x_boss'}
S = {**{k: 'voice-fe/' + k for k in ['n_hi', 'n_hi2', 'n_meet', 'n_back', 'n_ok', 'n_down', 'n_there', 'n_here', 'n_stay', 'u_sNobody', 'u_sDark', 'u_sClose', 'freeze', 'l_down', 'l_sNobody', 'l_freeze']}, 'still': 'voice-together/still', 'bye': 'voice-together/bye', 'l_arm': 'voice-try/l_t_arm', 'l_arm2': 'voice-try/l_t_arm2', 't_shoulders': 'voice-try/t_shoulders2', 'l_shoulders': 'voice-try/l_t_shoulders2', 't_head': 'voice-try/t_head2', 'l_head': 'voice-try/l_t_head2', 'l_knee': 'voice-try/l_t_knees2', 'l_dance': 'voice-try/l_t_dance2', 'saw': 'voice-wave2/f_2', 'l_saw': 'voice-wave2/l_f_2', 'l_slow': 'voice-wave2/l_r_slow', 'l_again': 'voice-wave2/l_r_again', 'l_there': 'voice-wave2/l_n_there', 'l_go': 'voice-wave2/l_s_go'}
def src(p):
    d, n = p.split('/'); j = json.load(open(L + d + '/lines.json'))[n]; f = L + d + '/' + n + '.mp3'
    return (f if os.path.exists(f) else os.path.normpath(L + d + '/' + j['file'])), {k: j[k] for k in ('t', 'd', 'm')}
for k, p in S.items(): f, j = src(p); shutil.copyfile(f, O + k + '.mp3'); R[k] = j
json.dump(R, open(O + 'lines.json', 'w'), separators=(',', ':'))
K = json.load(open(L + 'voice-chat/lines.json'))
for k in list(K): shutil.copyfile(L + 'voice-chat/' + k + '.mp3', C + k + '.mp3')
if os.path.exists(O + 'x_boss.mp3'): shutil.move(O + 'x_boss.mp3', C + 'x_boss.mp3')
for k in ('x_boss', 'k_help', 'k_copy'):
    if k != 'x_boss': shutil.copyfile(C + 'x_boss.mp3', C + k + '.mp3')
    K[k] = N['x_boss']
json.dump(K, open(C + 'lines.json', 'w'), separators=(',', ':')); print(len(R), 'lines', sum(os.path.getsize(O + f) for f in os.listdir(O)) // 1024, 'KB;', len(K), 'answers')
