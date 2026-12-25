/* Live character engine (2026-12-25, grown from the Nova puppet test). One product = one small script file (live/<name>.json, ?c=<name>).
   Any character with Mixamo bone names works; face shapes (visemes, ARKit) and a ponytail are used when the file has them.
   One 3D body, mixed every frame:
   move (recorded or made here, all in one pose format) -> mixed with another move -> lean, arms, look, beat from the player
   -> feet locked to the floor by leg maths -> face, ponytail. No GPU server. See BRIEF-nova-puppet-test-2026-12-25. */
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const Q = new URLSearchParams(location.search), $ = i => document.getElementById(i), NAME = /^[a-z0-9-]{1,30}$/.test(Q.get('c') || '') ? Q.get('c') : 'nova';
const CFG = await fetch(new URL(`./${NAME}.json`, import.meta.url)).then(r => r.json()), BASE = new URL(CFG.assets || '../puppet/', import.meta.url).href, VOICE = new URL(CFG.voice || './voice/', import.meta.url).href; document.title = CFG.title || document.title;
const BOT = Q.has('bot'), FILM = Q.has('film'), MUTE = Q.get('voice') === 'off', AT = +(Q.get('at') || 1), phone = Math.min(innerWidth, innerHeight) < 600;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), qt = () => new T.Quaternion(), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, ease = (a, b, k, d) => a + (b - a) * (1 - Math.exp(-k * d)), PI = Math.PI;

