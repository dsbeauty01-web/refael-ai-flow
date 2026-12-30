/* Nova light effects ("juice"): an add-on for the live engine (contract: live/mods/README.md). 27 Dec 2026.
   Driven only by events and the API. No engine edit, no full-screen pass, no picture files: every soft sprite is made here in code.
   Cost: 2 draw calls. (1) every sprite of every effect = ONE instanced mesh (8 shapes in one small texture);
                       (2) the light ribbons of a long streak = one small strip mesh.
   Rules kept (skills game-vfx-juice + game-cues-lights): gold is the action colour, pink and lilac are the room; never red, never dark;
   every hit = anticipation -> impact -> follow-through; hits live 250-450 ms, rings 300-500 ms, sparks 400-700 ms; easing everywhere;
   sizes come from her own shoulder width; nothing is drawn over her face (sprites fade out near it, big glows sit BEHIND her).
   "by eye" = tuned on the stills of tools/n3d/fx/demo.cjs (390x844), no other source. */

const TILE = { GLOW: 0, RING: 1, STAR: 2, DISC: 3, BEAM: 4, CONF: 5, RAYS: 6, HALO: 7 };
const GOLD = [1, .80, .22], HOT = [1, .97, .82], PINK = [1, .40, .82], LILAC = [.72, .56, 1], SOFT = [.93, .70, 1], WARM = [1, .93, .80], WHITE = [1, 1, 1], ROSE = [1, .66, .9];
const CONFETTI = [[1, .76, .12], [1, .33, .74], [.62, .43, 1], [1, .95, .86], [1, .55, .85], [.8, .62, 1]];
/* what a lift looks like, by grade. core/ring = sprite size in shoulder widths, n = sparks, stop = hit-stop seconds (skill: 60 ms on a perfect),
   gold = how much the room's own golden ring answers, kick = flash of her back light. Proportional feedback: bigger grade, bigger answer. */
const GRADE = {
  perfect: { core: 1.45, ring: 1.75, n: 14, stop: .06, col: GOLD, star: 1.5, gold: .10, kick: 1.1, life: .42 },
  good: { core: 1.1, ring: 1.3, n: 8, stop: 0, col: GOLD, star: 1.05, gold: .04, kick: .6, life: .36 },
  ok: { core: .8, ring: 0, n: 4, stop: 0, col: SOFT, star: 0, gold: 0, kick: .25, life: .30 }
};
const GOLDCAP = .62;                                // by eye on the win stills (wave-x, nova-x): colours and faces stay readable
const ANT = .07;                                    // anticipation: the light gathers for 70 ms, so impact still lands inside the 100 ms "chain" (skill: Art of Screenshake)
const TIER = n => n >= 16 ? 3 : n >= 8 ? 2 : n >= 4 ? 1 : 0;   // streak steps asked in the task: 4, 8, 16
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const outCubic = k => 1 - Math.pow(1 - clamp(k), 3), outExpo = k => k >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(k)), inQuad = k => clamp(k) * clamp(k);
const inOut = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }, bell = k => Math.sin(Math.PI * clamp(k));
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;      // bell-shaped scatter (skill: Gaussian, not uniform)

export async function make(API) {
  try { return build(API); } catch (e) { console.error('fx', e); banner('Light effects could not start: ' + (e && e.message || e)); return {}; }
}
/* no silent fallback: if the add-on cannot run, the page says so */
function banner(msg) {
  let b = document.getElementById('fxerr');
  if (!b) { b = document.createElement('div'); b.id = 'fxerr'; b.setAttribute('role', 'alert'); b.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99;background:#c81e3a;color:#fff;font:700 14px/1.3 system-ui,sans-serif;padding:10px 14px;border-radius:12px;text-align:center'; document.body.appendChild(b); }
  b.textContent = msg;
}

/* eight soft shapes in one 512x256 one-channel texture (131 KB on the graphics card) */
function atlas(T) {
  const S = 128, W = S * 4, H = S * 2, d = new Uint8Array(W * H), G = (x, s) => Math.exp(-(x * x) / (s * s));
  const st = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const arm = (u, v) => Math.exp(-v / (.05 * (1 - u) + .004)) * Math.pow(Math.max(0, 1 - u), 1.5);
  const F = [
    (x, y, r) => (.30 * G(r, .50) + .45 * G(r, .22) + G(r, .075)) * st(1, .7, r),                       // GLOW: wide skirt + body + hot core (skill: three layers read as light)
    (x, y, r) => (G(r - .78, .035) + .32 * G(r - .78, .11)) * st(1, .93, r),                             // RING: thin line with its own soft bloom
    (x, y, r) => arm(Math.abs(x), Math.abs(y)) + arm(Math.abs(y), Math.abs(x)) + .8 * G(r, .13),         // STAR: four-point sparkle
    (x, y, r) => st(.93, .80, r) * (.5 + .5 * st(.5, .84, r)),                                           // DISC: out-of-focus light (bokeh), brighter rim
    (x, y, r) => G(y, .30) * st(1, .5, Math.abs(x)) * st(1, .9, Math.abs(y)),                            // BEAM: soft bar
    (x, y, r) => st(.66, .60, Math.abs(x)) * st(.44, .38, Math.abs(y)) * (.8 + .2 * y),                  // CONF: a piece of paper
    (x, y, r) => { const a = Math.atan2(y, x); return (Math.pow(Math.max(0, Math.cos(a * 6)), 8) * .8 + Math.pow(Math.max(0, Math.cos(a * 10 + 1.1)), 14) * .55 + .10) * st(1, .25, r) * st(.03, .3, r); }, // RAYS
    (x, y, r) => G(r - .6, .2) * st(1, .85, r)                                                           // HALO: wide soft ring
  ];
  for (let t = 0; t < 8; t++) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = (i + .5) / S * 2 - 1, y = (j + .5) / S * 2 - 1;
    d[((t >> 2) * S + j) * W + (t & 3) * S + i] = Math.min(255, 255 * F[t](x, y, Math.hypot(x, y)));
  }
  const tex = new T.DataTexture(d, W, H, T.RedFormat, T.UnsignedByteType);
  tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true; return tex;
}

