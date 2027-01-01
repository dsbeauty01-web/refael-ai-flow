/* FRIENDS (lane n61, 1 Jan 2027): Nova's four friends, one small shared file for every game. Nalu (the wave), Klik (isolation and the hit), Tobi (slow motion, the glide, the freeze), Dottie (locking, the point).
   ONE LINE in a page json:   "mods+": ["friend"], "friend": { "who": "nalu" }            (more: "at": [x, z] metres on the floor, "atWide": [x, z], "size": metres, "pals": "pom" | "mog" | "both" | "" = which of the two old room friends stay)
   OR from a game's own code: const { load } = await import('./mods/friend.js'); const nalu = await load(API, 'nalu', { at: [.5, .4] });
   THE CALLS (all are safe at any time, nothing here ever throws into a game):
     load(API, name, place)   -> the friend. place = { at: [x, z], y: metres above the floor (Nalu flies there; the others then stand on a small round stage), size: metres, turn: degrees }
     .look(at)                'child' | 'nova' | a THREE.Vector3 | null = by itself (mostly the child; Nova while she talks)
     .dance(level)            0 = only alive · 1 = its own dance idea, small · 2 = full · 3 = a show. Always on the song's beat (without a song: its own quiet beat)
     .cheer(size)             'small' | 'big' | 'party'
     .freeze(on)              true = a statue until freeze(false)
     .sound(kind)             'hi' (nothing given) | 'move' | 'cheer' | 'hit': made in code, soft, on the next half beat while a song plays
     .pass(power, dir)        a wave or a hit goes THROUGH it (power 0..1, dir 1 = from Nova's side to the child's right, -1 back). Gives the seconds until it comes out at the other end, and fires  friend {k: 'out', who, power}
     .calm(0..1)              how still or slow the child is right now (Tobi's spiral glows with it). Nobody calls it = read from the camera's own numbers
     .hide() .show() .move(x, z) .remove()
   It listens to the same game events as pals.js: start, lift, streak, stepdone, level, win, done, miss, near, freeze, held, wave, name, pick, pause, resume. A miss is a friendly nod, never a sad face.
   HOW A FACE LIVES: the painted eye is covered in the model's own colouring step (no extra points): eyeball, a look that moves, lids in the skin colour read from the model, a mouth that opens. Sharp at every size.
   COST of a friend: 2 draws (body, soft shadow), under 15,000 triangles, under 0.6 MB, no new light, no shadow map. Bones, lids and sounds are made here; the models are our own pictures made 3D with Tripo v3.1. Debug: window.FRIENDS */
const BASE = new URL('../friends/', import.meta.url).href, PI = Math.PI;
export const NAMES = ['nalu', 'klik', 'tobi', 'dottie'];
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, bell = x => Math.sin(PI * cl(x)), ez = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const R = window.FRIENDS = window.FRIENDS || { list: [], info: {}, log: [] }; let GL = null;

/* ---------- the face: written into the material's colouring ---------- */
const VERT = `attribute vec2 _fx;varying vec3 vR;varying vec2 vF;varying float vG;uniform mat4 uRest;uniform vec4 uG[10];uniform float uUnit;uniform vec3 uSw;
  float gl(vec2 f){int p=int(f.y*16.+.5);vec4 g=uG[p];float d=(f.x-g.x)/g.z;return g.y*exp(-d*d)+g.w;}`;
const FRAG = `varying vec3 vR;varying vec2 vF;varying float vG;uniform vec3 uO,uX,uU,uF,uSk[8],uGc,uC[4],uRc;uniform vec4 uE[2],uMo,uG[10];uniform vec2 uLid[2],uGz;uniform float uOpen,uFz,uSmile,uTm,uRim;vec3 fEmi=vec3(0.),fEye=vec3(0.);float fFlat=0.,fGls=0.;
  float cov(float d,float w){return clamp(.5-d/max(w,1e-5),0.,1.);}`;
