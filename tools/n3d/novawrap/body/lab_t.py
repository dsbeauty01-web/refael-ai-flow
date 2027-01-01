"""NOVA-WRAP body (run B): the statue turned to face her way (+z), names for its points by colour and height (lab.py).  python3 lab_t.py WORKDIR  (reads WORKDIR/tb.npz, writes WORKDIR/tl.npz)"""
import numpy as np, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lab import *
T = sys.argv[1]; Z = np.load(T + '/tb.npz'); V = Z['V'] @ np.array([[0, 0, -1.], [0, 1, 0], [1, 0, 0]]).T; y = V[:, 1]
L = smooth(classify(Z['C'], (y - y.min()) / (y.max() - y.min())), Z['F'])
print([(NAMES[i], int((L == i).sum())) for i in range(8)]); np.savez(T + '/tl.npz', V=V, L=L)
