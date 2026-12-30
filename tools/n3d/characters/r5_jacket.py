# jacket pieces, run inside r5_parts.py (from Nova look 2, p_cloth.py)
# --- jacket: decimated cloth, unwrapped along real seams
jk=C['jack']; o=bm_obj(jk['sim'],jk['f']); sel(o); md=o.modifiers.new('t','TRIANGULATE'); md=o.modifiers.new('d','DECIMATE'); md.ratio=.46; md.use_symmetry=False
g_=o.vertex_groups.new(name='k'); 
me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
lv=vco(me); lf=[tuple(p.vertices) for p in me.polygons]; rp,_,_=bary(jk['sim'],jk['f'],np.asarray(jk['rest']),lv)
def jcoords(p):
    q=np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],1); r=q-J['LeftArm']; s=r@ad; d=r-s[:,None]*ad; low=np.cross(ad,[0,1,0]); low=low if low[2]<0 else -low
    q2=q-J['LeftForeArm']; s2=q2@fd; s=np.where(s2>0,.262+s2,np.minimum(s,.262)); ang=np.arctan2(d[:,1],d@low); return s,ang,np.linalg.norm(d,axis=1)
s_,an_,dp_=jcoords(rp); SEAM_S=.030
def slabel(p):
    s,an,dp=jcoords(p); q=np.abs(p[:,0]); slv=(s>SEAM_S)&((dp<.088)|(s>.12)); return np.where(slv,np.where(p[:,0]>0,3,4),np.where(p[:,1]>.012,2,np.where(p[:,0]>0,0,1)))
cen=np.array([rp[list(q)].mean(0) for q in lf]); lab=slabel(cen)
bm=bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
for e in bm.edges:
    if len(e.link_faces)==2:
        a_,b_=(x.index for x in e.link_faces); e.seam=bool(lab[a_]!=lab[b_])
        if lab[a_]==lab[b_]>=3:                 # long seam on the underside of the sleeve
            p=an_[[x.index for x in e.verts]]; qa,qb=(jcoords(cen[[k]])[1][0] for k in(a_,b_)); e.seam=bool(qa*qb<0 and abs(qa)<1.2)
bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('j',me); bpy.context.scene.collection.objects.link(o); sel(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.unwrap(method='ANGLE_BASED',margin=.006); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=.006,rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
uv=np.empty(len(me.loops)*2); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2); uv=(uv-uv.min(0))/(uv.max(0)-uv.min(0)).max(); print('jacket uv',uv.max(0))
add('jacket',lv,lf,uv,'cloth',smooth_w(wcloth(rp,'jacket'),lf,8),rp=rp,rect='jacket'); OUT['jacket']['hi']=subdiv(jk['sim'],jk['f'],None,1)
JV,JF,JW,JR=lv,lf,OUT['jacket']['w'],rp
def follow(q,src=(JV,JF),w=None):
    """weights of the nearest jacket point, so small parts move with the cloth"""
    w=w or JW; K=list(w); A=np.stack([w[k] for k in K],1); r,nn,h=bary(src[0],src[1],A,q); return {k:r[:,i] for i,k in enumerate(K)},nn,h