/* eyes of a soft animal: 0 = one dark oval (Nalu), 1 = white eyeball with an iris (Tobi, Dottie) */
const EYES = `{vec3 fr=vR-uO;vec2 fp=vec2(dot(fr,uX),dot(fr,uU));float fz=dot(fr,uF);if(fz>uFz){for(int i=0;i<2;i++){vec2 q=(fp-uE[i].xy)/uE[i].zw;float d=length(q);if(d<1.7){
  float aa=length(fwidth(q))*.75;float wx=clamp(q.x*.39+.5,0.,1.),wy=clamp(q.y*.39+.5,0.,1.);vec3 sk=mix(mix(uSk[i*4+1],uSk[i*4],wy),mix(uSk[i*4+2],uSk[i*4+3],wx),abs(q.x)/(abs(q.x)+abs(q.y)+.001));
  float asp=uE[i].z/uE[i].w;vec2 p2=vec2(q.x*asp,q.y);vec2 gz=uGz*vec2(.34*asp,.26);vec3 e;
  #if EYE==0
    e=mix(uC[1],uC[0],smoothstep(-1.,.35,q.y+.25*q.x*q.x));vec2 a=p2-gz*.9-vec2(0.,-.42);e=mix(e,uC[2],exp(-dot(a*vec2(1.5,2.1),a*vec2(1.5,2.1))*2.2)*.75);
    vec2 h=p2-gz*.55-vec2(.06,.50);e=mix(e,vec3(1.),cov(length(h*vec2(1.18,1.))-.235,aa));h=p2-gz*.55-vec2(-.17,-.02);e=mix(e,vec3(1.,.93,.95),cov(length(h)-.085,aa)*.85);
  #else
    e=uC[3]*(1.-.30*smoothstep(.35,1.05,q.y)-.16*smoothstep(.7,1.,d));vec2 a=p2-gz-vec2(0.,-.02);float r=length(a),ri=IRIS;e=mix(e,mix(uC[1],uC[0],smoothstep(-.9*ri,.5*ri,a.y)),cov(r-ri,aa*1.1));e=mix(e,uC[2],cov(r-ri*.62,aa*1.1));
    vec2 h=a-vec2(.34,.40)*ri;e=mix(e,vec3(1.),cov(length(h)-.27*ri,aa));h=a-vec2(-.34,-.38)*ri;e=mix(e,vec3(1.,.96,.9),cov(length(h)-.11*ri,aa)*.7);
  #endif
  float c=uLid[i].x,hp=uLid[i].y,x2=q.x*q.x;float yu=mix(1.5,-.20,c)-mix(.72,-.34,smoothstep(.80,1.,c))*x2,yl=mix(-1.5,-.30,smoothstep(.5,1.,c))+mix(0.,.34,smoothstep(.80,1.,c))*x2;float ya=.30-.85*x2;yu=mix(yu,ya,smoothstep(.1,.9,hp));yl=mix(yl,ya,smoothstep(.0,.8,hp));   /* joy: both lids meet in one clean curved line */
  yu+=(i==0?.17:-.17)*q.x*min(1.,c*1.6);float ins=cov(d-1.03,aa),lid=max(cov(yu-q.y,aa),cov(q.y-yl,aa));
  #if LIDREST==1
    lid=max(lid,0.);
  #endif
  vec3 lc=sk*(1.-.12*smoothstep(.5,0.,abs(q.y-yu))*step(yu,q.y));float pat=1.-smoothstep(PATCH,PATCH+.24,d);diffuseColor.rgb=mix(diffuseColor.rgb,e,ins);diffuseColor.rgb=mix(diffuseColor.rgb,lc,lid*pat);
  float vis=step(.06,c+hp);float ln=max(cov(abs(q.y-yu)-.055-.03*c,aa)*step(.06,c)*(1.-smoothstep(.4,.8,hp)),cov(abs(q.y-ya)-ARC,aa*1.2)*smoothstep(.55,.9,hp)*cov(abs(q.x)-.80,aa*1.5))*cov(d-1.12,aa);diffuseColor.rgb=mix(diffuseColor.rgb,uC[0]*.5,ln*.92*vis);
  fFlat=max(fFlat,max(ins*(1.-lid),lid*pat));fGls=max(fGls,ins*(1.-lid));}}
  vec2 m=(fp-uMo.xy)/uMo.z;if(uOpen>.02&&abs(m.x)<1.3&&abs(m.y)<2.4){float w=mix(.66,.96,uSmile),mx=m.x/w,k=1.-mx*mx,aa=length(fwidth(m))*.75;if(k>0.){float top=-uMo.w/uMo.z*(1.-m.x*m.x),bot=top-uOpen*MOUTHH*sqrt(k);float in_=cov(m.y-top,aa)*cov(bot-m.y,aa);
    vec3 mc=mix(vec3(.22,.018,.035),vec3(.07,.004,.012),smoothstep(bot,top,m.y));vec2 tg=vec2(mx*1.05,(m.y-bot)/(uOpen*MOUTHH)*1.25+.05);mc=mix(mc,vec3(.86,.16,.19),cov(length(tg)-.58,aa*1.5));diffuseColor.rgb=mix(diffuseColor.rgb,mc,in_);float rim=(1.-in_)*cov(m.y-top-.05,aa)*cov(bot-m.y-.10,aa);diffuseColor.rgb*=1.-.45*rim;fFlat=max(fFlat,in_);}}}}`;