function build(API) {
  const { T, scene, cam, B, CFG } = API, V = () => new T.Vector3();
  const POPK = Math.min(1, Math.max(0, (CFG.fx && CFG.fx.pop) ?? 1));   // "fx": {"pop": 0..1} in the page json (or set by the game): how strong the pop on a lifted part is. 1 = as before
  const NEED = ['Hips', 'Spine2', 'Head', 'LeftLeg', 'RightLeg', 'LeftArm', 'RightArm', 'LeftHand', 'RightHand'], lost = NEED.filter(k => !B[k]);
  if (lost.length) throw new Error('this character has no bone ' + lost.join(', '));
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null; let calm = !!(mq && mq.matches);
  if (mq && mq.addEventListener) mq.addEventListener('change', e => { calm = e.matches; });

  /* ---------- draw call 1: every sprite ---------- */
  const MAX = 400, STR = 13, geo = new T.InstancedBufferGeometry(), ib = new T.InstancedInterleavedBuffer(new Float32Array(MAX * STR), STR), A = ib.array;
  ib.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.setAttribute('a0', new T.InterleavedBufferAttribute(ib, 4, 0)); geo.setAttribute('a1', new T.InterleavedBufferAttribute(ib, 4, 4));
  geo.setAttribute('a2', new T.InterleavedBufferAttribute(ib, 4, 8)); geo.setAttribute('a3', new T.InterleavedBufferAttribute(ib, 1, 12)); geo.instanceCount = 0;
  /* one pass for light AND paper: colour is sent already multiplied by its strength; "add" 1 = pure light (adds), 0 = paper (covers) */
  const mat = new T.ShaderMaterial({
    uniforms: { map: { value: atlas(T) }, cr: { value: V() }, cu: { value: V() } }, transparent: true, depthWrite: false, depthTest: true, toneMapped: false,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 a0,a1,a2;attribute float a3;uniform vec3 cr,cu;varying vec2 vu;varying vec4 vc;varying float va;
      void main(){float c=cos(a0.w),s=sin(a0.w);vec2 q=position.xy*a1.xy;q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);
      vec3 w=a0.xyz+(a1.w>.5?vec3(q.x,0.,-q.y):cr*q.x+cu*q.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
      vu=(vec2(mod(a1.z,4.),floor(a1.z/4.))+mix(vec2(.012),vec2(.988),uv))*vec2(.25,.5);vc=a2;va=a3;}`,
    fragmentShader: `uniform sampler2D map;varying vec2 vu;varying vec4 vc;varying float va;
      void main(){float a=texture2D(map,vu).r*vc.a;gl_FragColor=vec4(vc.rgb*a,a*(1.-va));}`
  });
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 7; mesh.matrixAutoUpdate = false; scene.add(mesh);   // after the game's own dots (renderOrder 6)
  /* ---------- draw call 2: light ribbons (her hands on a long streak, and the two lights that circle her). Tapered strips, not dots (skill) ---------- */
  const NR = 4, NL = 14, rpos = new Float32Array(NR * NL * 6), rcol = new Float32Array(NR * NL * 8), rside = new Float32Array(NR * NL * 2), ridx = [], rg = new T.BufferGeometry();
  for (let r = 0; r < NR; r++) for (let i = 0; i < NL; i++) { const v = (r * NL + i) * 2; rside[v] = -1; rside[v + 1] = 1; if (i < NL - 1) ridx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
  rg.setAttribute('position', new T.BufferAttribute(rpos, 3).setUsage(T.DynamicDrawUsage)); rg.setAttribute('col', new T.BufferAttribute(rcol, 4).setUsage(T.DynamicDrawUsage)); rg.setAttribute('side', new T.BufferAttribute(rside, 1)); rg.setIndex(ridx);
  const rmesh = new T.Mesh(rg, new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor,
    vertexShader: 'attribute vec4 col;attribute float side;varying vec4 vc;varying float vs;void main(){vc=col;vs=side;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec4 vc;varying float vs;void main(){float a=vc.a*(1.-vs*vs);gl_FragColor=vec4(vc.rgb*a,0.);}' }));
  rmesh.frustumCulled = false; rmesh.renderOrder = 8; rmesh.matrixAutoUpdate = false; rmesh.visible = false; scene.add(rmesh);
  const RB = Array.from({ length: NR }, () => ({ p: new Float32Array(NL * 3), on: false, k: 0 }));
  /* one ribbon: remember where its head was, draw a strip that gets thinner and fainter to the tail */
  function ribbon(r, x, y, z, width, c, alpha) {
    const b = RB[r], h = b.p; if (!b.on) { for (let i = 0; i < NL; i++) { h[i * 3] = x; h[i * 3 + 1] = y; h[i * 3 + 2] = z; } b.on = true; }
    h.copyWithin(3, 0, (NL - 1) * 3); h[0] = x; h[1] = y; h[2] = z;
    for (let i = 0; i < NL; i++) {
      const a = Math.max(0, i - 1) * 3, e = Math.min(NL - 1, i + 1) * 3; tmp.set(h[a] - h[e], h[a + 1] - h[e + 1], h[a + 2] - h[e + 2]).cross(Z); const l = tmp.length() || 1, k = i / (NL - 1), wd = width * (1 - k) * .5 / l, v = (r * NL + i) * 2, al = alpha * (1 - k) * (1 - k);
      for (let s2 = 0; s2 < 2; s2++) { const o = (v + s2) * 3, q = (v + s2) * 4, sg = s2 ? 1 : -1; rpos[o] = h[i * 3] + tmp.x * wd * sg; rpos[o + 1] = h[i * 3 + 1] + tmp.y * wd * sg; rpos[o + 2] = h[i * 3 + 2] + tmp.z * wd * sg; rcol[q] = c[0]; rcol[q + 1] = c[1]; rcol[q + 2] = c[2]; rcol[q + 3] = al; }
    }
  }
  function ribbonOff(r) { const b = RB[r]; if (!b.on) return; b.on = false; for (let i = 0; i < NL * 2; i++) rcol[(r * NL * 2 + i) * 4 + 3] = 0; }
  let n = 0;
  /* mode 0 = faces the camera, 1 = lies on the floor (x = sideways, y = away from the camera) */
  function spr(tile, x, y, z, sx, sy, rot, c, a, add = 1, mode = 0) {
    if (!(a > .004) || n >= MAX) return; const o = n++ * STR;
    A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = rot; A[o + 4] = sx; A[o + 5] = sy; A[o + 6] = tile; A[o + 7] = mode;
    A[o + 8] = c[0]; A[o + 9] = c[1]; A[o + 10] = c[2]; A[o + 11] = a; A[o + 12] = add;
  }
  const tc = [0, 0, 0], mixc = (a, b, k) => { tc[0] = mix(a[0], b[0], k); tc[1] = mix(a[1], b[1], k); tc[2] = mix(a[2], b[2], k); return tc; };

  /* ---------- where things are ---------- */
  const P = {}; for (const k of NEED) P[k] = V();
  const R = V(), U = V(), Z = V(), face = V(), tmp = V(), tmp2 = V();
  cam.updateMatrixWorld(); for (const k of NEED) P[k].setFromMatrixPosition(B[k].matrixWorld);
  const top = CFG.fit && CFG.fit.top != null ? CFG.fit.top : .33;            // her head top above the Head bone: the number the game's own head dot uses (uppulse.js SPOT)
  let sw = clamp(P.LeftArm.distanceTo(P.RightArm), .16, .5);                 // the ruler: her shoulder width (skill: scale by body)
  const SPOT = { knees: [['LeftLeg', 0], ['RightLeg', 0]], hips: [['Hips', 0]], ribs: [['Spine2', .02]], shoulders: [['LeftArm', .02], ['RightArm', .02]], head: [['Head', top + .04]] }; // same bones as the game's dots; the head pop sits ABOVE her head
  /* a sprite in front of her fades out as it nears her face (distance measured flat to the screen) */
  /* QA 27 Dec: the ruler of the face guard is her HEAD when it is bigger than her shoulders. Old Nova: shoulders .135 m, big head, so the guard covered under half of her face
     and paper and sparks crossed her chin and cheeks. The girl this was tuned on (shoulders .263, top .24) keeps the same numbers. */
  const fr = Math.max(sw, top * 1.1);
  const FACE0 = .5, FACE1 = .82;                                             // in shoulder widths, by eye
  function guard(x, y, z) { tmp.set(x - face.x, y - face.y, z - face.z); const d = tmp.addScaledVector(Z, -tmp.dot(Z)).length() / fr; return d >= FACE1 ? 1 : d <= FACE0 ? 0 : (d - FACE0) / (FACE1 - FACE0); }

  /* QA 27 Dec: the engine's own star sparkles (its "burst": "16 IN A ROW", the win) start at her chest and flew over her eyes and mouth, on the old pages too.
     The engine is not ours to edit, so on pages with this add-on its sparkle material gets one extra line: a star fades out near her face on the screen. */
  const sparkM = (scene.children.find(o => o.isInstancedMesh && o.material && o.material.isMeshBasicMaterial && o.material.blending === T.AdditiveBlending && o.geometry && o.geometry.type === 'ShapeGeometry') || {}).material;
  const FPX = new T.Vector4(-9999, -9999, 0, 1), dbs = new T.Vector2();
  if (sparkM) { sparkM.onBeforeCompile = sh => { if (!sh.fragmentShader.includes('#include <opaque_fragment>')) return console.warn('fx: other sparkle shader, sparkles left as they are'); sh.uniforms.uFace = { value: FPX };
    sh.fragmentShader = 'uniform vec4 uFace;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a *= smoothstep(uFace.z, uFace.w, distance(gl_FragCoord.xy, uFace.xy));'); }; sparkM.needsUpdate = true; }
  else console.info('fx: the engine sparkles were not found, they stay as they are');
  /* ---------- the room picture: lights that are painted on it get real glow (only for the standard room) ---------- */
  const BULBS = [[192, 273], [280, 299], [364, 310], [533, 271], [619, 297], [705, 308], [790, 297], [876, 270], [962, 296], [1048, 306], [1135, 295], [1222, 268], [1395, 305], [1483, 293], [1571, 266]]; // measured on plate_w.jpg (1707x1500)
  let AN = null;
  function anchors() {
    const v = cam.view; if (!v || !v.enabled || CFG.room) return null;        // another room picture: its lights are elsewhere, so none are drawn
    const PW = v.fullWidth, PH = v.fullHeight, full = new T.PerspectiveCamera(cam.fov, cam.aspect, cam.near, cam.far);
    full.position.copy(cam.position); full.quaternion.copy(cam.quaternion); full.updateMatrixWorld();
    const ray = (px, py) => V().set(px / PW * 2 - 1, 1 - py / PH * 2, .5).unproject(full).sub(cam.position).normalize();
    const wallZ = (() => { const d = ray(877, 890); return cam.position.z + d.z * (-cam.position.y / d.y); })();   // the skirting board (plate y 890) meets the floor here
    const wall = (px, py) => { const d = ray(px, py); return cam.position.clone().addScaledVector(d, (wallZ - cam.position.z) / d.z); };
    const ring = wall(877.4, 588), ringR = wall(877.4 + 232, 588).distanceTo(ring);                              // the neon ring: centre and radius from the room shader (engine.js bg)
    return { ring, ringR, px: ringR / 232, bulbs: BULBS.map(b => wall(b[0], b[1])), lamp: wall(1470, 500), z: wallZ };
  }

  /* ---------- state ---------- */
  let t = 0, lv = 0, dk = 1, pulse = 0, beatT = 9, beatN = 0, bps = 1.27, settle = 1, settleT = 0, kick = 0, kickGold = 0, goldHold = 0, goldAmt = 0;
  let streak = 0, tier = 0, auraK = 0, tierK = 0, lastHit = -99, bulbWave = -9, lampK = 0, quiet = 0;
  const pops = [], sweeps = [], ripples = [], hoops = [], rays = { t: 9, d: 1 };
  const NP = 240, PT = Array.from({ length: NP }, () => ({ k: -1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, d: 1, s: 0, c: GOLD, r: 0, w: 0, ph: 0 })); let pi = 0;
  /* particle kinds: 0 spark, 1 star spark, 2 paper, 3 wisp (rises), 4 twinkle (stays) */
  function emit(k, x, y, z, vx, vy, vz, d, s, c, delay = 0) { const p = PT[pi = (pi + 1) % NP]; p.k = k; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.t = -delay; p.d = d; p.s = s; p.c = c; p.r = Math.random() * 6.28; p.w = (Math.random() - .5) * 9; p.ph = Math.random() * 6.28; return p; }
  const many = x => Math.max(1, Math.round(x * dk));                         // fewer pieces on a slow phone
  const setGold = v => { if (v > 0) API.gold = Math.max(API.gold, v); };     // the engine's own golden ring and warm room (its "gold" value)
  const setKick = (k, g) => { kick = Math.max(kick, k); kickGold = Math.max(kickGold, g); };

  /* ---------- idle: floating dust and soft far lights, so the room is never dead ---------- */
  const DUST = Array.from({ length: 26 }, (_, i) => ({ x: (Math.random() * 2 - 1) * 1.25, y: .15 + Math.random() * 1.95, z: i < 18 ? -.55 - Math.random() * 1.2 : .25 + Math.random() * .7, s: i < 18 ? .05 + Math.random() * .09 : .012 + Math.random() * .012, v: .018 + Math.random() * .03, ph: Math.random() * 6.28, c: [LILAC, PINK, WARM][i % 3], far: i < 18 }));
  DUST.forEach(d => { if (!d.far && Math.abs(d.x) < .42) d.x = (d.x < 0 ? -1 : 1) * (.42 + Math.random() * .7); });     // near dust keeps to the sides of her

  /* ---------- events ---------- */
  const on = (name, f) => API.on(name, d => { try { f(d || {}); } catch (e) { console.warn('fx', name, e); } });
  const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
  on('beat', d => { beatT = 0; beatN = d.n | 0; if (d.bps) bps = d.bps; if (!calm && beatN % 4 === 0 && settle > .8) ripples.push({ t: 0, d: .6, r0: .28, r1: 1.0, c: PINK, a: .16, follow: 1 }); });
  on('snd', d => { if (d.n === 'tick' && beatT > .25) { beatT = 0; beatN++; } });                                  // her teaching click counts as a beat when the engine tells us about it
  on('lift', d => {
    const g = own(GRADE, d.grade) || GRADE.good, sp = own(SPOT, d.part) || (own(B, d.part) && B[d.part].isObject3D ? [[d.part, 0]] : SPOT.ribs);   // QA 27 Dec: a part called "toString" or "constructor" found the object's own machinery; now only real names count
    for (const [bn, up] of sp) pops.push({ bn, up, g, t: 0, hit: false, two: sp.length > 1 });
    while (pops.length > 8) pops.shift(); lastHit = t; quiet = 0;
  });
  on('streak', d => {
    const s = Math.max(0, d.n | 0), nt = TIER(s); if (nt > tier) ignite(nt); streak = s; tier = nt; lastHit = t;
  });
  on('miss', () => { settleT = 1.6; });                                       // never negative: the lights only settle for a moment
  on('stepdone', d => { if (!(d && d.some)) celebrate(false); }); /* [n23] a part that moved on before the full count: no party, the words are enough */
  on('win', () => celebrate(true));
  on('start', () => { streak = tier = 0; settleT = 0; });
  on('done', () => { streak = tier = 0; });
  /* today's games: the engine's own sparkle bursts and big words already get light */
  on('burst', d => {
    if (t - winT < 1.2) return; const pw = clamp(d.pw || 1, .4, 1.8), big = clamp((d.n || 10) / 60, .15, 1.2);
    const near = Math.abs(d.x - P.Hips.x) < sw * 1.6;                                                    // QA 27 Dec: a burst at her body is drawn BEHIND her (it used to flash over her face), smaller and softer (it washed the room white)
    pops.push({ at: [d.x, d.y, near ? Math.min(d.z, P.Hips.z - .3) : d.z], bn: null, up: 0, g: { core: 1.0 + .8 * big, ring: 1.5 + 1.5 * big, n: Math.round(4 + 8 * big), stop: 0, col: GOLD, star: big > .5 ? 1.3 : 0, gold: 0, kick: .5 * pw, life: .42, soft: .4 }, t: ANT, hit: false, two: false });
    while (pops.length > 8) pops.shift();
  });
  on('big', d => { if (t - winT < 1.2 || t - bulbWave < .5) return; bulbWave = t; if (!calm && String(d.t || '').length > 3) sweeps.push({ t: 0, d: .7, dir: 1, c: /^#bfe6ff/i.test(d.c || '') ? [.75, .9, 1] : HOT, a: .2, y: 1.25, tilt: .32 }); });

  let winT = -99;
  function ignite(k) {                                                       // the streak grows: a hoop of light climbs her body and sparks jump from the floor
    tierK = 1; const c = k >= 3 ? GOLD : k === 2 ? PINK : SOFT; setGold([0, .05, .08, .16][k]); setKick(.5 + .25 * k, k >= 3 ? 1 : .3);
    if (calm) return;
    hoops.push({ t: 0, d: .55, c, a: .5 + .12 * k }); ripples.push({ t: 0, d: .5, r0: .2, r1: .75 + .15 * k, c, a: .5, follow: 1 });
    const hx = P.Hips.x, hz = P.Hips.z, m = many(6 + 6 * k);
    for (let i = 0; i < m; i++) { const a = i / m * 6.28 + Math.random() * .4, r = .3 + Math.random() * .08; emit(i % 3 ? 0 : 1, hx + Math.cos(a) * r, .05, hz + Math.sin(a) * r * .6, Math.cos(a) * .25, 1.5 + Math.random() * 1.1, 0, .5 + Math.random() * .25, .05 + Math.random() * .03, i % 4 === 0 ? HOT : c); }
  }
  function celebrate(win) {
    const now = t; if (win) winT = now; bulbWave = now; lampK = 1; quiet = 0;
    setGold(win ? .6 : .3); goldAmt = win ? .3 : 0; goldHold = win ? 2.0 : 0; setKick(win ? 1.2 : .8, 1);
    if (calm) return;                                                         // reduced motion: only the warm golden room, nothing flies
    sweeps.push({ t: 0, d: win ? .9 : .65, dir: 1, c: HOT, a: win ? .14 : .13, y: 1.0, tilt: .35 });
    if (win) sweeps.push({ t: -.25, d: .9, dir: -1, c: [1, .7, .9], a: .12, y: 1.15, tilt: -.3 });
    ripples.push({ t: 0, d: .6, r0: .25, r1: 1.15, c: GOLD, a: .5, follow: 1 }); if (win) ripples.push({ t: -.3, d: .7, r0: .25, r1: 1.4, c: GOLD, a: .4, follow: 1 });
    if (win && lv < 2) { rays.t = 0; rays.d = 3.2; }
    const hx = P.Hips.x, hz = P.Hips.z, pop = (side, m) => { for (let i = 0; i < m; i++) { const a = 1.15 + gauss() * .28, v = 2.5 + Math.random() * 1.5; emit(2, hx + side * (.72 + Math.random() * .1), .28 + Math.random() * .1, hz + .18 + Math.random() * .2, -side * Math.cos(a) * v, Math.sin(a) * v, gauss() * .15, win ? 2.3 : 1.5, .034 + Math.random() * .022, CONFETTI[i % CONFETTI.length], Math.random() * .08); } };
    pop(1, many(win ? 18 : 11)); pop(-1, many(win ? 18 : 11));                // two paper poppers from the sides
    if (win) {
      for (let i = 0, m = many(46); i < m; i++) emit(2, hx + (Math.random() * 2 - 1) * 1.05, 1.75 + Math.random() * .5, hz + Math.random() * .6 - .1, gauss() * .2, -.2 - Math.random() * .3, 0, 2.6, .034 + Math.random() * .024, CONFETTI[i % CONFETTI.length], Math.random() * 1.1);
      for (let i = 0, m = many(12); i < m; i++) { const a = Math.random() * 6.28, r = .34 + Math.random() * .45; emit(4, hx + Math.cos(a) * r, .75 + Math.sin(a) * r * 1.1, hz + .12, 0, 0, 0, .34, .1 + Math.random() * .09, i % 3 ? HOT : GOLD, .15 + Math.random() * 1.5); }
    }
  }

  /* ---------- the back light (rim2): only our own change is added, whatever anyone else set stays ---------- */
  const rim2 = API.lights && API.lights.rim2, R2 = { set: NaN, base: rim2 ? rim2.intensity : 0, col: rim2 ? rim2.color.clone() : null, hex: -1 }, GOLDC = new T.Color(1, .78, .3);
  function backLight(k, g) {
    if (!rim2) return; if (rim2.intensity !== R2.set) R2.base = rim2.intensity; if (rim2.color.getHex() !== R2.hex) R2.col.copy(rim2.color);
    rim2.intensity = R2.set = R2.base * (1 + k); rim2.color.copy(R2.col).lerp(GOLDC, clamp(g)); R2.hex = rim2.color.getHex();
  }

  /* ---------- every picture ---------- */
  function after(dt) {
    if (S_.off) { geo.instanceCount = 0; mesh.visible = rmesh.visible = false; backLight(0, 0); FPX.set(-9999, -9999, 0, 1); return; }                 // test switch: the page as it is without the add-on
    dt = Math.min(dt, .1); t += dt; lv = S_.level != null ? S_.level : API.level | 0; dk = calm ? .4 : [1, .6, .35][lv] || .35; n = 0;
    const e = cam.matrixWorld.elements; R.set(e[0], e[1], e[2]); U.set(e[4], e[5], e[6]); Z.set(e[8], e[9], e[10]); mat.uniforms.cr.value.copy(R); mat.uniforms.cu.value.copy(U);
    for (const k of NEED) P[k].setFromMatrixPosition(B[k].matrixWorld);
    face.copy(P.Head); face.y += top * .46; face.addScaledVector(Z, .05);
    if (sparkM) { API.renderer.getDrawingBufferSize(dbs); tmp.copy(face).project(cam); const cx = (tmp.x * .5 + .5) * dbs.x, cy = (tmp.y * .5 + .5) * dbs.y; tmp.copy(face).addScaledVector(U, fr).project(cam); const px = Math.abs((tmp.y * .5 + .5) * dbs.y - cy); FPX.set(cx, cy, px * FACE0, px * FACE1); }   // her face on the screen, in picture points
    if (!AN) AN = anchors();
    /* the beat: a sharp little swell that dies before the next one (same law as the engine's ring: exp(-5 x beat part)); no beat = a slow breath */
    beatT += dt; const live = beatT < 1.6 / bps; settleT = Math.max(0, settleT - dt); settle += ((settleT > 0 ? .4 : 1) - settle) * (1 - Math.exp(-dt * (settleT > 0 ? 5 : 1.6)));
    const want = live ? Math.exp(-5 * beatT * bps) : .22 + .22 * Math.sin(t * 1.75);
    pulse += (want - pulse) * (1 - Math.exp(-dt * (calm ? 2.5 : live ? 40 : 4))); const pz = pulse * settle * (calm ? .4 : 1);
    quiet += dt; if (t - lastHit > 12 && tier) { tier = 0; streak = 0; }                              // nobody lifted for a long while: the aura goes to rest
    auraK += (tier * settle - auraK) * (1 - Math.exp(-dt * 3)); tierK = Math.max(0, tierK - dt * 1.6); lampK = Math.max(0, lampK - dt * .5);
    if (goldHold > 0) { goldHold -= dt; setGold(.9 * goldAmt); }
    if (API.gold > GOLDCAP) API.gold = GOLDCAP;                                                           // QA 27 Dec: at full gold the room, her face and the friends turned white
    const gk = clamp(API.gold), hx = P.Hips.x, hz = P.Hips.z;

    /* ===== behind her ===== */
    if (AN) {
      const wave = t - bulbWave, D = AN.ringR * 2;
      spr(TILE.HALO, AN.ring.x, AN.ring.y, AN.ring.z, D * 1.67, D * 1.67, 0, mixc(PINK, GOLD, gk), .04 + .10 * pz + .07 * gk + .05 * tierK, .6);    // bloom around the neon ring
      if (rays.t < rays.d && !calm) { const k = rays.t / rays.d, a = Math.min(1, k * 8) * (1 - inQuad((k - .6) / .4)) * .1; rays.t += dt; spr(TILE.RAYS, AN.ring.x, AN.ring.y, AN.ring.z + .05, D * 3.3, D * 3.3, t * .35, HOT, a, .75); spr(TILE.RAYS, AN.ring.x, AN.ring.y, AN.ring.z + .06, D * 2.5, D * 2.5, -t * .22 + 1, GOLD, a * .8, .75); }
      const bs = AN.px * 18;                                                                                                                             // a bulb is 18 picture points wide
      AN.bulbs.forEach((b, i) => {
        const chase = live ? ((beatN + i) % 4 === 0 ? pz : 0) : .25 + .25 * Math.sin(t * (1.1 + i * .13) + i * 2.1), w = wave >= 0 && wave < 1 ? bell((wave * 2.2 - i / 15) * 1.6) : 0;
        spr(TILE.GLOW, b.x, b.y, b.z, bs * 6, bs * 6, 0, mixc(WARM, GOLD, gk * .7), .14 + .5 * chase * (lv < 2 ? 1 : 0) + .6 * w + .12 * gk);
      });
      spr(TILE.GLOW, AN.lamp.x, AN.lamp.y, AN.lamp.z, AN.px * 300, AN.px * 300, 0, WARM, .1 + .1 * pz + .6 * lampK);                                       // the little star lamp on the shelf
    }
    for (let i = sweeps.length - 1; i >= 0; i--) {                                                                                                      // a soft bar of light crosses the room behind her
      const s = sweeps[i]; s.t += dt; if (s.t >= s.d) { sweeps.splice(i, 1); continue; } if (s.t < 0) continue;
      const k = s.t / s.d, x = hx + s.dir * mix(-1.5, 1.5, inOut(k));
      spr(TILE.BEAM, x, s.y, hz - .5, 3.4, .55, Math.PI / 2 - s.tilt * s.dir, s.c, s.a * bell(k), .85); spr(TILE.BEAM, x - s.dir * .16, s.y, hz - .52, 3.4, .16, Math.PI / 2 - s.tilt * s.dir, PINK, s.a * .7 * bell(k), .9);
    }
    /* the floor: a pool of light under her that swells with the beat, and rings that run out over the rug */
    spr(TILE.GLOW, hx, .006, hz, 1.5, 1.05, 0, mixc(PINK, GOLD, gk), .10 + .16 * pz + .08 * gk + .08 * auraK, .55, 1);
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i]; r.t += dt; if (r.t >= r.d) { ripples.splice(i, 1); continue; } if (r.t < 0) continue;
      const k = r.t / r.d, d = mix(r.r0, r.r1, outCubic(k)) * 2 / .78; spr(TILE.RING, hx, .008, hz, d, d * .8, 0, r.c, r.a * (1 - inQuad(k)), .6, 1);
    }
    if (lv < 2) for (const d of DUST) {                                                                                                                  // far soft lights
      if (!d.far) continue; if (!calm) { d.y += d.v * dt; if (d.y > 2.15) { d.y = .12; d.x = (Math.random() * 2 - 1) * 1.25; } }
      const tw = .55 + .45 * Math.sin(t * .9 + d.ph); spr(TILE.DISC, d.x + Math.sin(t * .3 + d.ph) * .05, d.y, d.z, d.s, d.s, 0, d.c, (.07 + .08 * tw) * clamp(d.y * 4) * clamp((2.15 - d.y) * 4) * (lv ? .7 : 1) + .05 * gk, .85);
    }
    /* the aura of a streak: her outline glows from behind; it grows at 4, 8 and 16 */
    if (auraK > .02) {
      const k1 = clamp(auraK), k2 = clamp(auraK - 1), k3 = clamp(auraK - 2), c = k3 > 0 ? mixc(PINK, GOLD, k3) : mixc(ROSE, PINK, k2), br = 1 + .12 * Math.sin(t * 5.2) * (calm ? 0 : 1) + .25 * pz + .6 * tierK;
      const a = (1.5 - .1 * k2 - .45 * k3) * k1 * br, g = 1 + .22 * k2 + .25 * k3;
      tmp.copy(P.Hips).addScaledVector(Z, -.16); spr(TILE.GLOW, tmp.x, tmp.y - .08, tmp.z, sw * 3.6 * g, sw * 4.6 * g, 0, c, a, .3);
      tmp.copy(P.Spine2).addScaledVector(Z, -.16); spr(TILE.GLOW, tmp.x, tmp.y, tmp.z, sw * 3.4 * g, sw * 3.6 * g, 0, c, a, .3);
      tmp.copy(P.Head).addScaledVector(Z, -.16); spr(TILE.GLOW, tmp.x, tmp.y + top * .5, tmp.z, sw * 2.7 * g, sw * 2.7 * g, 0, c, a * .9, .3);
      if (k3 > 0) { tmp.copy(P.Spine2).addScaledVector(Z, -.2); spr(TILE.HALO, tmp.x, tmp.y - .1, tmp.z, sw * 6.4, sw * 7.6, 0, GOLD, .3 * k3 * br, .4); }
      if (!calm && k2 > 0 && Math.random() < dt * (4 + 7 * k3 + 4 * k2) * dk) { const an = Math.random() * 6.28, r = sw * (1.0 + Math.random() * .5); emit(3, hx + Math.cos(an) * r, .08 + Math.random() * .3, hz + Math.sin(an) * r * .5 - .05, 0, .5 + Math.random() * .4, 0, .8 + Math.random() * .4, .03 + Math.random() * .02, Math.random() < .3 ? HOT : k3 > 0 ? GOLD : PINK); }
    }
    for (let i = hoops.length - 1; i >= 0; i--) {                                                                                                       // a hoop climbs from her feet to her shoulders (it stops below the face)
      const h = hoops[i]; h.t += dt; if (h.t >= h.d) { hoops.splice(i, 1); continue; }
      const k = h.t / h.d, y = mix(.04, Math.min(P.Hips.y + .08, P.LeftArm.y - .25), outCubic(k)), d = sw * (3.0 - .7 * k) / .78; spr(TILE.RING, hx, y, hz, d, d, 0, h.c, h.a * (1 - inQuad(k)), .8, 1);
    }
    /* a lift: what sits behind her (the wide bloom and the ring), then what sits on her (the gathering light, the flash, the star) */
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i], g = p.g; p.t += dt; const u = p.t - ANT, w = u - g.stop; if (w > .6) { pops.splice(i, 1); continue; }
      if (p.bn) { tmp2.copy(P[p.bn] || tmp2.setFromMatrixPosition(B[p.bn].matrixWorld)); tmp2.y += p.up; } else tmp2.set(p.at[0], p.at[1], p.at[2]);
      p.x = tmp2.x; p.y = tmp2.y; p.z = tmp2.z; const two = p.two ? .82 : 1, S = sw * two * (calm ? .8 : 1);
      if (u >= 0 && !p.hit) {                                                                                                                             // impact: sparks, the room's golden ring, her back light, all in the same picture
        p.hit = true; setGold(g.gold); setKick(g.kick, g.col === GOLD ? 1 : .2);
        if (!calm) { const side = Math.abs(p.x - hx) < .03 ? 0 : p.x > hx ? 1 : -1, m = many(g.n * (p.two ? .6 : 1));
          for (let j = 0; j < m; j++) { const a = (side ? Math.PI / 2 - side * .75 : Math.PI / 2 + (j % 2 ? .8 : -.8)) + gauss() * .55, v = (.55 + Math.random() * .9) * (.7 + g.core * .5); emit(g.star && j % 3 === 0 ? 1 : 0, p.x + Z.x * .13, p.y + Z.y * .13, p.z + Z.z * .13, Math.cos(a) * v, Math.sin(a) * v + .35, 0, .4 + Math.random() * .3, (.045 + Math.random() * .035) * (.75 + g.core * .25), g.col === GOLD ? (j % 5 === 0 ? PINK : j % 2 ? GOLD : HOT) : (j % 2 ? SOFT : LILAC)); } }
      }
      if (u < 0) continue; const bx = p.x - Z.x * .15, by = p.y - Z.y * .15, bz = p.z - Z.z * .15;
      spr(TILE.GLOW, bx, by, bz, S * g.core * 2.6, S * g.core * 2.6, 0, g.col, .5 * (g.soft || 1) * (1 - inQuad(u / .5)), .75);                                           // wide bloom, behind her
      if (g.ring && w >= 0 && !calm && !(p.bn && POPK < 1)) { const k = w / .45, d = S * mix(.5, g.ring, outExpo(k)) / .78 * 2 * .5; spr(TILE.RING, bx, by, bz, d, d, 0, mixc(g.col, HOT, .4), .85 * (1 - inQuad(k)), .85); }
    }
    /* ===== on her and in front ===== */
    for (const p of pops) {
      const g = p.g, u = p.t - ANT, w = u - g.stop, S = sw * (p.two ? .82 : 1), fx = p.x + Z.x * .13, fy = p.y + Z.y * .13, fz = p.z + Z.z * .13, gd = guard(fx, fy, fz) * (p.bn ? POPK : 1);   // POPK: a game with its own lights on her body (cue kit) asks for a quieter pop
      if (u < 0) { const k = p.t / ANT, d = S * g.core * mix(1.5, .45, inQuad(k)); if (!calm) spr(TILE.RING, fx, fy, fz, d, d, 0, g.col, .8 * k * gd, .9); spr(TILE.GLOW, fx, fy, fz, d * .6, d * .6, 0, HOT, .55 * gd); continue; }
      const sc = calm ? 1 : w < 0 ? 1.25 : w < .06 ? mix(1.25, .9, w / .06) : w < .2 ? mix(.9, 1, (w - .06) / .14) : 1, a = w < 0 ? 1 : 1 - inQuad(w / g.life);   // skill: squash 1.25 -> 0.9 -> 1 over 200 ms; a perfect holds still for 60 ms at full light
      spr(TILE.GLOW, fx, fy, fz, S * g.core * sc, S * g.core * sc, 0, mixc(g.col, HOT, .55), a * gd, .9);
      if (g.star && !calm) { const k = Math.max(0, w) / (g.stop ? .32 : .25), s2 = S * g.star * mix(1.3, 1, outExpo(k)); spr(TILE.STAR, fx, fy, fz, s2, s2, .3 * k, HOT, (1 - inQuad(k)) * gd); }
    }
    for (const p of PT) {
      if (p.k < 0) continue; p.t += dt; if (p.t < 0) continue; if (p.t >= p.d) { p.k = -1; continue; } const k = p.t / p.d;
      if (p.k < 2) {                                                                                                                                      // sparks: thrown, pulled down, slowed (the engine's own sparkle numbers: 1.9 and 1.6), stretched along their path
        p.vy -= 1.9 * dt; const f = Math.exp(-1.6 * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt;
        const a = Math.min(1, k * 9) * (1 - k * k) * guard(p.x, p.y, p.z), sp = Math.hypot(p.vx, p.vy);
        if (p.k === 1) { const s = p.s * 1.9 * (.75 + .25 * Math.sin(p.t * 30 + p.ph)) * (1 - .4 * k); spr(TILE.STAR, p.x, p.y, p.z, s, s, p.r + p.t * 2, p.c, a); }
        else spr(TILE.GLOW, p.x, p.y, p.z, p.s * (1 + Math.min(2.2, sp * 1.1)), p.s * (1 - .35 * k), Math.atan2(p.vy, p.vx), p.c, a);
      } else if (p.k === 2) {                                                                                                                             // paper: light, slowed by the air, swaying, turning over
        p.vy -= 2.3 * dt; const f = Math.exp(-2.0 * dt); p.vx = p.vx * f + Math.sin(p.ph + p.t * 5) * .5 * dt; p.vy = Math.max(p.vy * f, -.75); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.y < .01) { p.y = .01; p.vx = 0; p.w = 0; }
        const flip = Math.cos(p.ph + p.t * (4 + Math.abs(p.w))), a = Math.min(1, k * 20) * (1 - inQuad((k - .75) / .25)) * guard(p.x, p.y, p.z);
        spr(TILE.CONF, p.x, p.y, p.z, p.s * 1.5, p.s * 1.5 * (.25 + .75 * Math.abs(flip)), p.r + p.t * p.w, flip > 0 ? p.c : mixc(p.c, WHITE, .3), a, 0);
      } else if (p.k === 3) {                                                                                                                             // wisps of the aura: they rise beside her
        p.y += p.vy * dt; spr(TILE.GLOW, p.x + Math.sin(p.t * 4 + p.ph) * .02, p.y, p.z, p.s * 7, p.s * 2.2, Math.PI / 2, p.c, .9 * bell(k) * guard(p.x, p.y, p.z));
      } else { const s = p.s * mix(1.3, 1, outExpo(k * 2)) * (1 - .3 * k); spr(TILE.STAR, p.x, p.y, p.z, s, s, p.r * .2 + k * .5, p.c, bell(Math.min(1, k * 1.6) * .5 + k * .5) * guard(p.x, p.y, p.z)); }
    }
    /* ribbons: her hands from streak 8 (only while they move), two circling lights from streak 16 */
    const rk2 = calm || lv > 1 ? 0 : clamp(auraK - 1), rk3 = calm || lv > 1 ? 0 : clamp(auraK - 2), rc = rk3 > 0 ? GOLD : PINK;
    [P.LeftHand, P.RightHand].forEach((h, i) => {
      if (rk2 <= .02) return ribbonOff(i); const b = RB[i], sp = b.on ? Math.hypot(h.x - b.p[0], h.y - b.p[1], h.z - b.p[2]) / Math.max(dt, .004) : 0; b.k += (clamp((sp - .25) / 1.2) - b.k) * (1 - Math.exp(-dt * 8));   // a resting hand never becomes a ball (skill)
      ribbon(i, h.x, h.y, h.z, sw * .34, rc, .75 * rk2 * b.k);
    });
    for (let i = 0; i < 2; i++) {
      if (rk3 <= .02) { ribbonOff(2 + i); continue; } const a = t * 5.2 + i * Math.PI, r = sw * 1.5, x = hx + Math.cos(a) * r, y = P.Hips.y + .14 + Math.sin(a + i * 1.6) * .13, z = hz + Math.sin(a) * r * .75;
      ribbon(2 + i, x, y, z, sw * .3, i ? HOT : GOLD, .8 * rk3); const gd = guard(x, y, z); spr(TILE.GLOW, x, y, z, sw * .55, sw * .55, 0, HOT, rk3 * gd); spr(TILE.STAR, x, y, z, sw * .7, sw * .7, t * 3, HOT, .8 * rk3 * gd);
    }
    rmesh.visible = rk2 > .02; if (rmesh.visible) { rg.attributes.position.needsUpdate = true; rg.attributes.col.needsUpdate = true; }
    if (lv < 1) for (const d of DUST) {                                                                                                                  // near dust, small, to the sides
      if (d.far) continue; if (!calm) { d.y += d.v * .6 * dt; if (d.y > 2.1) d.y = .15; }
      const x = d.x + Math.sin(t * .4 + d.ph) * .06; spr(TILE.GLOW, x, d.y, d.z, d.s * 2.4, d.s * 2.4, 0, WARM, (.22 + .2 * Math.sin(t * 1.3 + d.ph)) * guard(x, d.y, d.z));
    }
    geo.instanceCount = n; ib.clearUpdateRanges(); ib.addUpdateRange(0, n * STR); ib.needsUpdate = true; mesh.visible = n > 0;
    /* her back light: breathes with the beat, flashes gold on a hit */
    kick *= Math.exp(-dt * 9); kickGold *= Math.exp(-dt * 6); backLight((calm ? 0 : .16 * pz) + kick + .12 * clamp(auraK), clamp(kickGold + .5 * clamp(auraK - 2)));
    S_.n = n; S_.tier = tier; S_.pulse = pulse;
  }
  const S_ = window.FX = { n: 0, tier: 0, pulse: 0, off: false, level: null, get calm() { return calm; }, set calm(v) { calm = !!v; }, max: MAX };   // for tests: FX.off, FX.level (0-2), FX.calm
  /* [alive lane 28 Dec] paper for others (the room friends): API.fx.paper(x, y, z, pieces, power). Same sprites, no new draw call; nothing when the phone asks for less motion */
  API.fx = { paper(x, y, z, m = 8, pw = 1) { if (calm || S_.off) return; for (let i = 0, k = many(m); i < k; i++) { const a = Math.random() * 6.28, v = (1.1 + Math.random() * 1.2) * pw; emit(2, x, y, z, Math.cos(a) * v * .45, 1.2 * pw + Math.random() * 1.3 * pw, Math.sin(a) * v * .25, 1.5 + Math.random() * .5, .026 + Math.random() * .018, CONFETTI[i % CONFETTI.length], Math.random() * .06); } } };
  return { after };
}
