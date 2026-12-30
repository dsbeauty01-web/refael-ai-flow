# top, joggers, jacket and all their small parts
def ell(a,b,cy,z,n,e=1.,a0=0,a1=2*np.pi,end=False):
    t=np.linspace(a0,a1,n,endpoint=end); return np.stack([a*np.sin(t),cy-b*np.cos(t),np.full(n,z)],1)
# --- lilac knit top: long enough to go under the waistband
rows=[]; zz=np.r_[np.linspace(.965,1.24,18),1.265,1.285,1.305,1.325]; 
for z in zz:
    a_,b_,cy=lerp(BODY,z); bst=.006*np.exp(-((z-1.195)/.04)**2); g=.004+.0035*np.exp(-((z-1.05)/.03)**2)
    p=ell(a_+g,b_+g,cy,z,56,a0=np.pi,a1=3*np.pi); fr=np.clip(-(p[:,1]-cy)/b_,0,1); p[:,1]-=bst*fr**1.5*(1-.35*np.exp(-(p[:,0]/.03)**2))
    ph=np.arange(56)/56*2*np.pi+np.pi; dz=.0016*np.sin(z*210+2.2*np.sin(ph*1.5+1))*np.exp(-((z-1.06)/.055)**2)+.0010*np.sin(z*150+3*np.sin(ph+2))*np.exp(-((z-1.13)/.05)**2)
    p[:,:2]+=unit(p-[0,cy,z])[:,:2]*dz[:,None]; rows.append(p)
v,f,u=strip(rows,True); w_=2*u[:,0]-1; u[:,0]=.5+.5*(1.5*w_-.5*w_**3)*.98+0; add('top',v,f,u,'cloth',wcloth(v,'torso'),rp=v.copy(),rect='top')
TOPV,TOPF=v,f
# --- joggers from the simulation: keep every second row and column
g=C['jog']['grid']; M,K,RU,RL=g['M'],g['K'],g['RU'],g['RL']; js=C['jog']['sim']; jr=C['jog']['rest']; JL=[];hiL=[]
ri=np.arange(0,RU+RL+1,2); ci=np.r_[np.arange(0,M+K,2),M+K]
vid={};lv=[];lat=[];lf=[];lu=[]
hv,hf,_=None,None,None
for side in(0,1):
    vr=g['vr'][side]
    def vi(i,j):
        q=vr[i,j%(M+K)]; 
        if q not in vid: vid[q]=len(lv); lv.append(q)
        return vid[q]
    for a_,i in enumerate(ri[:-1]):
        i2=ri[a_+1]
        for b_,j in enumerate(ci[:-1]):
            j2=ci[b_+1]
            if i<RU and j>=M: continue
            q=[(i,j),(i2,j),(i2,j2),(i,j2)]; q=q if side==0 else q[::-1]
            lf.append(tuple(vi(*x) for x in q)); lu+= [((x[1]/(M+K))*.49+(.505 if side else .005),1-x[0]/(RU+RL)) for x in q]
lv=np.array(lv)
# rebuilt a little smoother, the fine folds go to the normal map
jl=js[lv].copy(); fm_=jl[:,2]<.80; e_=np.array([(q[i],q[(i+1)%4]) for q in lf for i in range(4)])
for it in range(2):
    s0=np.zeros_like(jl); c0=np.zeros(len(jl)); np.add.at(s0,e_[:,0],jl[e_[:,1]]); np.add.at(s0,e_[:,1],jl[e_[:,0]]); np.add.at(c0,e_[:,0],1); np.add.at(c0,e_[:,1],1); a_=s0/c0[:,None]; k_=(fm_&(jr[lv][:,2]>PP['ZB']+.012))*.45; jl=jl+(a_-jl)*k_[:,None]
