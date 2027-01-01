"""NOVA-WRAP, step B: the new hair on New Nova.   python3 tools/n3d/novawrap/hair/apply.py IN.glb OUT.glb      (about 15 s, no graphics card)
IN = public/n3d/puppet/nova-film.glb or the head stage's output (or this stage's own output: it can run again).
What it does: takes the finished reduced hair (data/hair.npz + data/hair.webp, made once by make/ from the two generated models), puts it on her head with the shared transform align.json (x_her = s*R@x + t),
lifts loose strands and cap out of her face skin where they would cut it (her Face mesh as it is in IN), skins it to her bones (cap, braid, band, loose strands: Head; the tail along Pony1..Pony4 with wide soft weights),
removes her old hair (Hair, Tail, TailMid, TailFar) and packs the model again. The new hair = three whole levels named Tail / TailMid / TailFar, material nova_face3mane, painted by live/mods/wrap.js.
Point colours for the paint: r = shade (dark at the skirt under the hairline), g = how late it swings (0 fixed .. 1 tip), b = 1 tail, .5 loose strand, 0 cap and braid, .25 band; a = a number that differs from lock to lock.
Needs: W (work folder, default /dev/shm/nw/) with npm/node_modules (@gltf-transform/core, extensions, functions, meshoptimizer). Env: ALIGN=path (default: ../align.json beside this folder, then W/align.json), CLEAR=0 (no lifting out of the face)."""
import subprocess,sys,os,shutil,json
H=os.path.dirname(os.path.abspath(__file__)); W=os.environ.get('W','/dev/shm/nw/'); 
if len(sys.argv)<3: sys.exit(__doc__)
IN,OUT=os.path.abspath(sys.argv[1]),os.path.abspath(sys.argv[2]); D=os.path.join(W,'hair/ap'); shutil.rmtree(D,ignore_errors=True); os.makedirs(D); os.environ['NF']=D
def run(what,cmd,cwd=None):
    r=subprocess.run(cmd,cwd=cwd,capture_output=True,text=True); t=[l for l in (r.stdout+r.stderr).splitlines() if 'quantize' not in l and 'prune' not in l]; print('--',what+':','\n   '.join(t[-8:]),flush=True)
    if r.returncode: sys.exit('STOPPED at: '+what)
for f in ('unpack','build'): shutil.copy(f'{H}/{f}.mjs',f'{W}/npm/wh_{f}.mjs')
run('unpack',['node','wh_unpack.mjs',IN,D],cwd=W+'/npm')
import numpy as np; sys.path.insert(0,H); from g import *
from scipy.spatial import cKDTree
need=[j for j in ('Head','Pony1','Pony2','Pony3','Pony4') if j not in JI]+[x for x in ('Face',) if x not in M['meshes']]
if need: sys.exit('STOPPED: the base has no '+', '.join(need))
AL=next((p for p in (os.environ.get('ALIGN'),H+'/../align.json',W+'/align.json') if p and os.path.exists(p)),None)
if not AL: sys.exit('STOPPED: no align.json (the shared transform of the head helper)')
a=json.load(open(AL)); S=float(a['s']); Ra=np.array(a['R'],float).reshape(3,3); ta=np.array(a['t'],float); print('-- transform from',os.path.relpath(AL),'scale',round(S,4))
Z=np.load(H+'/data/hair.npz'); un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-20); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
V=S*Z['V'].astype(float)@Ra.T+ta; N=un(Z['N'].astype(float)@Ra.T); TN=un(Z['T'].astype(float)@Ra.T); kind=Z['kind']; tip=Z['tip'].astype(float); u=Z['u'].astype(float); shade=Z['shade'].astype(float); rnd=Z['rnd'].astype(float); F=[Z['F0'],Z['F1'],Z['F2']]; skirt=Z['isk'].astype(bool)
# ---- the tail follows her tail bones: the generated body holds its head tilted, so on her upright head its tail would stand out sideways like in wind. One turn round the middle of the band
# brings the middle line of the tail onto the line of her bones Pony1..Pony4 (least squares, at most TURNMAX degrees); the band stays where it is, the first bit of the tail blends.
P=[WREST[JI['Pony%d'%k]][:3,3] for k in (1,2,3,4)]; seg=[np.linalg.norm(P[i+1]-P[i]) for i in range(3)]; seg.append(np.mean(seg)); cum=np.r_[0,np.cumsum(seg)]/np.sum(seg)      # where each bone starts along the chain, 0..1
chain=np.array(P+[P[3]+(P[3]-P[2])/np.linalg.norm(P[3]-P[2])*seg[3]]); cl=S*Z['cl'].astype(float)@Ra.T+ta; band=S*Z['bandc'].astype(float)@Ra.T+ta; arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(cl,axis=0),axis=1))]; arc/=arc[-1]
uu=np.linspace(.15,1,18); A_=np.stack([np.interp(uu,arc,cl[:,k]) for k in range(3)],1)-band; B_=np.stack([np.interp(uu,cum,chain[:,k]) for k in range(3)],1)-band; Uu,Sg,Vt=np.linalg.svd(B_.T@A_); Dg=np.diag([1,1,np.sign(np.linalg.det(Uu@Vt))]); Rt=Uu@Dg@Vt
ang=np.arccos(np.clip((np.trace(Rt)-1)/2,-1,1)); ax=np.array([Rt[2,1]-Rt[1,2],Rt[0,2]-Rt[2,0],Rt[1,0]-Rt[0,1]]); ax/=np.linalg.norm(ax)+1e-12; TM=np.radians(float(os.environ.get('TURNMAX','50'))); ang=min(ang,TM)*float(os.environ.get('TURN','0'))
def turn(X,w,piv=None):
    th=(ang*w)[:,None]; q=X-(piv if piv is not None else 0); r=q*np.cos(th)+np.cross(ax,q)*np.sin(th)+ax*(q@ax)[:,None]*(1-np.cos(th)); return r+(piv if piv is not None else 0)
