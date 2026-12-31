#!/usr/bin/env python3
"""THE WORDS OF WAVE 3 (lane n30, 31 Dec 2026).
   python3 lines.py            writes public/n3d/live/wave3/lines.json and LINES.md
   python3 lines.py put DIR    DIR holds the recordings, named like the lines (today.mp3, wrist.mp3 ...). Each file found is copied, its length and the seconds of its words are written, "silent" goes away. No code change.
   New lines without a recording are SILENT STAND-INS: her mouth moves, the words stand in the bubble, nothing sounds. Lines with "from" are recordings she already has (her live voice, files l_*), used as they are."""
import json, os, re, shutil, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); LIVE = os.path.join(H, '../../../public/n3d/live'); OUT = os.path.join(LIVE, 'wave3')
NEW = [('hi', 'Hi!', 'hello, when the live voice is off (the live voice says "Hi Rafi!" itself)'),
 ('today', "Today we learn the arm wave. It looks so pretty, and it's fun to dance!", 'hello, she waves while she says it'),
 ('parts', 'It has three parts: wrist, elbow, shoulder.', 'hello, each joint moves exactly on its word'),
 ('place', 'Put the phone a few steps away, so I can see you.', 'place'),
 ('wrist', "Let's focus on the wrist. Let me show you.", 'wrist'), ('tog', 'Now together!', 'wrist, elbow, shoulder, all three'),
 ('elbow', 'Now the elbow. Watch!', 'elbow'), ('shoulder', 'And the shoulder. Up to your ear!', 'shoulder'),
 ('all', 'Now all three, one by one.', 'all three'), ('play', "Now let's play! Come stand next to me.", 'the game begins'),
 ('how', 'I send the light. You wave it back!', 'the game, what to do'), ('last', 'Last one. Big, together!', 'the last wave'),
 ('h_hand', 'Start with your hand.', 'help'), ('h_elbow', 'Lift your elbow.', 'help'), ('h_shoulder', 'Lift your shoulder.', 'help'), ('h_arm', 'Show me your arm.', 'help')]
OLD = [('there', 'voice-wave2/l_n_there'), ('here', 'voice-wave2/l_n_here'), ('nobody', 'voice-wave2/l_u_sNobody'), ('try', 'voice-wave2/l_v_try'), ('got', 'voice-wave2/l_c_got'), ('back', 'voice-wave2/l_c_send'),
 ('mine', 'voice-wave2/l_c_mine'), ('f1', 'voice-wave2/l_f_1'), ('f2', 'voice-wave2/l_f_2'), ('f3', 'voice-wave2/l_f_3'), ('f4', 'voice-wave2/l_f_4'), ('f5', 'voice-wave2/l_f_5'), ('end_w', 'voice-wave2/l_v_end'), ('end_t', 'voice-try/l_t_endMany'), ('again', 'voice-wave2/l_s_again')]
SH = {'a': 'D', 'e': 'C', 'i': 'B', 'o': 'E', 'u': 'F', 'y': 'B', 'w': 'F', 'm': 'A', 'b': 'A', 'p': 'A', 'f': 'G', 'v': 'G', 'l': 'H', 't': 'B', 'd': 'B', 's': 'B', 'n': 'B'}
def say(text, d=None):
    """seconds of every word and the shapes of her mouth. Her live voice says about 14 letters a second; a comma .16 s, a point .3 s"""
    W = re.findall(r"[\w']+[^\w']*", text); T = [len(re.sub(r"[^\w']", '', w)) * .062 + .07 for w in W]; G = [.30 if re.search('[.!?]', w) else .22 if ':' in w else .15 if ',' in w else 0 for w in W]; G[-1] = .06
    k = (d / (sum(T) + sum(G) + .05)) if d else 1; t = .05 * k; m, marks = [[0, 'X']], {}
    for w, a, g in zip(W, T, G):
        c = re.sub(r"[^\w']", '', w).lower(); marks.setdefault(c, round(t, 2)); L = [x for x in c if x in SH] or ['e']; s = a * k / len(L)
        for i, x in enumerate(L):
            if m[-1][1] != SH[x]: m.append([round(t + i * s, 2), SH[x]])
        t += a * k
        if g: m.append([round(t, 2), 'X'])
        t += g * k
    return round(d or t, 2), m + [[round(d or t, 2), 'X']], marks
