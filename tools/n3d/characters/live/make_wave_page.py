"""makes rio-wave.json and, with a folder as argument, a stand-alone copy of the Wave game with Rio (own files for the body tracker, for a private test page)."""
import json,sys,os,shutil,re
SRC='/dev/shm/friends/main/public/n3d'; HERE=os.path.dirname(os.path.abspath(__file__)); V='/dev/shm/friends/voice/voice-rio'
c=json.load(open(SRC+'/live/t-wave.json')); L=json.load(open(V+'/lines.json'))
c.update(title='Rio: the arm wave',model='../friends/rio-live.glb',voice='./voice-rio/',rio={'name':'Rio'},log={'off':1},credit='Rio: based on Snow Rig (CC) Blender Foundation | studio.blender.org · moves: mocap.cs.cmu.edu')
c['fit']={"head":1.12,"arm":1,"leg":1,"shoulder":1.25,"hand":1.05,"toe":0,"look":[1.0,.85],"thumb":.45,"tuck":[.3,.1,.05],"mouth":1.0,"hair":0,"top":.2}
for k in('shape','brain','live','door'): c.pop(k,None)
c['mods']=['rio']+[m for m in c['mods'] if m not in('live','brain','door')]
names=[n for l in c['wave']['more'].values() for n in l]+c['say']; c['wave']['more']={}; c['wave']['desk']['voice']='./voice-rio/'; c['say']=[n for n in dict.fromkeys(names) if n in L]; c.setdefault('chat',{})['voice']='./voice-rio/'; c['chat']['buttons']=[b for b in c['chat'].get('buttons',[]) if b not in('back','tired')]
js=json.dumps(c); open(HERE+'/rio-wave.json','w').write(js); print(len(c['say']),'lines, missing',[n for n in names if n not in L][:10])
if len(sys.argv)>1:
    O=sys.argv[1]; shutil.rmtree(O,ignore_errors=True); os.makedirs(O+'/live/mods'); os.makedirs(O+'/puppet'); os.makedirs(O+'/friends'); os.makedirs(O+'/mp/wasm')
    for f in os.listdir(SRC+'/live'):
        if f.endswith('.js') or f in('motions.json','motions.bin','wave-song.mp3','fin.mp3','creature.bin','creature.json','creature-body.json'): shutil.copy(f'{SRC}/live/{f}',O+'/live/')
    for f in c['mods']+['voice-line','voice.worker','guard-boot']:
        p=f'{SRC}/live/mods/{f}.js'
        if os.path.exists(p): shutil.copy(p,O+'/live/mods/')
    shutil.copy(HERE+'/rio.js',O+'/live/mods/'); open(O+'/live/rio-wave.json','w').write(js); shutil.copytree(V,O+'/live/voice-rio')
    for f in('moves.bin','moves.json','plate_w.jpg','song.mp3','pose.task'): shutil.copy(f'{SRC}/puppet/{f}',O+'/puppet/')
    M='/dev/shm/friends/web/node_modules/@mediapipe/tasks-vision/'
    for f in('vision_wasm_internal.js','vision_wasm_internal.wasm'): shutil.copy(M+'wasm/'+f,O+'/mp/wasm/')
    shutil.copy(M+'vision_bundle.mjs',O+'/mp/vision_bundle.mjs'); shutil.copy('/dev/shm/friends/web/rio-live.glb',O+'/friends/')
    e=open(O+'/live/engine.js').read(); a="const MPV = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/'"; assert a in e; e=e.replace(a,"const MPV = new URL('../mp/', import.meta.url).href"); a="Q.get('c') : 'nova';"; assert a in e; e=e.replace(a,"Q.get('c') : 'rio-wave';"); open(O+'/live/engine.js','w').write(e)
    # the page host serves only known file kinds: model and data files travel as .wasm
    for p in('friends/rio-live.glb','puppet/moves.bin','puppet/pose.task','live/motions.bin','live/creature.bin'): os.rename(f'{O}/{p}',f'{O}/'+re.sub(r'[.][a-z]+$','.wasm',p))
    for f in os.listdir(O+'/live'):
        if f.endswith(('.js','.json')) :
            q=f'{O}/live/{f}'; e=open(q).read(); n=e.replace('rio-live.glb','rio-live.wasm').replace('moves.bin','moves.wasm').replace('pose.task','pose.wasm').replace("u('.bin')","u('.wasm')").replace('creature.bin','creature.wasm')
            if n!=e: open(q,'w').write(n)
    h=open(SRC+'/play.html').read(); h=h.replace('<title>Live character</title>','<title>Rio: the arm wave</title>\n<meta name="claude:search" content="A dance game: Rio, a 3D popper boy, teaches the arm wave step by step, wrist, elbow, shoulder. The player copies him in front of the camera, or uses a finger.">').replace('Loading Nova…','Loading Rio…').replace('Nova, a 3D dancer in her room','Rio, a 3D dancer in his room').replace('Ellie Rig (CC)','Snow Rig (CC)').replace('<script src="live/mods/guard-boot.js"></script>','')
    # all voice lines in one file: a tiny road in front of fetch cuts them out
    VD=O+'/live/voice-rio'; ix={}; b=b''
    for f in sorted(os.listdir(VD)):
        if f.endswith('.mp3'): d=open(f'{VD}/{f}','rb').read(); ix[f]=[len(b),len(d)]; b+=d; os.remove(f'{VD}/{f}')
    open(O+'/live/voice-rio/all.wasm','wb').write(b); open(O+'/live/voice-rio/all.json','w').write(json.dumps(ix))
    h=h.replace('<script type="importmap">','''<script>{ const F = window.fetch.bind(window), dir = new URL('live/voice-rio/', location.href).href; let all; window.fetch = (u, o) => { const s = String(u && u.url || u), m = /voice-rio\\/([a-z0-9_]+\\.mp3)/i.exec(s); if (!m) return F(u, o); all = all || Promise.all([F(dir + 'all.json').then(r => r.json()), F(dir + 'all.wasm').then(r => r.arrayBuffer())]); return all.then(([ix, b]) => ix[m[1]] ? new Response(b.slice(ix[m[1]][0], ix[m[1]][0] + ix[m[1]][1])) : new Response('', { status: 404 })); }; }</script>\n<script type="importmap">''')
    for f in('uppulse.js','upscript.js','live.js'):
        if os.path.exists(f'{O}/live/{f}'): os.remove(f'{O}/live/{f}')
    h=re.sub(r',"https://cdn.jsdelivr.net/npm/@mediapipe[^"]*":"[^"]*"','',h); open(O+'/index.html','w').write(h); print(sum(os.path.getsize(os.path.join(d,f)) for d,_,F in os.walk(O) for f in F)/1e6,'MB',sum(len(F) for _,_,F in os.walk(O)),'files')