wt=np.where(kind==2,ss(.0,.16,u),0.); before=np.sqrt(((A_-B_)**2).sum(1).mean()); V=turn(V,wt,band); N=turn(N,wt); TN=turn(TN,wt); cl=turn(cl,ss(.0,.16,arc),band); A2=np.stack([np.interp(uu,arc,cl[:,k]) for k in range(3)],1)-band
print(f"-- tail: band middle {band.round(3)}, Pony1 starts {P[0].round(3)} = {np.linalg.norm(band-P[0])*1000:.0f} mm apart; tail turned {np.degrees(ang):.0f} degrees onto the bone line: middle line to bone line {before*1000:.0f} -> {np.sqrt(((A2-B_)**2).sum(1).mean())*1000:.0f} mm (rms); bone chain {np.sum(seg)*1000:.0f} mm, tail {np.linalg.norm(np.diff(cl,axis=0),axis=1).sum()*1000:.0f} mm")
# ---- out of her face: hair that rides on the head must not lie under her skin (her face may have been reshaped by the head stage)
rep={}
if os.environ.get('CLEAR','1')!='0':
    # her face normals come from her triangles (a reshaped face may carry empty normals)
    fp=skin('Face'); fi=arr('Face','I'); fn=np.zeros_like(fp); gn=np.cross(fp[fi[:,1]]-fp[fi[:,0]],fp[fi[:,2]]-fp[fi[:,0]]); [np.add.at(fn,fi[:,k],gn) for k in range(3)]; fn=un(fn); rng=np.random.default_rng(5); tri=fp[fi]; ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1); pick=rng.choice(len(fi),90000,p=ar/ar.sum()); b=rng.dirichlet([1,1,1],90000); sp=(tri[pick]*b[:,:,None]).sum(1); sn=un((fn[fi[pick]]*b[:,:,None]).sum(1)); tree=cKDTree(sp)
    d,j=tree.query(V); sd=((V-sp[j])*sn[j]).sum(1); rigid=(kind!=2)&~skirt; near=d<.02
    want=np.where(kind==1,.0022,.0012); push=np.where(rigid&near,np.clip(want-sd,0,.012),0.)
    edge=rigid&(kind==0); rep=dict(cut=int((rigid&near&(sd<0)).sum()),deep=float(-sd[rigid&near].min()*1000),moved=int((push>0).sum()))
    # smooth the lift over the mesh so no single point jumps out, then make sure the depth is still reached
    f=F[0]; e=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]; 
    for it in range(6):
        acc=np.zeros(len(V)); cnt=np.zeros(len(V)); np.add.at(acc,e[:,0],push[e[:,1]]); np.add.at(acc,e[:,1],push[e[:,0]]); np.add.at(cnt,e[:,0],1); np.add.at(cnt,e[:,1],1); sm=acc/np.maximum(cnt,1); push=np.where(rigid,np.maximum(push,sm*.9),0.)
    # doubled points at picture seams must move the same way
    key=np.round(V/1e-6).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); mx=np.zeros(inv.max()+1); np.maximum.at(mx,inv,push); push=mx[inv]; dirn=np.zeros((inv.max()+1,3)); np.add.at(dirn,inv,sn[j]); V=V+un(dirn)[inv]*push[:,None]; rep['lift']=float(push.max()*1000)
    # the skirt under the cut edge goes down to her skin and 1.5 mm into it, wherever her skin is near: no slit at ears and nape whatever the head stage did
    ds,js=tree.query(V); sds=((V-sp[js])*sn[js]).sum(1); dn=skirt&(kind!=2)&(ds<.02)&(sds>-.0015); V[dn]=V[dn]-sn[js[dn]]*(sds[dn]+.0015)[:,None]; rep['skirt']=int(dn.sum())
    bd=np.flatnonzero((np.abs(shade-.80)<.03)|((kind==1)&~skirt)); tb_=cKDTree(V[bd]); fr_=np.flatnonzero(skirt&(kind!=2)&(V[:,2]>.0)&(tree.query(V)[0]<.014)); q_=V[bd[tb_.query(V[fr_])[1]]]; jq_=tree.query(q_)[1]; V[fr_]=sp[jq_]-sn[jq_]*.0012      # in front the skirt drops straight from the cut edge to her skin: no dark fins at the hairline
    d2,j2=tree.query(V); sd2=((V-sp[j2])*sn[j2]).sum(1); ed=(np.abs(shade-.80)<.05)&(kind==0)&(d2<.03); fr=ed&(V[:,2]>.02); ea=ed&(np.abs(V[:,2])<=.02); na=ed&(V[:,2]<-.02)
    for nm,m_ in (('forehead and temples',fr),('round the ears',ea),('nape',na)):
        if m_.any(): print(f"-- cut edge of the cap over her skin, {nm}: middle {np.median(sd2[m_])*1000:.1f} mm, 95 % under {np.quantile(sd2[m_],.95)*1000:.1f} mm, most {sd2[m_].max()*1000:.1f} mm ({int(m_.sum())} points; the skirt reaches 7 mm inwards)")
    hl=rigid&(kind==0)&near; print(f"-- her face skin: {rep['cut']} hair points lay under it (deepest {rep['deep']:.1f} mm), {rep['moved']} lifted, most {rep['lift']:.1f} mm")