# hem band, open in front: follows the pinned hem of the jacket
sim,rest=jk['sim'],jk['rest']; hem=(np.abs(rest[:,2]-PP['HEM'])<.0015)&(np.abs(rest[:,0])<.25); hp=sim[hem]; ha=np.arctan2(hp[:,0],-(hp[:,1]-.006)); o_=np.argsort(ha); hp=hp[o_];ha=ha[o_]
a0=np.sort(np.abs(ha))[2]; print('hem opening angle',np.degrees(a0),len(hp))
tt=np.linspace(a0,2*np.pi-a0,64); ha2=np.where(ha<0,ha+2*np.pi,ha); k_=np.argsort(ha2); R_=np.interp(tt,ha2[k_],np.linalg.norm(hp[k_][:,:2]-[0,.006],axis=1)); from scipy.ndimage import gaussian_filter1d; R_=gaussian_filter1d(R_,2,mode='nearest')
def hring(o,dz,k=0): r=R_+o+.0008*np.sin(np.arange(64)*np.pi/1.)*(o>.001); r=r*(1-k); return np.stack([r*np.sin(tt),.006-r*np.cos(tt),np.full(64,PP['HEM']+dz)],1)
prof=[(-.002,.006,0),(.004,.004,0),(.0052,-.004,.005),(.004,-.018,.015),(.002,-.032,.028),(-.001,-.043,.040),(-.006,-.044,.045),(-.008,-.022,.03),(-.006,.004,.01)]
v,f,u=strip([hring(*p) for p in prof]); w,_,_=follow(v); add('hem',v,f,u,'cloth',w,rp=v.copy(),rect='hem')
HEMROWS=[hring(*p) for p in prof]
# sleeve cuffs
for s in('Left','Right'):
    CUFR=.0575; m=32; tt2=np.linspace(0,2*np.pi,m,endpoint=False); e1=np.cross(PP['cd'],[0,1,0]); e1/=np.linalg.norm(e1); e2=np.cross(PP['cd'],e1)
    def cring(o,ds): r=CUFR+o+.0008*np.sin(np.arange(m)*np.pi)*(o>-.003); return PP['cp']+PP['cd']*ds+r[:,None]*(np.cos(tt2)[:,None]*e1+np.sin(tt2)[:,None]*e2)
    v,f,u=strip([cring(*p) for p in((-.003,-.010),(.0045,-.007),(.0058,.001),(.0035,.012),(-.001,.024),(-.004,.032),(-.0080,.034),(-.0105,.026),(-.0095,-.004))],True); v=v if s=='Left' else mx(v); fl=f if s=='Left' else [q[::-1] for q in f]
    uu=u if s=='Left' else u.reshape(-1,4,2)[:,::-1].reshape(-1,2); q=v if s=='Left' else mx(v); add('scuff'+s[0],v,fl,uu,'cloth',warm(v,s),rp=v.copy(),rect='sleevecuff')
# zip along both front edges, collar
ed=np.asarray(jk['edge']); 
for s,sg in(('L',1),('R',-1)):
    e=sim[ed&(rest[:,0]*sg>0)]; e=e[np.argsort(e[:,2])]; zq=np.linspace(PP['HEM']+.002,PP['NECK']-.004,34); px=np.interp(zq,e[:,2],gaussian_filter1d(e[:,0],3,mode='nearest')); py=np.interp(zq,e[:,2],gaussian_filter1d(e[:,1],3,mode='nearest'))
    j_=0 if sg>0 else -1; low=np.array([HEMROWS[k][j_] for k in(5,4,3,2)]); P=np.vstack([low+[0,-.001,0],np.stack([px,py-.0015,zq],1)])
    nrm=unit(np.stack([P[:,0],P[:,1]-.05,np.zeros(len(P))],1)); side=unit(np.cross(nrm,[0,0,1]))*(1 if True else 1); inn=side*(-sg if side[10,0]*sg>0 else sg)
    if inn[10,0]*sg>0: inn=-inn
    rows=[P-inn*.0045+nrm*.0005,P-inn*.004+nrm*.0024,P+nrm*.0026,P+inn*.0030+nrm*.0022,P+inn*.0032-nrm*.001]; rows=rows if sg>0 else rows
    v,f,u=strip(np.array(rows)); 
    fn=np.cross(v[f[40][1]]-v[f[40][0]],v[f[40][2]]-v[f[40][0]]); 
    if fn@nrm[20]<0: f=[q[::-1] for q in f]; u=u.reshape(-1,4,2)[:,::-1].reshape(-1,2)
    w,_,_=follow(v); add('zip'+s,v,f,u,'cloth',w,rp=v.copy(),rect='zip')
