"""Stage 6: joins the pieces, makes them light, builds the clean skeleton (Mixamo names) and writes nova2.blend + nova2.glb"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from common import *
import pickle; from layout import *; from sdf import mx
D=pickle.load(open(W+'/build/model_uv.pkl','rb')); P=D['parts']; TEX=W+'/build/tex/'; FULL='--full' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
# how much each part is lightened (1 = as it is)
RATIO=dict(scarf=.86,jacket=.70,joggers=.56,lashes=.62,pony=.68,locks=.48,cap=.30,braid=.66,strands=.8,armL=.52,armR=.52,laces=.40,sole=.5,upper=.62,head=.80,top=.4,teethT=.62,teethB=.28,gumsT=.18,gumsB=.15,bracelet=.55,string=.6,metal=.7,scrunchie=.75,waist=.75,hem=.7,collar=.8,scuff=.8,cuff=.8,zip=.8,eyeL=.45,eyeR=.45)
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
    if k in('A','B'): m.use_backface_culling=False; b.inputs['Specular IOR Level'].default_value=.28
    m.use_backface_culling=k in('skin','hand','eye','hair')
    if k in('skin','hand'): b.inputs['Subsurface Weight'].default_value=.22; b.inputs['Subsurface Radius'].default_value=(1,.35,.2); b.inputs['Subsurface Scale'].default_value=.008; b.inputs['Specular IOR Level'].default_value=.42
    if k=='eye': b.inputs['Coat Weight'].default_value=1; b.inputs['Coat Roughness'].default_value=.03
    if k=='hair': m.use_backface_culling=False; b.inputs['Specular IOR Level'].default_value=.32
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
        C=np.array(pn); d=np.linalg.norm(v-C[0],axis=1); t=np.clip(d/.42,0,1); g=np.interp(t,[0,.10,.3,.7,1],[.55,.75,.95,1.04,1.12]); c=g[:,None]*np.array([1,1,1.])
    elif n=='ribh': c*=.92
    elif n=='cap': d=np.linalg.norm(v-C0,axis=1); g=np.interp(d,[.02,.05,.13],[.55,.74,.84]); c=c*g[:,None]
    elif n=='locks': c*=.93
    elif n[:3]=='fly': c*=1.1
    elif n=='braid': c*=1.03
    return np.clip(c*np.asarray(p.get('shade',np.ones(len(v))))[:,None],0,1)
C0=np.array(pn[0])
def under_cap():
    '''skin that is always covered by hair is thrown away'''
    from mathutils.bvhtree import BVHTree
    h=P['head']; v=h['v']; c=P['cap']; t=BVHTree.FromPolygons([tuple(x) for x in c['v']],c['f']); cen=np.array([0,.012,1.50]); cov=np.zeros(len(v),bool)
    for i,q in enumerate(v):
        if q[2]<1.47: continue
        d=q-cen; l=np.linalg.norm(d); r=t.ray_cast(Vector(cen+d/l*(l+.0005)),Vector(d/l)); cov[i]=r[0] is not None and l>.06
    for _ in range(3):
        bad=[f for f in h['f'] if not all(cov[j] for j in f)]
        for f in bad: cov[list(f)]=False
    keep=[not all(cov[j] for j in f) for f in h['f']]; st=np.r_[0,np.cumsum([len(f) for f in h['f']])]
    used=np.unique([j for f,k in zip(h['f'],keep) if k for j in f]); re=-np.ones(len(v),int); re[used]=np.arange(len(used))
    h['uv2']=np.vstack([h['uv2'][st[i]:st[i+1]] for i,k in enumerate(keep) if k]); h['f']=[tuple(re[list(f)]) for f,k in zip(h['f'],keep) if k]; h['v']=v[used]; h['w']={k:x[used] for k,x in h['w'].items()}; h['sh']={k:e[used] for k,e in h['sh'].items()}; print('head points',len(v),'->',len(used))
for q in('cap',): pass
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
        md=o.modifiers.new('d','DECIMATE'); md.ratio=r; md.use_collapse_triangulate=True
        if n=='head':                # only the scalp, ears, neck and the inside of the mouth get lighter, never the face
            g=o.vertex_groups.new(name='dec'); fr=(base[:,1]<-.022)&(base[:,2]>1.37)|((np.abs(base[:,0])>.088)&(base[:,2]>1.43)&(base[:,2]<1.52)); fm=np.array(p['fm']) if len(p['fm'])==len(p['f']) else np.zeros(len(p['f'])); inn=np.zeros(len(base),bool)
            for f_,k in zip(p['f'],fm):
                if k==1: inn[list(f_)]=1
            g.add(np.where(~fr|inn)[0].tolist(),1.0,'REPLACE'); md.vertex_group='dec'; md.vertex_group_factor=10
        sel(o); bpy.ops.object.modifier_apply(modifier='d'); c=np.array([q.co[:] for q in o.data.vertices]); d,i=cKDTree(base).query(c,k=3); w=1/(d+1e-5)**2; w/=w.sum(1,keepdims=True)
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
# soft contact shadows (ambient occlusion) baked into the cloth colours
from PIL import Image
def ao(obn,k,S=1024,amount=.80):
    o=bpy.data.objects[obn]; m=MATS[k]; t=m.node_tree; im=bpy.data.images.new('ao'+k,S,S,float_buffer=False,is_data=True); nd=t.nodes.new('ShaderNodeTexImage'); nd.image=im; t.nodes.active=nd
    for q in t.nodes: q.select=q==nd
    s.render.engine='CYCLES'; s.cycles.samples=48; s.render.bake.margin=6; s.world=s.world or bpy.data.worlds.new('w'); s.world.light_settings.distance=.10
    sel(o); bpy.ops.object.bake(type='AO'); a=np.empty(S*S*4,np.float32); im.pixels.foreach_get(a); a=np.flipud(a.reshape(S,S,4)[...,0]); t.nodes.remove(nd)
    a=np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).resize((2048,2048),Image.BICUBIC),float)/255; a=np.where(a<.02,1,a); a=np.maximum(a,.35)
    if k=='B': a[1316:,1400:]=1
    if k=='A': a[850:1910,1500:]=np.maximum(a[850:1910,1500:],.72)
    a=1-amount*(1-np.clip(a*1.12,0,1)); fn=TEX+k+'_color.png'; c=np.asarray(Image.open(fn).convert('RGB'),float)/255
    c=c*(a[...,None]**np.array([1.02,1.08,.98])); Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save(TEX+k+'_color2.png')
    for n_ in t.nodes:
        if n_.type=='TEX_IMAGE' and n_.image and n_.image.filepath.endswith(k+'_color.png'): n_.image=image(k+'_color2',0)
hid=[bpy.data.objects[q] for q in('Hair','Face','FaceParts','Neck')]
for q in hid: q.hide_render=True
if 1: ao('Jacket','A'); ao('Trousers','B')
for q in hid: q.hide_render=False
for o in bpy.data.objects:                 # every face shape starts at 0, or the face melts in the browser
    if o.type=='MESH' and o.data.shape_keys:
        for k_ in o.data.shape_keys.key_blocks: k_.value=0
bpy.ops.wm.save_as_mainfile(filepath=W+'/build/nova2.blend')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=W+'/build/nova2_raw.glb',export_format='GLB',export_yup=True,export_skins=True,export_morph=True,export_morph_normal=True,export_animations=False,export_def_bones=False,export_influence_nb=4,use_selection=True,export_vertex_color='ACTIVE' ,export_image_format='WEBP',export_image_quality=88)
print('GLB MB',os.path.getsize(W+'/build/nova2_raw.glb')/1e6)