# ---- skin: Head, and the tail along her four tail bones
J0=[.03,cum[1],cum[2],cum[3]]; HW=[.13,.11,.11,.11]; c=[np.where(kind==2,ss(j-(0 if i==0 else h),j+h,u),0.) for i,(j,h) in enumerate(zip(J0,HW))]
for i in range(1,4): c[i]=np.minimum(c[i],c[i-1])
wd=np.stack([1-c[0],c[0]-c[1],c[1]-c[2],c[2]-c[3],c[3]],1); ids=np.array([JI['Head']]+[JI['Pony%d'%k] for k in (1,2,3,4)]); order=np.argsort(-wd,axis=1)[:,:4]; ww=np.take_along_axis(wd,order,1); ww[ww<.004]=0; ww/=ww.sum(1,keepdims=True); jj=np.where(ww>0,ids[order],0)
g=np.where(kind==2,u,np.where(kind==1,tip,0.)); b=np.select([kind==2,kind==1,kind==3],[1.,.5,.25],0.); col=np.stack([shade,np.clip(g,0,1),b,rnd],1)
np.linalg.inv(WREST).transpose(0,2,1).astype(np.float32).tofile(D+'/wh_IBM.bin')
def wnorm(f):
    key=np.round(V/1e-6).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); n=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]); n[skirt[f].any(1)]*=1e-3; o=np.zeros((inv.max()+1,3))        # the skirt under the hairline must not bend the normals of the edge (a bright line)
    for k in range(3): np.add.at(o,inv[f[:,k]],n)
    o=o[inv]; l=np.linalg.norm(o,axis=1,keepdims=True); return np.where(l>1e-12,o/np.maximum(l,1e-12),N)
nn=wnorm(F[0].astype(np.int64))      # one set of points for all three levels, three index lists: the file stays small
for k,x in (('POSITION',V),('NORMAL',nn),('_TAN',TN),('TEXCOORD_0',np.c_[Z['UV'][:,0],1-Z['UV'][:,1]]),('COLOR_0',col),('JOINTS_0',jj),('WEIGHTS_0',ww)): np.asarray(x,np.float32).tofile(f'{D}/wh_Tail_{k}.bin')
for name,f in zip(('Tail','TailMid','TailFar'),F): f.astype(np.uint32).tofile(f'{D}/wh_{name}_I.bin')
tr=skin('Trousers'); json.dump([int(i) for i in np.flatnonzero(tr[:,1]>1.2)],open(D+'/wh_cut.json','w'))
shutil.copy(os.path.join(W,'head/m/apply/face_cut.json'),D); ld=os.path.join(W,'head/m/apply/lashes.npz'); z=np.load(ld); z['P'].tofile(D+'/la_P.bin'); z['N'].tofile(D+'/la_N.bin'); z['F'].tofile(D+'/la_F.bin'); z['C'].tofile(D+'/la_C.bin'); z['T'].tofile(D+'/la_T.bin'); json.dump([str(n) for n in z['names']],open(D+'/la_names.json','w')); 
run('build',['node','wh_build.mjs',D,OUT,H+'/data/hair.webp'],cwd=W+'/npm'); print('written',OUT)
