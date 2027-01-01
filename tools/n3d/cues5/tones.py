#!/usr/bin/env python3
"""n53: the cue sounds of a film, rebuilt from the cue log of mods/scues.js (in a film the page itself is silent).  python3 tones.py log.json out.wav seconds
tone = the note that rises with how close he is (330 to 660 Hz) . nearly = a soft tick (784 Hz) . hit = one, two or three rising notes (ok, good, perfect)."""
import json, sys, wave, math, struct
log, out, sec = json.load(open(sys.argv[1])), sys.argv[2], float(sys.argv[3]); SR = 22050; n = int(sec * SR) + SR; buf = [0.0] * n
def note(t, f, d, g):
    i0 = int(t * SR)
    for i in range(int((d + .09) * SR)):
        if 0 <= i0 + i < n:
            x = i / SR; env = min(1, x / .012) * math.exp(-max(0, x - d) / .03); buf[i0 + i] += g * env * math.sin(2 * math.pi * f * x)
t0 = log[0][0] if log else 0
for t, k, v in log:
    if k == 'tone': note(t, float(v), .07, .22)
    elif k == 'nearly': note(t, 784, .06, .25)
    elif k == 'hit':
        for i, f in enumerate([660, 880, 1320][: {'ok': 1, 'good': 2, 'perfect': 3}.get(v, 1)]): note(t + i * .08, f, .1, .35)
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, x)) * 32000)) for x in buf)); w.close()
