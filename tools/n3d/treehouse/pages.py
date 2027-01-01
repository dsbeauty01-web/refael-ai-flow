#!/usr/bin/env python3
"""The one game (lane n71) in the treehouse: copies of its five page files with the key "treehouse" and links that stay in the treehouse. Run again when the GLUE pages change: python3 pages.py"""
import json, os
L = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/')
for n in ['nova-game', 'g-wave', 'g-freeze', 'g-up', 'g-energy']:
    t = open(f'{L}{n}.json').read(); d = json.loads(t)
    for g in ['g-wave', 'g-freeze', 'g-up', 'g-energy']: t = t.replace(f'"page": "{g}"', f'"page": "{g}-tree"').replace(f'"page":"{g}"', f'"page":"{g}-tree"')
    t = t.replace('"back": "nova-game"', '"back": "nova-game-tree"').replace('play.html?c=nova-game"', 'play.html?c=nova-game-tree"'); d = json.loads(t); d['title'] += ' (treehouse, test)'; d['treehouse'] = 1
    json.dump(d, open(f'{L}{n}-tree.json', 'w')); print(n + '-tree', 'nova-game"' in json.dumps(d))