add('joggers',jl,lf,lu,'cloth',smooth_w(wcloth(jr[lv],'jog'),lf,3),rp=jr[lv],rect='joggers')
hv,hf=subdiv(js,C['jog']['f'],None,1); OUT['joggers']['hi']=(hv,hf)
# waistband (elastic, gathered) and ankle bands
def band(prof,ring,uvs=(1,1)):
    """prof: list of (offset out, dz); ring(dz)->centre line points and outward vectors"""
    return strip([ring(o,dz) for o,dz in prof],True,None)
wa,wb,wcy=lerp(PP['hip'],1.03)
n=72; t_=np.linspace(0,2*np.pi,n,endpoint=False); gather=.0011*np.sin(t_*36)
def wring(o,dz):
    e=o+gather*(1 if .002<o else 0); return np.stack([(wa+.0015+e)*np.sin(t_),wcy-(wb+.0015+e)*np.cos(t_),np.full(n,1.03+dz)],1)
v,f,u=band([(-.006,.016),(.001,.0175),(.0045,.014),(.0065,.006),(.0068,-.004),(.0060,-.013),(.0035,-.018),(-.002,-.020)],wring); add('waist',v,f,u,'cloth',wcloth(v,'band'),rp=v.copy(),rect='waist')
for s in('Left','Right'):
    bl=(np.abs(jr[:,2]-PP['ZB'])<.004)&(jr[:,0]>0); c=js[bl].mean(0) if False else np.array([.1096,.0165,PP['ZB']])
    m=32; tt=np.linspace(0,2*np.pi,m,endpoint=False)
    def cr_(o,dz): r=.044+o+.0009*np.sin(tt*16)*(o>.001); return np.stack([c[0]+r*np.sin(tt),c[1]-r*1.04*np.cos(tt),np.full(m,PP['ZB']+dz)],1)
    v,f,u=band([(-.004,.010),(.0035,.007),(.0045,.000),(.0025,-.012),(.0005,-.024),(-.001,-.034),(-.004,-.038),(-.010,-.036)],cr_); v=v if s=='Left' else mx(v); fl=f if s=='Left' else [q[::-1] for q in f]
    uu=u if s=='Left' else u.reshape(-1,4,2)[:,::-1].reshape(-1,2); add('cuff'+s[0],v,fl,uu,'cloth',wcloth(v,'leg'),rp=v.copy(),rect='anklecuff')
# --- jacket: decimated cloth, unwrapped along real seams
jk=C['jack']; o=bm_obj(jk['sim'],jk['f']); sel(o); md=o.modifiers.new('t','TRIANGULATE'); md=o.modifiers.new('d','DECIMATE'); md.ratio=.50; md.use_symmetry=False
g_=o.vertex_groups.new(name='k'); 
me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
lv=vco(me); s_c=np.where(lv[:,0]>0,(lv-PP['cp'])@PP['cd'],(mx(lv)-PP['cp'])@PP['cd']); k_=(np.abs(lv[:,0])>.3)&(s_c>.002); lv=lv-np.where(k_,s_c-.002,0)[:,None]*np.where(lv[:,:1]>0,PP['cd'][None],mx(PP['cd'])[None]); lf=[tuple(p.vertices) for p in me.polygons]; rp,_,_=bary(jk['sim'],jk['f'],np.asarray(jk['rest']),lv)
def jcoords(p):
    q=np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],1); r=q-J['LeftArm']; s=r@ad; d=r-s[:,None]*ad; low=np.cross(ad,[0,1,0]); low=low if low[2]<0 else -low
    q2=q-J['LeftForeArm']; s2=q2@fd; s=np.where(s2>0,.255+s2,np.minimum(s,.255)); ang=np.arctan2(d[:,1],d@low); return s,ang,np.linalg.norm(d,axis=1)
