"""Stage 1: read shapes, face poses and weights out of Spring's film rig -> build/parts.pkl (not committed: derived from Spring, CC-BY)"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from common import *
import pickle
r=open_spring(); P=r.pose.bones; O=bpy.data.objects
os.makedirs(W+'/build',exist_ok=True)
PARTS={'head':'GEO-spring_head','eyeL':'GEO_spring_eye.l','eyeR':'GEO_spring_eye.r','lashes':'GEO_spring_eyelashes','brows':'GEO_spring_eyebrows',
 'teethT':'GEO_spring_teeth_top','teethB':'GEO_spring_teeth_bottom','gumsT':'GEO_spring_gums_top','gumsB':'GEO_spring_gums_bottom','corL':'GEO_spring_eye_cornea.l','corR':'GEO_spring_eye_cornea.r'}
STATIC={'arms':'GEO_spring_arms','scarf':'GEO_spring_scarf','hairmain':'GEO_spring_hair_main','braid':'GEO_spring_hair_braided','hairears':'GEO_spring_hair_ears'}
def lc(l):
    yield l
    for c in l.children: yield from lc(c)
for l in lc(bpy.context.view_layer.layer_collection):
    if l.name=='spring.geo.hair_proxy': l.exclude=False; l.hide_viewport=False; l.collection.hide_viewport=False
    if l.name=='spring.geo.hair_particles': l.exclude=True
for n in list(PARTS.values())+list(STATIC.values()):
    o=O[n]; o.hide_viewport=False
    for m in o.modifiers:
        if m.type=='SUBSURF': m.show_viewport=False; m.show_render=False
B1,B2,B3=.0015,.0065,.0055
def wmove(n,d):
    b=P[n]; b.location=b.bone.matrix_local.to_3x3().inverted()@Vector(d)
def both(n,d):
    wmove(n+'_L',d); wmove(n+'_R',(-d[0],d[1],d[2]))
def jaw(deg): P['maxi'].rotation_mode='XYZ'; P['maxi'].rotation_euler=(math.radians(-deg),0,0)
def corner(out=0,up=0,fwd=0): both('mouth_corner',(out,-fwd,up))
def reset():
    for b in P: b.matrix_basis=Matrix()
    for k in('smile lines','cheek lines','cheek up'): P['head_fk'][k]=0.
    # resting face: friendly instead of worried
    both('brow_ctrl_1',(0,0,B1)); both('brow_ctrl_2',(0,0,B2)); both('brow_ctrl_3',(0,0,B3)); corner(.0025,.0025); both('look',(.030,0,0))
    for q in 'LR': P['iris_ctrl_'+q].scale=(1.13,)*3; P['pupil_ctrl_'+q].scale=(1.1,)*3
def lips(up=0,low=0,fup=0,flow=0):
    wmove('mouth_mstr_up',(0,-fup,up)); wmove('mouth_mstr_low',(0,-flow,low))
def hprop(v):
    for k in('smile lines','cheek lines','cheek up'): P['head_fk'][k]=v*(.55 if 'line' in k else 1.)
    r.update_tag()
def lid(s,up=0,low=0):
    wmove('eyelid_up_ctrl_'+s,(0,0,up)); wmove('eyelid_low_ctrl_'+s,(0,0,low))
def brow(s,i=0,m=0,o=0):
    sx=1
    for k,v,b in((1,i,B1),(2,m,B2),(3,o,B3)): wmove(f'brow_ctrl_{k}_{s}',(0,0,v+b))
def f(*c):
    def g():
        for x in c: x()
    return g
L=lambda fn,*a,**k:(lambda:fn(*a,**k))
SH={'neutral':f(),
 'jawOpen':f(L(jaw,14)),
 'mouthSmileLeft':f(L(wmove,'mouth_corner_L',(.0145,0,.0145))),'mouthSmileRight':f(L(wmove,'mouth_corner_R',(-.0145,0,.0145))),
 'smileOpen':f(L(corner,.0200,.0225),L(jaw,8.0),L(lips,-.0016,-.0015),L(hprop,.75),L(lid,'L',.002,.002),L(lid,'R',.002,.002),L(both,'cheek_ctrl',(0,-.001,.004))),
 'eyeBlinkLeft':f(L(lid,'L',-.05,.004)),'eyeBlinkRight':f(L(lid,'R',-.05,.004)),
 'eyeWideLeft':f(L(lid,'L',.006,-.001)),'eyeWideRight':f(L(lid,'R',.006,-.001)),
 'eyeSquintLeft':f(L(lid,'L',-.006,.007)),'eyeSquintRight':f(L(lid,'R',-.006,.007)),
 'browInnerUp':f(L(brow,'L',.013,.006),L(brow,'R',.013,.006)),
 'browOuterUpLeft':f(L(brow,'L',.006,.013,.012)),'browOuterUpRight':f(L(brow,'R',.006,.013,.012)),
 'browDownLeft':f(L(brow,'L',-.010,-.007,-.002)),'browDownRight':f(L(brow,'R',-.010,-.007,-.002)),
 'mouthPucker':f(L(corner,-.013,0,.010)),
 'viseme_PP':f(L(lips,-.0012,.0022)),'viseme_FF':f(L(jaw,2),L(lips,.0015,.0035,0,-.004)),
 'viseme_TH':f(L(jaw,5),L(corner,.003,.002)),'viseme_DD':f(L(jaw,4.5),L(corner,.004,.002)),'viseme_kk':f(L(jaw,6),L(corner,.002,.001)),
 'viseme_CH':f(L(jaw,3),L(corner,-.006,.001,.006)),'viseme_SS':f(L(jaw,2.2),L(corner,.007,.003)),'viseme_nn':f(L(jaw,3.5),L(corner,.002,.002)),
 'viseme_RR':f(L(jaw,4),L(corner,-.005,.001,.005)),'viseme_aa':f(L(jaw,14),L(corner,.003,.002)),'viseme_E':f(L(jaw,7),L(corner,.008,.004)),
 'viseme_I':f(L(jaw,4),L(corner,.0105,.005)),'viseme_O':f(L(jaw,10),L(corner,-.010,0,.007)),'viseme_U':f(L(jaw,4),L(corner,-.0135,0,.010)),
}
def ev(o):
    dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg); m=e.to_mesh()
    c=np.empty(len(m.vertices)*3); m.vertices.foreach_get('co',c); c=c.reshape(-1,3)
    M=np.array(e.matrix_world); c=c@M[:3,:3].T+M[:3,3]; e.to_mesh_clear(); return c
def topo(o):
    m=o.data; uv=None
    if m.uv_layers:
        u=np.empty(len(m.loops)*2); m.uv_layers[0].data.foreach_get('uv',u); uv=u.reshape(-1,2)
    g=[x.name for x in o.vertex_groups]
    return dict(faces=[tuple(p.vertices) for p in m.polygons],uv=uv,mat=[p.material_index for p in m.polygons],mats=[x.name if x else None for x in m.materials],
      w=[[(g[e.group],e.weight) for e in v.groups if e.weight>1e-3] for v in m.vertices])
out={}
reset(); bpy.context.view_layer.update()
for k,n in {**PARTS,**STATIC}.items(): out[k]=topo(O[n]); out[k]['shapes']={}
for k,n in STATIC.items():
    o=O[n]
    out[k]['shapes']['neutral']=ev(o); print(k,len(out[k]['shapes']['neutral']),len(o.data.vertices))
for s,fn in SH.items():
    reset(); fn(); r.update_tag(); bpy.context.view_layer.update()
    for k,n in PARTS.items():
        c=ev(O[n]); assert len(c)==len(O[n].data.vertices),k
        out[k]['shapes'][s]=c
    d=np.linalg.norm(out['head']['shapes'][s]-out['head']['shapes']['neutral'],axis=1); print(s,'max move mm',round(d.max()*1000,1))
out['bones']={b.name:(tuple(b.head_local),tuple(b.tail_local)) for b in r.data.bones if any(q in b.name for q in('fing','hand_def','forearm','arm_def','eye','head_def','neck'))}
pickle.dump(out,open(W+'/build/parts.pkl','wb'))
