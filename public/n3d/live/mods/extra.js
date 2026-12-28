/* Nova extras: one EARNED reward moment per game, and Nova's friends that are collected on this device. 27 Dec 2026.
   An add-on for the live engine (contract: live/mods/README.md). Design and every trigger: tools/n3d/extra/EXTRA.md.
   The page json switches it on:  "mods": ["fx", "extra"],  "extra": { "game": "up|wave|freeze|energy", "friend": "bop|pip|mimi|lumi", "at": [x, z], "size": .6, ... }
     up     (Up Groove)  BOP  rises beside Nova when the child lifts ON the count several times in a row, and bounces with them
     wave   (Wave)       PIP  takes the wave the child sent back and passes it on, at the child's own speed; a wave train at the win
     freeze (Freeze)     MIMI the child's held shape appears as an ice statue, cracks, and comes alive as their twin
     energy (Energy)     LUMI the child's movement charges the room; when it is full a glowing twin dances every move they make
   Nothing here is random and nothing is given for free: every extra starts from a measured event of the game (lift/streak/win, "YOU HELD IT!", real motion).
   Animals reuse live/creature.js. Cost: nothing is drawn while no extra plays; during an extra one creature (2 body draws + its face), 1 sprite draw, 1 floor ring.
   Kids' rules: never negative (a missed try shows nothing at all), no words that judge, the friend never covers Nova's face or the "You" picture. */