s_,an_,dp_=jcoords(rp); SEAM_S=.030
def slabel(p):
    s,an,dp=jcoords(p); q=np.abs(p[:,0]); slv=(s>SEAM_S)&((dp<.078)|(s>.12)); return np.where(slv,np.where(p[:,0]>0,3,4),np.where(p[:,1]>.012,2,np.where(p[:,0]>0,0,1)))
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
sim,rest=jk['sim'],jk['rest']; hem=(np.abs(rest[:,2]-PP['HEM'])<.0015)&(np.abs(rest[:,0])<.2); hp=sim[hem]; ha=np.arctan2(hp[:,0],-(hp[:,1]-.006)); o_=np.argsort(ha); hp=hp[o_];ha=ha[o_]
a0=np.abs(ha).min(); print('hem opening angle',np.degrees(a0),len(hp))
tt=np.linspace(a0,2*np.pi-a0,64); ha2=np.where(ha<0,ha+2*np.pi,ha); k_=np.argsort(ha2); R_=np.interp(tt,ha2[k_],np.linalg.norm(hp[k_][:,:2]-[0,.006],axis=1)); from scipy.ndimage import gaussian_filter1d; R_=gaussian_filter1d(R_,2,mode='nearest')
def hring(o,dz,k=0): r=R_+o+.0008*np.sin(np.arange(64)*np.pi/1.)*(o>.001); r=r*(1-k); return np.stack([r*np.sin(tt),.006-r*np.cos(tt),np.full(64,PP['HEM']+dz)],1)
prof=[(-.002,.006,0),(.004,.004,0),(.0048,-.004,.01),(.002,-.018,.035),(-.001,-.032,.055),(-.003,-.040,.065),(-.008,-.040,.07),(-.008,-.020,.05),(-.006,.004,.01)]
v,f,u=strip([hring(*p) for p in prof]); w,_,_=follow(v); add('hem',v,f,u,'cloth',w,rp=v.copy(),rect='hem')
HEMROWS=[hring(*p) for p in prof]
# sleeve cuffs
for s in('Left','Right'):
    m=28; tt2=np.linspace(0,2*np.pi,m,endpoint=False); e1=np.cross(PP['cd'],[0,1,0]); e1/=np.linalg.norm(e1); e2=np.cross(PP['cd'],e1)
    def cring(o,ds): r=.0445+o+.0008*np.sin(np.arange(m)*np.pi)*(o>-.003); return PP['cp']+PP['cd']*ds+r[:,None]*(np.cos(tt2)[:,None]*e1+np.sin(tt2)[:,None]*e2)
    v,f,u=strip([cring(*p) for p in((-.003,-.008),(.0035,-.006),(.0045,.001),(.0015,.012),(-.003,.026),(-.0065,.038),(-.0105,.040),(-.012,.030),(-.010,.0))],True); v=v if s=='Left' else mx(v); fl=f if s=='Left' else [q[::-1] for q in f]
    uu=u if s=='Left' else u.reshape(-1,4,2)[:,::-1].reshape(-1,2); q=v if s=='Left' else mx(v); add('scuff'+s[0],v,fl,uu,'cloth',warm(v,s),rp=v.copy(),rect='sleevecuff')
# zip along both front edges, collar
ed=np.asarray(jk['edge']); 
for s,sg in(('L',1),('R',-1)):
    e=sim[ed&(rest[:,0]*sg>0)]; e=e[np.argsort(e[:,2])]; zq=np.linspace(PP['HEM']+.002,PP['NECK']-.012,26); px=np.interp(zq,e[:,2],gaussian_filter1d(e[:,0],3,mode='nearest')); py=np.interp(zq,e[:,2],gaussian_filter1d(e[:,1],3,mode='nearest'))
    j_=0 if sg>0 else -1; low=np.array([HEMROWS[k][j_] for k in(5,4,3,2)]); P=np.vstack([low+[0,-.001,0],np.stack([px,py-.0015,zq],1)])
    nrm=unit(np.stack([P[:,0],P[:,1]-.05,np.zeros(len(P))],1)); side=unit(np.cross(nrm,[0,0,1]))*(1 if True else 1); inn=side*(-sg if side[10,0]*sg>0 else sg)
    if inn[10,0]*sg>0: inn=-inn
    rows=[P-inn*.0045+nrm*.0005,P-inn*.004+nrm*.0024,P+nrm*.0026,P+inn*.0030+nrm*.0022,P+inn*.0032-nrm*.001]; rows=rows if sg>0 else rows
    v,f,u=strip(np.array(rows)); 
    fn=np.cross(v[f[40][1]]-v[f[40][0]],v[f[40][2]]-v[f[40][0]]); 
    if fn@nrm[20]<0: f=[q[::-1] for q in f]; u=u.reshape(-1,4,2)[:,::-1].reshape(-1,2)
    w,_,_=follow(v); add('zip'+s,v,f,u,'cloth',w,rp=v.copy(),rect='zip')
