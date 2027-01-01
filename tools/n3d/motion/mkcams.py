"""MOTION: the film's camera for the QA, from the fit. python3 mkcams.py WORKDIR CAMS.json char[,char] clip ..
Writes {"char-clip": [distance, height, tilt]} (metres, metres, radians; tilt > 0 looks down), read by qa.cjs (env CAMS). Run after fit.py, before round.sh."""
import sys, json, os, numpy as np
wd, out, chars = sys.argv[1:4]; C = json.load(open(out)) if os.path.exists(out) else {}
for c in chars.split(','):
    for n in sys.argv[4:]:
        f = f'{wd}/{c}/mo/{n}.fit.npz'
        if os.path.exists(f): cam = np.load(f)['cam']; C[f'{c}-{n}'] = [round(float(cam[0]), 4), round(float(cam[1]), 4), round(float(cam[2]), 4)]
json.dump(C, open(out, 'w')); print(out, {k: v for k, v in C.items()})
