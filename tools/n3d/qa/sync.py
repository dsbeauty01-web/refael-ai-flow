#!/usr/bin/env python3
"""Is the sound of a film in time with its picture? For a film made with SYNC=1 box.cjs play: finds the white screens and the 3 kHz tones and prints how far apart they begin. python3 sync.py film.mp4 (needs numpy, ffmpeg)"""
import subprocess, sys, numpy as np
f = sys.argv[1]; sr = 16000
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(float) / 32768
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', 'fps=20,scale=16:32', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout, np.uint8).reshape(-1, 512).mean(1)
n = sr // 20; k = len(a) // n; w = np.hanning(n); fr = np.fft.rfftfreq(n, 1 / sr); S = np.abs(np.fft.rfft(a[:k * n].reshape(k, n) * w, axis=1)); tone = S[:, np.abs(fr - 3000) < 41].sum(1) / (S.sum(1) + 1e-6) * (S[:, np.abs(fr - 3000) < 41].max(1) > 20)
on = lambda x: [i / 20 for i in range(1, len(x)) if x[i] and not x[i - 1] and all(x[i:i + 4])]
A, V = on(tone > .35), on(v > 225); print('tones', A, 'white', V, 'sound minus picture', [round(x - min(V, key=lambda y: abs(y - x)), 2) for x in A] if V else 'no white screen')