nk=(np.abs(rest[:,2]-PP['NECK'])<.0015); np_=sim[nk]; na=np.arctan2(np_[:,0],-(np_[:,1]-.013)); a0=np.abs(na).min(); tn=np.linspace(a0+.02,2*np.pi-a0-.02,44); na2=np.where(na<0,na+2*np.pi,na); k_=np.argsort(na2); Rn=gaussian_filter1d(np.interp(tn,na2[k_],np.linalg.norm(np_[k_][:,:2]-[0,.013],axis=1)),3,mode='nearest')
back=.5-.5*np.cos(tn)     # 1 at the back
def nring(o,dz): r=Rn+o; return np.stack([r*np.sin(tn),.013-r*np.cos(tn),PP['NECK']+dz*np.ones(44)],1)
rows=[nring(-.003,-.012),nring(.001,.002),nring(.005,.010),nring(.009,.014),nring(.014,.013),nring(.020,.005),nring(.028,-.010),nring(.036,-.0245),nring(.0372,-.027),nring(.035,-.027),nring(.025,-.012)]
rows=np.array(rows)
jt0=BVHTree.FromPolygons([tuple(x) for x in JV],JF); from mathutils import Vector as Vc
for k_,(o,th_) in {5:(.016,.0085),6:(.026,.0080),7:(.036,.0070),8:(.0385,.0040),9:(.036,.0012),10:(.024,.0012)}.items():      # the turned-down part lies on the shoulders
    for j in range(44):
        r=Rn[j]+o*(1+.18*back[j]*0+.22*(1-back[j])); h=jt0.ray_cast(Vc((r*np.sin(tn[j]),.013-r*np.cos(tn[j]),1.5)),Vc((0,0,-1)))
        if h[0] is not None: rows[k_,j]=np.array(h[0])+np.array(h[1])*np.sign(h[1].z+1e-9)*th_
for it in range(4):                       # smooth, then lift it clear of the cloth again
    rows[5:]=gaussian_filter1d(rows[5:],2.2,axis=1,mode='nearest')
    for k_,th_ in {5:.0085,6:.0080,7:.0070,8:.0040,9:.0014,10:.0014}.items():
        for j in range(44):
            h=jt0.ray_cast(Vc((*rows[k_,j,:2],1.5)),Vc((0,0,-1)))
            if h[0] is not None: rows[k_,j,2]=max(rows[k_,j,2],h[0].z+th_/max(.45,abs(h[1].z)))