/* ---------- load one friend ---------- */
async function gltf() { if (!GL) { const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]); GL = new GLTFLoader(); GL.setMeshoptDecoder(MeshoptDecoder); } return GL; }
export async function load(API, name, place = {}) {
  if (!NAMES.includes(name)) throw Error('no friend named ' + name);
  const { T, scene } = API, lod = place.lod ?? (API.LITE ? '.far' : API.level >= 2 ? '.mid' : ''), [g, mod] = await Promise.all([gltf().then(l => l.loadAsync(BASE + name + lod + '.glb')), import('../friends/' + name + '.js')]), D = mod.default, EX = g.scene.userData, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  let mesh = null; const b = {}; g.scene.traverse(o => { if (o.isSkinnedMesh) mesh = o; if (o.isBone) b[o.name] = o; }); const sk = mesh.skeleton, G = new T.Group(), body = new T.Group(); G.name = 'friend-' + name; body.add(g.scene); G.add(body); scene.add(G); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = false;
  /* rest places of the bones in the model (all bones are unturned at rest) */
  const P0 = {}, par = {}; for (const n in b) { const v = V(); for (let o = b[n]; o && o.isBone; o = o.parent) v.add(o.position); P0[n] = v; par[n] = b[n].parent && b[n].parent.isBone ? b[n].parent.name : null; } const rest = Object.fromEntries(Object.keys(b).map(n => [n, b[n].position.clone()]));
  const F_ = EX.face, c3 = a => new T.Color(a[0], a[1], a[2]), v3 = a => new T.Vector3(...a), hex = h => new T.Color(h);
  const ri = sk.bones.findIndex(o => o.name === 'root'), U = { uRest: { value: sk.boneInverses[ri].clone().multiply(mesh.bindMatrix) }, uO: { value: v3(F_.o) }, uX: { value: v3(F_.x) }, uU: { value: v3(F_.u) }, uF: { value: v3(F_.f) }, uE: { value: F_.eyes.map(e => new T.Vector4(...e)) }, uSk: { value: F_.skin.flat().map(a => c3(a).multiplyScalar(D.gain || 1)) }, uMo: { value: new T.Vector4(...F_.mouth) }, uLid: { value: [new T.Vector2(), new T.Vector2()] }, uGz: { value: new T.Vector2() }, uOpen: { value: 0 }, uSmile: { value: 1 }, uFz: { value: D.faceZ ?? 0 }, uTm: { value: 0 }, uRim: { value: D.rim ?? .34 }, uRc: { value: hex(D.rimCol || '#000000') }, uUnit: { value: 1 }, uSw: { value: new T.Vector3(0, 0, .3) }, uG: { value: Array.from({ length: 10 }, () => new T.Vector4(0, 0, .2, 0)) }, uGc: { value: hex(D.glow) }, uC: { value: (D.eye || ['#000', '#000', '#000', '#fff']).map(hex) }, ...(D.uniforms ? D.uniforms(T, EX) : {}) };
  const m0 = mesh.material, mat = mesh.material = new T.MeshStandardMaterial({ map: m0.map, normalMap: m0.normalMap, roughness: D.rough ?? .7, metalness: 0 }); mat.envMapIntensity = D.env ?? .8; if (m0.normalMap) mat.normalScale.setScalar(D.bump ?? .7); if (mat.map) mat.map.anisotropy = 4;
  mat.defines = { ...mat.defines, EYE: D.eyeKind | 0, IRIS: (D.iris || .6).toFixed(3), MOUTHH: (D.mouthH || 1.1).toFixed(2), LIDREST: 0, PATCH: (D.patch || 1.16).toFixed(2), ARC: (D.arc || .12).toFixed(3) }; const face = D.face || EYES;
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = VERT + '\n' + (D.vertHead || '') + '\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvR=(uRest*vec4(position,1.)).xyz;vF=_fx;vG=gl(_fx);transformed+=normal*vG*${(D.bulge || 0).toFixed(4)}*uUnit;{float sw=(_fx.x-uSw.x)/uSw.z;transformed+=normal*uSw.y*exp(-sw*sw)*step(_fx.y,.01)*uUnit;}`);
    s.fragmentShader = FRAG + '\n' + (D.fragHead || '') + '\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb*=${(D.gain || 1).toFixed(3)};` + (D.ownGlow ? '' : 'float gK=clamp(vG,0.,1.);diffuseColor.rgb*=1.-.85*gK;fEmi+=uGc*(gK*.92+max(0.,vG-.8)*.5);') + (D.paint || '') + face).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,fFlat));').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,fGls);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=fEmi*(1.-fFlat)+fEye;`).replace('#include <opaque_fragment>', 'outgoingLight+=uRc*pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),3.2);outgoingLight+=(diffuseColor.rgb*.75+.06)*(1.-.7*smoothstep(.45,.9,dot(diffuseColor.rgb,vec3(.33))))*pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),2.6)*uRim;\n#include <opaque_fragment>'); }; mat.customProgramCacheKey = () => 'friend-' + name + (m0.normalMap ? 1 : 0);
  U.uUnit.value = 1 / new T.Vector3().setFromMatrixColumn(U.uRest.value, 0).length();
  /* a soft dark spot on the floor */
  const sh = new T.Mesh(shadowGeo(T), shadowMat(T)); sh.rotation.x = -PI / 2; sh.renderOrder = 1; G.add(sh);

  const F = { name, D, EX, g: G, body, mesh, b, U, at: V(), base: 0, level: 0, lv: 0, frozen: false, t: Math.random() * 9, lookAt: null, _calm: null, calmV: 0, act: null, last: '', next: 2 + Math.random() * 2, ch: null, passes: [], q: [], nextBlink: 1, blinkT: -9, wink: 0, sleep: 0, idle: 0, talk: 0, talkT: 0, yaw: 0, pitch: 0, gx: 0, gy: 0, hx: 0, hy: 0, vis: 1, want: 1, ease: {}, log: [], songB: 0 };
  /* ---- tools for a friend's own mover ---- */
  const wq = {}, Qi = new T.Quaternion(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), e1 = new T.Euler(), a1 = V(), a2 = V(), dir0 = {}; for (const n in b) wq[n] = new T.Quaternion();
  const kid = n => { const c = b[n].children.find(o => o.isBone && o.name.replace(/\d+$/, '') === n.replace(/\d+$/, '')) || b[n].children.find(o => o.isBone); const tip = EX.tips && EX.tips[n.replace(/\d+$/, '')]; return c ? P0[c.name] : tip ? v3(tip) : P0[n].clone().add(V(0, -1, 0)); }; for (const n in b) { dir0[n] = kid(n).clone().sub(P0[n]); if (dir0[n].lengthSq() < 1e-8) dir0[n].set(0, 1, 0); dir0[n].normalize(); }
  const PQ = n => par[n] ? wq[par[n]] : Qi, K = F.K = { T, V, b, P0, rest, dir0, wq, U, cl, ss, mix, bell, ez, PI,
   
    /* turn from rest, in the model's own directions, on top of the parent */ rot(n, x, y, z, o = 'YXZ') { b[n].quaternion.setFromEuler(e1.set(x, y, z, o)); wq[n].copy(PQ(n)).multiply(b[n].quaternion); },
    /* point a bone along a direction of the model, whatever the parent does; tw = turn about itself */ dir(n, x, y, z, tw = 0) { a1.set(x, y, z).normalize(); q1.setFromUnitVectors(dir0[n], a1); if (tw) q1.premultiply(q2.setFromAxisAngle(a1, tw)); wq[n].copy(q1); b[n].quaternion.copy(PQ(n)).invert().multiply(q1); },
    world(n, q) { wq[n].copy(q); b[n].quaternion.copy(PQ(n)).invert().multiply(q); },
    shift(n, x, y, z) { b[n].position.set(rest[n].x + x, rest[n].y + y, rest[n].z + z); },
    /* a soft spring: follows late and swings out */ spring(k, want, hz, damp, dt) { const s = F.ease[k] || (F.ease[k] = { x: want, v: 0 }), w = 2 * PI * hz, n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { s.v += ((want - s.x) * w * w - 2 * damp * w * s.v) * h; s.x += s.v * h; } return s.x; },
    glow(p, at, k, w, all = 0) { U.uG.value[p].set(at, k, w, all); } };
  const mv = F.mv = D.make(K, F, API);
  /* ---- place ---- */
  const wide = () => innerWidth > innerHeight * 1.05; F.place = p => { Object.assign(place, p); const at = wide() && place.atWide || place.at || D.at; F.at.set(at[0], place.y ?? D.y ?? 0, at[1]); F.size = place.size || D.size; F.k = F.size / EX.H; F.turn = (place.turn ?? 0) * PI / 180; };
  /* a half screen shows no floor: with "y" a friend who does not fly stands on a small round stage of that height (one more draw) */
  const stage = () => { const y = F.at.y; if (D.fly || y < .06) { if (F.box) F.box.visible = false; return; } const r = Math.max(.15, D.shade[0] * F.size * .50); if (!F.box) { F.box = new T.Mesh(new T.LatheGeometry([[0, 1], [.90, 1], [.97, .985], [1, .95], [1, .90], [.97, .87], [.90, .85], [.90, 0]].reverse().map(q => new T.Vector2(...q)), 36), new T.MeshStandardMaterial({ color: 0x5a4fb0, roughness: .6, vertexColors: true })); const P = F.box.geometry.attributes.position, c = []; for (let i = 0; i < P.count; i++) { const h = P.getY(i), k = h > .999 ? [1.25, 1.2, 1.35] : h > .88 ? [2.3, 1.75, .8] : [.55 + .35 * h, .5 + .35 * h, .7 + .3 * h]; c.push(...k); } F.box.geometry.setAttribute('color', new T.Float32BufferAttribute(c, 3)); scene.add(F.box); } F.box.visible = true; F.box.position.set(F.at.x, 0, F.at.z); F.box.scale.set(r, y, r); };
  const place0 = F.place; F.place = p => { place0(p); stage(); }; F.place(place); F.move = (x, z) => F.place({ at: [x, z], atWide: null }); addEventListener('resize', () => F.place({}));
  /* ---- the calls ---- */
  const note = (k, v) => { F.log.push([+F.t.toFixed(2), k, v]); if (F.log.length > 60) F.log.shift(); };
  F.look = at => { F.lookAt = at || null; return F; };
  F.dance = (n = 1) => { F.level = cl(+n || 0, 0, 3); F.idle = 0; if (F.level && F.act && F.act.n !== 'hi') F.act = null; note('dance', F.level); return F; };
  F.cheer = (size = 'big') => { if (F.frozen) return F; if (F.ch && F.ch.t < F.ch.d * .6 && size !== 'party') return F; const d = { small: .8, big: 1.35, party: 1.5 }[size] || 1.35; F.ch = { size, t: 0, d, p: size === 'small' ? .6 : 1 }; F.idle = 0; F.party = size === 'party' ? 5 : 0; note('cheer', size); if (size !== 'small' || Math.random() < .6) F.sound('cheer'); if (size !== 'small' && API.fx && API.fx.paper && !calmUser()) setTimeout(() => API.fx.paper(F.at.x, F.at.y + F.size, F.at.z + .05, 8, 1), 320); return F; };
  F.freeze = (on = true) => { F.frozen = !!on; F.froze = 0; note('freeze', F.frozen); if (F.frozen) { if (!D.settle) F.ch = null; F.q.length = 0; F.act = null; } return F; };
  F.calm = v => { F._calm = v == null ? null : cl(v); return F; };
  F.pass = (power = .8, dir = 1) => { if (F.frozen) return 0; const d = D.passSec || 1, p = { t: 0, d, p: cl(power, .2, 1), dir: dir < 0 ? -1 : 1 }; F.passes.push(p); if (F.passes.length > 3) F.passes.shift(); F.idle = 0; note('pass', p.p); F.sound(D.passSound || 'move', p.p); return d; };
  F.hi = () => { if (F.frozen) return F; F.act = { n: 'hi', t: 0, d: 1.7, v: 1 }; F.lookAt = null; F.eye = 'child'; F.lookT = 2; F.sound('hi'); note('hi'); return F; }; F.nod = () => { if (!F.frozen) F.act = { n: 'nod', t: 0, d: .9, v: 1 }; return F; };
  F.sound = (kind = 'hi', p = 1) => { play(API, F, kind, p); return F; };
  F.say = sec => { F.talk = Math.max(F.talk, sec); return F; };
  F.hide = () => { F.want = 0; return F; }; F.show = () => { F.want = 1; return F; };
  F.remove = () => { scene.remove(G); if (F.box) { scene.remove(F.box); F.box.geometry.dispose(); F.box.material.dispose(); } mesh.geometry.dispose(); for (const k of ['map', 'normalMap']) mat[k] && mat[k].dispose(); mat.dispose(); R.list.splice(R.list.indexOf(F), 1); };
  F.update = dt => step(API, F, Math.min(.1, dt)); F.bo = { EX, mat }; if (place.hidden) { F.want = F.vis = 0; }
  R.list.push(F); const tri = mesh.geometry.index.count / 3; R.info[name] = { tri, lod: lod || 'near', draws: 2, bones: sk.bones.length }; hook(API); F.update(.001); return F;
}
const calmUser = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let SG = null, SM = null; const shadowGeo = T => SG || (SG = new T.PlaneGeometry(1, 1)), shadowMat = T => { if (!SM) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 1, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); SM = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: 0x1c0f34, transparent: true, opacity: .5, depthWrite: false, toneMapped: false }); } return SM.clone(); };

/* ---------- one picture ---------- */
function step(API, F, dt) {
  const { D, U, K, mv } = F, { cam } = API, rm = calmUser();
  F.vis = ez(F.vis, F.want, 9, dt); F.g.visible = F.vis > .02; if (!F.g.visible) return;
  if (F.frozen) { F.froze += dt; }
  const song = API.song ? API.song() : false, beat = song ? API.beat() : (F.songB += dt * 1.7); if (song) F.songB = beat;
  const s = F.s || (F.s = {}); Object.assign(s, { dt, song, beat, rm });
  /* how calm is the child: the engine's own camera numbers, 1 = still */
  const sm = API.sm || {}, pl = API.pl || {}; if (F._calm === null) { const a = Math.abs(sm.x || 0), m = Math.abs(a - (F.px || 0)) / Math.max(dt, .001) + Math.abs((sm.swing || 0)) * .6; F.px = a; F.calmV = ez(F.calmV, pl.src === 'cam' && pl.seen ? cl(1.15 - m * 1.2) : F.frozen ? 1 : .35, 2.2, dt); } else F.calmV = ez(F.calmV, F._calm, 3, dt); s.calm = F.calmV;
  /* ---- where it looks ---- */
  const hp = F.headP || (F.headP = K.V()), to = F.toP || (F.toP = K.V()); hp.set(F.at.x, F.at.y + F.size * .7, F.at.z); const root = API.root, talking = !!API.talking;
  if (!F.frozen) { F.lookT = (F.lookT || 0) - dt; if (F.lookT <= 0) { F.eye = Math.random() < (talking ? .7 : .3) && F.eye !== 'nova' ? 'nova' : 'child'; F.lookT = F.eye === 'nova' ? .9 + Math.random() * .7 : 2 + Math.random() * 3; F.jx = (Math.random() - .5) * .5; F.jy = (Math.random() - .5) * .25; } }
  const want = F.lookAt || (F.lv > .25 || F.ch ? 'child' : F.eye) || 'child'; if (want === 'nova' && root) to.set(root.position.x, 1.12, root.position.z + .1); else if (want && want.isVector3) to.copy(want); else to.copy(cam.position);
  const dx = to.x - hp.x, dy = to.y - hp.y, dz = to.z - hp.z, yw = cl(Math.atan2(dx, dz), -.85, .85) + F.turn, pt = cl(Math.atan2(dy, Math.hypot(dx, dz)), -.5, .6);
  if (!F.frozen) { F.yaw = ez(F.yaw, yw, 5.5, dt); F.pitch = ez(F.pitch, pt, 5.5, dt); F.gx = ez(F.gx, cl((yw - F.yaw) * 1.6 + (F.jx || 0) * (want === 'child' ? .35 : 1), -1, 1), 16, dt); F.gy = ez(F.gy, cl((pt - F.pitch) * 1.6 + (F.jy || 0), -1, 1), 16, dt); }
  s.yaw = F.yaw; s.pitch = F.pitch; s.at = want;
  /* ---- asleep when nobody is there ---- */
  const here = !F.away && (pl.src === 'cam' ? pl.seen !== false : true); F.idle = here ? 0 : F.idle + dt; F.sleep = ez(F.sleep, F.idle > 12 && !F.ch ? 1 : 0, F.idle > 12 ? 1 : 5, dt); s.sleep = ss(F.sleep);
  /* ---- queue, cheer, small acts ---- */
  if (!F.frozen) { F.t += dt; for (let i = F.q.length - 1; i >= 0; i--) if ((F.q[i].t -= dt) <= 0) F.q.splice(i, 1)[0].f();
    F.lv = ez(F.lv, F.level * (1 - s.sleep), F.level > F.lv ? 3.5 : 2.5, dt); if (F.party > 0) F.party -= dt; if (F.ch) { F.ch.t += dt; if (F.ch.t >= F.ch.d) { if (F.party > 0) F.ch.t = 0; else F.ch = null; } }
    for (const p of F.passes) { p.t += dt; if (p.t >= p.d && !p.out) { p.out = 1; API.fire && API.fire('friend', { k: 'out', who: F.name, power: p.p, dir: p.dir }); } } F.passes = F.passes.filter(p => p.t < p.d + .5);
    if (F.act) { F.act.t += dt; if (F.act.t >= F.act.d) F.act = null; } else if (F.t > F.next && F.lv < .3 && !F.ch && s.sleep < .2 && !rm) { const L = Object.keys(D.acts).filter(a => a !== F.last), n = L[Math.floor(Math.random() * L.length)]; F.act = { n, t: 0, d: D.acts[n], v: Math.random() < .5 ? -1 : 1 }; F.last = n; F.next = F.t + D.acts[n] + .9 + Math.random() * 2.4; }
    F.talk = Math.max(0, F.talk - dt); }
  s.t = F.t; s.lv = F.lv; s.act = F.act; s.u = F.act ? F.act.t / F.act.d : 0; s.ch = F.ch; s.cu = F.ch ? F.ch.t / F.ch.d : 0; s.cp = F.ch ? F.ch.p : 0; s.passes = F.passes;
  /* ---- the body: the friend's own mover ---- */
  const o = s.out || (s.out = {}); const live = !F.frozen || F.froze < (D.settle || 0); s.fz = F.frozen && D.settle ? ss(cl(F.froze / D.settle * 1.15)) : 0; if (F.frozen && !live) F.ch = null;   /* a friend with a statue pose of his own gets a blink of time to land in it */
  if (live || o.sx === undefined) Object.assign(o, { x: 0, y: 0, z: 0, yaw: 0, tilt: 0, roll: 0, sx: 1, sy: 1, happy: 0, open: 0, lids: 0, gx: 0, gy: 0, sh: 1, smile: 1, wide: 0 });
  if (live) mv.pose(s, o, dt); else if (mv.hold) mv.hold(s, o, dt);
  const k = F.k * (.02 + .98 * ss(F.vis)); F.g.position.copy(F.at); F.body.position.set(o.x, o.y, o.z); F.body.scale.set(k * o.sx, k * o.sy, k * o.sx); F.body.rotation.set(o.tilt, o.yaw, o.roll, 'YXZ');
  if (F.box) F.box.visible = F.at.y >= .06 && !D.fly && F.vis > .5;
  const sh = F.g.children[1], hi = cl(1 - ((D.fly ? F.at.y : 0) + o.y) * .9, .35, 1), w = D.shade[0] * F.size * (1.25 - .25 * hi) * F.vis * o.sh; sh.position.set(o.x, .004 - (D.fly ? F.at.y : 0) + .0006 * NAMES.indexOf(F.name), o.z + .02); sh.scale.set(w, w * D.shade[1], 1); sh.material.opacity = .34 + .26 * hi;
  /* ---- the face ---- */
  if (!F.frozen) { if (F.hx > .05) F.nextBlink = Math.max(F.nextBlink, F.t + .5); if (F.t > F.nextBlink) { F.blinkT = F.t; F.nextBlink = F.t + (Math.random() < .2 ? .32 : 1.3 + Math.random() * 2.5); } }
  const bu = (F.t - F.blinkT) / (D.blink || .21), bk = F.frozen ? 0 : bu >= 0 && bu < 1 ? (bu < .3 ? ss(bu / .3) : bu < .5 ? 1 : 1 - ss((bu - .5) / .5)) : 0; F.hx = ez(F.hx, Math.max(o.happy, F.ch ? .95 : 0) * (F.frozen ? 0 : 1), 24, dt); const base = Math.max(o.lids, s.sleep), lid = Math.max(base, bk * (1 - F.hx));
  F.wink = Math.max(0, F.wink - dt); const wk = bell((.5 - F.wink) / .5) * (F.wink > 0 ? 1 : 0); U.uLid.value[0].set(lid, F.hx * (1 - lid)); U.uLid.value[1].set(Math.max(lid, wk), F.hx * (1 - lid) * (1 - wk));
  const tk = F.talk > 0 ? .25 + .6 * Math.abs(Math.sin(F.t * 13.1) * Math.sin(F.t * 7.3 + 1)) : 0; F.mo = ez(F.mo || 0, F.frozen ? Math.min(F.mo || 0, .2) : Math.max(o.open, tk, F.ch ? .85 : 0), 20, dt); U.uOpen.value = F.mo; U.uSmile.value = F.talk > 0 && !F.ch ? .55 : 1; U.uGz.value.set(cl(F.gx + o.gx, -1, 1), cl(F.gy + o.gy, -1, 1)); U.uTm.value = F.t; if (mv.face) mv.face(s, o, { lid, happy: F.hx, open: F.mo, wink: wk });
}

/* ---------- sound: one family for each friend, made in code, through one soft volume ---------- */
let BUS = null, NB = null; function bus(AC) { if (!BUS || BUS.context !== AC) { BUS = AC.createGain(); BUS.gain.value = .2; const c = AC.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 6; BUS.connect(c).connect(AC.destination); NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) d[i] = ((s = s * 16807 % 2147483647) / 2147483647) * 2 - 1; } return BUS; }
export function play(API, F, kind, p = 1) {
  const fn = F.D.sounds[kind] || F.D.sounds.hi; F.heard = (F.heard || 0) + 1; if (F.lastS && performance.now() - F.lastS < 90) return; F.lastS = performance.now(); let wait = 0; const AC = API.AC;
  if (API.song && API.song() && kind !== 'hit') { const bps = API.CFG && API.CFG.song && API.CFG.song.bps || 1.8333, h = (Math.ceil(API.beat() * 2) - API.beat() * 2) / 2 / bps; wait = h < .03 ? 0 : h; }   /* on the next half beat */
  const len = fn.sec || .5; if (!fn.quiet) F.q.push({ t: wait, f: () => F.say(len) }); API.fire && API.fire('snd', { n: 'friend_' + F.name + '_' + kind, g: p }); if (!AC || AC.state !== 'running' && !AC.startRendering || API.MUTE) return;
  try { const out = bus(AC), t0 = AC.currentTime + wait + .005, duck = API.talking ? .4 : 1, v = cl(p, .3, 1) * duck * (F.D.vol && F.D.vol[kind] || 1);
    fn({ AC, t: t0, v,
      tone(t, d, f, o = {}) { const a = AC.createOscillator(), g = AC.createGain(); a.type = o.type || 'sine'; const F0 = [].concat(f); a.frequency.setValueAtTime(F0[0], t0 + t); F0.slice(1).forEach((x, i) => a.frequency[o.step ? 'setValueAtTime' : 'exponentialRampToValueAtTime'](x, t0 + t + d * (i + 1) / (F0.length - 1) * (o.bend || 1))); const pk = (o.v ?? .5) * v; g.gain.setValueAtTime(.0001, t0 + t); g.gain.exponentialRampToValueAtTime(pk, t0 + t + (o.a || .012)); g.gain.exponentialRampToValueAtTime(.0002, t0 + t + d); let n = a; if (o.fm) { const m = AC.createOscillator(), mg = AC.createGain(); m.frequency.value = o.fm[0]; mg.gain.value = o.fm[1]; m.connect(mg).connect(a.frequency); m.start(t0 + t); m.stop(t0 + t + d + .02); } for (const [ty, fr, q] of o.form || []) { const b = AC.createBiquadFilter(); b.type = ty; b.frequency.value = [].concat(fr)[0]; if (fr[1]) b.frequency.linearRampToValueAtTime(fr[1], t0 + t + d); b.Q.value = q || 1; n.connect(b); n = b; } n.connect(g).connect(out); a.start(t0 + t); a.stop(t0 + t + d + .03); },
      noise(t, d, f, o = {}) { const a = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); a.buffer = NB; a.loop = true; b.type = o.type || 'bandpass'; b.Q.value = o.q || 1.2; const F0 = [].concat(f); b.frequency.setValueAtTime(F0[0], t0 + t); F0.slice(1).forEach((x, i) => b.frequency.exponentialRampToValueAtTime(x, t0 + t + d * (i + 1) / (F0.length - 1))); const pk = (o.v ?? .3) * v; g.gain.setValueAtTime(.0001, t0 + t); g.gain.exponentialRampToValueAtTime(pk, t0 + t + (o.a || .01)); g.gain.exponentialRampToValueAtTime(.0002, t0 + t + d); a.connect(b).connect(g).connect(out); a.start(t0 + t, Math.random() * .5); a.stop(t0 + t + d + .03); } }); } catch (e) { R.log.push('sound ' + e.message); }
}

/* ---------- the games' own events, one listener for all friends ---------- */
let hooked = null; function hook(API) { if (hooked === API || !API.on) return; hooked = API; R.API = API; const on = API.on, all = f => R.list.forEach((F, i) => F.want && f(F, i)), later = (F, t, f) => F.q.push({ t, f }); let last = -9;
  const now = () => performance.now() / 1000;
  on('start', () => all((F, i) => later(F, .9 + i * .5, () => F.hi()))); on('wave', () => all((F, i) => later(F, .3 + i * .3, () => F.hi())));
  on('lift', d => { if (d && d.part === 'freeze') return; if (now() - last < 1.4) return; last = now(); const pw = d && d.grade === 'perfect' ? 1 : .6; all((F, i) => later(F, .06 + i * .12, () => { F.pass(pw, 1); if (pw === 1) F.hx = 1; })); });   /* the child's move goes through the friend: that is its answer */
  on('streak', d => { if (d && d.n >= 4 && d.n % 4 === 0) all(F => F.cheer('big')); }); on('stepdone', () => all(F => later(F, .25, () => F.cheer('small')))); on('level', () => all(F => F.cheer('big'))); on('cheer', d => all(F => F.cheer(d && d.kind === 'party' ? 'party' : d && d.kind === 'small' ? 'small' : 'big')));
  on('win', () => all(F => { F.freeze(false); F.cheer('party'); })); on('done', () => all((F, i) => later(F, .5 + i * .3, () => F.hi())));
  on('miss', () => all((F, i) => i === 0 && later(F, .3, () => F.nod()))); on('near', () => all((F, i) => i === 0 && later(F, .1, () => { F.lookAt = null; F.eye = 'child'; F.lookT = 1.5; F.nod(); })));
  on('freeze', () => all(F => F.freeze(true))); on('held', d => all(F => { F.freeze(false); if (d && d.good) F.cheer('big'); })); on('name', d => { if (d && d.by !== 'session' && d.by !== 'memory') all(F => F.cheer('small')); }); on('pick', () => all(F => F.cheer('small')));
  on('pause', () => all(F => { F.away = true; })); on('resume', () => all(F => { F.away = false; F.idle = 0; })); }
Object.defineProperty(R, 'tick', { configurable: true, value: dt => { const a = performance.now(); for (const F of R.list) F.update(dt); R.info.ms = +((R.info.ms || 0) * .95 + (performance.now() - a) * .05).toFixed(3); } });

/* ---------- as an add-on of a page ---------- */
export async function make(API) {
  const O = Object.assign({ who: 'nalu', pals: '', dance: 1 }, API.CFG.friend), ask = API.Q.get('friend'), L = (NAMES.includes(ask) ? [ask] : [].concat(O.who)).filter(n => NAMES.includes(n)).slice(0, 2);
  if (O.lab || O.party) { const L = await import('../friends/lab.js'); try { const r = await L[O.party ? 'party' : 'lab'](API, load, O); return { before(dt) { r && r.tick && r.tick(dt); R.tick(dt); } }; } catch (e) { banner('This friend did not load: ' + (e.message || e)); return { before(dt) { R.tick(dt); } }; } }
  for (const n of L) { try { const F = await load(API, n, { ...O, ...(O[n] || {}) }); F.auto = O.dance; } catch (e) { banner('This friend did not load: ' + n + '. ' + (e.message || e)); } }
  if (window.PALS && O.pals !== 'both') PALS.pals.forEach((p, i) => { if ((i ? 'mog' : 'pom') !== O.pals) p.conf = { at: [0, -60] }; });   /* at most two friends on a phone: the old room friends make room */
  return { before(dt) { for (const F of R.list) if (F.auto) { const w = API.song() ? F.auto : 0; if (F.level !== w && !F.manual) F.level = w; } R.tick(dt); } };
}
function banner(t) { const d = document.createElement('div'); d.textContent = t; d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#c81e1e;color:#fff;font:700 15px/1.3 system-ui,sans-serif;padding:10px 14px;text-align:center'; document.body.append(d); console.error(t); }
