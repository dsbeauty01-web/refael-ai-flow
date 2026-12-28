import sys; sys.path.insert(0,'/home/claude/refael-ai-flow/tools/n3d')
import glbio, numpy as np, os
for f in sys.argv[1:]:
    j,b=glbio.load(f); W,_=glbio.world_mats(j)
    names={n.get('name'):i for i,n in enumerate(j['nodes'])}
    print(f, os.path.getsize(f), 'nodes', len(j['nodes']), [m['name'] for m in j['materials']], [ (m.get('name'), len(m['primitives']), len(m.get('extras',{}).get('targetNames',[]))) for m in j['meshes']], 'joints', [len(s['joints']) for s in j.get('skins',[])], 'ext', j.get('extensionsUsed'))
    tri=0
    for m in j['meshes']:
        for p in m['primitives']:
            c=j['accessors'][p['indices']]['count']//3; tri+=c; print('   prim', m['name'], j['materials'][p['material']]['name'], 'tris', c, 'verts', j['accessors'][p['attributes']['POSITION']]['count'], [k for k in p['attributes'] if k[0]=='_' or k.startswith('COLOR')])
    print('  tris', tri, 'images', [(i.get('name'), i.get('mimeType')) for i in j.get('images',[])])
    for n in ['Hips','Spine','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','HeadTop_End']:
        if n in names: print('  ',n,np.round(W[names[n]][:3,3],3))
    tn=[m.get('extras',{}).get('targetNames') for m in j['meshes'] if m.get('extras',{}).get('targetNames')]
    if tn and '-t' in os.environ.get('GI',''): print(tn[0])
