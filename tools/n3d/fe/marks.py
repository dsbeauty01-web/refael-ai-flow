#!/usr/bin/env python3
# Every word that carries a move (lines.py, after the |) must have its second in BOTH voices, and every line must exist in both, file and text. Exit 1 when one is missing. python3 marks.py
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); from lines import L, MARK
D = H + '/../../../public/n3d/live/voice-fe/'; O = json.load(open(D + 'lines.json')); bad = []
for n in L:
    for q in (n, 'l_' + n):
        if q not in O or not os.path.exists(D + q + '.mp3'): bad.append(q + ' missing'); continue
        k = O[q].get('k', {}); t = [k.get(m) for m in MARK[n]]
        if None in t: bad.append(f'{q}: no mark for {MARK[n][t.index(None)]}')
        elif t != sorted(t) or t and t[-1] > O[q]['d']: bad.append(f'{q}: marks out of order {k}')
print('FAIL ' + '; '.join(bad) if bad else f'PASS {len(L)} lines in both voices, every mark there'); sys.exit(1 if bad else 0)
