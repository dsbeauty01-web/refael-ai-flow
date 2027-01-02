#!/usr/bin/env python3
"""THE WORDS OF JAM 2, twice: R = her recorded voice (fallback), L = the same page words in her LIVE voice, so in a live evening every file sounds like the one who answers.
   python3 voice.py RAW  -> public/n3d/live/jam2/voice.mp3 + voice.json, voicel.mp3 + voicel.json. RAW = folder with new takes: <name>.wav (free local voice) and live.mp3 + live.json {name: [from, to]} (one ElevenLabs take, 12 lines).
   A click at .1 s is the ruler: every browser unpacks an mp3 with another bit of silence in front."""
import json, os, re, subprocess, sys, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); L_ = os.path.join(H, '../../../public/n3d/live/'); SR = 24000; RAW = sys.argv[1]
T = json.load(open(RAW + '/lines.json')); NEW = lambda n: ('raw', n)
V = lambda p, *c: ('file', p, *c)
R = {k: NEW(k) for k in T if k not in ('letsgo', 'stoplive', 'watch')}
R.update({ 'hi2': V('voice-fe/n_back'), 'name': V('voice-door/d_name', 0, 2.06), 'noname': V('voice-fe/n_ok'), 'down': V('voice-fe/n_down'), 'stepback': V('voice-fe/z_back'), 'nobody': V('voice-together/gone'), 'there': V('voice-fe/n_there'), 'here': V('voice-fe/n_here'), 'groove': V('voice-up2/g_jam'),
 'knees': V('voice-iso/i_knees'), 'chest': V('voice-iso/i_ribs'), 'shoulders': V('voice-up2/g_s'), 'head': V('voice-iso/i_head'), 'kneesP': V('voice-up2/g_kP'), 'chestP': V('voice-up2/g_cP'), 'shouldersP': V('voice-try/t_shoulders2'), 'headP': V('voice-try/t_head2'), 'moveP': V('voice-try/t_dance2'),
 'together': V('voice-iso/i_tog'), 'you': V('voice-fe/s_you3'), 'mefirst': V('voice-up2/s_me'), 'next': V('voice-fe/s_next'), 'music': V('voice-fe/z_music'), 'stop': V('voice-fe/z_stop'), 'try': V('voice-up2/g_try'), 'freeze': V('voice-fe/freeze'), 'tryP': V('voice-fe/z_got'), 'tryO': V('voice-fe/z_go'),
 'held': V('voice-fe/z_p3'), 'solid': V('voice-fe/z_p1'), 'still': V('voice-fe/z_calm'), 'like': V('voice-together/like'), 'light': V('wave3/play', 1.06, 2.31), 'whoa': V('voice-together/whoa'), 'same': V('voice-together/same'), 'send': V('voice-together/send'), 'back': V('wave3/back'), 'got': V('voice-together/got'), 'more': V('voice-together/more'), 'big': V('voice-together/big'), 'arm': V('wave3/h_hand'),
 'parts': V('voice-wave2/v_4'), 'finger': V('voice-together/finger'), 'come': V('voice-try/t_come'), 'go': V('voice-up2/s_go') })
LV = {'plan': 'live', 'ready': 'live', 'sway': 'live', 'swayP': 'live', 'like': 'live', 'light': 'live', 'whoa': 'live', 'same': 'live', 'arm': 'live', 'more': 'live', 'rlast': 'live', 'thanks': 'live', 'nudge': 'live', 'whatname': 'live', 'seetop': 'live', 'rgroove': 'live', 'fmove': 'live', 'fz1': 'live', 'fz2': 'live', 'fz3': 'live', 'fw1': 'live', 'rwave': 'live', 'rwave2': 'live', 'againq': 'live', 'okbye': 'live'}
LV.update({ 'seeall': V('voice-wave2/l_n_there'), 'noname': V('voice-wave2/l_s_go'), 'fknees': V('voice-up2/l_kP'), 'fchest': V('voice-up2/l_cP'), 'fshoulders': V('voice-try/l_t_shoulders2'), 'fhead': V('voice-try/l_t_head2'), 'fsway': V('voice-try/l_t_body2'), 'fneutral': V('voice-fe/l_next'), 'fz0': V('voice-fe/l_next'), 'fw0': V('voice-fe/l_next'), 'down': V('voice-fe/l_down'), 'stepback': V('voice-fe/l_z_back'), 'nobody': V('voice-fe/l_sNobody'), 'there': V('voice-wave2/l_n_there'), 'here': V('voice-fe/l_here'), 'groove': V('voice-up2/l_jam'), 'knees': V('voice-iso/l_i_knees'), 'chest': V('voice-iso/l_i_ribs'), 'shoulders': V('voice-up2/l_s'), 'head': V('voice-iso/l_i_head'),
 'kneesP': V('voice-up2/l_kP'), 'chestP': V('voice-up2/l_cP'), 'shouldersP': V('voice-try/l_t_shoulders2'), 'headP': V('voice-try/l_t_head2'), 'moveP': V('voice-try/l_t_dance2'), 'together': V('voice-iso/l_i_tog'), 'you': V('voice-fe/l_you3'), 'mefirst': V('voice-up2/l_me'), 'next': V('voice-fe/l_next'), 'music': V('voice-fe/l_z_music'), 'stop': V('voice-fe/l_z_stop'), 'try': V('voice-fe/l_try'),
 'freeze': V('voice-fe/l_freeze'), 'tryP': V('voice-fe/l_z_got'), 'tryO': V('voice-fe/l_z_go'), 'held': V('voice-fe/l_z_p3'), 'solid': V('voice-fe/l_z_p1'), 'still': V('voice-fe/l_z_calm'), 'send': V('voice-iso/l_i_catch'), 'back': V('voice-wave2/l_c_send'), 'got': V('voice-wave2/l_c_got'), 'big': V('voice-try/l_t_best2'), 'parts': V('voice-wave2/l_v_4'), 'sawwave': V('voice-up2/l_f2'), 'come': V('voice-try/l_t_come'), 'go': V('voice-up2/l_go'), 'onesec': V('voice-fe/l_onesec') })