for k_,l_ in {5:.004,6:.004,7:.0045,8:.0045,9:.0045,10:.0045}.items(): rows[k_]=gaussian_filter1d(rows[k_],3.0,axis=0,mode='nearest'); rows[k_,:,2]+=l_*np.sin(np.pi*np.linspace(0,1,44))**.5
rm_=ss(0,.35,np.minimum(tn-tn[0],tn[-1]-tn)); rows[1:5,:,2]=PP['NECK']-.012+(rows[1:5,:,2]-PP['NECK']+.012)*(.25+.75*rm_)
v,f,u=strip(rows); w,_,_=follow(np.minimum(v,[9,9,PP['NECK']-.004])); add('collar',v,f,u,'cloth',w,rp=v.copy(),rect='collar')
# --- scarf: Spring's own, moved and shaped to the longer neck
sv=D['scarf']['shapes']['neutral']; used,f,uv,_=dropf('scarf',lambda i,q:True); z0=1.102
v=sv.copy(); zt=(z0-v[:,2]); v[:,2]=1.383-zt*.80; k=ss(0,.09,zt); v[:,0]*=.84+.16*k; v[:,1]=(v[:,1]+.006)*(.86+.12*k)+.012-.004*k
# sides and back stay inside the jacket collar
q_=v[:,:2]-[0,.013]; r_=np.linalg.norm(q_,axis=1); an=np.abs(np.arctan2(q_[:,0],-q_[:,1])); lim=np.interp(an,[.0,.65,1.15,3.2],[.5,.115,.060,.056]); zz=ss(1.375,1.345,v[:,2])*0+1; k=np.minimum(1,lim/np.maximum(r_,1e-6)); k=np.where(k<1,k+(1-k)*.12,1); v[:,:2]=[0,.013]+q_*k[:,None]
low=(v[:,2]<1.325)&(an>1.1); v[low,2]=1.325-(1.325-v[low,2])*.25
# keep it in front of the top
allv=np.vstack([TOPV,JV,OUT['collar']['v']]); 
from mathutils import Vector as Vc
tt_=BVHTree.FromPolygons([tuple(x) for x in TOPV],TOPF)
for it in range(4):
    push=np.zeros(len(v))
    for i,p in enumerate(v):
        h=tt_.ray_cast(Vc((p[0],-.5,p[2])),Vc((0,1,0)))
        if h[0] is not None and p[1]<.0 and p[1]>h[0].y-.007: push[i]=p[1]-(h[0].y-.007)
    v[:,1]-=push
    e=np.array([(q[i],q[(i+1)%len(q)]) for q in f for i in range(len(q))]); s0=np.zeros_like(v); c0=np.zeros(len(v)); np.add.at(s0,e[:,0],v[e[:,1]]); np.add.at(s0,e[:,1],v[e[:,0]]); np.add.at(c0,e[:,0],1); np.add.at(c0,e[:,1],1); m_=(push>0)[:,None]*.5; v=v*(1-m_)+m_*s0/c0[:,None]
cn_={}
for q in f:
    for i in range(len(q)): e_=(min(q[i],q[(i+1)%len(q)]),max(q[i],q[(i+1)%len(q)])); cn_[e_]=cn_.get(e_,0)+1
be=np.array([e_ for e_,k in cn_.items() if k==1])
for it in range(14):                     # clean hem of the scarf
    s0=np.zeros_like(v); c0=np.zeros(len(v)); np.add.at(s0,be[:,0],v[be[:,1]]); np.add.at(s0,be[:,1],v[be[:,0]]); np.add.at(c0,be[:,0],1); np.add.at(c0,be[:,1],1); b_=c0>0; v[b_]=.5*v[b_]+.5*s0[b_]/c0[b_][:,None]
    if it%3==0:
        s0=np.zeros_like(v); c0=np.zeros(len(v)); np.add.at(s0,e[:,0],v[e[:,1]]); np.add.at(s0,e[:,1],v[e[:,0]]); np.add.at(c0,e[:,0],1); np.add.at(c0,e[:,1],1); nb_=np.zeros(len(v),bool); nb_[e[b_[e[:,0]],1]]=1; nb_[e[b_[e[:,1]],0]]=1; nb_&=~b_; v[nb_]=.5*v[nb_]+.5*s0[nb_]/c0[nb_][:,None]
