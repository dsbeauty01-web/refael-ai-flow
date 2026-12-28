# [n7 voice] adds the carry-over brain to the four game pages: "brain" LAST in "mods" + the "brain" block at the end. Run in public/n3d/live. Safe to run again.
import json
for c in ['t-up','t-wave','t-freeze','t-energy']:
    p=c+'.json'; s=open(p).read(); j=json.loads(s)
    if 'brain' in j.get('mods', []) and j.get('brain', {}).get('carry'): continue
    mods=json.dumps(j['mods']); assert s.count(mods)==1, c
    s=s.replace(mods, mods[:-1]+', "brain"]')
    t=s.rstrip(); nl=s[len(t):]
    s=t[:-1]+', "brain": {"agentId": "agent_3601maxh8es4es4b83823qwtmhek", "signedUrl": "", "page": "game", "carry": true}}'+nl
    j2=json.loads(s); assert j2['mods'][-1]=='brain' and j2['brain']['carry'] is True
    open(p,'w').write(s)
