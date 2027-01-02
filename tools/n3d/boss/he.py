#!/usr/bin/env python3
"""His words for the film, with a free local voice (Kokoro): he.py SAY.json OUTDIR   K = folder with k.onnx and voices.bin"""
import sys, json, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = os.environ.get('K', '/dev/shm/v/'); k = Kokoro(K + 'k.onnx', K + 'voices.bin'); os.makedirs(sys.argv[2], exist_ok=True)
for w in json.load(open(sys.argv[1])):
    t = w[2]
    if t[0] in '>#': continue
    a, sr = k.create(t[0].upper() + t[1:] + ('?' if t.split()[0] in ('can', 'do', 'what', 'how', 'are') else '!'), voice='am_puck', speed=1.05, lang='en-us'); sf.write(os.path.join(sys.argv[2], t.replace(' ', '_') + '.wav'), a/np.abs(a).max()*.6, sr)