T=wtorso(v[:,2]); T={'Spine2':T['Spine2']+T['Spine1']+.45*T['Neck'],'Neck':.55*T['Neck']+T['Head']}; add('scarf',v,f,uv,'cloth',smooth_w(T,f,3),rp=v.copy(),rect='scarf')
hs=subdiv(v,f,None,1); OUT['scarf']['hi']=hs
# --- drawstring with a bow, metal tips; eyelets
def onband(x,z,out=.009): b_=wb+.0015; a_=wa+.0015; return np.array([x,wcy-(b_+out-.002)*np.sqrt(max(0,1-(x/a_)**2)),z])
L=[]; metal=[]
for sg in(1,-1):
    L.append(tube(catmull([onband(sg*.020,1.026,.006),onband(sg*.012,1.027,.010),onband(sg*.002,1.024,.013)],7),.0024,.0024,6,vs=60))
    L.append(tube(catmull([onband(sg*.002,1.024,.012),onband(sg*.012,1.020,.017),onband(sg*.021,1.004,.018),onband(sg*.019,.988,.017),onband(sg*.010,.992,.017),onband(sg*.004,1.010,.016),onband(0,1.022,.013)],15),.0024,.0024,6,vs=60))
    e=[onband(0,1.022,.014),onband(sg*.006,1.004,.017),onband(sg*.0095,.980,.016),onband(sg*.011,.955,.020),onband(sg*.012,.930+.006*sg,.025)]; L.append(tube(catmull(e,12),.0024,.0024,6,vs=60))
    d_=unit(e[-1]-e[-2]); metal.append(tube(np.array([e[-1]-d_*.001,e[-1]+d_*.013]),.0030,.0030,8,vs=10)); 
    c=onband(sg*.021,1.026,.0095); ring=[c+np.array([np.cos(q)*.0042,0,np.sin(q)*.0042]) for q in np.linspace(0,2*np.pi,11)]; metal.append(tube(np.array(ring),.0013,.0013,5,cap=False))
L.append(tube(np.array([onband(-.0045,1.0235,.015),onband(.0045,1.0235,.015)]),.0042,.0042,8,vs=60))
v,f,u=join(L); add('string',v,f,u,'string',one(len(v),'Hips'))
# zip pulls on the hem
for sg in(1,-1):
    z_=OUT['zip'+('L' if sg>0 else 'R')]['v']; p=z_[z_[:,2]<PP['HEM']-.03].mean(0)+[0,-.004,0]
    for zc,wd,hh in((.010,.0032,.004),(-.004,.0026,.009)): metal.append(tube(np.array([p+[0,-.0012,zc+hh],p+[0,-.0014,zc-hh]]),wd,.0012,8,power=.6))
v,f,u=join(metal); w,_,_=follow(v); lo=v[:,2]<1.0; hipm=(np.abs(v[:,0])<.034); w={k:x*(~hipm) for k,x in w.items()}; w['Hips']=w.get('Hips',0)+hipm*1.; add('metal',v,f,u,'metal',w)
# --- pins on her right chest
def poly(pts,h,bev=.0012):
    pts=np.asarray(pts,float); n=len(pts); ar=.5*np.sum(pts[:,0]*np.roll(pts[:,1],-1)-np.roll(pts[:,0],-1)*pts[:,1]); pts=pts if ar>0 else pts[::-1]
    c=pts-0; d=unit(np.roll(pts,-1,0)-np.roll(pts,1,0)); no=np.stack([d[:,1],-d[:,0]],1); ins=pts-no*bev
    v=np.vstack([np.c_[pts,np.zeros(n)],np.c_[pts,np.full(n,h*.6)],np.c_[ins,np.full(n,h)]]); f=[]
    for k in(0,1): f+=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for i in range(n)]
    from mathutils.geometry import tessellate_polygon
    f+=[tuple(2*n+q for q in (t if (lambda a,b:a[0]*b[1]-a[1]*b[0])(ins[t[1]]-ins[t[0]],ins[t[2]]-ins[t[0]])>0 else t[::-1])) for t in tessellate_polygon([[Vc((x,y,0)) for x,y in ins]])]
    return v,f
