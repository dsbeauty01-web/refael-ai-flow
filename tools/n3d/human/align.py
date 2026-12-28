# Word timings of recorded lines, for the viseme add-on live/mods/human.js. 28 Dec 2026, lane n11. Free and local: faster-whisper base.en (MIT), no service.
# usage: python3 align.py <voice dir with lines.json and mp3> <out.json> name...      (pip install faster-whisper; ffmpeg)
# The model gives a start and an end for every word. They are estimates, so two things make them better:
#   - the words are the line's own text (the model's own spelling and anything it adds at the end are dropped);
#   - the line's mouth cues in lines.json come from the sound itself: a word that starts or ends with p, b or m is moved onto the nearest closed-lips cue ("A").
import sys, json, os, re, subprocess, numpy as np
sys.path.insert(0, os.environ.get('FW_DIR', '/dev/shm/fw'))
from faster_whisper import WhisperModel
vd, out, names = sys.argv[1], sys.argv[2], sys.argv[3:]
L = json.load(open(os.path.join(vd, 'lines.json'))); m = WhisperModel('base.en', device='cpu', compute_type='int8', download_root=os.environ.get('FW_DIR', '/dev/shm/fw') + '/models')
R = {'_about': "Word timings of recorded lines of live/voice-up, estimated with a free local speech model (faster-whisper base.en) and tightened with the lines' own mouth cues. Made by tools/n3d/human/align.py. The live voice sends exact letter timings instead."}
for n in names:
    pcm = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(vd, n + '.mp3'), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, dtype=np.float32)
    segs, info = m.transcribe(pcm, word_timestamps=True, beam_size=5, initial_prompt=L[n]['t'], language='en')
    heard = [[w.word.strip(), float(w.start), float(w.end)] for s in segs for w in s.words]; words = L[n]['t'].split(); d = L[n]['d']
    assert len(heard) >= len(words), (n, 'the model heard fewer words than the line has', heard)
    cues = L[n]['m']; closed = [c[0] for c in cues if c[1] == 'A']; quiet = [c[0] for c in cues if c[1] == 'X' and c[0] > .2]; W = []
    for i, wd in enumerate(words):
        a, b = heard[i][1], heard[i][2]; nxt = heard[i + 1][1] if i + 1 < len(words) else d; k = len([c for c in wd if c.isalpha()])
        q = [x for x in quiet if a + .1 < x <= min(nxt, a + .55)]      # the phrase ends here: the cue file knows when the mouth shut
        e = nxt if nxt - b < .12 else min(nxt, max(b, a + .05 * k + .04, q[0] if q else 0)); W.append([wd, a, e])
    for i, (wd, a, e) in enumerate(W):
        w = re.sub(r"[^a-z']", '', wd.lower())
        if w[:1] in ('p', 'b', 'm'):                       # lips shut at the start of the word
            c = [x for x in closed if abs(x - a) < .16 and x < e - .06]
            if c:
                t = min(c, key=lambda x: abs(x - a)); W[i][1] = t
                if i and W[i - 1][2] > t - .001 or i and abs(W[i - 1][2] - a) < .02: W[i - 1][2] = t
        if w[-1:] in ('p', 'b', 'm') or w.endswith("'m") or w in ('come', 'some', 'time', 'home'):   # lips shut at the end of the word
            c = [x for x in closed if W[i][1] + .04 < x < e + .2]
            if c:
                t = min(c, key=lambda x: abs(x - e)) + .09; W[i][2] = min(t, W[i + 1][1] if i + 1 < len(W) else d)
    for i in range(len(W) - 1):
        W[i][2] = min(W[i][2], W[i + 1][1]); W[i][2] = max(W[i][2], W[i][1] + .05)
    R[n] = {'t': L[n]['t'], 'd': d, 'w': [[w, round(a, 3), round(e, 3)] for w, a, e in W]}; print(n, R[n]['w'])
json.dump(R, open(out, 'w'), indent=1)
