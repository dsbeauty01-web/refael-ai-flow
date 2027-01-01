#!/usr/bin/env python3
"""Lane n48 INTRO: switches the loading intro on (or off) in the real games by ONE key inside each page's "arrive".
   python3 tools/n3d/intro/key.py            switch on (safe to run again; run it after every merge of main)
   python3 tools/n3d/intro/key.py off t-up   switch off for the pages named (all pages when none is named)
Only the "arrive" value of a page json is rewritten; every other character of the file stays as it is, so other lanes' changes in the same one-line file survive.
A page that had no "arrive" key gets the loading room and the entrance only ("bye": false): its ending stays whatever its own lane made it.
Tips that are true for the game: knees = the child must be seen down to the knees; arms = the Wave; move = a camera game with no set framing."""
import json, re, sys, os
LIVE = os.path.join(os.path.dirname(__file__), '../../../public/n3d/live')
PAGES = {   # page: (tips, who or None, page had its own "arrive" key before this job)
 't-wave3': ('arms', None, True), 't-up': ('knees', None, True), 't-energy': ('knees', None, True), 't-magic': ('move', None, True),
 't-freeze': ('knees', None, False), 'rio-up': ('knees', 'rio', False),
 'nn-wave': ('arms', 'nn', False), 'nn-freeze': ('knees', 'nn', False), 'nn-up': ('knees', 'nn', False), 'nn-energy': ('knees', 'nn', False),
}
def span(s):   # (start, end) of the top-level "arrive" member's value, or None
    d = json.JSONDecoder(); m = re.search(r'"arrive"\s*:\s*', s)
    while m:
        depth = 0; instr = False; i = 0
        while i < m.start():   # is this match at depth 1 and outside a string?
            c = s[i]
            if instr:
                if c == '\\': i += 1
                elif c == '"': instr = False
            elif c == '"': instr = True
            elif c in '{[': depth += 1
            elif c in '}]': depth -= 1
            i += 1
        if depth == 1 and not instr:
            _, end = d.raw_decode(s, m.end()); return m.end(), end
        m = re.compile(r'"arrive"\s*:\s*').search(s, m.end())
    return None
off = len(sys.argv) > 1 and sys.argv[1] == 'off'; names = sys.argv[2:] if off and len(sys.argv) > 2 else list(PAGES)
for n in names:
    tips, who, had = PAGES[n]; p = os.path.join(LIVE, n + '.json'); s = open(p).read(); sp = span(s)
    cur = json.loads(s[sp[0]:sp[1]]) if sp else None
    if off:
        if not isinstance(cur, dict) or 'intro' not in cur: print(n, 'already off'); continue
        if had: cur.pop('intro', None); cur.pop('tips', None); new = json.dumps(cur)
        else: new = None
    else:
        new = dict(cur) if isinstance(cur, dict) else {}
        if who and 'who' not in new: new['who'] = who
        new['intro'] = 1; new['tips'] = tips
        if not had and 'bye' not in new: new['bye'] = False
        new = json.dumps(new)
    if sp and new is not None: out = s[:sp[0]] + new + s[sp[1]:]
    elif sp: out = re.sub(r',\s*$', '', s[:sp[0]].rsplit('"arrive"', 1)[0]) + s[sp[1]:] if s[:sp[0]].rsplit('"arrive"', 1)[0].rstrip().endswith(',') else s[:sp[0]].rsplit('"arrive"', 1)[0] + re.sub(r'^\s*,\s*', '', s[sp[1]:])
    else:
        i = s.rstrip().rfind('}'); out = s[:i].rstrip() + ', "arrive": ' + new + s[i:]
    json.loads(out)   # still a page
    if out != s: open(p, 'w').write(out)
    print(n, 'off' if off else 'on', '' if out != s else '(no change)', json.dumps(json.loads(out).get('arrive')))