star=lambda R,r=.47,n=5:[(np.sin(k*np.pi/n)*(R if k%2==0 else R*r),np.cos(k*np.pi/n)*(R if k%2==0 else R*r)) for k in range(2*n)]
def circ(c,r,n=12,sq=.8): return [(c[0]+r*np.cos(q),c[1]+r*sq*np.sin(q)) for q in np.linspace(0,2*np.pi,n,endpoint=False)]
note=[circ((-.0085,-.011),.0062),circ((.0085,-.008),.0062),[(-.0045,-.011),(-.0022,-.011),(-.0022,.006),(-.0045,.006)],[(.0125,-.008),(.0147,-.008),(.0147,.009),(.0125,.009)],[(-.0045,.005),(.0147,.008),(.0147,.0145),(-.0045,.0115)]]
bolt=[(.004,.019),(-.0095,-.002),(-.0015,-.001),(-.006,-.019),(.0095,.004),(.001,.003),(.0085,.018)]
jt=BVHTree.FromPolygons([tuple(x) for x in JV],JF)
def place(shape,x,z,rot,h=.0028,sc=1.):
    l=jt.ray_cast(Vc((x,-.6,z)),Vc((0,1,0))); 
    if l[0] is None: raise SystemExit(f'pin misses the jacket {x} {z}')
    nn=np.mean([np.array(jt.ray_cast(Vc((x+a,-.6,z+b)),Vc((0,1,0)))[1] or (0,-1,0)) for a in(-.012,0,.012) for b in(-.012,0,.012)],0); nn=nn if nn[1]<0 else -nn; nn=nn/np.linalg.norm(nn)
    X=unit(np.cross([0,0,1],nn)); Y=np.cross(nn,X); c,s=np.cos(rot),np.sin(rot); o=[]
    for q in shape:
        v,f=poly(np.array(q)*sc,h); xy=v[:,:2]@np.array([[c,s],[-s,c]]); o.append((np.array(l[0])+xy[:,:1]*X+xy[:,1:2]*Y+nn*(v[:,2:3]+.0012),f,np.zeros((sum(map(len,f)),2))))
    return join(o)
for n_,sh_,x,z,rot,m,sc in(('pinNote',note,-.112,1.226,.10,'pinpink',1.15),('pinStar',[star(.0125)],-.093,1.208,.2,'gold',1.12),('pinBolt',[bolt],-.110,1.166,-.12,'gold',1.12)):
    v,f,u=place(sh_,x,z,rot,sc=sc); w,_,_=follow(v.mean(0)[None]); add(n_,v,f,u,m,{k:np.full(len(v),x_[0]) for k,x_ in w.items()})
# --- woven bracelets on her right wrist
L=[]
for i,(h,r) in enumerate(((-.034,.0258),(-.024,.0250),(-.014,.0246))):
    c=J['LeftHand']+fd*h; e1=np.cross(fd,[0,1,0]); e1/=np.linalg.norm(e1); e2=np.cross(fd,e1); q=np.linspace(0,2*np.pi,25); tilt=.0025*np.sin(q+i*2)
    P=mx(c+np.cos(q)[:,None]*e1*r+np.sin(q)[:,None]*e2*r*.93+tilt[:,None]*fd); L.append(tube(P,.0031,.0024,7,cap=False,uo=0,vs=1/.155*4,us=1)); L[-1][2][:,0]=L[-1][2][:,0]/3+i/3
c=mx(J['LeftHand']-fd*.034+np.array([0,-.02,-.018])); 
for k in(-1,1): L.append(tube(catmull([c,c+[k*.003,-.004,-.012],c+[k*.005,-.003,-.026],c+[k*.004,0,-.040]],8),np.r_[np.full(6,.0014),.003,.0022],np.r_[np.full(6,.0014),.003,.0022],6,vs=20)); 
v,f,u=join(L); add('bracelet',v,f,u,'bracelet',warm(v,'Right'))