def words(mp3, text, d):
    """word times of a real recording, when a free speech reader is on this machine; else spread over the length"""
    try:
        from faster_whisper import WhisperModel
        seg, _ = WhisperModel('base.en', device='cpu', compute_type='int8').transcribe(mp3, word_timestamps=True); out = {}
        for s in seg:
            for w in s.words: out.setdefault(re.sub(r"[^\w']", '', w.word).lower(), round(w.start, 2))
        return out
    except Exception: return {}
def main():
    os.makedirs(OUT, exist_ok=True); f = os.path.join(OUT, 'lines.json'); was = json.load(open(f)) if os.path.exists(f) else {}; J = {}
    put = sys.argv[2] if len(sys.argv) > 2 and sys.argv[1] == 'put' else None
    for n, t, _ in NEW:
        src = put and os.path.join(put, n + '.mp3')
        if src and os.path.exists(src):
            shutil.copy(src, os.path.join(OUT, n + '.mp3')); d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout); d, m, k = say(t, d); w = src[:-4] + '.json'
            if os.path.exists(w): w = json.load(open(w)); d, k, m = w['d'], w['k'], w['m']   # the seconds of the speech tool itself, from voice-pack.py
            else: k.update(words(src, t, d))
            J[n] = {'t': t, 'd': d, 'm': m, 'k': k, 'file': n + '.mp3'}
        elif was.get(n, {}).get('file') and was[n]['t'] == t: J[n] = was[n]
        else: d, m, k = say(t); J[n] = {'t': t, 'd': d, 'm': m, 'k': k, 'silent': True}
    for n, p in OLD: q = json.load(open(os.path.join(LIVE, os.path.dirname(p), 'lines.json')))[os.path.basename(p)]; J[n] = {'t': q['t'], 'd': q['d'], 'm': q['m'], 'k': {}, 'file': '../' + p + '.mp3'}
    json.dump(J, open(f, 'w'), ensure_ascii=False, separators=(',', ':')); tot = sum(len(t) for _, t, _ in NEW); left = sum(len(t) for n, t, _ in NEW if J[n].get('silent'))
    o = ['# The new lines of WAVE 3', '', ('RECORDED on 31 Dec 2026 (lane n37), 341 ElevenLabs credits: one take of all 16 lines (250.5) and a second one of three lines that were too flat (tog, last, play: 90.5). The counter of the account stood at 277,604 before and 278,238 after (634 more; the speech tool charged this job 341, what the rest is for is not known: other jobs use the same account). Her LIVE voice, made the same way as the l_ files (voice of her live agent, eleven_flash_v2_5, one line a paragraph), so that the game has one voice from the first word to the last. Cut and evened by `voice-pack.py`.' if not left else 'Not all lines have a voice yet. Voice for all of them: her LIVE voice (the one of the l_ files), so that the game has one voice from the first word to the last.'), '', '| File name | Exact words | Characters | Where | State |', '|---|---|---|---|---|']
    o += [f"| {n}.mp3 | {t} | {len(t)} | {w} | {'silent stand-in' if J[n].get('silent') else 'recorded'} |" for n, t, w in NEW] + ['', f'**Total: {len(NEW)} lines, {tot} characters. Still without a voice: {left} characters.**', '', 'Price through the ElevenLabs connector with eleven_flash_v2_5: about half a credit a character, 250 for one take of everything.', '',
      'A new take: cut it with `voice-pack.py BATCH.mp3 BATCH.json FOLDER [line ...]` (or save files under the names above in one folder), then run `python3 tools/n3d/wave3/lines.py put FOLDER`. Lengths and word times are written by the script. No code changes.', '', '## Recordings she already has and that are used here (0 credits)', '', '| Used as | Words | File |', '|---|---|---|'] + [f"| {n} | {J[n]['t']} | {p}.mp3 |" for n, p in OLD]
    open(os.path.join(H, 'LINES.md'), 'w').write('\n'.join(o) + '\n'); print(len(NEW), 'new,', tot, 'characters,', left, 'without a voice;', len(OLD), 'reused')
main()
