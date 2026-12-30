"""Last stage for both friends (WHO=rio or bobo): joins the pieces, makes them light, builds the clean skeleton (same bone names as Nova) and writes rio.blend + rio_raw.glb (after Nova look 2, s6_assemble.py)"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from common import *
import pickle; WHO=os.environ.get('WHO','rio')
if WHO=='bobo': from bobo_layout import *
else:
    from rio_layout import *; from sdf import mx
from scipy.spatial import cKDTree
D=pickle.load(open(W+('/build/model_uv.pkl' if WHO=='rio' else '/build/bobo_model_uv.pkl'),'rb')); P=D['parts']; TEX=W+'/build/tex/'; FULL='--full' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
RATIO=dict(jacket=.78,laces=.36,sole=.55,upper=.62,tee=.62,crew=.5,teethT=.40,teethB=.14,gumsT=.16,gumsB=.10,tongue=.5,metal=.6,hem=.62,collar=.7,scuff=.75,cuff=.7,arm=.80,zip=.8,wrist=.7,glovecuff=.7,joggers=.92,mass=1,curls=1,brows=1)
if WHO=='bobo': RATIO=dict(vest=.80,laces=.34,sole=.5,upper=.5,warm=.70,body=.80,cups=.7,cush=.7,disc=.6,hband=.7,button=.7)
COLS=('hair','fur','card'); CUT=('hair','card')
def ratio(n): return RATIO.get(n) or RATIO.get(n[:-1],1.)
def image(n,nc): i=bpy.data.images.load(f'{TEX}{WHO}_{n}.png'); i.colorspace_settings.name='Non-Color' if nc else 'sRGB'; return i
MATS={}
def material(k):
    m=bpy.data.materials.new(f'{WHO}_{k}'); t=m.node_tree; b=t.nodes['Principled BSDF']; L=t.links.new
    def tex(n,nc): x=t.nodes.new('ShaderNodeTexImage'); x.image=image(k+'_'+n,nc); return x
    c=tex('color',0); o=tex('orm',1); n=tex('normal',1); nm=t.nodes.new('ShaderNodeNormalMap'); L(n.outputs[0],nm.inputs['Color']); L(nm.outputs[0],b.inputs['Normal']); sp=t.nodes.new('ShaderNodeSeparateColor'); L(o.outputs[0],sp.inputs[0]); L(sp.outputs[1],b.inputs['Roughness']); L(sp.outputs[2],b.inputs['Metallic'])
    if k in COLS:
        a=t.nodes.new('ShaderNodeVertexColor'); a.layer_name='Color'; mu=t.nodes.new('ShaderNodeMix'); mu.data_type='RGBA'; mu.blend_type='MULTIPLY'; mu.inputs[0].default_value=1; L(c.outputs[0],mu.inputs[6]); L(a.outputs[0],mu.inputs[7]); L(mu.outputs[2],b.inputs['Base Color'])
    else: L(c.outputs[0],b.inputs['Base Color'])
    if k in CUT: ro_=t.nodes.new('ShaderNodeMath'); ro_.operation='GREATER_THAN'; ro_.inputs[1].default_value=.45; L(c.outputs[1],ro_.inputs[0]); L(ro_.outputs[0],b.inputs['Alpha'])
    m.use_backface_culling=k in('eye','fur','card')
    if k=='skin': b.inputs['Subsurface Weight'].default_value=.10; b.inputs['Subsurface Radius'].default_value=(1,.35,.2); b.inputs['Subsurface Scale'].default_value=.007; b.inputs['Specular IOR Level'].default_value=.42
    if k=='eye': b.inputs['Coat Weight'].default_value=1 if WHO=='rio' else .25; b.inputs['Coat Roughness'].default_value=.03
    if k=='hair': b.inputs['Specular IOR Level'].default_value=.55
    if k in('fur','card'): b.inputs['Specular IOR Level'].default_value=.18; b.inputs['Sheen Weight'].default_value=.0
    MATS[k]=m
for k in sorted({p['atlas'] for p in P.values()}): material(k)
JN={k:np.asarray(v,float) for k,v in D['joints'].items()}; F=D['fingers']; ar=bpy.data.armatures.new(WHO.title()); AR=bpy.data.objects.new(WHO.title(),ar); s.collection.objects.link(AR); sel(AR); bpy.ops.object.mode_set(mode='EDIT'); EB=ar.edit_bones
def bone(n,h,t,par=None):
    b=EB.new(n); b.head=h; b.tail=t; b.roll=0
    if par: b.parent=EB[par]
J_=JN; bone('Hips',J_['Hips'],J_['Spine'])
for n,t in(('Spine','Spine1'),('Spine1','Spine2'),('Spine2','Neck'),('Neck','Head'),('Head','HeadTop_End')): bone(n,J_[n],J_[t],PAR[n])
for s_ in('Left','Right'):
    m=(lambda v:v) if s_=='Left' else mx
    for a,b,p in(('Shoulder','Arm','Spine2'),('Arm','ForeArm',s_+'Shoulder'),('ForeArm','Hand',s_+'Arm')): bone(s_+a,J_[s_+a],J_[s_+b],p)
    bone(s_+'Hand',J_[s_+'Hand'],J_[s_+'Hand']+m(fd*.07),s_+'ForeArm')
    for f_ in FING:
        for i in(1,2,3):
            if f'LeftHand{f_}{i}' in F: h,t=F[f'LeftHand{f_}{i}']; bone(f'{s_}Hand{f_}{i}',m(h),m(t),s_+'Hand' if i==1 else f'{s_}Hand{f_}{i-1}')
    for a,b,p in(('UpLeg','Leg','Hips'),('Leg','Foot',s_+'UpLeg'),('Foot','ToeBase',s_+'Leg'),('ToeBase','Toe_End',s_+'Foot')): bone(s_+a,J_[s_+a],J_[s_+b],p)
    e=D['eyes'][s_]; bone(s_+'Eye',e,e+V(0,-.03,0),'Head')
    for i in range(3 if 'ears' in D else 0): bone(f'{s_}Ear{i+1}',m(D['ears'][i]),m(D['ears'][i+1]),'Head' if i==0 else f'{s_}Ear{i}')
bpy.ops.object.mode_set(mode='OBJECT'); ORDER=list(P['head']['sh'])
def build(n,p):
    m=bpy.data.meshes.new(n); m.from_pydata(p['v'].tolist(),[],p['f']); m.uv_layers.new(name='UVMap').data.foreach_set('uv',p['uv2'].ravel()); m.shade_smooth(); m.materials.append(MATS[p['atlas']])
    if WHO=='bobo' and 'col' not in p and 'sh' in p: p['col']=np.ones((len(p['v']),3))      # white, or the browser multiplies teeth and tongue with black
    if 'col' in p: m.color_attributes.new('Color','FLOAT_COLOR','POINT').data.foreach_set('color',np.c_[p['col']**2.2,np.ones(len(p['v']))].ravel())
    if 'nrm' in p: m.normals_split_custom_set_from_vertices(p['nrm'].tolist())
    o=bpy.data.objects.new(n,m); s.collection.objects.link(o); W_=p['w']; K=[k for k in W_ if W_[k].max()>.004]; A=np.stack([W_[k] for k in K],1); A[A<.004]=0
    if A.shape[1]>4: th=np.sort(A,1)[:,-4][:,None]; A=np.where(A>=th,A,0)
    A/=A.sum(1,keepdims=True)
    for k,col in zip(K,A.T):
        g=o.vertex_groups.new(name=k); q=np.round(col,3)
        for w in np.unique(q):
            if w>0: g.add(np.where(q==w)[0].tolist(),float(w),'REPLACE')
    if 'sh' in p:
        o.shape_key_add(name='Basis',from_mix=False)
        for k in ORDER: o.shape_key_add(name=k,from_mix=False).points.foreach_set('co',(p['v']+p['sh'][k]).ravel())
    return o
def lighten(o,r):
    if r>=1 or FULL: return
    me=o.data
    if me.shape_keys:                    # light first with the closed mouth, then carry the shapes over to the points that stay
        keys={k.name:np.array([q.co[:] for q in k.points]) for k in me.shape_keys.key_blocks}; o.shape_key_clear(); base=keys['Basis']; md=o.modifiers.new('d','DECIMATE'); md.ratio=r; sel(o); bpy.ops.object.modifier_apply(modifier='d'); c=np.array([q.co[:] for q in o.data.vertices]); d,i=cKDTree(base).query(c,k=3); w=1/(d+1e-5)**2; w/=w.sum(1,keepdims=True); o.shape_key_add(name='Basis',from_mix=False)
        for k in ORDER: o.shape_key_add(name=k,from_mix=False).points.foreach_set('co',(c+((keys[k]-base)[i]*w[...,None]).sum(1)).ravel())
    else: md=o.modifiers.new('d','DECIMATE'); md.ratio=r; sel(o); bpy.ops.object.modifier_apply(modifier='d')
GR={}
for n,p in P.items():
    o=build(n,p); lighten(o,ratio(n)); g='FaceFur' if n.startswith('furFace') else 'Face' if 'sh' in p else {'eye':'Eyes','hair':'Hair','skin':'Skin','A':'Top','B':'Legs','fur':'Body','card':'Fur'}.get(p['atlas'],p['atlas']); GR.setdefault(g,[]).append(o)
tot=0
for g,L in GR.items():
    if len(L)>1: bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active=L[0]; bpy.ops.object.join()
    o=L[0]; o.name=o.data.name=g; o.parent=AR; md=o.modifiers.new('Armature','ARMATURE'); md.object=AR; t=sum(len(p.vertices)-2 for p in o.data.polygons); tot+=t; print(f'{g:10s} {t} triangles, {len(o.data.vertices)} points'); sel(o); bpy.ops.object.vertex_group_limit_total(limit=4); bpy.ops.object.vertex_group_normalize_all(lock_active=False); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
print('ALL',tot,'triangles,',len(ar.bones),'bones'); [setattr(o,'visible_shadow',False) for o in bpy.data.objects if o.name in('Fur','FaceFur')]; bpy.ops.wm.save_as_mainfile(filepath=f'{W}/build/{WHO}.blend')
if '--glb' in sys.argv:
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=f'{W}/build/{WHO}_raw.glb',export_format='GLB',export_yup=True,export_skins=True,export_morph=True,export_morph_normal=True,export_animations=False,export_def_bones=False,export_influence_nb=4,use_selection=True,export_vertex_color='ACTIVE',export_image_format='WEBP',export_image_quality=88); print('GLB MB',os.path.getsize(f'{W}/build/{WHO}_raw.glb')/1e6)
