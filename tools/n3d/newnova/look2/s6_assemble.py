"""Stage 6: joins the pieces, makes them light, builds the clean skeleton (Mixamo names) and writes nova2.blend + nova2.glb"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from common import *
import pickle; from layout import *; from sdf import mx
D=pickle.load(open(W+'/build/model_uv.pkl','rb')); P=D['parts']; TEX=W+'/build/tex/'; FULL='--full' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
# how much each part is lightened (1 = as it is)
RATIO=dict(scarf=.62,jacket=.86,pony=.62,locks=.55,cap=.50,braid=.78,strands=.8,armL=.72,armR=.72,laces=.5,sole=.55,upper=.72,top=.5,teethT=.45,teethB=.35,gumsT=.25,gumsB=.2,bracelet=.55,string=.6,metal=.7,scrunchie=.75,waist=.75,hem=.7,collar=.8,scuff=.8,cuff=.8,zip=.8,eyeL=.6,eyeR=.6)
def ratio(n): return RATIO.get(n) or RATIO.get(n[:-1],1.)
# ---------- materials
def image(n,nc): i=bpy.data.images.load(TEX+n+'.png'); i.colorspace_settings.name='Non-Color' if nc else 'sRGB'; return i
MATS={}
def material(k):
    m=bpy.data.materials.new('nova_'+k); t=m.node_tree; b=t.nodes['Principled BSDF']; L=t.links.new
    def tex(n,nc): x=t.nodes.new('ShaderNodeTexImage'); x.image=image(k+'_'+n,nc); return x
    c=tex('color',0); o=tex('orm',1); n=tex('normal',1); nm=t.nodes.new('ShaderNodeNormalMap'); L(n.outputs[0],nm.inputs['Color']); L(nm.outputs[0],b.inputs['Normal']); sp=t.nodes.new('ShaderNodeSeparateColor'); L(o.outputs[0],sp.inputs[0]); L(sp.outputs[1],b.inputs['Roughness']); L(sp.outputs[2],b.inputs['Metallic'])
    if k=='hair':
        a=t.nodes.new('ShaderNodeVertexColor'); a.layer_name='Color'; mu=t.nodes.new('ShaderNodeMix'); mu.data_type='RGBA'; mu.blend_type='MULTIPLY'; mu.inputs[0].default_value=1; L(c.outputs[0],mu.inputs[6]); L(a.outputs[0],mu.inputs[7]); L(mu.outputs[2],b.inputs['Base Color'])
    else: L(c.outputs[0],b.inputs['Base Color'])
    if k in('A','B'): m.use_backface_culling=False
    m.use_backface_culling=k in('skin','hand','eye','hair')
    if k in('skin','hand'): b.inputs['Subsurface Weight'].default_value=.18; b.inputs['Subsurface Radius'].default_value=(1,.35,.2); b.inputs['Subsurface Scale'].default_value=.008; b.inputs['Specular IOR Level'].default_value=.42
    if k=='eye': b.inputs['Coat Weight'].default_value=1; b.inputs['Coat Roughness'].default_value=.03
    if k=='hair': b.inputs['Specular IOR Level'].default_value=.55
    MATS[k]=m; return m
for k in('A','B','skin','hand','eye','hair'): material(k)
# ---------- skeleton
JN={k:np.asarray(v,float) for k,v in D['joints'].items()}; F=D['fingers']
ar=bpy.data.armatures.new('Nova'); AR=bpy.data.objects.new('Nova',ar); s.collection.objects.link(AR); sel(AR); bpy.ops.object.mode_set(mode='EDIT'); EB=ar.edit_bones
def bone(n,h,t,par=None,deform=True):
    b=EB.new(n); b.head=h; b.tail=t; b.use_deform=deform; b.roll=0
    if par: b.parent=EB[par]
    return b
J_=JN; up=V(0,0,.06)
bone('Hips',J_['Hips'],J_['Spine']); 
for n,t in(('Spine','Spine1'),('Spine1','Spine2'),('Spine2','Neck'),('Neck','Head'),('Head','HeadTop_End')): bone(n,J_[n],J_[t],PAR[n])
for s_ in('Left','Right'):
    m=(lambda v:v) if s_=='Left' else mx
    for a,b,p in(('Shoulder','Arm','Spine2'),('Arm','ForeArm',s_+'Shoulder'),('ForeArm','Hand',s_+'Arm')): bone(s_+a,J_[s_+a],J_[s_+b],p)
    bone(s_+'Hand',J_[s_+'Hand'],J_[s_+'Hand']+m(fd*.07),s_+'ForeArm')
    for f_ in FING:
        for i in(1,2,3): h,t=F[f'LeftHand{f_}{i}']; bone(f'{s_}Hand{f_}{i}',m(h),m(t),s_+'Hand' if i==1 else f'{s_}Hand{f_}{i-1}')
    for a,b,p in(('UpLeg','Leg','Hips'),('Leg','Foot',s_+'UpLeg'),('Foot','ToeBase',s_+'Leg'),('ToeBase','Toe_End',s_+'Foot')): bone(s_+a,J_[s_+a],J_[s_+b],p)
    e=D['eyes'][s_]; bone(s_+'Eye',e,e+V(0,-.03,0),'Head')
pn=D['pony']
for i in range(4): bone(f'Pony{i+1}',pn[i],pn[i+1],'Head' if i==0 else f'Pony{i}')
bpy.ops.object.mode_set(mode='OBJECT')
# ---------- meshes
def hair_colour(n,p):
    v=p['v']; c=np.ones((len(v),3))
    if n=='pony':
        C=np.array(pn); d=np.linalg.norm(v-C[0],axis=1); t=np.clip(d/.42,0,1); g=np.interp(t,[0,.10,.3,.7,1],[.50,.70,.92,1.02,1.12]); c=g[:,None]*np.array([1,1,1.])
    elif n=='cap': d=np.linalg.norm(v-C0,axis=1); g=np.interp(d,[.02,.05,.13],[.62,.80,.86]); c=c*g[:,None]
    elif n=='locks': c*=.93
    elif n=='braid': c*=1.03
    return np.clip(c,0,1)
C0=np.array(pn[0])
def build(n,p):
    m=bpy.data.meshes.new(n); m.from_pydata(p['v'].tolist(),[],p['f']); m.uv_layers.new(name='UVMap').data.foreach_set('uv',p['uv2'].ravel()); m.shade_smooth(); m.materials.append(MATS[p['atlas']])
    if p['atlas']=='hair':
        a=m.color_attributes.new('Color','BYTE_COLOR','POINT'); c=hair_colour(n,p); c=np.where(c<=1,c,1); a.data.foreach_set('color',np.c_[c**1.0,np.ones(len(c))].ravel())
    o=bpy.data.objects.new(n,m); s.collection.objects.link(o)
    W_=p['w']; K=[k for k in W_ if W_[k].max()>.004]; A=np.stack([W_[k] for k in K],1); A[A<.004]=0
    if A.shape[1]>4: th=np.sort(A,1)[:,-4][:,None]; A=np.where(A>=th,A,0)
    A/=A.sum(1,keepdims=True)
    for k,col in zip(K,A.T):
        g=o.vertex_groups.new(name=k); q=np.round(col,3)
        for w in np.unique(q):
            if w>0: g.add(np.where(q==w)[0].tolist(),float(w),'REPLACE')
    if 'sh' in p:
        o.shape_key_add(name='Basis',from_mix=False)
        for k in D['order']:
            e=p['sh'].get(k); kb=o.shape_key_add(name=k,from_mix=False)
            if e is not None: kb.points.foreach_set('co',(p['v']+e).ravel())
    return o
D['order']=[k for k in P['head']['sh']]
def lighten(o,r,n):
    if r>=1 or FULL: return
    p=P[n]
    if 'sh' in p:                    # light first with the closed mouth, then carry the shapes over to the points that stay
        from scipy.spatial import cKDTree
        me=o.data; keys={k.name:np.array([q.co[:] for q in k.data]) for k in me.shape_keys.key_blocks}; o.shape_key_clear(); base=keys['Basis']
        md=o.modifiers.new('d','DECIMATE'); md.ratio=r; md.use_collapse_triangulate=True; sel(o); bpy.ops.object.modifier_apply(modifier='d'); c=np.array([q.co[:] for q in o.data.vertices]); d,i=cKDTree(base).query(c,k=3); w=1/(d+1e-5)**2; w/=w.sum(1,keepdims=True)
        o.shape_key_add(name='Basis',from_mix=False)
        for k in D['order']: e=((keys[k]-base)[i]*w[...,None]).sum(1); o.shape_key_add(name=k,from_mix=False).data.foreach_set('co',(c+e).ravel())
    else:
        md=o.modifiers.new('d','DECIMATE'); md.ratio=r; sel(o); bpy.ops.object.modifier_apply(modifier='d')
GR={}
for n,p in P.items():
    o=build(n,p); lighten(o,ratio(n),n); g='Face' if n=='head' else 'FaceParts' if 'sh' in p and p['atlas']!='eye' else 'Eyes' if p['atlas']=='eye' else {'A':'Jacket','B':'Trousers','skin':'Neck','hand':'Hands','hair':'Hair'}[p['atlas']]; GR.setdefault(g,[]).append(o)
tot=0
for g,L in GR.items():
    if len(L)>1:
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active=L[0]; bpy.ops.object.join()
    o=L[0]; o.name=o.data.name=g; o.parent=AR; md=o.modifiers.new('Armature','ARMATURE'); md.object=AR; t=sum(len(p.vertices)-2 for p in o.data.polygons); tot+=t; print(f'{g:10s} {t} triangles, {len(o.data.vertices)} points')
    sel(o); bpy.ops.object.vertex_group_limit_total(limit=4); bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    for p in o.data.polygons: p.use_smooth=True
print('ALL',tot,'triangles,',len(ar.bones),'bones')
bpy.ops.wm.save_as_mainfile(filepath=W+'/build/nova2.blend')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=W+'/build/nova2_raw.glb',export_format='GLB',export_yup=True,export_skins=True,export_morph=True,export_morph_normal=True,export_animations=False,export_def_bones=False,export_influence_nb=4,use_selection=True,export_vertex_color='ACTIVE' ,export_image_format='WEBP',export_image_quality=88)
print('GLB MB',os.path.getsize(W+'/build/nova2_raw.glb')/1e6)
