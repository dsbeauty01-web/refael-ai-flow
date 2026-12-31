"""Rio stage 1: reads the head, the hands and the talking shapes out of Snow's film rig -> build/snow.pkl (never committed)"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from common import *
import pickle
r=open_snow(); P=r.pose.bones; O=bpy.data.objects
PARTS={'head':'GEO-snow-head','eyes':'GEO-snow-eyes','cor':'GEO-snow_eye_corneas','brows':'GEO-snow-eyebrows','teethT':'GEO-snow-teeth_upper','teethB':'GEO-snow-teeth_lower','gumsT':'GEO-snow-gums_upper','gumsB':'GEO-snow-gums_lower','tongue':'GEO-snow-tongue'}
for l in [x for x in bpy.context.view_layer.layer_collection.children_recursive] if hasattr(bpy.context.view_layer.layer_collection,'children_recursive') else []: l.exclude=False
def lc(l):
    yield l
    for c in l.children: yield from lc(c)
for l in lc(bpy.context.view_layer.layer_collection): l.exclude=False; l.hide_viewport=False; l.collection.hide_viewport=False
for n in list(PARTS.values())+['GEO-snow-body']:
    o=O[n]; o.hide_viewport=False; o.hide_set(False)
    for m in o.modifiers:
        if m.type=='SUBSURF': m.levels=1; m.show_viewport=(n in('GEO-snow-head','GEO-snow-body'))     # level 1: the first points are the old ones, moved to the smooth surface
        if m.type=='MASK': m.show_viewport=False
def loc(n,d): b=P[n]; b.location=b.bone.matrix_local.to_3x3().inverted()@Vector(d)
def both(n,d): loc(n+'.L',d); loc(n+'.R',(-d[0],d[1],d[2]))
def jaw(deg): b=P['Jaw']; b.rotation_mode='XYZ'; b.rotation_euler=(math.radians(deg),0,0)
def reset():
    for b in P: b.matrix_basis=Matrix()
def corner(s,out=0,up=0):
    b=P['ACT-Lips_Corner.'+s]; sg=1 if s=='L' else -1; loc('ACT-Lips_Corner.'+s,(sg*out,0,up))
def corners(out=0,up=0): corner('L',out,up); corner('R',out,up)
def lips(up=0,low=0,fu=0,fl=0): loc('MSTR-Lip_Top',(0,-fu,up)); loc('MSTR-Lip_Bottom',(0,-fl,low))
def lid(s,up=0,low=0):
    P['MSTR-Eyelid_Upper.'+s].location=P['MSTR-Eyelid_Upper.'+s].bone.matrix_local.to_3x3().inverted()@Vector((0,0,up)); loc('MSTR-Eyelid_Lower.'+s,(0,0,low))
def brow(s,i=0,o=0,down=0):
    sg=1 if s=='L' else -1; loc('MSTR-Eyebrow.'+s,(0,0,(i+o)/2)); b=P['MSTR-Eyebrow.'+s]
def cheek(s,u): loc('CheekRaiser.'+s,(0,0,u)); loc('CenterCheekRaiser.'+s,(0,-.002*u/.01,u*.8)); loc('InnerCheekRaiser.'+s,(0,0,u*.5))
def f(*c):
    def g():
        for x in c: x()
    return g
L=lambda fn,*a,**k:(lambda:fn(*a,**k))
SH={'neutral':f(),'jawOpen':f(L(jaw,17)),
 'mouthSmileLeft':f(L(corner,'L',.030,.022),L(cheek,'L',.006)),'mouthSmileRight':f(L(corner,'R',.030,.022),L(cheek,'R',.006)),
 'smileOpen':f(L(corners,.036,.026),L(jaw,9),L(lips,.0045,-.001),L(cheek,'L',.007),L(cheek,'R',.007)),
 'eyeBlinkLeft':f(L(lid,'L',-.030,.004)),'eyeBlinkRight':f(L(lid,'R',-.030,.004)),
 'eyeWideLeft':f(L(lid,'L',.005,-.001)),'eyeWideRight':f(L(lid,'R',.005,-.001)),
 'eyeSquintLeft':f(L(lid,'L',-.005,.006)),'eyeSquintRight':f(L(lid,'R',-.005,.006)),
 'browInnerUp':f(),'browOuterUpLeft':f(),'browOuterUpRight':f(),'browDownLeft':f(),'browDownRight':f(),
 'mouthPucker':f(L(corners,-.020,0),L(lips,.001,-.001,.006,.006)),
 'viseme_PP':f(L(lips,-.0030,.0030,-.002,-.002)),'viseme_FF':f(L(jaw,3),L(lips,.0030,.0045,.001,-.006)),
 'viseme_TH':f(L(jaw,6),L(corners,.004,.002)),'viseme_DD':f(L(jaw,5.5),L(corners,.006,.002)),'viseme_kk':f(L(jaw,7.5),L(corners,.003,0)),
 'viseme_CH':f(L(jaw,4),L(corners,-.010,0),L(lips,.002,-.002,.005,.005)),'viseme_SS':f(L(jaw,3),L(corners,.012,.004),L(lips,.0025,-.002)),'viseme_nn':f(L(jaw,4.5),L(corners,.003,.002)),
 'viseme_RR':f(L(jaw,5),L(corners,-.009,0),L(lips,.001,-.001,.004,.004)),'viseme_aa':f(L(jaw,17),L(corners,.005,.002)),'viseme_E':f(L(jaw,9),L(corners,.014,.005)),
 'viseme_I':f(L(jaw,5.5),L(corners,.018,.006),L(lips,.0015,-.001)),'viseme_O':f(L(jaw,12),L(corners,-.018,0),L(lips,0,0,.006,.006)),'viseme_U':f(L(jaw,5),L(corners,-.024,0),L(lips,0,0,.009,.009))}
def ev(o,n):
    dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg); m=e.to_mesh(); c=np.empty(len(m.vertices)*3); m.vertices.foreach_get('co',c); c=c.reshape(-1,3)[:n]; M=np.array(e.matrix_world); e.to_mesh_clear(); return c@M[:3,:3].T+M[:3,3]
def topo(o,mir=False):
    m=o.data; uv=None
    if m.uv_layers: u=np.empty(len(m.loops)*2); m.uv_layers[0].data.foreach_get('uv',u); uv=u.reshape(-1,2)
    g=[x.name for x in o.vertex_groups]
    return dict(faces=[tuple(p.vertices) for p in m.polygons],uv=uv,mat=[p.material_index for p in m.polygons],w=[[(g[e.group],e.weight) for e in v.groups if e.weight>1e-3] for v in m.vertices])
out={k:{**topo(O[n]),'shapes':{}} for k,n in PARTS.items()}; out['body']={**topo(O['GEO-snow-body']),'shapes':{}}
reset(); r.update_tag(); bpy.context.view_layer.update(); b=O['GEO-snow-body']; out['body']['shapes']['neutral']=ev(b,len(b.data.vertices))
for s,fn in SH.items():
    reset(); fn(); r.update_tag(); bpy.context.view_layer.update()
    for k,n in PARTS.items():
        if k=='cor': continue
        out[k]['shapes'][s]=ev(O[n],len(O[n].data.vertices))
    d=np.linalg.norm(out['head']['shapes'][s]-out['head']['shapes']['neutral'],axis=1); print(s,'max move mm',round(d.max()*1000,1))
h=O['GEO-snow-hair_base']; reset(); r.update_tag(); bpy.context.view_layer.update()
for m in h.modifiers: m.show_viewport=m.type!='SUBSURF'
out['hairbase']={**topo(h),'shapes':{'neutral':ev(h,len(h.data.vertices))}}
out['bones']={b.name:(tuple(b.head_local),tuple(b.tail_local)) for b in r.data.bones if any(q in b.name for q in('Finger','Wrist','Forearm','UpperArm','Eye.','Head','Neck','Jaw'))}
for k in out:
    if k!='bones': u=out[k]['uv']; print(k,len(out[k]['shapes'].get('neutral',[])),len(out[k]['faces']),None if u is None else (u.min(0),u.max(0)),set(out[k]['mat']))
pickle.dump(out,open(W+'/build/snow.pkl','wb'))