/* ---------- picture ---------- */
const PW = 1707, PH = 1500, renderer = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: FILM });
renderer.setPixelRatio(FILM ? 1 : Math.min(devicePixelRatio, phone ? 1.5 : 2)); renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = .82; renderer.shadowMap.enabled = true; renderer.autoClear = false;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(2 * Math.atan(36 * PH / 960 / 2 / 74) * 180 / PI, PW / PH, .1, 30);
cam.position.set(.12, .95, 3.95); cam.lookAt(0, .665, 0);                               // the film room's own camera (room2.py)
{ const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .28; }
const L = (c, i, x, y, z) => { const l = new T.DirectionalLight(c, i); l.position.set(x, y, z); l.target.position.set(0, .7, 0); scene.add(l, l.target); return l; };
const hemi = new T.HemisphereLight(0xe9dcff, 0xc98a78, .55); scene.add(hemi);
const key = L(0xffeed8, 2.7, -1.3, 3.3, 2.8), fill = L(0xdbe0ff, .7, 1.9, 1.4, 3), rim = L(0xff9fdc, 4.2, 1.5, 2.1, -1.9), rim2 = L(0xaab6ff, 3.4, -1.7, 2.0, -1.9);
key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -.9, right: .9, top: 1.0, bottom: -1.0, near: .5, far: 7 }); key.shadow.radius = 4; key.shadow.bias = -.0006; key.shadow.normalBias = .012;
const floor = new T.Mesh(new T.PlaneGeometry(5, 4), new T.ShadowMaterial({ color: 0x3a1f4a, opacity: .24 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; scene.add(floor);
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
const blobs = [0, 1, 2].map(i => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: blobTex, color: 0x2a1238, transparent: true, opacity: .5, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = .002 + i * .001; m.renderOrder = 1; scene.add(m); return m; });
/* the room: the film picture, always cut with the same window as the camera, so she stands on the rug */
const bgS = new T.Scene(), bgC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), bg = new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: null }, r: { value: new T.Vector4(0, 0, 1, 1) }, ice: { value: 0 }, beat: { value: 0 }, gold: { value: 0 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D t;uniform vec4 r;uniform float ice,beat,gold;void main(){vec2 p=clamp(r.xy+vec2(u.x,1.-u.y)*r.zw,0.,1.);vec3 c=texture2D(t,vec2(p.x,1.-p.y)).rgb;
   float d=length((p-vec2(.514,.392))*vec2(1707.,1500.)),ring=exp(-pow((d-232.)/26.,2.))*.55+exp(-pow((d-232.)/90.,2.))*.35;float l=dot(c,vec3(.3,.59,.11));
   c+=ring*(vec3(1.,.45,.85)*beat+vec3(1.,.75,.2)*gold*1.6);vec3 cold=mix(c,vec3(l)*vec3(.42,.62,1.05),.75)*.62;c=mix(c,cold,ice);c=mix(c,c*vec3(1.12,1.04,.86)+vec3(.05,.03,0.),gold);
   vec2 q=u-.5;c*=1.-dot(q,q)*.35;gl_FragColor=vec4(c,1.);}` });
bgS.add(new T.Mesh(new T.PlaneGeometry(2, 2), bg)); { const t = new T.TextureLoader().load(BASE + (CFG.room || 'plate_w.jpg')); t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearFilter; t.generateMipmaps = false; bg.uniforms.t.value = t; }
const view = { x: 0, y: 0, h: 800 }, want = { x: 0, y: 0, h: 800 }; let W = 1, H = 1;
const size = () => { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); }; addEventListener('resize', size); size();
/* sparkles: one drawn object */
const NS = 90, star = (() => { const s = new T.Shape(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? .28 : 1; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } return new T.ShapeGeometry(s); })();
const spark = new T.InstancedMesh(star, new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), NS); spark.frustumCulled = false; scene.add(spark); const SP = Array.from({ length: NS }, () => ({ p: V(), v: V(), t: 9, d: 1, s: 0 })); let sn = 0; const M4 = new T.Matrix4(), S3 = V();
const burst = (n, x, y, z, pw = 1) => { for (let i = 0; i < n; i++) { const s = SP[sn++ % NS], a = Math.random() * PI * 2, e = Math.random() * 1.6 - .5; s.p.set(x, y, z); s.v.set(Math.cos(a) * (.5 + Math.random()) * pw, (e + .8) * pw, Math.sin(a) * .5 * pw); s.t = 0; s.d = .7 + Math.random() * .7; s.s = .012 + Math.random() * .026; } };

/* ---------- one pose format: 14 joint turns (from the T-pose, in the world), hips, 2 feet, 2 hands ---------- */
const JN = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand', 'LeftFoot', 'RightFoot'], NP = 67, HIP = 56, FL = 59, FR = 62, CL = 65, CR = 66;
const B = {}, RQ = {}, RP = {}, par = {}; let faces = [], MD = {}, MOVES = {}, bin, LINES = {};
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), a1 = V(), a2 = V(), q1 = qt(), q2 = qt(), q3 = qt();
const getq = (p, j, q) => q.set(p[j * 4 + 1], p[j * 4 + 2], p[j * 4 + 3], p[j * 4]), putq = (p, j, q) => { p[j * 4] = q.w; p[j * 4 + 1] = q.x; p[j * 4 + 2] = q.y; p[j * 4 + 3] = q.z; };
const pose = () => { const p = new Float32Array(NP); for (let j = 0; j < 14; j++) p[j * 4] = 1; p[FL] = .092; p[FR] = -.092; p[FL + 2] = p[FR + 2] = 0; putq(p, 12, q1.setFromAxisAngle(Y, .16)); putq(p, 13, q1.setFromAxisAngle(Y, -.16)); p[CL] = p[CR] = .28; return p; };
const blend = (o, a, b, k) => { for (let j = 0; j < 14; j++) { getq(a, j, q1); getq(b, j, q2); q1.slerp(q2, k); putq(o, j, q1); } for (let i = 56; i < NP; i++) o[i] = mix(a[i], b[i], k); return o; };
/* the same mix, but every joint keeps the way round it started with (no flip in the middle) */
const blendS = (o, a, b, k, sg) => { for (let j = 0; j < 14; j++) { getq(a, j, q1); getq(b, j, q2); let d = q1.dot(q2); if (sg[j] === 0) sg[j] = d < 0 ? -1 : 1; d *= sg[j]; const t = Math.acos(clamp(d, -1, 1)), sn_ = Math.sin(t), x = sn_ < 1e-3 ? 1 - k : Math.sin((1 - k) * t) / sn_, y = (sn_ < 1e-3 ? k : Math.sin(k * t) / sn_) * sg[j]; q1.set(q1.x * x + q2.x * y, q1.y * x + q2.y * y, q1.z * x + q2.z * y, q1.w * x + q2.w * y).normalize(); putq(o, j, q1); } for (let i = 56; i < NP; i++) o[i] = mix(a[i], b[i], k); return o; };
const turn = (p, j, ax, r) => { getq(p, j, q1); q1.premultiply(q2.setFromAxisAngle(ax, r)); putq(p, j, q1); };
/* the upper body bends as one piece, a little more in every joint; the arms go with the chest */
const body = (p, side, fwd, tw, hips = .25) => { const f = [hips, .5, .78, 1, 1, .8]; for (let j = 0; j < 6; j++) { turn(p, j, Z, -side * f[j]); turn(p, j, X, fwd * f[j]); turn(p, j, Y, tw * f[j]); } for (let j = 6; j < 12; j++) { turn(p, j, Z, -side); turn(p, j, X, fwd); turn(p, j, Y, tw); } };
const arm = (p, L, u, f, tw = 0) => { const j = L ? 6 : 9, s = L ? 1 : -1; a1.set(s, 0, 0); a2.set(u[0] * s, u[1], u[2]).normalize(); q1.setFromUnitVectors(a1, a2); if (tw) q1.premultiply(q2.setFromAxisAngle(a2, tw * s)); putq(p, j, q1); a2.set(f[0] * s, f[1], f[2]).normalize(); q1.setFromUnitVectors(a1, a2); if (tw) q1.premultiply(q2.setFromAxisAngle(a2, tw * s)); putq(p, j + 1, q1); putq(p, j + 2, q1); };
const hip = (p, x, y, z = 0) => { p[HIP] += x; p[HIP + 1] += y; p[HIP + 2] += z; };
/* recorded people (CMU), read between two pictures */
const clip = (n, f, loop = true) => { const [o, c] = MOVES[n], p = pose(), i = Math.floor(f), k = f - i, w = q => (loop ? ((q % c) + c) % c : clamp(q, 0, c - 1)) * 65 + o, A = w(i), C = w(i + 1); for (let j = 0; j < 14; j++) { const g = (s, q) => q.set(bin[s + j * 4 + 1], bin[s + j * 4 + 2], bin[s + j * 4 + 3], bin[s + j * 4]).normalize(); g(A, q1); g(C, q2); q1.slerp(q2, k); putq(p, j, q1); } for (let j = 56; j < 65; j++) p[j] = mix(bin[A + j], bin[C + j], k) / 16000; p[FL] += .035; p[FR] -= .035; return p; };

/* ---------- moves made here; b = beats ---------- */
const MV = {
  idle(t) { const p = pose(), s = Math.sin(t * .62), s2 = Math.sin(t * .37 + 1), br = Math.sin(t * 1.9); arm(p, 1, [.26, -1, .03 + .02 * s2], [.10, -1, .24 + .03 * br], .5); arm(p, 0, [.26, -1, .05], [.12, -1, .20 - .03 * br], .5); hip(p, .026 * ss(s * .9 + .5) - .013, -.012 - .004 * br, .004 * s2); body(p, -.045 * s, .015 + .012 * br, .05 * s2, -.35); turn(p, 0, Z, .035 * s); return p; },
  talk(t) { const p = MV.idle(t), r = clip('talk', (t * 20) % 143, false), w = .8 * Math.sin(PI * clamp((t * 20 % 143) / 143)) ** .4; blend(p, p, r, w); p[FL] = .092; p[FR] = -.092; p[FL + 1] = p[FR + 1] = 0; p[CL] = p[CR] = .12; return p; },
  wave(t) { const p = MV.idle(t); const w = Math.sin(t * 9.5); arm(p, 1, [.80, -.18, .34], [.34 + .30 * w, 1, .20], -.4); p[CL] = -.05; body(p, -.05, 0, .06, 0); return p; },
  cheer(t) { const p = pose(), c = (t * 1.55) % 1, up = c < .22 ? -Math.sin(c / .22 * PI) * .10 : c < .68 ? Math.sin((c - .22) / .46 * PI) * .20 : -Math.sin((c - .68) / .32 * PI) * .055, k = Math.sin(t * 17) * .05; arm(p, 1, [.80, .55, .16], [.36 + k, 1, .10], -.3); arm(p, 0, [.80, .55, .16], [.36 - k, 1, .10], -.3); hip(p, 0, up); const f = Math.max(0, up) * .92; p[FL + 1] = p[FR + 1] = f; if (f > 0) { turn(p, 12, X, f * 2.6); turn(p, 13, X, f * 2.6); } body(p, 0, up < 0 ? -up * 1.2 : -.06, 0, .1); p[CL] = p[CR] = .9; return p; },
  groove(b) { const p = pose(), s = Math.sin(b * PI), d = (1 - Math.cos(b * 2 * PI)) / 2, side = Math.sin(b * PI / 2); arm(p, 1, [.55, -.75, .25 + .3 * s], [.05, .15 + .25 * s, 1], .2); arm(p, 0, [.55, -.75, .25 - .3 * s], [.05, .15 - .25 * s, 1], .2); hip(p, .045 * s, -.022 - .035 * d); p[FL] = .12; p[FR] = -.12; body(p, .10 * s, .06 + .05 * d, .16 * s, -.3); p[CL] = p[CR] = .75; return p; },
  /* one arm to the sky, the other on the hip, change on every second beat */
  disco(b) { const p = pose(), s = Math.sin(b * PI / 2), k = ss(s * 1.6 + .5), d = (1 - Math.cos(b * 2 * PI)) / 2, hi = [[.62, .78, .20], [.52, 1, .16]], lo = [[.82, -.62, -.10], [-.62, -.62, .42]], m = (u, v, q) => u.map((x, i) => mix(x, v[i], q)); arm(p, 1, m(lo[0], hi[0], k), m(lo[1], hi[1], k), -.2); arm(p, 0, m(hi[0], lo[0], k), m(hi[1], lo[1], k), -.2); hip(p, -.085 * s, -.03 - .035 * d); p[FL] = .15; p[FR] = -.15; body(p, .15 * s, -.02, .26 * s, -.5); turn(p, s > 0 ? 13 : 12, X, Math.abs(s) * .3); p[CL] = mix(.6, 0, k); p[CR] = mix(0, .6, k); return p; },
  /* her own dance: four moves, melted into each other */
  jam(b) { const F = [q => MV.groove(q), q => MV.swing(q, 1), q => MV.disco(q), q => MV.sky(q, 1)], n = Math.floor(b / 4), f = b / 4 - n, a = F[((n % 4) + 4) % 4](b); return f > .8 ? blend(a, a, F[(((n + 1) % 4) + 4) % 4](b), ss((f - .8) / .2)) : a; },
  /* how low: d 0..1, down on the beat */
  low(b, d) { const p = pose(), c = (1 - Math.cos(b * PI)) / 2, k = ss(c), s = Math.sin(b * PI / 2), D = mix(.05, .335, d) * mix(.45, 1, k); p[FL] = .15 + .05 * d; p[FR] = -.15 - .05 * d; putq(p, 12, q1.setFromAxisAngle(Y, .35 + .3 * d)); putq(p, 13, q1.setFromAxisAngle(Y, -.35 - .3 * d)); hip(p, .05 * s * d, -D, -.10 * d * k); for (const L of [1, 0]) arm(p, L, [.85, mix(-.15, -.62, k), .40], [mix(.05, -.10, k), mix(.9, -.62, k), .62], .1); body(p, .10 * s, .06 + .40 * d * k, .22 * s, .3); p[CL] = p[CR] = .8; return p; },
  /* how big: a 0..1, side to side, hips go against the arms */
  swing(b, a) { const p = pose(), s = Math.sin(b * PI), c = Math.cos(b * PI), g = mix(.35, 1.45, a) * s, w = (o, l) => { const x = Math.sin(g + o), y = -Math.cos(g + o); return [x * (l ? 1 : -1), y, .28]; }; arm(p, 1, w(.30, 1), w(.12 + g * .25, 1), .3); arm(p, 0, w(-.30, 0), w(-.12 + g * .25, 0), .3); hip(p, -.075 * s * mix(.4, 1, a), -.03 - .045 * a * Math.abs(c)); p[FL] = .14; p[FR] = -.14; body(p, .20 * s * mix(.4, 1, a), .03, .35 * s * a, -.35); p[CL] = p[CR] = .15; if (s < 0) turn(p, 12, X, -s * .22 * a); else turn(p, 13, X, s * .22 * a); return p; },
  sky(b, a) { const p = pose(), d = (1 - Math.cos(b * 2 * PI)) / 2, s = Math.sin(b * PI), e = .035 * (1 - d); arm(p, 1, [.62 + .2 * d, .95 - .3 * d, .12], [.30 + .16 * s, 1, .14 + .15 * d], -.2); arm(p, 0, [.62 + .2 * d, .95 - .3 * d, .12], [.30 - .16 * s, 1, .14 + .15 * d], -.2); hip(p, .03 * s, -.045 * d + e); p[FL + 1] = p[FR + 1] = e; turn(p, 12, X, e * 7); turn(p, 13, X, e * 7); body(p, .10 * s, -.05, .06 * s, -.2); p[CL] = p[CR] = -.05; return p; },
  watch(b) { return blend(pose(), MV.idle(clock), MV.groove(b), .3); },
  twist: b => clip('twist', b * 12), chick: b => clip('chick', b * 12), roll: b => clip('roll', b * 12)
};
/* changing move: arms and body fade, the feet take two small steps */
const cur = { f: () => MV.idle(clock), old: null, k: 1, d: .3 }; let last = null, clock = 0;
const go = (f, d = .34) => { cur.old = last ? last.slice() : null; cur.oldf = cur.f; cur.f = f; cur.k = 0; cur.d = d; cur.sg = new Int8Array(14); };
function moveNow(dt) {
  const p = cur.f(); if (cur.k < 1) { cur.k = Math.min(1, cur.k + dt / cur.d); const o = cur.oldf ? cur.oldf() : cur.old, k = ss(cur.k), r = pose(); if (o) { blendS(r, o, p, k, cur.sg); [FL, FR].forEach((f, i) => { const h = ss(clamp(cur.k * 2 - i)), dist = Math.hypot(o[f] - p[f], o[f + 2] - p[f + 2]); for (const c of [0, 1, 2]) r[f + c] = mix(o[f + c], p[f + c], h); r[f + 1] += Math.sin(PI * h) * Math.min(.05, dist * .6); }); return r; } } return p;
}

/* ---------- the player: camera, finger, or the robot ---------- */
const pl = { src: BOT ? 'bot' : 'finger', seen: BOT, x: 0, y: 0, lean: 0, duck: 0, swing: 0, arms: [[[.25, -1], [.15, -1]], [[.25, -1], [.15, -1]]], pts: null, move: 0 }, sm = { x: 0, y: 0, lean: 0, duck: 0, swing: 0, arms: [[[.25, -1], [.15, -1]], [[.25, -1], [.15, -1]]] };
let finger = null; addEventListener('pointermove', e => finger = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]); addEventListener('pointerdown', e => finger = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]);
function skel(o) { /* stick figure for the "You" picture, from the same numbers she follows */
  const c = [.5 + o.x * .16, .36 + o.duck * .16], sh = .085, hx = c[0] - o.lean * .16, hy = c[1] + .24 - o.duck * .02, P = { head: [c[0] + o.lean * .06, c[1] - .10], ls: [c[0] - sh, c[1]], rs: [c[0] + sh, c[1]], lh: [hx - .05, hy], rh: [hx + .05, hy], lk: [hx - .06 - o.duck * .05, mix(hy + .15, .80, .5)], rk: [hx + .06 + o.duck * .05, mix(hy + .15, .80, .5)], lf: [.5 - .06, .92], rf: [.5 + .06, .92] };
  const lim = (s, d, q) => [s[0] + d[0] * .105 * q, s[1] - d[1] * .105]; o.arms.forEach((a, i) => { const s = i ? P.ls : P.rs, q = i ? -1 : 1, n = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l]; }; const e = lim(s, n(a[0]), q), w = lim(e, n(a[1]), q); P[i ? 'le' : 're'] = e; P[i ? 'lw' : 'rw'] = w; }); return P; }
function robot(t, d) { const s = Math.sin, A = pl.arms, ph = part.n; pl.x = s(t * .8) * .8; pl.y = 0; pl.lean = s(t * .8) * .14; pl.duck = 0; pl.swing = 0; const dn = [[.25, -1], [.15, -1]]; let a = [dn, dn];
  if (ph === 'follow') { const u = part.t; if (u < 5.2) { const k = ss(u / 1.2), w = s(u * 2.6) * .5; a = [[[mix(.25, 1, k), mix(-1, .15 + w * .6, k)], [mix(.15, .6, k), mix(-1, .8 + w, k)]], [[mix(.25, 1, k), mix(-1, .15 - w * .6, k)], [mix(.15, .6, k), mix(-1, .8 - w, k)]]]; } else if (u < 8) { const w = s(u * 2.4); a = [[[.45, .9], [.1 - w * .5, 1]], [[.45, .9], [.1 + w * .5, 1]]]; pl.lean = w * .34; pl.x = w * .9; } else { pl.duck = ss((u - 8) / .5) * (1 - ss((u - 10.2) / .5)); a = [[[1, -.1], [.2, 1]], [[1, -.1], [.2, 1]]]; } }
  if (ph === 'listen') { const u = part.t, up = [[.5, 1], [.2, 1]], out = [[1, .1], [1, .25]]; if (part.i === 1) { if (u < 1) a = [up, up]; else if (u < 2) a = [out, dn]; else if (u < 3) { a = [out, out]; pl.duck = ss((u - 2) / .3) * (1 - ss((u - 2.7) / .3)); } else { a = [dn, up]; pl.lean = s((u - 3) * PI * 2) * .3; } } else { const g = s(u * PI) * 1.3, w = o => [[Math.sin(g + o), -Math.cos(g + o)], [Math.sin(g), -Math.cos(g)]]; a = [w(.3), w(-.3)].map((q, i) => i ? q.map(v => [-v[0] * -1, v[1]]) : q); pl.lean = s(u * PI) * .2; } pl.x = 0; }
  if (ph === 'reply') { pl.x = 0; pl.lean = 0; }
  if (ph === 'dance') { const w = s(beat() * PI); a = [[[.6, -.5 + w * .5], [.4, .6 + w * .5]], [[.6, -.5 - w * .5], [.4, .6 - w * .5]]]; pl.lean = w * .12; pl.x = w * .3; }
  if (ph === 'hold') { a = [[[.6, .1], [.4, 1]], [[.6, -.7], [.4, .2]]]; const w = part.i === 2 && part.t > 1.1 ? s(part.t * 9) : 0; a[0][1] = [.4 + w * .6, 1]; pl.x = .1 + w * .2; pl.lean = 0; }
  if (ph === 'low') { pl.duck = clamp(.25 + part.t * .16) * (.5 + .5 * ss((1 - Math.cos(beat() * PI)) / 2)); a = [[[.8, -.3], [-.2, .5]], [[.8, -.3], [-.2, .5]]]; pl.x = 0; }
  if (ph === 'swing') { const g = s(beat() * PI) * mix(.4, 1.4, clamp(part.t / 4)); a = [[[Math.sin(g + .3), -Math.cos(g + .3)], [Math.sin(g), -Math.cos(g)]], [[Math.sin(-g + .3), -Math.cos(-g + .3)], [Math.sin(-g), -Math.cos(-g)]]]; pl.swing = clamp(part.t / 4); pl.lean = s(beat() * PI) * .15; }
  if (ph === 'sky' || ph === 'end') { const w = s(beat() * PI) * .15; a = [[[.4, 1], [.15 + w, 1]], [[.4, 1], [.15 - w, 1]]]; }
  pl.arms = a; }
/* camera: MediaPipe on the phone, nothing leaves it */
let vid, lm, camT = 0; const hist = [];
async function camera() {
  const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 }, audio: false }); vid = document.createElement('video'); vid.muted = vid.playsInline = true; vid.srcObject = st; await vid.play();
  const mp = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs'), fs = await mp.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'), o = d => ({ baseOptions: { modelAssetPath: BASE + 'pose.task', delegate: d }, runningMode: 'VIDEO', numPoses: 1 });
  try { lm = await mp.PoseLandmarker.createFromOptions(fs, o(Q.get('cpu') ? 'CPU' : 'GPU')); } catch (e) { lm = await mp.PoseLandmarker.createFromOptions(fs, o('CPU')); } pl.src = 'cam'; }
let base = null;
function look(now) {
  if (!lm || now - camT < 55 || vid.readyState < 2) return; camT = now; let r; try { r = lm.detectForVideo(vid, now); } catch (e) { return; } const k = r.landmarks && r.landmarks[0]; pl.pts = k || null; if (!k || k[11].visibility < .4 || k[12].visibility < .4) { if (now - (pl.last || 0) > 900) pl.seen = false; return; } pl.seen = true; pl.last = now;
  const A = vid.videoWidth / vid.videoHeight, p = i => [(1 - k[i].x) * A, k[i].y], ok = i => k[i].visibility > .45, R = p(12), Lf = p(11), sw = Math.max(.04, Math.hypot(R[0] - Lf[0], R[1] - Lf[1])), c = [(R[0] + Lf[0]) / 2, (R[1] + Lf[1]) / 2];
  pl.x = clamp((c[0] / A * 2 - 1) * 1.3, -1, 1); pl.y = clamp(1 - p(0)[1] * 2, -1, 1);
  if (ok(23) && ok(24)) { const h = [(p(23)[0] + p(24)[0]) / 2, (p(23)[1] + p(24)[1]) / 2]; pl.lean = clamp(Math.atan2(c[0] - h[0], h[1] - c[1]) * 1.1, -.45, .45); } else pl.lean = clamp(Math.atan2(R[1] - Lf[1], R[0] - Lf[0]) * .9, -.4, .4);
  /* mirror: the player's right arm is on the right of the screen, so is Nova's left arm */
  [[12, 14, 16, 1], [11, 13, 15, -1]].forEach(([s, e, w, d], i) => { const S = p(s), E = p(e), Wr = p(w), v = (a, b) => [(b[0] - a[0]) * d, -(b[1] - a[1])]; if (ok(e)) { pl.arms[i][0] = v(S, E); pl.arms[i][1] = ok(w) ? v(E, Wr) : v(S, E); } else { pl.arms[i][0] = [.25, -1]; pl.arms[i][1] = [.15, -1]; } });
  const y = c[1] / sw; hist.push([now, y, pl.arms[0][0][0] / (Math.hypot(...pl.arms[0][0]) || 1), pl.arms[1][0][0] / (Math.hypot(...pl.arms[1][0]) || 1), ...[0, 11, 12, 15, 16, 13, 14].flatMap(i => ok(i) ? [p(i)[0] / sw, p(i)[1] / sw] : [NaN, NaN])]); while (hist[0][0] < now - 9000) hist.shift();
  const ys = hist.map(h => h[1]).sort((a, b) => a - b), stand = ys[Math.floor(ys.length * .25)]; pl.duck = clamp((y - stand - .16) / .95); const sw2 = hist.filter(h => h[0] > now - 1500), rg = i => Math.max(...sw2.map(h => h[i])) - Math.min(...sw2.map(h => h[i])); pl.swing = clamp((Math.max(rg(2), rg(3)) - .25) / 1.2);
}
/* how much the player moved in the hold: only what the camera saw */
function moved(since) { if (pl.src === 'bot') return part.i === 2 ? 1 : 0; if (pl.src !== 'cam') return null; const h = hist.filter(a => a[0] >= since); if (h.length < 8) return null; let m = 0; for (let c = 4; c < h[0].length; c++) { const v = h.map(a => a[c]).filter(x => !isNaN(x)); if (v.length < 6) continue; v.sort((a, b) => a - b); m = Math.max(m, v[Math.floor(v.length * .93)] - v[Math.floor(v.length * .07)]); } return m; }
function player(dt) {
  if (pl.src === 'bot') robot(clock, dt); else if (pl.src === 'cam') look(performance.now()); else if (finger) { pl.seen = true; const [x, y] = finger; pl.x = x; pl.y = y; pl.lean = x * .22; pl.duck = clamp((-y - .35) * 1.7); pl.swing = clamp(Math.abs(x) * 1.2); const u = [Math.abs(x) * 1.2 + .25, y * 1.5 + .2], d = [[.25, -1], [.15, -1]]; pl.arms = x > .12 ? [[u, u], d] : x < -.12 ? [d, [u, u]] : [[u, u], [u, u]]; }
  const e = (a, b, k) => ease(a, b, k, dt); for (const k of ['x', 'y', 'lean', 'duck', 'swing']) sm[k] = e(sm[k], pl.seen ? pl[k] : 0, k === 'duck' ? 9 : 7); for (const i of [0, 1]) for (const j of [0, 1]) { const g = pl.seen ? pl.arms[i][j] : [[.25, -1], [.15, -1]][j], l = Math.hypot(...g) || 1; for (const c of [0, 1]) sm.arms[i][j][c] = e(sm.arms[i][j][c], g[c] / l, 11); }
}

/* ---------- sound ---------- */
let AC, buf = {}, song = null, songAt = 0, songOff = 2, mouth = null; const LOG = window.LOG = [];
const tnow = () => FILM ? clock : AC ? AC.currentTime : clock, beat = () => song ? (tnow() - songAt + songOff) * 2 : (clock * 2);
function snd(n, g = 1) { LOG.push([+clock.toFixed(3), n, g]); if (FILM || !AC || !buf[n]) return null; const s = AC.createBufferSource(), v = AC.createGain(); s.buffer = buf[n]; v.gain.value = g; s.connect(v).connect(AC.destination); s.start(); return s; }
function play() { if (song) return; songAt = tnow(); LOG.push([+clock.toFixed(3), 'song+', songOff]); song = { stop() { } }; if (!FILM && AC && buf.song) { const s = AC.createBufferSource(), v = AC.createGain(); s.buffer = buf.song; s.loop = true; s.loopStart = 2; s.loopEnd = 18; v.gain.value = .85; s.connect(v).connect(AC.destination); s.start(0, songOff); song = { stop() { v.gain.setTargetAtTime(0, AC.currentTime, .03); s.stop(AC.currentTime + .2); } }; } }
function halt() { if (!song) return; songOff = 2 + ((tnow() - songAt + songOff - 2) % 16); song.stop(); song = null; LOG.push([+clock.toFixed(3), 'song-']); }
let hush = 0; const say = n => { const l = LINES[n]; if (!l) return 0; if (l.t.length > 14 && n !== 'held') { $('say').textContent = l.t; $('say').style.opacity = 1; } else $('say').style.opacity = 0; hush = clock + l.d + .7; mouth = { t: clock, m: l.m, d: l.d }; if (!MUTE) snd(n, 1.15); return l.d; };
const big = (t, c = '#fff', d = 1.1) => { const b = $('big'); b.textContent = t; b.style.color = c; b.style.fontSize = t.length > 9 ? 'clamp(32px,10.5vw,84px)' : ''; bigT = [clock, d]; }; let bigT = [-9, 1];

/* ---------- the show ---------- */
const part = { n: 'wait', t: 0, i: 0 }; let flw = 0, flwT = 0, ice = 0, iceT = 0, gold = 0, froze = null, score = 0, holds = 0, lookW = 1, wob = 0, smile = .5, smileT = .5, shot = 'alive', script, sT = 0;
const P = (n, i = 0) => { part.n = n; part.i = i; part.t = 0; };
/* ---- a show is data: a list of steps in live/<name>.json. Every step may set several things, then waits. ---- */
const mover = (n, drive) => { if (n === 'idle' || n === 'wave') return () => MV[n](clock); if (n === 'talk' || n === 'cheer') { const t0 = clock; return () => MV[n](clock - t0); } const b0 = n === 'jam' ? beat() : 0; return () => MV[n](beat() - b0, drive === 'duck' ? mix(.35, 1, sm.duck) : drive === 'swing' ? mix(.4, 1, sm.swing) : 1); };
/* what she saw: the biggest thing the player did since the last remark */
const seen = { up: -1, duck: 0, l0: 0, l1: 0, sp: 0, n: 0, last: '' }, seenReset = () => Object.assign(seen, { up: -1, duck: 0, l0: 0, l1: 0, sp: 0, n: 0 }); let prevA = null;
function watch(dt) { if (!pl.seen) return; const A = sm.arms, v = [A[0][0][1], A[0][1][1], A[1][0][1], A[1][1][1]]; seen.up = Math.max(seen.up, (A[0][0][1] + A[0][1][1]) / 2, (A[1][0][1] + A[1][1][1]) / 2); seen.duck = Math.max(seen.duck, sm.duck); seen.l0 = Math.min(seen.l0, sm.lean); seen.l1 = Math.max(seen.l1, sm.lean); if (prevA && dt > 0) { seen.sp += v.reduce((q, x, i) => q + Math.abs(x - prevA[i]), 0) / dt; seen.n++; } prevA = v; }
function remark() { let k = 'r_none'; if (pl.seen && seen.n > 10) { const sc = { r_high: clamp((seen.up - .15) / .7), r_low: clamp(seen.duck / .8), r_lean: clamp((seen.l1 - seen.l0) / .45), r_fast: clamp(seen.sp / seen.n / 5) }; delete sc[seen.last]; k = Object.keys(sc).sort((a, b) => sc[b] - sc[a])[0]; if (sc[k] < .4) k = 'r_calm'; } seen.last = k; window.SEEN = { ...seen }; seenReset(); return k; }
/* she answers you: the player's moves are kept for some beats, then she plays them back bigger, on her own groove */
const rec = []; let recOn = false, pb = null, pbLast = null; const F0 = { arms: [[[.25, -1], [.15, -1]], [[.25, -1], [.15, -1]]], duck: 0, lean: 0 };
function pbs() { const d = pb.d; if (!d.length) return F0; const f = clamp((beat() - pb.b0) / pb.n, 0, .9999) * (d.length - 1), i = Math.floor(f), k = f - i, a = d[i], b = d[Math.min(d.length - 1, i + 1)], m = (x, y) => mix(x, y, k); return { arms: a.arms.map((q, i_) => q.map((v, j) => [m(v[0], b.arms[i_][j][0]) * 1.1, m(v[1], b.arms[i_][j][1]) + .08])), duck: clamp(m(a.duck, b.duck) * 1.2), lean: clamp(m(a.lean, b.lean) * 1.35, -.45, .45) }; }
function* answerStep(o) { const n = o.beats || 8; for (let r = 1; r <= (o.rounds || 2); r++) {
    play(); P('ask', r); go(mover('groove'), .4); smileT = .7; yield say(r === 1 ? 'a_you' : 'a_again') + .05; while ((beat() % 4) > .25) yield .02;
    P('listen', r); go(mover('watch'), .35); big('YOUR TURN', '#8df5c8', n / 2); rec.length = 0; recOn = true; yield n / 2; recOn = false;
    let e = 0; for (let i = 1; i < rec.length; i++) for (const a of [0, 1]) for (const j of [0, 1]) e += Math.abs(rec[i].arms[a][j][1] - rec[i - 1].arms[a][j][1]); e += rec.reduce((q, x) => Math.max(q, x.duck), 0) * 3; const got = pl.seen && e > 1.2; window.ANS = { e: +e.toFixed(2), got, n: rec.length };
    P('ask', r); yield say(got ? 'a_got' : 'a_watch') + .05; while ((beat() % 4) > .25) yield .02;
    P('reply', r); big('MY TURN', '#ffb3e6', n / 2); if (got) { pb = { d: rec.slice(), b0: beat(), n }; go(mover('groove'), .3); flwT = 1; } else go(mover('jam'), .3); smileT = .9; yield n / 2; pb = null; flwT = 0; }
  P('ask'); go(mover('cheer'), .25); gold = 1; burst(40, 0, 1.0, .35, 1.2); snd('win', .7); smileT = 1; yield say('a_end') + .2; }
function* freezeStep(o) { halt(); P('hold', o.i || 1); holds++; { const fr = fin.slice(); froze = fr; cur.f = () => fr; cur.k = 1; lay = 0; } iceT = 1; wob = 1; big('FREEZE!', '#bfe6ff', 1.6); say('freeze'); snd('ice', .7); const since = performance.now() + 550; yield o.freeze; const m = moved(since), good = m === null ? null : m < .22; iceT = 0; froze = null;
  if (good !== false) { score++; gold = 1; burst(46, 0, 1.0, .35, 1.25); snd('win', .8); go(mover('cheer'), .22); smileT = 1; big(good ? 'YOU HELD IT!' : 'YES!', '#ffd23f', 1.4); if (good) say('held'); yield 1.935; } else { go(mover('idle'), .4); smileT = .5; say('moved'); yield 1.8; } }
function* run(steps) { for (const s of steps) {
    if (s.sec && AT > s.sec) continue;
    if (s.part) P(s.part, s.i || 0); if (s.shot) shot = s.shot; if (s.music === 'on') play(); if (s.music === 'off') halt();
    if (s.move) go(mover(s.move, s.drive), s.fade ?? .4); if (s.smile != null) smileT = s.smile; if (s.big) big(s.big, s.color, s.hold); if (s.follow != null) { flwT = s.follow; if (s.follow) seenReset(); }
    if (s.gold) { gold = 1; burst(s.gold, 0, 1.03, .38, 1.3); } if (s.sfx) snd(s.sfx, s.vol ?? .8);
    if (s.say) { const d = say(typeof s.say === 'string' ? s.say : Array.isArray(s.say) ? s.say[Math.floor(Math.random() * s.say.length)] : (s.say[pl.src] || s.say.cam)); if (s.wait !== false) yield d + (s.pad ?? .2); }
    if (s.remark) yield say(remark()) + .3;
    if (s.freeze) yield* freezeStep(s); if (s.answer) yield* answerStep(s.answer); if (s.steps) yield* run(s.steps);
    if (s.dur) yield s.dur;
    if (s.done && !FILM && CFG.start !== 'auto') { $('go').hidden = false; $('cam').textContent = 'Play again'; $('nocam').hidden = true; }
  } }
const show = () => run(CFG.show);
/* camera window in room-picture pixels: x offset, middle, height */
const SHOT = CFG.shots || { wait: [0, 560, 760], alive: [8, 560, 800], game: [-12, 700, 1090], dance: [-12, 735, 1190] };

/* ---------- the skeleton ---------- */
const WQ = {}, set = (n, d) => { const b = B[n]; WQ[n] = (WQ[n] || qt()).copy(d).multiply(RQ[n]); b.quaternion.copy(q3.copy(WQ[par[n]] || armq).invert()).multiply(WQ[n]); }, armq = qt(), HP = V(), ch = qt(), dq = qt(), leg = { u: .285, l: .273 }, f1 = V(), f2 = V(), f3 = V(), m1 = new T.Matrix4(), m2 = new T.Matrix4();
const frame = (dir, pole, m) => { f1.copy(dir).negate(); f3.copy(pole).addScaledVector(f1, -pole.dot(f1)).normalize(); f2.crossVectors(f1, f3); return m.makeBasis(f2, f1, f3); };
let toe = [0, 0];
function applyPose(p) {
  const g = j => getq(p, j, dq); g(0); const hq = dq.clone(); HP.set(p[HIP], p[HIP + 1], p[HIP + 2]).add(RP.Hips);
  /* a leg can only reach so far: the hips come down before a foot leaves the floor */
  const A = []; for (const s of [0, 1]) { const S = s ? 'Right' : 'Left', f = s ? FR : FL; const J = RP[S + 'UpLeg'].clone().sub(RP.Hips).applyQuaternion(hq), K = V(p[f], RP[S + 'Foot'].y + p[f + 1], p[f + 2] + RP[S + 'Foot'].z); A.push([S, J, K, f]); const R = (leg.u + leg.l) * .9985, dx = K.x - HP.x - J.x, dz = K.z - HP.z - J.z, mx = K.y + Math.sqrt(Math.max(.01, R * R - dx * dx - dz * dz)) - J.y; if (HP.y > mx) HP.y = mx; }
  B.Hips.position.copy(HP); set('Hips', hq); ['Spine', 'Spine1', 'Spine2', 'Neck', 'Head'].forEach((n, i) => set(n, g(i + 1))); getq(p, 3, ch);
  for (const s of [0, 1]) { const S = s ? 'Right' : 'Left', o = s ? 9 : 6, d = s ? -1 : 1; g(o); a1.set(d, 0, 0).applyQuaternion(dq); const up = clamp(a1.y, -.4, 1); set(S + 'Shoulder', q1.copy(ch).multiply(q2.setFromAxisAngle(Z, d * (up * .34)))); g(o); set(S + 'Arm', dq); g(o + 1); set(S + 'ForeArm', dq); g(o + 2); set(S + 'Hand', dq); const c = p[s ? CR : CL]; for (const f of FING[s]) f.b.quaternion.copy(f.q).multiply(q1.setFromAxisAngle(f.ax, f.k * c)); }
  A.forEach(([S, J, K, f], s) => { const o = HP.clone().add(J), d = K.clone().sub(o), D = Math.min(d.length(), (leg.u + leg.l) * .9995); d.normalize(); g(12 + s); const toeV = V(0, 0, 1).applyQuaternion(dq); toeV.y = 0; toeV.normalize(); const pole = toeV.multiplyScalar(.85).add(V(0, 0, 1).applyQuaternion(hq).multiplyScalar(.35)).add(V((s ? -1 : 1) * .10, 0, 0)); const ca = clamp((leg.u ** 2 + D * D - leg.l ** 2) / (2 * leg.u * D), -1, 1), h = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), kn = o.clone().addScaledVector(d, leg.u * ca).addScaledVector(h, leg.u * Math.sqrt(1 - ca * ca)), an = o.clone().addScaledVector(d, D);
    const seg = (n, a, b, rd) => { q1.setFromRotationMatrix(frame(b.clone().sub(a).normalize(), pole, m1)); q2.setFromRotationMatrix(frame(rd, Z, m2)); set(n, dq.copy(q1).multiply(q2.invert())); }; seg(S + 'UpLeg', o, kn, RD[S + 'UpLeg']); seg(S + 'Leg', kn, an, RD[S + 'Leg']); g(12 + s); set(S + 'Foot', dq); });
  return p;
}
const RD = {}, FING = [[], []];

/* ---------- face ---------- */
const VIS = { A: { viseme_PP: .95 }, B: { viseme_SS: .55, viseme_I: .25 }, C: { viseme_E: .75, jawOpen: .06 }, D: { viseme_aa: .85, jawOpen: .14 }, E: { viseme_O: .75 }, F: { viseme_U: .85 }, G: { viseme_FF: .9 }, H: { viseme_nn: .55, jawOpen: .08 }, X: {} }, VK = ['viseme_PP', 'viseme_SS', 'viseme_I', 'viseme_E', 'viseme_aa', 'viseme_O', 'viseme_U', 'viseme_FF', 'viseme_nn', 'jawOpen'], mv = Object.fromEntries(VK.map(k => [k, 0])); let nextBlink = 1.4, blinkT = -9, eyeX = 0, eyeY = 0, brow = 0;
const mo = (n, v) => { const i = MD[n]; if (i !== undefined) for (const f of faces) f.morphTargetInfluences[i] = v; };
function face(dt, hx, hy) {
  let tgt = VIS.X, talking = false; if (mouth) { const t = clock - mouth.t + .05; if (t > mouth.d + .1) mouth = null; else { talking = true; for (const [a, s] of mouth.m) if (a <= t) tgt = VIS[s] || VIS.X; } }
  for (const k of VK) { mv[k] = ease(mv[k], tgt[k] || 0, 24, dt); mo(k, mv[k]); } smile = ease(smile, froze ? .15 : smileT, 6, dt); const sml = smile * (talking ? .55 : 1); mo('smileSoft', clamp(sml * 1.5, 0, 1.1)); mo('cheekSquintLeft', sml * .5); mo('cheekSquintRight', sml * .5); const op = clamp((smile - .72) * 3.2) * (talking ? 0 : 1); mo('mouthOpen', op * .85);
  brow = ease(brow, froze ? .75 : smile > .8 ? .5 : .12, 8, dt); mo('browInnerUp', brow * .8); mo('browOuterUpLeft', brow * .6); mo('browOuterUpRight', brow * .6); mo('eyeWideLeft', froze ? .35 : 0); mo('eyeWideRight', froze ? .35 : 0);
  if (clock > nextBlink && !froze) { blinkT = clock; nextBlink = clock + (Math.random() < .2 ? .32 : 1.8 + Math.random() * 3); } const b = (clock - blinkT) / .17, bl = b < 1 && b >= 0 ? Math.sin(b * PI) : 0; mo('eyeBlinkLeft', Math.max(bl, sml * .10)); mo('eyeBlinkRight', Math.max(bl, sml * .10));
  eyeX = ease(eyeX, clamp(hx, -.8, .8), 16, dt); eyeY = ease(eyeY, clamp(hy, -.6, .6), 16, dt); const l = Math.max(0, eyeX), r = Math.max(0, -eyeX); mo('eyeLookOutLeft', l); mo('eyeLookInRight', l); mo('eyeLookInLeft', r); mo('eyeLookOutRight', r); for (const s of ['Left', 'Right']) { mo('eyeLookUp' + s, Math.max(0, eyeY)); mo('eyeLookDown' + s, Math.max(0, -eyeY)); }
}
/* ponytail: three small weights on a string */
const PN = []; function pony(dt) { if (!PN.length) return; B.Head.updateWorldMatrix(true, false); const n = Math.max(1, Math.round(dt / .0084)), h = dt / n; for (let k = 0; k < n; k++) PN.forEach((s, i) => { const o = i ? PN[i - 1].p : s.root.setFromMatrixPosition(B.Pony1.matrixWorld), rest = s.goal.copy(s.off).applyQuaternion(WQ.Head).add(o); s.v.addScaledVector(rest.sub(s.p), (i ? 70 : 150) * h).addScaledVector(Y, -1.6 * i * h).multiplyScalar(Math.exp(-5.2 * h)); s.p.addScaledVector(s.v, h); s.p.sub(o).setLength(s.len).add(o); });
  let pq = WQ.Head; PN.forEach((s, i) => { const o = i ? PN[i - 1].p : s.root, dir = s.p.clone().sub(o).normalize(), r = s.off.clone().normalize().applyQuaternion(WQ.Head), w = qt().setFromUnitVectors(r, dir).multiply(WQ.Head).multiply(s.rq); s.b.quaternion.copy(q3.copy(i ? PN[i - 1].wq : WQ.HeadB).invert()).multiply(w); s.wq = w; }); }

/* ---------- every picture ---------- */
let fin = null, lay = 1, headX = 0, headY = 0, lagX = 0, bk = 0, tick = 0, started = false;
function update(dt) {
  clock += dt; part.t += dt; player(dt); if (script) { sT -= dt; let g = 0; while (script && sT <= 0 && g++ < 9) { const r = script.next(); if (r.done) script = null; else sT += r.value; } }
  if (recOn) rec.push({ arms: sm.arms.map(q => q.map(v => [v[0], v[1]])), duck: sm.duck, lean: sm.lean }); watch(dt); if (pb) pbLast = pbs(); else if (flw < .02 || flwT > 0) pbLast = null; const F = pbLast || sm;
  flw = ease(flw, flwT, pb ? 7 : 3.4, dt); ice = ease(ice, iceT, iceT ? 14 : 6, dt); gold = Math.max(0, gold - dt * .7); wob = Math.max(0, wob - dt * .55);
  lay = froze ? 0 : ease(lay, 1, 4.5, dt); let p = froze ? froze.slice() : moveNow(dt); if (froze) { const w = wob * wob * Math.sin(clock * 15) * .035; body(p, w, 0, w * .5, 0); } else {
    /* the player's body goes into hers, inside safe limits */
    if (flw > .01) { const a = pose(); a.set(p); for (const i of [0, 1]) { const [u, f] = F.arms[i], z = d => .16 + .22 * (1 - Math.min(1, Math.abs(d[1]))); arm(a, i === 0, [Math.max(u[0], -.25), u[1], z(u)], [f[0], f[1], z(f) + .12], u[1] > 0 ? -.3 : .3); } body(a, 0, 0, 0); a[CL] = a[CR] = .05; const d = F.duck; hip(a, 0, -.27 * d, -.06 * d); a[FL] = .092 + .07 * d; a[FR] = -.092 - .07 * d; hip(a, F.lean * .05, -.012 * Math.abs(F.lean)); body(a, 0, .30 * d, 0, .3); blend(p, p, a, ss(flw)); }
    const lw = pb || part.n === 'follow' ? 1 : part.n === 'alive' || part.n === 'wait' || part.n === 'ask' ? .55 : .25; body(p, F.lean * lw * lay, 0, 0, .1); }
  last = p.slice();
  /* eyes first, then the head, then the chest: she finds the player */
  const tx = sm.x * .62, ty = .02 + sm.y * .10 - sm.duck * .22; headX = ease(headX, tx, 5.5, dt); headY = ease(headY, ty, 5.5, dt); lagX = ease(lagX, tx, 2.2, dt); const dance = part.n === 'reply' || part.n === 'dance' || part.n === 'low' || part.n === 'swing' || part.n === 'sky', w = (froze ? 0 : dance ? .62 : .92) * lay;
  if (!froze) { body(p, 0, 0, lagX * .22 * lay, 0); const nod = mouth ? Math.sin(clock * 7.3) * .025 + Math.sin(clock * 3.1) * .02 : 0, tilt = Math.sin(clock * .83) * .035 + (part.n === 'alive' ? .03 : 0); getq(p, 5, q1); q2.setFromEuler(new T.Euler(-headY + nod, headX * .85, tilt, 'YXZ')); q1.slerp(q2, w); putq(p, 5, q1); getq(p, 4, q1); q2.setFromEuler(new T.Euler(-headY * .4, headX * .4, 0, 'YXZ')); q1.slerp(q2, w * .5); putq(p, 4, q1); if (dance) turn(p, 5, X, .05 * lay * Math.cos(beat() * 2 * PI)); }
  if (!froze) fin = p.slice();
  applyPose(p); WQ.HeadB = WQ.Head; root.updateMatrixWorld(true); pony(dt);
  getq(p, 5, q1); a1.set(0, 0, 1).applyQuaternion(q1); face(dt, (tx * 1.0 - Math.atan2(a1.x, a1.z)) * 1.6, (ty - Math.asin(clamp(a1.y, -1, 1))) * 1.5);
  /* light and room */
  const bt = beat() % 1; bk = song ? Math.exp(-bt * 5) : ease(bk, 0, 6, dt); const u = bg.uniforms; u.ice.value = ice; u.beat.value = bk * .36; u.gold.value = gold; key.intensity = mix(2.7, 1.9, ice); key.color.setRGB(1, mix(.86, .92, ice), mix(.72, 1.15, ice)); rim.intensity = 4.2 + bk * 2.4 + ice * 3; rim.color.setHex(ice > .5 ? 0x8fd0ff : 0xff9fdc);
  [[p[FL], p[FL + 2], p[FL + 1]], [p[FR], p[FR + 2], p[FR + 1]], [p[HIP], p[HIP + 2], .12]].forEach(([x, z, y], i) => { const m = blobs[i], h = clamp(1 - y * 4, 0, 1); m.position.x = x; m.position.z = z + (i < 2 ? .045 : 0); i < 2 ? m.scale.set(.19, .30, 1) : m.scale.set(.75, .42, 1); m.material.opacity = (i < 2 ? .62 : .26) * h; });
  SP.forEach((s, i) => { s.t += dt; if (s.t < s.d) { s.v.y -= 1.9 * dt; s.v.multiplyScalar(Math.exp(-1.6 * dt)); s.p.addScaledVector(s.v, dt); const k = s.t / s.d; M4.compose(s.p, q1.setFromAxisAngle(Z, s.t * 3 + i), S3.setScalar(s.s * Math.sin(Math.min(1, k * 4) * PI / 2) * (1 - k * k))); } else M4.makeScale(0, 0, 0); spark.setMatrixAt(i, M4); }); spark.instanceMatrix.needsUpdate = true;
  /* camera window */
  const [sx, sy, sh] = window.__shot || SHOT[shot], ar = W / H, wide = ar > 1; want.h = Math.min(PH, wide ? sh * .92 : Math.max(sh, (shot === 'alive' || shot === 'wait' ? 330 : 560) / ar)); want.x = sx + sm.x * 9; want.y = sy; for (const k of ['x', 'y', 'h']) view[k] = ease(view[k], want[k], 2.6, dt); let vh = view.h, vw = vh * ar; if (vw > PW) { vw = PW; vh = vw / ar; } const vx = clamp(PW / 2 - 15 + view.x - vw / 2, 0, PW - vw), vy = clamp(view.y - vh / 2, 0, PH - vh); u.r.value.set(vx / PW, vy / PH, vw / PW, vh / PH); cam.setViewOffset(PW, PH, vx, vy, vw, vh);
  if (clock > hush) $('say').style.opacity = 0; { const t = (clock - bigT[0]) / bigT[1], b = $('big'); b.style.opacity = t < 1 && t >= 0 ? Math.min(1, (1 - t) * 4) : 0; b.style.transform = `scale(${(1 + .5 * Math.exp(-t * bigT[1] * 14)).toFixed(3)})`; } drawYou();
}
const yg = $('yc').getContext('2d'); function drawYou() { if (tick++ % (FILM ? 1 : 2)) return; const g = yg, w = 240, h = 320; $('you').style.opacity = started && (pl.src === 'cam' || pl.src === 'bot') ? 1 : 0; g.fillStyle = '#2a1b52'; g.fillRect(0, 0, w, h); let P2; if (pl.src === 'cam' && vid) { const vw = vid.videoWidth, vh = vid.videoHeight, cw = vh * .75; g.save(); g.translate(w, 0); g.scale(-1, 1); g.drawImage(vid, (vw - cw) / 2, 0, cw, vh, 0, 0, w, h); g.restore(); if (pl.pts && pl.seen) { const k = pl.pts, f = i => k[i].visibility > .45 ? [((1 - k[i].x) * vw - (vw - cw) / 2) / cw, k[i].y] : null; P2 = { ls: f(11), rs: f(12), le: f(13), re: f(14), lw: f(15), rw: f(16), lh: f(23), rh: f(24), lk: f(25), rk: f(26), lf: f(27), rf: f(28) }; } } else if (pl.src === 'bot') P2 = skel(pl); if (!P2) return; g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = ice > .5 ? '#9fdcff' : '#ffd23f'; for (const [a, b] of [['ls', 'rs'], ['ls', 'le'], ['le', 'lw'], ['rs', 're'], ['re', 'rw'], ['ls', 'lh'], ['rs', 'rh'], ['lh', 'rh'], ['lh', 'lk'], ['lk', 'lf'], ['rh', 'rk'], ['rk', 'rf']]) if (P2[a] && P2[b]) { g.beginPath(); g.moveTo(P2[a][0] * w, P2[a][1] * h); g.lineTo(P2[b][0] * w, P2[b][1] * h); g.stroke(); } if (P2.head) { g.beginPath(); g.arc(P2.head[0] * w, P2.head[1] * h, 19, 0, 7); g.fillStyle = g.strokeStyle; g.fill(); } }
const draw = () => { renderer.clear(); renderer.render(bgS, bgC); renderer.info.autoReset = false; renderer.render(scene, cam); window.stats = { calls: renderer.info.render.calls, tri: renderer.info.render.triangles, geo: renderer.info.memory.geometries, tex: renderer.info.memory.textures }; renderer.info.reset(); };

/* ---------- load ---------- */
let root, slow = .016, tuned = 0, level = 0; const tone = (f, d, k = 6, n = 1) => { const sr = 22050, b = new Float32Array(sr * d); for (let i = 0; i < b.length; i++) { const t = i / sr; for (const [q, at] of f) if (t > at) b[i] += Math.sin(2 * PI * q * (t - at)) * Math.exp(-(t - at) * k) * .22 * n; } return b; };
async function load() {
  const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder); const [g, mb, mj, lj] = await Promise.all([gl.loadAsync(BASE + (CFG.model || 'nova.glb'), e => { if (!started) $('cam').textContent = 'Loading Nova… ' + Math.round(100 * Math.min(1, e.loaded / 2330592)) + '%'; }), fetch(BASE + 'moves.bin').then(r => r.arrayBuffer()), fetch(BASE + 'moves.json').then(r => r.json()), fetch(VOICE + 'lines.json').then(r => r.json())]);
  const i16 = new Int16Array(mb); bin = Float32Array.from(i16); for (const k in mj) MOVES[k] = mj[k]; LINES = lj; root = g.scene; scene.add(root); root.updateMatrixWorld(true);
  root.traverse(o => { if (o.isBone) { B[o.name] = o; RQ[o.name] = o.getWorldQuaternion(qt()); RP[o.name] = o.getWorldPosition(V()); par[o.name] = o.parent.isBone ? o.parent.name : ''; } if (o.isMesh) { o.frustumCulled = false; o.castShadow = o.receiveShadow = true; if (o.morphTargetDictionary) { faces.push(o); MD = o.morphTargetDictionary; } const m = o.material; m.side = T.FrontSide; if (/cloth|hair|mouth/.test(m.name)) m.side = T.DoubleSide; if (/hair/.test(m.name)) { m.roughness = .46; } if (/skin|head/.test(m.name)) { m.roughness = .58; m.envMapIntensity = .8; m.color.setRGB(1.34, 1.27, 1.22); } if (/eyes/.test(m.name)) { o.castShadow = false; m.roughness = .08; m.envMapIntensity = 1.6; } } });
  B.Hips.parent.getWorldQuaternion(armq); par.Hips = ''; for (const S of ['Left', 'Right']) { RD[S + 'UpLeg'] = RP[S + 'Leg'].clone().sub(RP[S + 'UpLeg']).normalize(); RD[S + 'Leg'] = RP[S + 'Foot'].clone().sub(RP[S + 'Leg']).normalize(); leg.u = RP[S + 'UpLeg'].distanceTo(RP[S + 'Leg']); leg.l = RP[S + 'Leg'].distanceTo(RP[S + 'Foot']); }
  ['Left', 'Right'].forEach((S, s) => { for (const f of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) for (const n of [1, 2, 3]) { const b = B[S + 'Hand' + f + n]; if (!b) continue; const ax = V(0, 0, s ? 1 : -1).applyQuaternion(RQ[S + 'Hand']); /* curl towards the palm (palms look down in the T-pose) */ const wa = f === 'Thumb' ? V(0, s ? .9 : -.9, s ? .4 : -.4) : V(0, 0, s ? 1 : -1); FING[s].push({ b, q: b.quaternion.clone(), ax: wa.normalize().applyQuaternion(RQ[b.name].clone().invert()), k: f === 'Thumb' ? .45 : n === 1 ? 1.15 : 1.35 }); } });
  const PP = ['Pony1', 'Pony2', 'Pony3'].map(n => RP[n]), tip = V(-.20, .98, -.15), pt = [...PP, tip]; PP.forEach((p, i) => { const off = pt[i + 1].clone().sub(p); PN.push({ b: B['Pony' + (i + 1)], off, len: off.length(), p: pt[i + 1].clone(), v: V(), root: V(), goal: V(), rq: RQ['Pony' + (i + 1)].clone(), wq: qt() }); });
  Object.assign(view, { x: 0, y: SHOT.wait[1], h: SHOT.wait[2] }); shot = 'wait'; update(.016); for (let i = 0; i < 60; i++) update(.016); clock = 0; nextBlink = 1.2; await renderer.compileAsync(scene, cam); draw(); $('poster').hidden = true;
  $('cam').textContent = 'Play with my camera'; $('cam').disabled = false; $('nocam').hidden = false; if (CFG.start === 'auto') { $('go').hidden = true; started = true; shot = CFG.show[0].shot || 'alive'; script = show(); sT = 0; } window.ready = true;
  if (!FILM) { const tm = new T.Timer(); tm.connect(document); renderer.setAnimationLoop(t => { tm.update(t); const d = tm.getDelta(); slow = ease(slow, d, 1.2, d); if (clock - tuned > 3 && slow > .026 && level < 2) { tuned = clock; level++; if (level === 1) renderer.setPixelRatio(1); else { key.castShadow = false; } size(); }
    update(Math.min(d, .1)); draw(); }); }
}
async function sound() {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); await Promise.race([AC.resume(), new Promise(r => setTimeout(r, 600))]); } catch (e) { }
  if (AC && !buf.win) { const syn = { ice: tone([[1760, 0], [2637, .05], [3520, .1]], .9, 7), win: tone([[659, 0], [784, .09], [988, .18], [1318, .27]], 1.3, 5) }; for (const k in syn) { const b = AC.createBuffer(1, syn[k].length, 22050); b.copyToChannel(syn[k], 0); buf[k] = b; }
    const get = (n, u) => fetch(u).then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(b => buf[n] = b).catch(() => { }); await Promise.all([get('song', BASE + 'song.mp3'), get('fin', new URL('./fin.mp3', import.meta.url).href), ...Object.keys(LINES).filter(n => !CFG.say || CFG.say.includes(n)).map(n => get(n, VOICE + n + '.mp3'))]); }
}
async function begin(useCam) {
  $('cam').disabled = true; await sound();
  if (useCam && !lm && !BOT) { $('cam').textContent = 'Opening the camera…'; try { await camera(); } catch (e) { console.warn('camera', e); pl.src = 'finger'; } } $('cam').disabled = false; $('go').hidden = true; started = true; score = holds = 0; songOff = 2; hist.length = 0; seenReset(); script = show(); sT = 0;
}
/* a tap on her: for products where she waits on a page (site helper, kiosk) */
let tapBusy = false; $('c').addEventListener('pointerdown', async () => { if (!CFG.on || !CFG.on.tap || !started || tapBusy) return; tapBusy = true; await sound(); script = (function* () { yield* run(CFG.on.tap); tapBusy = false; })(); sT = 0; });
$('cam').onclick = () => begin(true); $('nocam').onclick = () => begin(false);
$('c').addEventListener('webglcontextlost', e => e.preventDefault());
Object.assign(window, { P: part, step: dt => { update(dt); draw(); }, begin, __n: { rec, CFG, B, view, pl, sm, MV, go, cam, scene, set shot(v) { shot = v; }, renderer, pose, T, get level() { return level; }, get slow() { return slow; }, get last() { return last; }, moved, hist } });
load().catch(e => { console.error(e); $('cam').textContent = 'This phone cannot show Nova here'; });
