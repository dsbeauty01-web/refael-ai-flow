# the page keys of the cues lane (the page files are one long line each: after a merge conflict take the other side and run this again): python3 tools/n3d/cues/keys.py
import json, os; L = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/n3d/live/')
for c in ('t-up', 't-wave', 't-freeze', 't-energy'):
    t = open(L + c + '.json').read()
    if 'try' not in json.loads(t)['mods']: assert t.count('"live", "log"') == 1, c; t = t.replace('"live", "log"', '"try", "live", "log"'); json.loads(t); open(L + c + '.json', 'w').write(t); print('set', c)