const KEY = 'nova.friends.v1';                     // on this device only: { bop: { n: visits }, ... }. No name, no date, nothing leaves the phone.
const FRIENDS = {                                   // names from the film version (tools/n3d/nova_dance: Bop, Pip, Lumi); Mimi is new (she mimes your statue)
  bop: { name: 'BOP', game: 'up', c: ['#ff9d42', '#fff0d4', '#35c9c0', '#3d2b73'] },
  pip: { name: 'PIP', game: 'wave', c: ['#49c6b6', '#e9fff6', '#ffb02e', '#4b2f78'] },
  mimi: { name: 'MIMI', game: 'freeze', c: ['#ff9ec7', '#fff3f8', '#7c6cf0', '#2c3f7a'] },
  lumi: { name: 'LUMI', game: 'energy', c: ['#c4a6ff', '#fff7ff', '#ffd23f', '#ff6fa8'] }
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, ez = (a, b, k, d) => a + (b - a) * (1 - Math.exp(-k * d)), PI = Math.PI;

export async function make(API) {
  try { return await build(API); } catch (e) { console.error('extra', e); banner('Extras could not start: ' + (e && e.message || e)); return {}; }
}
/* no silent fallback: if the add-on cannot run, the page says so */
function banner(msg) {
  let b = document.getElementById('xerr');
  if (!b) { b = document.createElement('div'); b.id = 'xerr'; b.setAttribute('role', 'alert'); b.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99;background:#c81e3a;color:#fff;font:700 14px/1.3 system-ui,sans-serif;padding:10px 14px;border-radius:12px;text-align:center'; document.body.appendChild(b); }
  b.textContent = msg;
}

async function build(API) {
  const { T, CFG, scene, cam, $, part, pl, sm } = API, X = CFG.extra, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  if (!X || !['up', 'wave', 'freeze', 'energy'].includes(X.game)) throw new Error('the page json has no "extra" block with a game (up, wave, freeze, energy)');
  const fid = X.friend, FR = FRIENDS[fid]; if (!FR) throw new Error('unknown friend "' + fid + '"');
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null; let calm = !!(mq && mq.matches); if (mq && mq.addEventListener) mq.addEventListener('change', e => { calm = e.matches; });
  const XLV = API.Q.get('xlv'), LV = () => XLV != null ? +XLV : API.level | 0;                    // ?xlv=0|1|2: only for testing the look of a slower phone
  const LOG = [], log = (...a) => { LOG.push([+API.clock.toFixed(2), ...a]); };
  const on = (n, f) => API.on(n, d => { try { f(d || {}); } catch (e) { console.warn('extra', n, e); } });

  /* ---------- Nova's friends: kept on this device ---------- */
  let store = {}, saved = true; try { store = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = false; }
  const have = id => !!(store[id] && store[id].n > 0); let counted = false, fresh = false;
  function collect() {                              // once a game: the friend came because the child earned it
    if (counted) return fresh; counted = true; fresh = !have(fid); store[fid] = { n: (store[fid] && store[fid].n || 0) + 1 };
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { saved = false; }
    log(fresh ? 'new friend' : 'friend back', fid, store[fid].n); paint(); shelfT = API.clock + 4; return fresh;
  }

  /* ---------- screen: the friends shelf, the name tag, the energy bar ---------- */
  const css = document.createElement('style'); css.textContent = `
#xsh{position:fixed;right:6px;top:29%;z-index:2;display:flex;flex-direction:column;gap:7px;align-items:flex-start;padding:7px 5px 4px;border-radius:16px;background:#34205f8c;opacity:0;pointer-events:none;transition:opacity .3s}
#xsh.big{flex-direction:row;right:auto;left:50%;transform:translateX(-50%);top:max(64px,calc(env(safe-area-inset-top) + 56px));gap:10px;padding:8px 14px 6px;background:#34205fb8}
#xsh u{display:none;text-decoration:none;font:800 12px/1 inherit;font-family:inherit;color:#fff;letter-spacing:.04em;position:absolute;left:0;right:0;top:-18px;text-align:center;white-space:nowrap;text-shadow:0 1px 0 #34205f}#xsh.big u{display:block}
#xsh i{position:relative;display:block;width:30px;height:30px;border-radius:50%;font-style:normal;margin-bottom:2px;box-sizing:border-box}#xsh.big i{width:44px;height:44px;margin-bottom:13px}
#xsh i.no{border:2px dashed #ffffffa0;color:#ffffffc0;font:800 15px/26px system-ui,sans-serif;text-align:center}#xsh.big i.no{font-size:20px;line-height:40px}
#xsh i.yes{box-shadow:inset 0 -5px 0 #0000001f,0 0 0 2px #fff}#xsh i.yes:before,#xsh i.yes:after{content:'';position:absolute;top:-10%;width:36%;height:36%;border-radius:50%;background:inherit;box-shadow:inherit;z-index:-1}#xsh i.yes:before{left:-8%}#xsh i.yes:after{right:-8%}
#xsh i.yes b{position:absolute;left:18%;right:18%;top:34%;height:22%;background:radial-gradient(circle at 18% 50%,#2a1238 0 16%,transparent 17%),radial-gradient(circle at 82% 50%,#2a1238 0 16%,transparent 17%)}
#xsh i.yes s{position:absolute;left:30%;right:30%;top:52%;height:34%;border-radius:50%;background:#fff;opacity:.92;text-decoration:none}
#xsh i em{display:none;position:absolute;left:-8px;right:-8px;bottom:-13px;font:800 10px/1 system-ui,sans-serif;font-style:normal;color:#fff;text-align:center}#xsh.big i em{display:block}
#xsh i.pop{animation:xpop .9s cubic-bezier(.2,1.6,.4,1)}@keyframes xpop{0%{transform:scale(.2)}55%{transform:scale(1.5)}100%{transform:scale(1)}}
#xtag{position:fixed;left:0;top:0;z-index:2;font-weight:800;font-size:clamp(15px,4.4vw,22px);line-height:1.05;text-align:center;background:#fff;color:#34205f;padding:6px 12px;border-radius:13px;pointer-events:none;opacity:0;white-space:nowrap;box-shadow:0 3px 0 #34205f40}
#xtag small{display:block;font-size:.62em;letter-spacing:.05em;color:#c2410c}
#xen{position:fixed;left:10px;top:31%;height:25vh;width:18px;border-radius:10px;background:#34205f8c;border:2px solid #fff;z-index:2;opacity:0;pointer-events:none;overflow:hidden;transition:opacity .3s;box-sizing:content-box}
#xen i{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(#fff6cf,#ffd23f 30%,#ff9d42);border-radius:8px}
#xenl{position:fixed;left:4px;top:calc(31% + 25vh + 8px);width:34px;text-align:center;font:800 9px/1 system-ui,sans-serif;color:#fff;letter-spacing:.03em;z-index:2;opacity:0;pointer-events:none;text-shadow:0 1px 0 #34205f}
@media (prefers-reduced-motion: reduce){#xsh i.pop{animation:none}}`; document.head.append(css);
  const el = (tag, id) => { const e = document.createElement(tag); e.id = id; document.body.append(e); return e; };
  const shelf = el('div', 'xsh'), tag = el('div', 'xtag'); shelf.setAttribute('aria-label', "Nova's friends"); let shelfT = -9, popId = '';
  function paint() {
    const ids = Object.keys(FRIENDS), n = ids.filter(have).length;
    shelf.innerHTML = `<u>NOVA'S FRIENDS ${n}/${ids.length}${saved ? '' : ' (not saved on this phone)'}</u>` + ids.map(id => have(id)
      ? `<i class="yes${id === popId ? ' pop' : ''}" style="background:${FRIENDS[id].c[0]}"><b></b><s></s><em>${FRIENDS[id].name}${store[id].n > 1 ? ' ×' + store[id].n : ''}</em></i>`
      : `<i class="no">?<em>${id === fid ? 'play!' : ''}</em></i>`).join('');
  }
  paint();
  const meter = X.game === 'energy' ? el('div', 'xen') : null, meterL = meter ? el('div', 'xenl') : null, fill = meter ? meter.appendChild(document.createElement('i')) : null; if (meterL) meterL.textContent = 'ENERGY';

  /* ---------- small sounds made here (no files): logged in window.LOG like every engine sound ---------- */
  const TONE = { x_pop: [[330, 660, 0, .22, 14]], x_new: [[523, 523, 0, .5, 7], [659, 659, .09, .5, 7], [784, 784, .18, .5, 7], [1047, 1047, .27, .8, 5]], x_ice: [[1760, 1760, 0, .7, 6], [2637, 2637, .06, .7, 6]],
    x_crack: [[2093, 1568, 0, .35, 12], [3136, 3136, .03, .3, 16], [0, 0, 0, .07, 30]], x_full: [[392, 392, 0, .5, 6], [523, 523, .08, .5, 6], [659, 659, .16, .5, 6], [784, 784, .24, .5, 6], [1047, 1047, .32, .9, 4]], x_bye: [[660, 440, 0, .25, 12]], x_pass: [[784, 1175, 0, .3, 9]] }, bufs = {};
  function sfx(n, g = .5) {
    (window.LOG || []).push([+API.clock.toFixed(3), n, g]); const ac = API.AC; if (API.FILM || !ac) return;
    if (!bufs[n]) { const sr = ac.sampleRate, len = Math.ceil(sr * 1.3), b = ac.createBuffer(1, len, sr), d = b.getChannelData(0); for (const [f0, f1, at, dur, k] of TONE[n]) { let ph = 0; for (let i = Math.floor(at * sr); i < Math.min(len, (at + dur) * sr); i++) { const t = i / sr - at, f = mix(f0, f1, clamp(t / dur)); ph += 2 * PI * f / sr; d[i] += (f0 ? Math.sin(ph) : Math.random() * 2 - 1) * Math.exp(-t * k) * .2; } } bufs[n] = b; }
    const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = bufs[n]; v.gain.value = g; s.connect(v).connect(ac.destination); s.start();
  }

  /* ---------- sprites: one draw, only while something flies ---------- */
  const NS = 96, stex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 1, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.22, 'rgba(255,255,255,.8)'); r.addColorStop(.5, 'rgba(255,255,255,.22)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? 5 : 30; g[i ? 'lineTo' : 'moveTo'](32 + Math.sin(a) * q, 32 + Math.cos(a) * q); } g.fill(); return new T.CanvasTexture(c); })();
  const sgeo = new T.PlaneGeometry(1, 1), aK = new T.InstancedBufferAttribute(new Float32Array(NS * 2), 2); aK.setUsage(T.DynamicDrawUsage); sgeo.setAttribute('aK', aK);   // per sprite: kind (0 light, 1 ice shard), strength
  const smat = new T.ShaderMaterial({ uniforms: { map: { value: stex } }, transparent: true, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec2 aK;varying vec2 vU,vK;varying vec3 vC;void main(){vU=uv;vK=aK;vC=instanceColor;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D map;varying vec2 vU,vK;varying vec3 vC;float eg(vec2 p,vec2 a,vec2 b){return (b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);}
void main(){if(vK.x<.5){float a=texture2D(map,vU).a;gl_FragColor=vec4(vC*a,0.);}
 else{vec2 p=vU-.5,A=vec2(.02,.48),B=vec2(-.30,-.42),C=vec2(.34,-.26);float m=min(eg(p,A,B),min(eg(p,B,C),eg(p,C,A))),al=smoothstep(0.,.02,m)*vK.y*.94;
  vec3 c=mix(vC,vec3(1.),.18+.62*smoothstep(-.05,.02,eg(p,A,vec2(.0,-.36))));c=mix(c,vec3(1.),smoothstep(.05,0.,m)*.7);gl_FragColor=vec4(c*al,al);}
 #include <colorspace_fragment>
}` });
  const spr = new T.InstancedMesh(sgeo, smat, NS); spr.frustumCulled = false; spr.renderOrder = 8; spr.visible = false; scene.add(spr);
  const SP = [], hs = V(), m4 = new T.Matrix4(), cq = new T.Quaternion(), q1 = new T.Quaternion(), s3 = V(), col = new T.Color(), ZA = V(0, 0, 1); for (let i = 0; i < NS; i++) { spr.setMatrixAt(i, m4.makeScale(0, 0, 0)); spr.setColorAt(i, col.set('#fff')); }
  /* o: n, at [x,y,z], spread, speed, up, grav, life, size, colours */
  function spray(o) { const n = Math.max(1, Math.round(o.n * (calm ? .35 : [1, .75, .5][LV()] || .5))); for (let i = 0; i < n && SP.length < NS; i++) { const a = Math.random() * PI * 2, e = Math.random(), sp = (o.speed ?? .6) * (.4 + Math.random()), r = (o.spread ?? .1) * Math.sqrt(Math.random()); SP.push({ p: V(o.at[0] + Math.cos(a) * r, o.at[1] + (Math.random() - .5) * (o.tall ?? .1), o.at[2] + Math.sin(a) * r * .5), v: V(Math.cos(a) * sp, (o.up ?? .5) * (.5 + e) , Math.sin(a) * sp * .4), g: o.grav ?? 1.2, t: 0, d: (o.life ?? .8) * (.7 + Math.random() * .6), s: (o.size ?? .05) * (.6 + Math.random() * .8), c: o.c[i % o.c.length], r: Math.random() * 6, k: o.kind || 0, w: o.kind ? (Math.random() - .5) * 14 : 2 }); } }
  function sprites(dt) {
    cam.getWorldQuaternion(cq); let n = 0;
    for (let i = SP.length - 1; i >= 0; i--) { const s = SP[i]; s.t += dt; if (s.t >= s.d) { SP.splice(i, 1); continue; } s.v.y -= s.g * dt; s.v.multiplyScalar(Math.exp(-1.4 * dt)); s.p.addScaledVector(s.v, dt); }
    for (const s of SP) { const k = s.t / s.d, a = Math.sin(Math.min(1, k * 5) * PI / 2) * (1 - k * k); spr.setMatrixAt(n, m4.compose(s.p, q1.setFromAxisAngle(ZA, s.r + s.t * s.w).premultiply(cq), s3.setScalar(s.s * (s.k ? 1 : .6 + .4 * a)))); spr.setColorAt(n, col.set(s.c).multiplyScalar(s.k ? 1 : a)); aK.setXY(n, s.k, a); n++; }
    if (A.on && A.halo && n < NS) { const s = A.size * A.grow * (A.leave > 0 ? A.leave / LEAVE : 1), pu = .85 + .15 * Math.sin(API.clock * 5); spr.setMatrixAt(n, m4.compose(s3.set(A.x, .36 * s, A.z - .12), q1.setFromAxisAngle(ZA, API.clock * .6).premultiply(cq), hs.setScalar(1.9 * s * pu))); spr.setColorAt(n, col.set(A.halo).multiplyScalar(.3 * clamp(A.t * 3))); aK.setXY(n, 0, 1); n++; }
    spr.count = n; spr.visible = n > 0; if (n) { spr.instanceMatrix.needsUpdate = true; spr.instanceColor.needsUpdate = true; aK.needsUpdate = true; }
  }
  const gtex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 2, 64, 64, 44); r.addColorStop(0, 'rgba(52,32,95,.5)'); r.addColorStop(.6, 'rgba(52,32,95,.3)'); r.addColorStop(1, 'rgba(52,32,95,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.shadowColor = '#ffd23f'; g.shadowBlur = 7; g.strokeStyle = '#ffe9a0'; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.stroke(); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; return x; })();
  const ring = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: gtex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); ring.rotation.x = -PI / 2; ring.position.y = .006; ring.renderOrder = 2; ring.visible = false; scene.add(ring);

  /* ---------- the friend: one furry animal (live/creature.js). On pages with the engine's own animal ("you" in the json) that one is used. ---------- */
  const mine = X.body !== 'you'; if (!mine && !API.you) throw new Error('"body":"you" needs "you" in the page json');
  /* A LIGHT friend (QA, 27 Dec): creature.js is not changed; its parts are re-packed here. Body 1 draw, fur 1 draw (2 layers of thick tufts, only where the fur is long; 1 on slower phones),
     the whole face + hat/crown/bow = ONE skinned mesh (was 14 draws), no shadow pass (the floor picture has a soft shadow). With sparks and floor: 5 draws, about 26,000 triangles. */
  async function lightFriend() {
    const C = await (await import('../creature.js')).makeCreature(scene, new URL('../x', import.meta.url).href, { shells: 2 });
    const sm = C.root.children.filter(o => o.isSkinnedMesh), solid = sm.find(m => m.castShadow), fur = sm.find(m => !m.castShadow), F = C.B.head.children.find(o => !o.isBone), ICE0 = 'o=mix(o,vec3(dot(o,vec3(.3,.59,.11)))*vec3(.55,.85,1.25)+.05,ice*.72);', mt = fur && fur.material;
    if (!solid || !fur || !F || !mt.fragmentShader.includes(ICE0) || !mt.fragmentShader.includes('uniform float t,ice,glow,beat;')) throw new Error('creature.js changed: the light friend cannot be made');
    solid.castShadow = false;
    /* fur layers only where fur grows (the sweater and trousers have none) */
    const g = fur.geometry, w = g.attributes.aC, src = solid.geometry.index.array, nv = solid.geometry.attributes.position.count, keep = [];
    for (let i = 0; i < src.length; i += 3) if (Math.max(w.getW(src[i]), w.getW(src[i + 1]), w.getW(src[i + 2])) > .09) keep.push(src[i], src[i + 1], src[i + 2]);
    const idx = new Uint32Array(keep.length * 2); for (let k = 0; k < 2; k++) for (let i = 0; i < keep.length; i++) idx[k * keep.length + i] = keep[i] + k * nv; g.setIndex(new T.BufferAttribute(idx, 1));
    const aH = g.attributes.aH; C.layers = n => { n = clamp(n, 1, 2); const hs = [[.42], [.52, 1]][n - 1]; for (let k = 0; k < n; k++) aH.array.fill(hs[k], k * nv, (k + 1) * nv); aH.needsUpdate = true; g.setDrawRange(0, keep.length * n); C.U.fl.value = n > 1 ? .64 : .5; }; C.layers(2); C.fur = fur;
    /* real ice for the statue: pale and glassy, a wet shine, frost glitter, white crack lines that grow (crk 0..1) */
    C.U.crk = { value: 0 };
    mt.fragmentShader = mt.fragmentShader.replace('uniform float t,ice,glow,beat;', 'uniform float t,ice,glow,beat,crk;').replace(ICE0, `if(ice>.004){float lum=dot(o,vec3(.3,.59,.11)),fr=pow(f,1.7),nz=n3(vR*34.);
 vec3 ic=mix(vec3(.30,.60,.95),vec3(.82,.95,1.),clamp(.18+lum*.95+nz*.22,0.,1.));ic+=vec3(.9,.97,1.)*fr*.8;ic+=vec3(1.)*pow(clamp(dot(reflect(-Lk,N),E),0.,1.),38.)*.9;
 ic+=vec3(1.)*step(.975,h3(floor(vR*120.)))*(.5+.5*sin(t*9.+r*40.))*.8;
 float w1=(n3(vR*13.)-.5)*.16,w2=(n3(vR*17.+7.)-.5)*.14,cd=min(min(abs(vR.x*.9+vR.y*.45-.36+w1),abs(-vR.x*.7+vR.y*.6-.33+w2)),min(abs(vR.y*.25+vR.x*.95+.04+w1*.8-w2*.5),abs(vR.y-.47+vR.x*.2+w2)));
 float rc=smoothstep(0.,.08,crk*1.35-length(vR-vec3(0.,.55,.12)));ic=mix(ic,vec3(.08,.27,.68),smoothstep(.034,.010,cd)*rc*.9);ic=mix(ic,vec3(1.),smoothstep(.008,.001,cd)*rc);o=mix(o,ic,ice);}`); 
    /* two layers instead of eleven: fewer, thicker tufts so the fur still reads as plush */
    const TUFT = ['q=q0*(cloth>.5?300.:245.)', 'q=q0*(cloth>.5?300.:150.)', 'if(d>mix(.80,.26,h/tall))discard;', 'if(d>mix(1.05,.60,h/tall))discard;']; if (!mt.fragmentShader.includes(TUFT[0]) || !mt.fragmentShader.includes(TUFT[2])) throw new Error('creature.js changed: the fur of the light friend cannot be set');
    mt.fragmentShader = mt.fragmentShader.replace(TUFT[0], TUFT[1]).replace(TUFT[2], TUFT[3]); mt.needsUpdate = true;
    /* a known friend dresses up: party hat, crown, bow (parts of the one face mesh, shown by visit) */
    const acc = [[], [], []], am = (k, geo, c, x, y, z, rx = 0, rz = 0, two = false) => { const q = new T.Mesh(geo, new T.MeshBasicMaterial({ color: c })); q.position.set(x, y, z); q.rotation.set(rx, 0, rz); q.visible = false; q.userData.two = two; F.add(q); acc[k].push(q); };
    am(0, new T.ConeGeometry(.052, .125, 12), FR.c[2], -.012, .985, .035, 0, .16); am(0, new T.SphereGeometry(.019, 8, 6), '#ffffff', -.022, 1.048, .035); am(0, new T.TorusGeometry(.052, .011, 6, 14), '#ffffff', -.002, .926, .035, PI / 2, .16);
    { const cg = new T.CylinderGeometry(.062, .052, .05, 10, 1, true), p = cg.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0 && i % 2) p.setY(i, p.getY(i) + .034); cg.computeVertexNormals(); am(1, cg, '#ffc928', 0, .955, .03, 0, 0, true); for (const a of [-1, 0, 1]) am(1, new T.SphereGeometry(.010, 6, 5), a ? '#ff5fa2' : '#5ad1ff', Math.sin(a * .7) * .058, .952, .03 + Math.cos(a * .7) * .058); }
    for (const sg of [1, -1]) am(2, new T.ConeGeometry(.036, .062, 8), FR.c[2], .0 + sg * .034, .955, .06, 0, sg * PI / 2); am(2, new T.SphereGeometry(.017, 8, 6), '#ffffff', 0, .955, .066);
    C.dress = v => acc.forEach((a, k) => a.forEach(q => { q.visible = k === v; }));
    /* the face: every small mesh of creature.js (eyes, lids, nose, mouth, horns) + the dress-up parts, packed into one mesh. Each part keeps its own movement: it is the "bone" of its points. */
    const parts = []; F.traverse(o => { if (o.isMesh) parts.push(o); }); const P_ = [], N_ = [], K_ = [], S_ = [], I_ = [], span = [], cc = new T.Color(); let base = 0;
    const iris = () => { const R = .0393, rings = [[0, '#120803'], [.0172, '#120803'], [.0180, '#ffc552'], [.0255, '#c9741c'], [.0296, '#4a2108'], [.0304, '#fffdf8'], [.0335, '#fffdf8']], SG = 14, p = [], k = [], ix = [];
      rings.forEach(([r, c]) => { cc.set(c); for (let i = 0; i <= SG; i++) { const a = i / SG * PI * 2; p.push(r * Math.cos(a), Math.sqrt(R * R - r * r), r * Math.sin(a)); k.push(cc.r, cc.g, cc.b); } });
      for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < SG; i++) { const a = j * (SG + 1) + i, b = a + SG + 1; ix.push(a, b + 1, b, a, a + 1, b + 1); }
      for (const [cx, cz, rr] of [[.0094, -.0105, .0056], [-.0084, .0105, .0028]]) { const o = p.length / 3, y = Math.sqrt(R * R - cx * cx - cz * cz) + .0012; p.push(cx, y, cz); k.push(1, 1, 1); for (let i = 0; i <= 8; i++) { const a = i / 8 * PI * 2; p.push(cx + rr * Math.cos(a), y - .0004, cz + rr * Math.sin(a)); k.push(1, 1, 1); if (i) ix.push(o, o + i + 1, o + i); } }
      const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('color', new T.Float32BufferAttribute(k, 3)); q.setIndex(ix); q.computeVertexNormals(); return q; };
    parts.forEach((m, b) => {
      let q = m.geometry, vc = null; if (m.material.map) { q = iris(); vc = q.attributes.color; } else if (q.type === 'SphereGeometry' && q.parameters.widthSegments > 14) { const a = q.parameters; q = new T.SphereGeometry(a.radius, 14, Math.max(5, Math.round(10 * a.thetaLength / PI)), a.phiStart, a.phiLength, a.thetaStart, a.thetaLength); }
      const p = q.attributes.position, nn = q.attributes.normal, ix = q.index ? q.index.array : Array.from({ length: p.count }, (_, i) => i), two = m.userData.two || m.material.side === T.DoubleSide; cc.copy(m.material.color); span.push([base, p.count, m.material, !!vc]);
      for (let i = 0; i < p.count; i++) { P_.push(p.getX(i), p.getY(i), p.getZ(i)); N_.push(nn.getX(i), nn.getY(i), nn.getZ(i)); if (vc) K_.push(vc.getX(i), vc.getY(i), vc.getZ(i)); else K_.push(cc.r, cc.g, cc.b); S_.push(b, 0, 0, 0); }
      for (let i = 0; i < ix.length; i += 3) { I_.push(base + ix[i], base + ix[i + 1], base + ix[i + 2]); if (two) I_.push(base + ix[i], base + ix[i + 2], base + ix[i + 1]); } base += p.count; m.layers.disableAll();
    });
    const fg = new T.BufferGeometry(), kA = new T.Float32BufferAttribute(K_, 3); fg.setAttribute('position', new T.Float32BufferAttribute(P_, 3)); fg.setAttribute('normal', new T.Float32BufferAttribute(N_, 3)); fg.setAttribute('color', kA); fg.setAttribute('skinIndex', new T.Uint16BufferAttribute(S_, 4)); fg.setAttribute('skinWeight', new T.Float32BufferAttribute(S_.map((_, i) => i % 4 ? 0 : 1), 4)); fg.setIndex(I_);
    const fm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, envMapIntensity: 1 }), bones = parts.map(() => new T.Bone()), face = new T.SkinnedMesh(fg, fm); face.bind(new T.Skeleton(bones, bones.map(() => new T.Matrix4())), new T.Matrix4()); face.frustumCulled = false; C.root.add(face);
    const ICEC = new T.Color(.55, .80, 1.0);
    C.tint = () => { for (const [o, n, m, own] of span) { if (own) continue; cc.copy(m.color); if (kA.getX(o) === cc.r && kA.getY(o) === cc.g && kA.getZ(o) === cc.b) continue; for (let i = o; i < o + n; i++) kA.setXYZ(i, cc.r, cc.g, cc.b); kA.needsUpdate = true; } };
    C.sync = ice => {                                  // after C.update: every part of the face follows its own little mesh (hidden ones shrink to nothing)
      parts.forEach((m, i) => { let v = true; for (let o = m; o && o !== F.parent; o = o.parent) if (!o.visible) { v = false; break; } if (v) bones[i].matrixWorld.copy(m.matrixWorld); else bones[i].matrixWorld.makeScale(0, 0, 0); });
      fm.color.setRGB(1, 1, 1).lerp(ICEC, ice * .85); fm.emissive.setRGB(.10, .24, .40).multiplyScalar(ice); fm.roughness = mix(.3, .07, ice); fur.visible = ice < .5; C.tint();
    };
    C.tris = () => (solid.geometry.index.count + g.drawRange.count + fg.index.count) / 3;
    return C;
  }
  const C = mine ? await lightFriend() : API.you;
  const QA = (API.Q.get('xat') || '').split(',').map(Number), AT = QA.length > 1 ? QA : X.at || [.4, -.25], LEAVE = .45;   // ?xat=x,z,size: only for placing the friend while testing
  const A = { on: false, t: 0, x: AT[0], z: AT[1], size: QA[2] || X.size || .62, grow: 1, growT: 1, j: 0, jv: 0, leave: 0, beh: null, tagT: 0, until: 1e9, lx: X.look ?? -.2 };
  /* "px": [x, y, height] in parts of the screen = where the friend's feet stand and how tall it is ON THE SCREEN, whatever the camera shot.
     Measured (tools/n3d/extra/qa.cjs reach): these corners are the only places Nova's hands never come, on both girls. The spot on the floor is found from the camera every picture. */
  const o3 = V(), d3 = V(), a3 = V(), b3 = V();
  function anchor(px) {
    if (!px) return true; cam.updateMatrixWorld(); o3.setFromMatrixPosition(cam.matrixWorld); d3.set(px[0] * 2 - 1, 1 - px[1] * 2, .5).unproject(cam).sub(o3); if (d3.y > -1e-4) return false; const t = -o3.y / d3.y; if (!(t > 0 && t < 40)) return false;
    const x = o3.x + d3.x * t, z = o3.z + d3.z * t, per = Math.abs(b3.set(x, 1, z).project(cam).y - a3.set(x, 0, z).project(cam).y) / 2; if (!(per > 1e-4)) return false; A.x = x; A.z = z; A.size = px[2] / per / 1.06; return true;
  }
  /* [cues-2 lane, 27 Dec late] a wide screen (a laptop): "pxWide" / "jamPxWide" = the friend's place there, "pxDesk" = its place in desk play (the player sits close, her camera
     is close too). Before: the phone place was used; in her close shot that screen point has no floor behind it, so the friend fell back to a fixed spot on the floor and
     stood large between her and the You box. With these keys a place without floor slides down to the first one that has floor. Without the keys nothing changes. */
  const anchor0 = anchor, pxNow = () => { if (!A.px || !(X.pxWide || X.pxDesk) || innerWidth <= innerHeight || (API.HALF && API.HALF.on)) return A.px; const g = API.game, desk = g && g.st && g.st.desk; return desk && X.pxDesk || (A.jam ? X.jamPxWide : X.pxWide) || A.px; };
  const anchorW = () => { const px = pxNow(); if (!px || px === A.px) return anchor0(px); if (anchor0(px)) return true; for (let y = px[1] + .03; y < 1; y += .03) if (anchor0([px[0], y, px[2]])) return true; return anchor0([px[0], .998, px[2]]); };
  const QP = k => { const v = (API.Q.get(k) || '').split(',').map(Number); return v.length === 3 ? v : null; };   // ?xpx=x,y,h and ?xjpx= (final dance): only for placing while testing
  const REST = () => ({ arms: [[V(.3, -1, .1), V(.2, -1, .2)], [V(-.3, -1, .1), V(-.2, -1, .2)]], feet: [V(.095, 0, 0), V(-.095, 0, 0)], hip: 1, jump: 0, lean: 0, yaw: 0, roll: 0, hyaw: 0, hpit: 0, x: 0 });
  const copyBody = f => ({ arms: f.arms.map(a => a.map(v => v.clone())), feet: f.feet.map(v => v.clone()), hip: f.hip, jump: 0, lean: f.lean, yaw: f.yaw, roll: f.roll, hyaw: f.hyaw, hpit: f.hpit, x: 0 });
  function enter(beh, o = {}) {
    A.on = true; A.t = 0; A.beh = beh; A.leave = 0; A.grow = A.growT = 1; A.j = 0; A.jv = calm ? 0 : (o.jump ?? 1.5); A.until = o.until ?? 1e9; A.x = (o.at || AT)[0]; A.z = (o.at || AT)[1]; A.px = QA.length > 1 ? null : QP(o.jam ? 'xjpx' : 'xpx') || o.px || X.px || null; A.jam = !!o.jam; anchorW(); A.halo = o.halo || null;
    FR.c.forEach((c, k) => C.U['c' + k].value.set(c)); C.show(true); if (mine) C.layers(LV() ? 1 : 2);
    const first = !A.seen, isNew = collect() && first; popId = isNew ? fid : ''; paint(); popId = '';
    /* a friend the child already knows greets differently on each visit (visit 2: party hat + a wave, 3: crown + a spin, 4: bow + hops in from the side, then round again) */
    if (first) A.var = isNew || !(store[fid].n > 1) ? -1 : (store[fid].n - 2) % 3; if (mine) C.dress(A.var); A.plain = !!o.plain || calm; A.hi = first; A.hop2 = A.spun = false; A.side = A.x < 0 ? -1 : 1;
    tag.innerHTML = (isNew ? '<small>NEW FRIEND!</small>' : first && A.var >= 0 ? '<small>' + ['HI AGAIN!', 'TA-DA!', 'MISSED YOU!'][A.var] + '</small>' : '') + FR.name; A.tagT = API.clock + (isNew ? 3.2 : first ? 2.4 : 0); A.seen = true;
    ring.visible = true; sfx(isNew ? 'x_new' : 'x_pop', .55); log('enter', fid, o.why || '', 'look ' + A.var);
  }
  const leave = () => { if (A.on && A.leave <= 0) { A.leave = LEAVE; sfx('x_bye', .3); log('leave', fid); } };
  function hide() { A.on = false; A.beh = null; C.show(false); ring.visible = false; tag.style.opacity = 0; }
  /* one picture of the friend: what its body does (I) and how it looks (env) */
  function frame(dt, live) {
    A.t += dt; A.jv -= 7.5 * dt; A.j = Math.max(0, A.j + A.jv * dt); if (A.j <= 0 && A.jv < 0) A.jv = 0; A.grow = ez(A.grow, A.growT, 5, dt);
    anchorW(); if (API.clock > A.until) leave(); const o = A.beh ? A.beh(dt, live) || {} : {}; let I = o.I || REST(), dx = 0;
    if (!A.plain && A.var === 0 && A.hi && A.t < 1.5) { const c = Math.sin(A.t * 12), g = -A.side; I = { ...I, arms: I.arms.slice() }; I.arms[g > 0 ? 0 : 1] = [V(g * .55, .8, .2), V(g * (.2 + .35 * c), 1, .15)]; }      // hello: a big wave with the arm on Nova's side
    if (!A.plain && A.var === 1) { if (A.t < .8) I = { ...I, yaw: (I.yaw || 0) + 2 * PI * ss(A.t / .8) }; else if (!A.spun) { A.spun = true; C.st.yaw -= 2 * PI; } }                                              // ta-da: one full spin
    if (!A.plain && A.var === 2) { dx = A.side * .4 * (1 - ss(A.t / .5)); if (!A.hop2 && A.t > .42) { A.hop2 = true; A.jv = 1.3; } }                                                                           // hops in from the side
    if (A.leave > 0) { A.leave -= dt; if (A.leave <= 0) { hide(); return { I, env: { x: A.x, z: A.z, size: .01 } }; } }
    const k = A.leave > 0 ? ss(A.leave / LEAVE) : 1;
    return { I: { ...I, jump: (I.jump || 0) + A.j }, env: { x: A.x + dx, z: A.z, happy: .45, froze: false, lx: A.lx, ly: .05, ice: 0, glow: 0, beat: 0, side: 0, reach: null, rk: 0, ...o.env, x: A.x + dx, size: A.size * A.grow * k } };
  }
  if (!mine) { const u0 = C.update; C.update = (dt, I, env) => { if (!A.on) return u0(dt, I, env); const f = frame(dt, I); u0(dt, f.I, { ...env, ...f.env }); }; }
  const hv = V(), feet = () => [A.x, .05, A.z + .1], chest = () => [A.x, .34 * A.size, A.z + .12];

  /* ================= UP GROOVE: Bop rises on a row of clean lifts and bounces on the count ================= */
  function up() {
    const FIRST = X.first ?? 4, NEXT = X.next ?? 8, REST_ = X.rest ?? 8, STAY = X.stay ?? 5.5; let need = FIRST, lastOut = -99, grown = false;
    const G = () => API.game, jam = () => !!(G() && G().st && G().st.jam);
    const bounce = () => {
      const g = G(), b = g ? g.beat : API.beat(), L = g && g.lift ? g.lift(b) : .5 + .5 * Math.cos(2 * PI * b), w = Math.sin(b * PI), a = calm ? .5 : 1, I = REST();
      I.hip = 1 - .30 * (1 - L) * a; I.jump = .03 * L * a; I.lean = .13 * w * a; I.yaw = .22 * w * a; I.hyaw = -.15 * w; I.hpit = .12 * L;
      I.arms[0][0].set(.9, -.30 + .45 * L, .25); I.arms[0][1].set(.25 + .25 * w, 1, .3); I.arms[1][0].set(-.9, -.30 + .45 * L, .25); I.arms[1][1].set(-.25 + .25 * w, 1, .3);
      return { I, env: { happy: .55 + .3 * L, beat: L * .7, glow: grown ? .35 + .3 * L : 0 } };
    };
    on('streak', d => {
      const n = d.n | 0;
      if (!A.on) { if (n >= need && API.clock - lastOut > REST_) { grown = false; enter(bounce, { why: 'row of ' + n + (jam() ? ' in the dance' : ''), until: jam() ? 1e9 : API.clock + STAY, at: jam() && X.jamAt ? X.jamAt : AT, px: jam() && X.jamPx ? X.jamPx : X.px, jam: jam() }); A.jam = jam(); need = NEXT; spray({ n: 16, at: feet(), spread: .12, speed: .5, up: 1.1, life: .8, size: .05, c: ['#ffd23f', '#fff6cf', '#ff9d42'] }); API.burst(10, A.x, .1, A.z + .1, .8); } return; }
      if (n === 0) A.until = Math.min(A.until, API.clock + 1.6);                      // the row ended: Bop bounces two more counts and hops off. Nothing is said.
      else if (n >= 16 && !grown) { grown = true; A.growT = X.grow ?? 1.18; A.jv = calm ? 0 : 1.8; sfx('x_full', .45); spray({ n: 22, at: chest(), spread: .2, speed: .8, up: .9, life: .9, size: .06, c: ['#ffd23f', '#fff6cf'] }); log('bop grows', n); }
    });
    on('lift', d => { if (A.on && !calm) { A.jv = Math.max(A.jv, d.grade === 'perfect' ? 1.25 : .9); spray({ n: d.grade === 'perfect' ? 5 : 3, at: feet(), spread: .1, speed: .35, up: .7, life: .5, size: .035, c: ['#ffd23f', '#fff6cf'] }); } });
    return { before() { if (A.on && A.jam && !jam() && A.until > 1e8) { A.until = API.clock + 1.3; A.jv = calm ? 0 : 1.9; } if (!A.on && A.wasOn) lastOut = API.clock; A.wasOn = A.on; } };
  }

  /* ================= WAVE: Pip takes the wave the child sent back and passes it on, at the child's speed ================= */
  function wave() {
    const lv6 = u => Array.from({ length: 6 }, (_, i) => Math.exp(-((i - u) ** 2) / 1.3));
    let W = null, train = null;                                            // W = { t0, D, dir } the pass that plays now
    const pose = (I, l) => {                                               // 6 points, left to right on the screen: wrist, elbow, shoulder | shoulder, elbow, wrist
      for (const s of [0, 1]) { const g = s ? -1 : 1, sh = l[s ? 2 : 3], e = l[s ? 1 : 4], w = l[s ? 0 : 5]; I.arms[s][0].set(g, -.16 + .70 * e - .12 * w + .10 * sh, .12); I.arms[s][1].set(g, -.08 + .95 * (w - .55 * e), .16); }
      return [l[3] * .05, l[2] * .05];
    };
    const pass = () => {
      const I = REST(), t = A.t - .45, k = W ? clamp(t / W.D) : 0, u = W ? mix(W.dir > 0 ? -1.3 : 6.3, W.dir > 0 ? 6.3 : -1.3, k) : -9, l = t > 0 && k < 1 ? lv6(u) : new Array(6).fill(0), lift = pose(I, l), end = W && t > W.D;
      if (end && !W.done) { W.done = true; A.jv = calm ? 0 : 1.6; C.hand(W.dir > 0 ? 0 : 1, hv); spray({ n: 14, at: [hv.x, hv.y, hv.z + .05], spread: .04, speed: .7, up: .8, life: .7, size: .05, c: ['#ffd23f', '#fff6cf', '#49c6b6'] }); sfx('x_pass', .4); A.until = API.clock + 1.3; log('pip passed it on', W.D + 's'); }
      if (end) { const c = .5 + .5 * Math.sin(A.t * 9); for (const s of [0, 1]) { const g = s ? -1 : 1; I.arms[s][0].set(g * .8, .55, .15); I.arms[s][1].set(g * (.3 + .15 * c), 1, .1); } }
      I.lean = W && !end ? (k - .5) * .25 * W.dir : 0; I.hyaw = W && !end ? (k - .5) * .5 * W.dir : 0;
      return { I, env: { wave: l.map(v => v > .08 ? v : 0), lift, wrist: [clamp((l[5] - l[4]) * .9, -1, 1), clamp((l[0] - l[1]) * .9, -1, 1)], happy: end ? .9 : .5, glow: end ? .25 : 0 } };
    };
    on('lift', d => {
      if (d.part !== 'back' || A.on || !API.game || !API.game.st.animal) return;                       // only a wave the child really sent back
      const j = (window.WAVES || []).slice(-1)[0] || {}, D = clamp(+j.D || 2.4, 1.4, 4) * .7; W = { D, dir: j.w === 'f+' ? 1 : -1 };
      enter(pass, { why: 'wave sent back (' + (j.w || '?') + ', ' + (j.D || '?') + ' s)', jump: 1.2 }); spray({ n: 12, at: feet(), spread: .1, speed: .45, up: .9, life: .7, size: .045, c: ['#49c6b6', '#fff6cf'] });
    });
    /* the win: the light runs through the child's animal, then through Pip, then jumps to Nova */
    on('win', () => { if (!API.game || !API.game.st.animal || !(API.game.st.caught >= 2)) return; train = { t: 0 }; W = { D: 1.15, dir: -1 }; if (!A.on) enter(pass, { why: 'win: wave train', jump: 1.2 }); else { A.t = 0; A.beh = pass; A.until = 1e9; } A.t = -1.15; log('wave train'); });
    const Y = API.you; if (Y) { const u0 = Y.update; Y.update = (dt, I, env) => { u0(dt, I, env); if (train) { train.t += dt; const u = mix(6.3, -1.3, clamp(train.t / 1.15)); for (let i = 0; i < 6; i++) Y.U.wv.value[i] = Math.max(Y.U.wv.value[i], train.t < 1.15 ? Math.exp(-((i - u) ** 2) * 1.4) : 0); if (train.t > 3.2) train = null; } }; }
    return { before() { if (train && W && W.done && !train.hit) { train.hit = true; const p = (API.B.LeftHandMiddle1 || API.B.LeftHand).getWorldPosition(hv); spray({ n: 20, at: [p.x, p.y, p.z + .05], spread: .05, speed: .8, up: .8, life: .8, size: .055, c: ['#ffd23f', '#fff6cf'] }); API.gold = Math.max(API.gold, .8); } } };
  }

  /* ================= FREEZE: the shape the child held becomes an ice statue, cracks, and is their twin ================= */
  function freeze() {
    let hold = null, snap = null; const STATUE = X.statue ?? 1.25, STAY = X.stay ?? 4.4;
    const begin = () => { if (hold == null || API.clock - hold > 1) { hold = API.clock; snap = null; } };
    on('big', d => { if (d.t === 'FREEZE!') begin(); }); on('snd', d => { if (d.n === 'ice') begin(); });   // the engine fires "big" today; "snd" is in the contract but not fired yet (ENGINE-NEEDS)
    const twin = (dt, live) => {
      const ice = A.t < STATUE;
      if (!ice && !A.cracked) { A.cracked = true; A.jv = calm ? 0 : 1.7; sfx('x_crack', .5); spray({ n: 20, kind: 1, at: chest(), spread: .17, tall: .34, speed: 1.25, up: 1.0, grav: 2.6, life: .85, size: .085, c: ['#8fd0ff', '#bfe6ff', '#e4f6ff', '#6db8f5'] }); spray({ n: 10, at: chest(), spread: .16, tall: .3, speed: .8, up: .7, grav: 1.2, life: .6, size: .05, c: ['#ffffff', '#bfe6ff'] }); log('statue cracks'); }
      A.ice = ice ? 1 : ez(A.ice, 0, 9, dt); const w = ice ? Math.sin(A.t * 30) * .012 * clamp((A.t - STATUE + .35) / .35) : 0;
      return { I: ice ? { ...snap, lean: snap.lean + w } : copyBody(live), env: { ice: A.ice, crk: ice ? mix(.34, 1, ss((A.t - STATUE + .55) / .5)) : 1, froze: ice, happy: ice ? 0 : .8, glow: 0 } };
    };
    on('big', d => {
      if (d.t !== 'YOU HELD IT!' || !snap || A.on) return;                 // the engine says these words only when the camera (or the robot) measured a still body
      A.cracked = false; A.ice = 1; enter(twin, { why: 'held freeze ' + part.i, until: API.clock + STAY, jump: 0, plain: true }); sfx('x_ice', .4);
      spray({ n: 14, at: chest(), spread: .22, tall: .4, speed: .15, up: .25, grav: -.1, life: 1.2, size: .04, c: ['#ffffff', '#bfe6ff'] });
    });
    return { before() { if (hold != null && !snap && API.clock - hold > .7) snap = copyBody(API.full); if (part.n !== 'hold' && hold != null && API.clock - hold > 4) hold = null; } };
  }

  /* ================= ENERGY: the child's movement charges the room; full = a glowing twin that dances their moves ================= */
  function energy() {
    const E0 = X.e0 ?? 3, E1 = X.e1 ?? 9, FILL = X.fill ?? 7, DRAIN = X.drain ?? 18, STAY = X.stay ?? 6, PARTS = X.parts || ['dance'];
    let charge = 0, rate = 0, prev = null, e = 0, mote = 0, fulls = 0;
    const mirror = (dt, live) => { const b = API.beat(), L = .5 + .5 * Math.cos(2 * PI * b); return { I: copyBody(live), env: { glow: (calm ? .5 : .55 + .4 * L), happy: .8, beat: L } }; };
    /* [games lane, 27 Dec] "extra": {"meter": "game"}: the page's own Energy game (mods/energy.js) owns the meter and the levels; Lumi comes at its win. Without the key nothing changes. */
    if (X.meter === 'game') { on('win', () => { if (A.on) return; fulls++; enter(mirror, { why: 'energy game won', until: API.clock + STAY, jump: 1.8, halo: '#ffe08a' }); sfx('x_full', .6); spray({ n: 30, at: chest(), spread: .25, tall: .4, speed: 1, up: 1.1, life: 1, size: .06, c: ['#ffd23f', '#fff6cf', '#c4a6ff'] }); });
      return { get charge() { return 0; }, get rate() { return 0; }, get e() { return 0; }, before() { meter.style.opacity = meterL.style.opacity = 0; if (A.on && A.leave > 0 && !A.puff) { A.puff = true; spray({ n: 18, at: chest(), spread: .15, tall: .3, speed: .3, up: 1.2, grav: -.4, life: 1, size: .05, c: ['#c4a6ff', '#ffd23f', '#fff6cf'] }); } if (!A.on) A.puff = false; } }; }
    return {
      get charge() { return charge; }, get rate() { return rate; }, get e() { return e; },
      before(dt) {
        const act = API.started && PARTS.includes(part.n), a = sm.arms, v = [a[0][0][0], a[0][0][1], a[0][1][0], a[0][1][1], a[1][0][0], a[1][0][1], a[1][1][0], a[1][1][1], sm.duck * 2, sm.lean * 2, sm.x];
        if (prev && dt > 0) { let d = 0; for (let i = 0; i < v.length; i++) d += Math.abs(v[i] - prev[i]); e = ez(e, d / dt, 6, dt); } prev = v;
        rate = act && pl.seen ? clamp((e - E0) / (E1 - E0)) : 0;
        if (act && !A.on) { charge = clamp(charge + rate * dt / FILL - (rate < .05 ? dt / DRAIN : 0)); if (rate > .05) API.gold = Math.max(API.gold, charge * .4); }
        if (rate > .05 && !A.on) { mote += dt * rate * (calm ? 5 : 22); while (mote > 1) { mote--; const s = Math.random() < .5 ? -1 : 1; spray({ n: 1, at: [s * (.45 + Math.random() * .5), .05, -.2 - Math.random() * .6], spread: .02, speed: .05, up: .6 + charge * .6, grav: -.3, life: 1.4, size: .05 + .05 * charge, c: ['#ffd23f', '#ff9fdc', '#fff6cf'] }); } }
        if (charge >= 1 && !A.on) {
          charge = 0; fulls++; enter(mirror, { why: 'room full (' + fulls + ')', until: API.clock + STAY, jump: 1.8, halo: '#ffe08a' }); API.gold = 1; API.burst(50, A.x, .5, A.z + .2, 1.4); API.big('FULL POWER!', '#ffd23f', 1.4); sfx('x_full', .6);
          spray({ n: 30, at: chest(), spread: .25, tall: .4, speed: 1, up: 1.1, life: 1, size: .06, c: ['#ffd23f', '#fff6cf', '#c4a6ff'] }); if (!API.talking && API.LINES.r_fast) API.say('r_fast', 0);   // "BOOM! So much energy!": true, it was measured
        }
        if (A.on && A.leave > 0 && !A.puff) { A.puff = true; spray({ n: 18, at: chest(), spread: .15, tall: .3, speed: .3, up: 1.2, grav: -.4, life: 1, size: .05, c: ['#c4a6ff', '#ffd23f', '#fff6cf'] }); } if (!A.on) A.puff = false;
        const show = act || A.on; meter.style.opacity = meterL.style.opacity = show ? 1 : 0; fill.style.height = (A.on ? 100 * clamp((A.until - API.clock) / STAY) : charge * 100).toFixed(1) + '%';
      }
    };
  }

  const game = { up, wave, freeze, energy }[X.game](); if (!FR.game || FR.game !== X.game) log('note: friend ' + fid + ' is at home in ' + FR.game);
  on('start', () => { hide(); SP.length = 0; counted = false; A.seen = false; shelfT = -9; LOG.length = 0; log('start', X.game, fid, have(fid) ? 'known' : 'not met yet'); });
  on('done', () => { leave(); shelfT = 1e9; });
  window.EXTRA = { log: LOG, A, game, get store() { return store; }, get friend() { return C; }, spray };

  return {
    before(dt) { if (game.before) game.before(dt); },
    after(dt) {
      if (mine && A.on) { const f = frame(dt, API.full); C.U.crk.value = f.env.crk || 0; C.update(dt, f.I, f.env); C.sync(f.env.ice || 0); }
      if (A.on) {
        const s = A.size * A.grow, pu = .5 + .5 * Math.sin(API.clock * 6); ring.position.set(A.x, .006, A.z + .02); ring.scale.setScalar(s * (.34 + .03 * pu) * (A.leave > 0 ? A.leave / LEAVE : clamp(A.t * 4 + .2, .2, 1))); ring.material.opacity = .8 + .2 * pu;
        const t = A.tagT - API.clock; if (t > 0) { C.B.head.getWorldPosition(hv); hv.y += .40 * s + .02; hv.project(cam); tag.style.opacity = clamp(t * 3) * clamp(A.t * 6); const tw = tag.offsetWidth / 2 + 4; const vp = window.__vp || { w: innerWidth, h: innerHeight }; tag.style.transform = `translate(${clamp((hv.x + 1) / 2 * vp.w, tw, vp.w - tw).toFixed(1)}px,${((1 - hv.y) / 2 * vp.h).toFixed(1)}px) translate(-50%,-100%)`; } else tag.style.opacity = 0;
      }
      sprites(dt);
      const idle = !API.started || part.n === 'done' && shelfT > 1e8, show = idle || API.clock < shelfT; shelf.style.opacity = show ? 1 : 0; shelf.classList.toggle('big', idle);
    }
  };
}
