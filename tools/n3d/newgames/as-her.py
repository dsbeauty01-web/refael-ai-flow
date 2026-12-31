"""Every old test tool plays today's pages (t-wave3, t-freeze, t-up, t-energy). This makes a copy of the site (live/ copied, the rest links) in which those pages have New Nova as the teacher, so the same tests judge her:
   python3 tools/n3d/newgames/as-her.py /dev/shm/n34/site ; SITE_DIR=/dev/shm/n34/site node tools/n3d/wave3/robots.cjs"""
import json, os, sys, shutil
S = os.path.abspath('public/n3d'); D = sys.argv[1]; shutil.rmtree(D, ignore_errors=True); os.makedirs(D)
for f in os.listdir(S):
    if f != 'live': os.symlink(f'{S}/{f}', f'{D}/{f}')
shutil.copytree(S + '/live', D + '/live')   # a copy: work can go on while a long test runs
for n, names in {'nn-wave': ['t-wave3'], 'nn-freeze': ['t-freeze', 't-freeze3'], 'nn-up': ['t-up'], 'nn-energy': ['t-energy']}.items():
    c = json.load(open(f'{S}/live/{n}.json')); b = json.load(open(f"{S}/live/{c['as']}.json")); m = [x for x in b.get('mods', []) if x not in c.get('mods-', [])] + c.get('mods+', []); o = {**b, **c, 'mods': m}; del o['as']
    for t in names: p = f'{D}/live/{t}.json'; os.remove(p); json.dump(o, open(p, 'w'))
print('ok', D)