LT = {'plan': 'Tonight we groove, we freeze, and we pass a wave!', 'ready': 'Ready?', 'sway': 'Rock from side to side!', 'swayP': "You're rocking!", 'like': 'Ooh, I like that one!', 'light': 'Come stand next to me!', 'whoa': "Whoa! You're here!", 'same': "Ha! We're the same!", 'arm': 'Start with your hand!', 'more': "It's getting bigger!", 'rlast': 'Last one, all of us!', 'thanks': 'Thanks for dancing with me!', 'nudge': "Say go when you're ready!", 'whatname': 'You can say your name, or type it!', 'seetop': 'I see your top half. We play right here!', 'rgroove': 'I show it, then you do it!', 'fmove': 'I saw you dancing!', 'fz1': 'You held one freeze!', 'fz2': 'You held two freezes!', 'fz3': 'All three! You froze like ice!', 'fw1': 'You caught my wave!', 'rwave': 'Hand, elbow, shoulder, and across!', 'rwave2': 'I send it to you. Catch it, and send it back!', 'againq': 'Again?', 'okbye': 'Okay! Bye, and come back soon!'}
def dec(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def trim(x, th=.012): i = np.where(np.abs(x) > th)[0]; return x[max(0, i[0] - int(.03*SR)):min(len(x), i[-1] + int(.09*SR))] if len(i) else x
LET = dict(a='D', e='C', i='C', o='E', u='F', w='F', q='F', y='B', m='A', b='A', p='A', f='G', v='G', l='H', r='E')
def mouth(x, t):
    """no timings came with the new takes: the letters are laid over the parts of the sound that are loud, pauses at the punctuation"""
    w = int(.02*SR); e = np.array([np.sqrt(np.mean(x[i:i+w]**2)) for i in range(0, max(1, len(x) - w), w)]); on = e > max(.01, .10 * np.percentile(e, 95)); tt = np.cumsum(on); n = max(1, tt[-1]); ch = [c for c in t.lower() if c.isalpha()]; m = []
    for k, on_ in enumerate(on):
        s = 'X' if not on_ else LET.get(ch[min(len(ch) - 1, int((tt[k] - 1) / n * len(ch)))], 'B')
        if not m or m[-1][1] != s and (k * .02 - m[-1][0] >= .05 or s in 'XA'): m.append([round(k * .02, 2), s])
    return m
def loud(x): w = SR // 20; e = [np.mean(x[i:i+w]**2) for i in range(0, len(x) - w, w)]; e = [q for q in e if q > 1e-4]; return float(np.sqrt(np.mean(e))) if e else .1
J = {}
def lines(d):
    if d not in J: J[d] = json.load(open(L_ + d + '/lines.json'))
    return J[d]
def build(W, out, texts):
    buf = [np.zeros(int(.1*SR)), .9*np.sin(2*np.pi*1000*np.arange(int(.003*SR))/SR), np.zeros(int(.3*SR))]; at = sum(map(len, buf)); O = {}
    for k, s in W.items():
        if s == 'live': a, b, f = CUT[k]; x = trim(LIVE(f)[int(a*SR):int(b*SR)]); t = texts[k]; m = mouth(x, t)
        elif s[0] == 'raw': x = trim(dec(f'{RAW}/{s[1]}.wav')); t = T[s[1]]; m = mouth(x, t)
        else:
            d, n = s[1].rsplit('/', 1); j = lines(d)[n]; f = L_ + s[1] + '.mp3'
            if not os.path.exists(f): f = os.path.normpath(L_ + d + '/' + j['file'])
            x = dec(f); t = j['t']; u, z = (s[2], s[3]) if len(s) > 2 else (0, len(x)/SR); x = x[int(u*SR):int(z*SR)]; m = [[round(max(0, q - u), 2), c] for q, c in j['m'] if u <= q < z]
            if k == 'name': t = 'Ohh, I love that name!'
            if k == 'light' and len(s) > 2: t = 'Come stand next to me.'
        f_ = int(.008*SR); x = x.copy(); x[:f_] *= np.linspace(0, 1, f_); x[-f_:] *= np.linspace(1, 0, f_); x = x * min(.118 / loud(x), .95 / np.abs(x).max()); m.append([round(len(x)/SR - .04, 2), 'X'])
        O[k] = {'t': t, 'd': round(len(x)/SR, 3), 'at': round(at/SR, 4), 'm': m}; buf += [x, np.zeros(int(.2*SR))]; at += len(x) + int(.2*SR)
    y = np.concatenate(buf).astype(np.float32); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '56k', f'{L_}jam2/{out}.mp3'], input=y.tobytes(), check=True); json.dump({'lines': O}, open(f'{L_}jam2/{out}.json', 'w')); print(out, len(O), 'lines', round(len(y)/SR, 1), 's', os.path.getsize(f'{L_}jam2/{out}.mp3'))
_L = {}
def LIVE(f):
    if f not in _L: _L[f] = dec(RAW + '/' + f)
    return _L[f]
CUT = json.load(open(RAW + '/live.json'))
build(R, 'voice', None); build(LV, 'voicel', LT)
