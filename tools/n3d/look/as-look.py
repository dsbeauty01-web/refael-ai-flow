"""The same as tools/n3d/newgames/as-her.py (every old test tool plays today's page names with New Nova as the teacher), for her newest look:
   python3 tools/n3d/look/as-look.py DIR [today|new]   then SITE_DIR=DIR node tools/n3d/wave3/robots.cjs ...   today = as the families see her without the look key"""
import json, os, sys, shutil
S = os.path.abspath('public/n3d'); D = sys.argv[1]; K = sys.argv[2] if len(sys.argv) > 2 else 'new'; shutil.rmtree(D, ignore_errors=True); os.makedirs(D)
for f in os.listdir(S):
    if f != 'live': os.symlink(f'{S}/{f}', f'{D}/{f}')
shutil.copytree(S + '/live', D + '/live'); l = json.load(open(S + '/live/nn-look.json'))
for n, names in {'nn-wave': ['t-wave3'], 'nn-freeze': ['t-freeze', 't-freeze3'], 'nn-up': ['t-up'], 'nn-energy': ['t-energy']}.items():
    c = json.load(open(f'{S}/live/{n}.json')); c.pop('look', None)
    if K == 'new': i = c['mods+'].index(l['after']); c['mods+'][i + 1:i + 1] = l['mods']; c.update(l['keys'])
    b = json.load(open(f"{S}/live/{c['as']}.json")); m = [x for x in b.get('mods', []) if x not in c.get('mods-', [])] + c.get('mods+', []); o = {**b, **c, 'mods': m}; del o['as']
    for t in names: p = f'{D}/live/{t}.json'; os.remove(p); json.dump(o, open(p, 'w'))
l['on'] = K == 'new'; json.dump(l, open(D + '/live/nn-look.json', 'w'))   # the real pages nn-wave ... nn-home of this copy show the same look
print('ok', D, K)
