#!/usr/bin/env python3
"""n10 "alive" lane, 28 Dec 2026: the page-json keys of this lane, set by a script so they can be set again after a rebase
(the page jsons are one line each; three other lanes edit them too). Only the keys named here are touched; the file keeps its form.
  python3 tools/n3d/alive2/keys.py [step]     step = 1 her, 2 room, 3 friends, 4 effects (default: all)"""
import json, sys, os
STEP = int(sys.argv[1]) if len(sys.argv) > 1 else 4
D = os.path.join(os.path.dirname(__file__), '../../../public/n3d/live')
GAMES = ['t-up', 't-wave', 't-freeze', 't-energy']
DOOR = ['home', 'home-talk']

def after(mods, name, prev):
    """put add-on `name` right after `prev` (once)"""
    if name in mods: return
    mods.insert(mods.index(prev) + 1 if prev in mods else len(mods), name)

for n in DOOR + GAMES:
    p = os.path.join(D, n + '.json'); d = json.load(open(p)); m = d['mods']
    if STEP >= 1:
        d.setdefault('look', {}).update({'talk': 1.5})          # her speaking mouth reads on a phone
        d.setdefault('alive', {}).update({'arrive': 1})                    # she notices the player and waves
    if STEP >= 2:
        after(m, 'room', 'fx'); d.pop('room', None) if isinstance(d.get('room'), dict) else None; d['roomfx'] = {'calm': n in DOOR}
    if STEP >= 3:
        after(m, 'pals', 'room' if 'room' in m else 'fx')
        d['pals'] = {'rabbit': {'px': [.115, 1.03, .39], 'z': 1.25}, 'monster': {'px': [.865, 1.03, .29], 'z': 1.25}} if n in DOOR else {'rabbit': {'at': [-.63, -1.0]}, 'monster': {'at': [.6, -1.05]}}
    if STEP >= 4:
        d['roomfx']['party'] = 1
    open(p, 'w').write(json.dumps(d, ensure_ascii=False) + '\n'); print(n, m)
