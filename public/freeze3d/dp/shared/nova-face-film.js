/* nova-face-film.js — ?face=film: the film-quality Nova (Refael 2026-12-23: "draw her once in high quality").

   She is drawn once in Blender (tools/n3d/nova_dance: clips.py, cr.py, crea.py, plate.py) and played back here, no GPU server:
     - her room: one still picture per camera (plate_c = close, for talking; plate_w = whole body, for dancing);
     - Nova: see-through clips (left half = colour, right half = her cut-out), so the room behind her is always whole;
     - her mouth: every talking clip carries 4 extra mouth shapes per picture in a strip under the picture; the shape is
       picked live from the letter times ElevenLabs sends with her voice, scaled by how loud she is at that moment;
     - Bop, Pip and Lumi (our own little creatures): alive all the time, they dance with the song and freeze on FREEZE.
   Same interface as nova-face-dh.js, so the bridge's voice, turn laws and SCRIPT16 brain are unchanged.
   Character: Ellie by Blender Studio (CC-BY 4.0), restyled; credit is shown on the page. Moves: CMU motion capture. */

const BASE = location.origin + '/n3d/film/';
const PH = 960, PW = 1707, CW = 720;            // the drawn sizes (pixels) of the room and of her clips
const LEAD_S = 0.14, FADE = 260, SNAP = 120;    // [CLI-FILL] 140 ms voice lead as nova-face-dh.js; 260 ms between moves; 120 ms into a freeze
const MOUTH_LEAD = 0.045;                       // [CLI-FILL] lips 45 ms ahead of the sound (screen + drawing delay)
const CHEER = /\b(yes{2,}|whoa+|boom|you did it|nailed it|woo+|yay+|high five)\b/i;
const FACE = { x: 0, y: 300, s: 400 };          // her face in the close camera: centre and side, for the small in-game face
const FPS = 24;
const ENERGY = /energy/.test(location.pathname), SONG_AT = 18.9;   // Energy Groove: her whole dance is one clip, locked to the song (its first picture = second 18.9 of the song)
const DANCES = ['dance3', 'dance1', 'dance4', 'dance2', 'dance5'];    // 3-5: new (2026-12-24), one after the other while the music plays
const SEE = 1010;                               // how much of the room is seen from left to right, in drawn pixels: Nova with Bop, Pip and Lumi (Refael 2026-12-24: "out of frame")

const VS = 'attribute vec2 p;uniform vec4 r;uniform vec4 v;varying vec2 u;void main(){u=p;vec2 q=(r.xy+p*r.zw-v.xy)*v.zw;gl_Position=vec4(q.x,-q.y,0.,1.);}';
const FS_PIC = 'precision mediump float;varying vec2 u;uniform sampler2D t;uniform vec4 s;uniform float a;void main(){gl_FragColor=vec4(texture2D(t,s.xy+u*s.zw).rgb,1.)*a;}';
const FS_CUT = 'precision mediump float;varying vec2 u;uniform sampler2D t;uniform vec4 s;uniform vec2 m;uniform float a;void main(){vec2 q=vec2(u.x,min(u.y,.992));float o=texture2D(t,s.xy+m+q*s.zw).r,k=smoothstep(.08,.94,o);gl_FragColor=vec4(min(texture2D(t,s.xy+q*s.zw).rgb*k/max(o,.05),vec3(k)),k)*a;}';
/* two layers (from, to) mixed by k; each: colour half, cut-out half, mouth strip */
const one = n => `vec4 L${n}(vec2 u){vec2 q=u*vec2(720.,960.);q.y=min(q.y,957.5);vec3 c=texture2D(t${n},vec2(q.x/1440.,q.y/h${n})).rgb;float o=texture2D(t${n},vec2((q.x+720.)/1440.,q.y/h${n})).r,k=smoothstep(.08,.94,o);
 if(b${n}.z>.5){vec2 p=(q-b${n}.xy)/vec2(176.,120.);if(p.x>.01&&p.x<.99&&p.y>.01&&p.y<.99){vec2 e=(p-.5)*2.;float m=1.-smoothstep(.74,.98,length(e));vec3 z=c*w0;
 z+=texture2D(t${n},vec2((p.x*176.)/1440.,(960.+p.y*120.)/h${n})).rgb*w.x;z+=texture2D(t${n},vec2((176.+p.x*176.)/1440.,(960.+p.y*120.)/h${n})).rgb*w.y;
 z+=texture2D(t${n},vec2((352.+p.x*176.)/1440.,(960.+p.y*120.)/h${n})).rgb*w.z;z+=texture2D(t${n},vec2((528.+p.x*176.)/1440.,(960.+p.y*120.)/h${n})).rgb*w.w;c=mix(c,z,m);}}
 return vec4(min(c*k/max(o,.05),vec3(k)),k);}`;
const FS_NOVA = `precision highp float;varying vec2 u;uniform sampler2D tA;uniform sampler2D tB;uniform float hA;uniform float hB;uniform vec3 bA;uniform vec3 bB;uniform vec4 w;uniform float w0;uniform float k;uniform float a;
${one('A')}${one('B')}void main(){vec4 B=L B(u);if(k<.999)B=mix(LA(u),B,k);gl_FragColor=B*a;}`.replace('L B(u)', 'LB(u)');

/* one drawing surface: the big picture, or her small in-game face */
class Stage {
  constructor(canvas) {
    this.c = canvas; const gl = this.gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no webgl');
    const prog = fs => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
      gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
    this.pic = prog(FS_PIC); this.cut = prog(FS_CUT); this.nova = prog(FS_NOVA);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.tex = new Map(); this.view = [0, 0, 1, 1];
  }
  t(unit, el, key) {      // upload only when the picture changed
    const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); let o = this.tex.get(el);
    if (!o) { o = { t: gl.createTexture(), key: null }; this.tex.set(el, o); gl.bindTexture(gl.TEXTURE_2D, o.t); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); }
    else gl.bindTexture(gl.TEXTURE_2D, o.t);
    if (o.key !== key) { try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, el); o.key = key; } catch (_) {} }
    return o.key !== null;
  }
  use(P, r, a) { const gl = this.gl; gl.useProgram(P.p); gl.uniform4f(P.u.r, ...r); gl.uniform4f(P.u.v, ...this.view); gl.uniform1f(P.u.a, a); }
  draw() { this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4); }
  /* what part of the room is seen: x from the middle, y from the top, in drawn pixels */
  look(cx, cy, w, h) { this.view = [cx, cy, 2 / w, 2 / h]; }
}

/* letters -> mouth shapes: [E/teeth, Aa, O, U]; closed = none */
const S = { m: [0, 0, 0, 0], b: [0, 0, 0, 0], p: [0, 0, 0, 0], a: [.1, .9, 0, 0], e: [.85, .15, 0, 0], i: [.95, 0, 0, 0], y: [.9, 0, 0, 0], o: [0, .15, .85, 0], u: [0, 0, .2, .8], w: [0, 0, 0, 1], q: [0, 0, 0, .9], r: [.25, 0, .25, .25],
  f: [.4, 0, 0, 0], v: [.4, 0, 0, 0], h: [.35, .3, 0, 0], l: [.5, .2, 0, 0], t: [.55, 0, 0, 0], d: [.55, 0, 0, 0], n: [.5, 0, 0, 0], s: [.6, 0, 0, 0], z: [.6, 0, 0, 0], c: [.55, 0, 0, 0], k: [.45, .15, 0, 0], g: [.45, .15, 0, 0], x: [.6, 0, 0, 0], j: [.4, 0, .2, .2],
  'מ': [0, 0, 0, 0], 'ם': [0, 0, 0, 0], 'ב': [.05, 0, 0, 0], 'פ': [.05, 0, 0, 0], 'ף': [.4, 0, 0, 0], 'ו': [0, 0, .7, .3], 'י': [.9, 0, 0, 0], 'א': [.15, .8, 0, 0], 'ה': [.2, .7, 0, 0], 'ע': [.15, .8, 0, 0], 'ש': [.4, 0, .2, .2] };
const DI = { oo: [0, 0, .1, .9], ou: [0, .3, .5, .2], ow: [0, .3, .5, .2], ee: [1, 0, 0, 0], ea: [.95, 0, 0, 0], ay: [.8, .2, 0, 0], ai: [.8, .2, 0, 0], sh: [.2, 0, .1, .5], ch: [.25, 0, .1, .45], th: [.5, .1, 0, 0], au: [0, .4, .6, 0], aw: [0, .4, .6, 0], oa: [0, .1, .9, 0] };
const HEB = /[\u0590-\u05ff]/;
function shapes(word, t, d) {
  const s = word.toLowerCase().replace(/[^a-z\u05d0-\u05ea]/g, ''), out = []; if (!s) return out; const units = [];
  for (let i = 0; i < s.length; i++) { const two = s.slice(i, i + 2); if (DI[two]) { units.push([DI[two], 1.5]); i++; } else if (i === s.length - 1 && s[i] === 'e' && s.length > 3) continue; else { units.push([S[s[i]] || [.45, .1, 0, 0], 'aeiouy'.includes(s[i]) ? 1.35 : .8]); if (HEB.test(s[i]) && !'ויאהע'.includes(s[i])) units.push([[.35, .55, 0, 0], 1]); } }
  const n = units.reduce((a, x) => a + x[1], 0); let k = t; for (const [v, w] of units) { const l = d * w / n; out.push([k, k + l, v]); k += l; } return out;
}

export function createFilmHead() {
  /* the small copy the page's own video element shows (the page's checks need a live stream); what people see is the big stage below */
  const canvas = document.createElement('canvas'); canvas.width = 270; canvas.height = 480; const g2 = canvas.getContext('2d'); g2.fillStyle = '#b79ad8'; g2.fillRect(0, 0, 270, 480);
  const big = document.createElement('canvas'); big.id = 'novaFilm'; big.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none;display:block'; big.width = 540; big.height = 960;
  const small = document.createElement('canvas'); small.width = small.height = 256;
  let pane = null, stage = null, face = null, meta = null, ready = false, dead = '';
  try { stage = new Stage(big); face = new Stage(small); } catch (e) { dead = String(e && e.message || e); console.warn('[film]', dead); }
  const st = document.createElement('style'); st.textContent = '.nova-pip .pip-banner{display:none!important}#roomExt,#novaPane #novaAmb,#novaPane #novaAmbHold{display:none!important}#novaPane #novaWide{opacity:0!important}#novaPane.arrive #novaFilm{animation:f4arrive 1300ms ease-out}#novaFilm{transition:scale .3s ease-out,filter .3s ease-out;transform-origin:50% 32%}#novaPane.listening[data-stage=wide] #novaFilm{scale:1.045;filter:brightness(1.04)}#filmCredit{position:absolute;right:6px;bottom:3px;z-index:9;font:9px system-ui;color:#fffc;text-shadow:0 1px 2px #0009;pointer-events:none}'; document.head.appendChild(st);
  const mount = () => { const p = document.getElementById('novaPane'); if (!p) { setTimeout(mount, 100); return; } pane = p; const w = document.getElementById('novaWide'); (w && w.parentNode === p) ? w.after(big) : p.appendChild(big); const c = document.createElement('div'); c.id = 'filmCredit'; c.textContent = 'Ellie (CC-BY) Blender Studio'; p.appendChild(c); }; mount();

  /* files */
  const vids = {}, imgs = {};
  const video = (n, loop) => { const v = document.createElement('video'); v.muted = v.playsInline = true; v.setAttribute('playsinline', ''); v.loop = loop; v.preload = 'auto'; v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-9'; document.body.appendChild(v);
    const o = vids[n] = { n, v, f: 0, ok: false, on: false };
    if (v.requestVideoFrameCallback) { const cb = (_, m) => { o.f = Math.round(m.mediaTime * FPS); o.fresh = (o.fresh || 0) + 1; v.requestVideoFrameCallback(cb); }; v.requestVideoFrameCallback(cb); }
    return fetch(BASE + n + '.mp4').then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.blob(); }).then(b => new Promise(res => { v.src = URL.createObjectURL(b); v.addEventListener('loadeddata', () => { o.ok = true; res(); }, { once: true }); v.load(); setTimeout(res, 8000); })).catch(e => console.warn('[film] missing', String(e && e.message || e))); };
  const image = n => new Promise(res => { const i = new Image(); i.onload = () => { imgs[n] = i; res(); }; i.onerror = () => { console.warn('[film] missing', n); res(); }; i.src = BASE + n + '.jpg'; });
  const need = fetch(BASE + 'meta.json').then(r => r.json()).then(m => { meta = m; }).catch(e => console.warn('[film] meta', String(e)));
  const readyP = Promise.race([Promise.all([need, image('plate_c'), video('listen', true), video('talk', true), video('cr_c_idle', true)]).then(() => { ready = !dead && !!meta && vids.listen.ok; play(); return ready; }), new Promise(r => setTimeout(() => r(ready), 25000))]);
  readyP.then(() => { video('hello', false); image('plate_w'); if (ENERGY) video('energy', false).then(() => { if (want === 'song') { setShown(); play(); } }); else for (const d of DANCES) video(d, true); video('cr_w_dance', true); video('cheer', false); if (ENERGY) return; for (const p of ['flamingo', 'bear', 'frog', 'star']) { image('pose_' + p); image('floor_' + p); } });

  const away = new Set();
  /* where a creature is on the screen now: x, y = his feet, s = his height, cy = his middle; null when he is not in view */
  const spotOf = n => { const c = cam(shown), m = meta && meta['cr_' + c + '_' + (c === 'w' ? 'dance' : 'idle')], q = m && m.items.find(x => x.n === n); if (!q || !stage) return null; const b = big.getBoundingClientRect(), v = stage.view, X = x => b.left + b.width * (.5 + (x - v[0]) * v[2] / 2), Y = y => b.top + b.height * (.5 + (y - v[1]) * v[3] / 2), x = X(q.x + q.w / 2 - PW / 2), y = Y(q.y + q.h - 26), top = Y(q.y + 26);
    return { x, y, s: y - top, cy: (y + top) / 2, seen: x > b.left - 10 && x < b.right + 10 }; };
  /* what she does */
  let song = null, want = 'auto', cheer = false, lineOnFlag = false, tile = false, shown = 'listen', from = null, at = -1e9, danceN = 0, helloDone = false, pose = 'star', talkKind = 'talk';
  const cam = n => /^dance|^pose|^energy/.test(n) ? 'w' : 'c';
  const src = n => { if (n === 'pose') return imgs['pose_' + pose] || imgs.pose_star; const o = vids[n]; return o && o.ok ? o.v : null; };
  const key = n => { if (n === 'pose') return 'p' + pose; const o = vids[n]; return o.v.requestVideoFrameCallback ? 'f' + o.fresh : 't' + o.v.currentTime; };
  const frameOf = n => { const o = vids[n]; if (!o) return 0; const f = o.v.requestVideoFrameCallback ? o.f : Math.floor(o.v.currentTime * FPS + .02); return f; };
  const H = n => /^(talk|hello|cheer)$/.test(n) ? PH + 120 : PH;
  const crNow = () => want === 'freeze' ? (crShown || 'cr_w_dance') : cam(shown) === 'w' ? 'cr_w_dance' : 'cr_c_idle'; let crShown = null;
  const run = (o, on) => { if (!o || !o.ok || o.on === on) return; o.on = on; if (on) o.v.play().catch(() => { o.on = false; }); else o.v.pause(); };
  function play() {       // only what is on screen runs: a phone has few video decoders
    const keep = new Set([shown, crNow()]); if (from && performance.now() - at < FADE + 60) keep.add(from); if (tile) keep.add(lineOnFlag ? 'talk' : 'listen'); if (want === 'freeze') keep.delete(crNow());
    for (const n in vids) run(vids[n], keep.has(n));
  }
  const nextDance = () => { const l = DANCES.filter(d => vids[d]?.ok); return l.length ? l[danceN % l.length] : 'listen'; };
  const pick = () => want === 'song' && vids.energy?.ok ? 'energy' : want === 'dance' ? nextDance() : want === 'freeze' && (imgs['pose_' + pose] || imgs.pose_star) ? 'pose' : tile ? 'listen' : (lineOnFlag || holding()) ? (vids[talkKind]?.ok ? talkKind : vids.talk?.ok ? 'talk' : 'listen') : 'listen';
  const holding = () => (shown === 'hello' || shown === 'cheer') && vids[shown] && !vids[shown].v.ended && vids[shown].v.currentTime > 0;       // a wave or a cheer is always finished
  function setShown(force) {
    const n = pick(); if (n === shown && !force) return;
    from = shown; shown = n; at = performance.now(); const o = vids[n]; if (o && o.ok && !/^listen/.test(n)) { try { o.v.currentTime = n === 'energy' && song ? Math.max(0, song.currentTime - SONG_AT) : 0; } catch (_) {} o.on = false; } play();
    try { console.log('[film-body]', from, '->', shown); (window.__filmBody ||= []).push([Math.round(performance.now()), shown === 'pose' ? 'pose:' + pose : shown]); } catch (_) {}
  }
  ['pointerdown', 'touchend', 'click'].forEach(t => window.addEventListener(t, () => { for (const n in vids) if (vids[n].on && vids[n].v.paused && !vids[n].v.ended) vids[n].v.play().catch(() => {}); }, { passive: true, capture: true }));

  /* her mouth, now */
  let cues = [], loud = [], W = [0, 0, 0, 0], mt = performance.now();
  function mouthNow() {
    const now = performance.now(), dt = Math.min(.1, (now - mt) / 1000); mt = now; let tg = [0, 0, 0, 0];
    if (ac && lineOn && ac.state === 'running') {
      const t = ac.currentTime + MOUTH_LEAD; while (loud.length && loud[0][0] < t - .3) loud.shift(); while (cues.length && cues[0][1] < t - .3) cues.shift();
      let l = 0; for (const x of loud) { if (x[0] > t) break; l = x[1]; } const c = cues.find(x => x[0] <= t && t < x[1]);
      const open = Math.min(1, Math.max(0, (l - .012) / .07));                                                // [CLI-FILL] her voice: speech 0.05-0.25, pauses under 0.01
      tg = (c ? c[2] : cues.length || !l ? [0, 0, 0, 0] : [.35 + .2 * Math.sin(t * 17), .45 + .3 * Math.sin(t * 11), .1, 0]).map(x => x * (c ? .35 + .65 * open : open));
      if (open < .05) tg = [0, 0, 0, 0];
    }
    const k = 1 - Math.exp(-dt / .038); W = W.map((x, i) => x + (tg[i] - x) * k); const c0 = Math.max(0, 1 - W[0] - W[1] - W[2] - W[3]), q = [c0, ...W].map(x => Math.pow(Math.max(0, x), 7)), s = q[0] + q[1] + q[2] + q[3] + q[4] || 1;
    return [q[1] / s, q[2] / s, q[3] / s, q[4] / s];      // mostly one shape at a time: a half-and-half mix of two mouths looks like a ghost
  }

  function scene(S_, c, a, layers, k, w) {       // the room of camera c, the creatures, then her
    const gl = S_.gl, pl = imgs['plate_' + c] || imgs.plate_c; if (!pl) return;
    S_.t(0, pl, 1); const rm = meta && meta.room || { top: 0, h: PH }; if (S_ === stage) frameRoom(c); S_.use(S_.pic, [-PW / 2, -rm.top, PW, rm.h], a); gl.uniform1i(S_.pic.u.t, 0); gl.uniform4f(S_.pic.u.s, 0, 0, 1, 1); S_.draw();
    const fk = layers[1] === 'pose' ? (layers[0] ? k : 1) : layers[0] === 'pose' ? 1 - k : 0, fl = fk > 0 && (imgs['floor_' + pose] || null), fr = meta && meta.floor;                       // the floor under this pose, with its own shadow
    if (fl && fr) { S_.t(3, fl, 1); S_.use(S_.pic, [fr[0] - PW / 2, fr[1], fr[2], fr[3]], a * fk); gl.uniform1i(S_.pic.u.t, 3); S_.draw(); }
    const cn = 'cr_' + c + '_' + (c === 'w' ? 'dance' : 'idle'), co = vids[cn], cm = meta && meta[cn];
    if (co && co.ok && cm && S_.t(0, co.v, co.v.requestVideoFrameCallback ? co.fresh : co.v.currentTime)) for (const q of cm.items) { if (S_ === stage && away.has(q.n)) continue;           // he is over at the child's picture
      const jx = want === 'freeze' && q.n === 'pip' ? Math.sin(performance.now() / 17) * 2.6 * Math.min(1, Math.max(0, (performance.now() - at - 900) / 1600)) : 0;   // Pip can hardly hold the freeze
      S_.use(S_.cut, [q.x - PW / 2 + jx, q.y, q.w, q.h], a); gl.uniform1i(S_.cut.u.t, 0); gl.uniform4f(S_.cut.u.s, q.sx / cm.W, q.sy / cm.H, q.w / cm.W, q.h / cm.H); gl.uniform2f(S_.cut.u.m, 0, .5); S_.draw(); }
    const [A, B] = layers, sb = src(B), sa = A && src(A); if (!sb) return; const P = S_.nova; if (!S_.t(1, sb, key(B))) return; if (sa) S_.t(2, sa, key(A));
    S_.use(P, [-CW / 2, 0, CW, PH], a); gl.uniform1i(P.u.tB, 1); gl.uniform1i(P.u.tA, sa ? 2 : 1); gl.uniform1f(P.u.k, sa ? k : 1); gl.uniform1f(P.u.hA, H(sa ? A : B)); gl.uniform1f(P.u.hB, H(B));
    const box = n => { const b = meta && meta.mouth && meta.mouth[n]; if (!b) return [0, 0, 0]; const q = b[Math.min(b.length - 1, frameOf(n) % b.length)]; return [q[0], q[1], 1]; };
    gl.uniform3f(P.u.bA, ...box(sa ? A : B)); gl.uniform3f(P.u.bB, ...box(B)); gl.uniform4f(P.u.w, ...w); gl.uniform1f(P.u.w0, Math.max(0, 1 - w[0] - w[1] - w[2] - w[3])); S_.draw();
  }
  /* the part of the room that is on the screen: always wide enough for her three friends; talking = her cut-out ends at the bottom edge */
  function frameRoom(c) { const rm = meta && meta.room || { top: 0, h: PH }, a = big.width / big.height, max = c === 'w' ? rm.h : PH - 2 + rm.top; let vh = Math.min(max, Math.max(c === 'w' ? 960 : 1000, (c === 'w' ? 930 : SEE) / a)); if (vh * a > PW) vh = PW / a;
    let bottom = c === 'w' ? 815 + vh * .14 : PH - 2; bottom = Math.min(bottom, rm.h - rm.top); let top = Math.max(-rm.top, bottom - vh); stage.look(0, top + vh / 2, vh * a, vh); }
  let slow = 0, qual = 0, tileAt = 0;      // a slow phone gets a smaller picture and a calmer small face, never a stopped Nova
  let n = 0, fpsN = 0, fpsT = performance.now(), fps = 0;
  function draw() {
    requestAnimationFrame(draw); if (!ready || !stage) return; n++; fpsN++; const now = performance.now(); if (now - fpsT > 1000) { fps = Math.round(fpsN * 1000 / (now - fpsT)); fpsN = 0; fpsT = now; slow = fps < 20 ? slow + 1 : Math.max(0, slow - 1); if (slow >= 4 && qual < 2) { qual++; slow = 0; console.log('[film] lighter picture, step', qual, 'fps', fps); } }
    if ((shown === 'hello' || shown === 'cheer') && vids[shown].v.ended) { talkKind = 'talk'; setShown(); }
    if (pane && n % 15 === 1) { const r = pane.getBoundingClientRect(), d = Math.min([1.6, 1, .75][qual], devicePixelRatio || 1), k = Math.min(1, 1080 / Math.max(1, r.height * d)), w = Math.round(r.width * d * k), h = Math.round(r.height * d * k); if (w > 8 && h > 8 && (big.width !== w || big.height !== h)) { big.width = w; big.height = h; } }
    const gl = stage.gl; gl.viewport(0, 0, big.width, big.height);
    if (shown === 'energy' && song) { const v = vids.energy.v, d = song.currentTime - SONG_AT - v.currentTime; if (song.paused) { if (!v.paused) v.pause(); } else { if (v.paused && !v.ended) v.play().catch(() => {}); if (Math.abs(d) > .35) { if (now - (song._sk || 0) > 1500) { song._sk = now; try { v.currentTime = song.currentTime - SONG_AT + .05; } catch (_) {} } } else v.playbackRate = Math.abs(d) < .03 ? 1 : 1 + Math.max(-.12, Math.min(.12, d)); } }
    else if (/^dance/.test(shown) && want === 'dance') { const v = vids[shown].v; if (v.duration && v.currentTime > v.duration - .32 && now - at > 1200) { danceN++; setShown(); } }      // the next dance starts before this one ends
    const w = mouthNow(), mw = tile ? [0, 0, 0, 0] : w, k = Math.min(1, (now - at) / (shown === 'pose' ? SNAP : FADE)), e = k * k * (3 - 2 * k);
    if (from && k < 1 && cam(from) !== cam(shown)) { scene(stage, cam(from), 1, [null, from], 1, mw); scene(stage, cam(shown), e, [null, shown], 1, mw); }
    else scene(stage, cam(shown), 1, [from && k < 1 ? from : null, shown], e, mw);
    if (from && k >= 1) { from = null; play(); }
    if (tile && face && now - tileAt > [32, 60, 95][qual]) { tileAt = now; const f = lineOnFlag ? 'talk' : 'listen'; face.gl.viewport(0, 0, 256, 256); face.look(FACE.x, FACE.y, FACE.s, FACE.s); scene(face, 'c', 1, [null, f], 1, w); }
    if (n % 2) { const cw = Math.min(big.width, big.height * 9 / 16), ch = cw * 16 / 9; try { g2.drawImage(big, (big.width - cw) / 2, (big.height - ch) / 2, cw, ch, 0, 0, 270, 480); } catch (_) {} }
  }
  requestAnimationFrame(draw);

  /* her voice (as nova-face-dh.js) */
  let ac = null, gain = null, playAt = 0, srcs = [], lineOn = false, endTimer = null, onStart = null, onEnd = null;
  const ctx = () => { if (!ac) { ac = window.__novaCtx || new (window.AudioContext || window.webkitAudioContext)(); gain = ac.createGain(); gain.connect(ac.destination); head.audioCtx = ac; } if (ac.state !== 'running') ac.resume().catch(() => {}); return ac; };
  const wakeAll = () => { try { if (ac && ac.state !== 'running') ac.resume().catch(() => {}); } catch (_) {} };
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(t => window.addEventListener(t, wakeAll, { capture: true, passive: true }));
  let hearB = null;
  setInterval(() => { const blocked = !!ac && lineOn && ac.state !== 'running';
    if (blocked && !hearB) { hearB = document.createElement('button'); hearB.id = 'hearNova'; hearB.textContent = '🔊 Tap to hear Nova'; hearB.style.cssText = 'position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:99;font:800 24px system-ui,sans-serif;padding:18px 28px;border:0;border-radius:999px;background:#ffd84d;color:#1d1240;box-shadow:0 8px 30px #0008'; hearB.onclick = wakeAll; document.body.appendChild(hearB); }
    if (hearB) hearB.style.display = blocked ? 'block' : 'none'; }, 500);
  /* CAN'T HEAR HER (Refael 2026-12-24: she came, her voice arrived, his device was silent). A sound engine made before the microphone
     opened can stay silent on some devices. The small button makes a NEW one inside the tap; a stopped sound clock does it by itself. */
  function freshAudio(why) { const o = ac, v = gain ? gain.gain.value : 1; try { srcs.forEach(x => { try { x.stop(); } catch (_) {} }); } catch (_) {} srcs = []; playAt = 0; cues = []; loud = [];
    ac = new (window.AudioContext || window.webkitAudioContext)(); gain = ac.createGain(); gain.gain.value = v; gain.connect(ac.destination); head.audioCtx = ac; ac.resume().catch(() => {}); head.audioFresh = why; if (o && o !== window.__novaCtx) o.close().catch(() => {});
    if (lineOn) { clearTimeout(endTimer); endTimer = setTimeout(checkEnd, 60); } }
  let earB = null, clockAt = 0, clockN = 0;
  const earShow = () => { if (earB) return; earB = document.createElement('button'); earB.id = 'cantHear'; const he = /[?&]lang=he/.test(location.search); earB.textContent = he ? '🔊 לא שומעים את נובה?' : "🔊 Can't hear Nova?";
    earB.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:70;font:800 15px system-ui,sans-serif;padding:9px 16px;border:0;border-radius:999px;background:rgba(20,12,46,.82);color:#fff;box-shadow:0 0 0 2px #ffd84d inset;cursor:pointer';
    earB.onclick = () => { freshAudio('tap'); const c = ac, g = c.createGain(); g.connect(c.destination); [660, 880].forEach((f, i) => { const q = c.createOscillator(); q.frequency.value = f; q.connect(g); q.start(c.currentTime + .05 + i * .16); q.stop(c.currentTime + .19 + i * .16); }); g.gain.value = .2;
      earB.textContent = he ? '🔊 בדקו גם את עוצמת הקול' : '🔊 Also check your volume'; setTimeout(() => window.dispatchEvent(new Event('nova:say-again')), 600); setTimeout(() => earB.remove(), 5000); };
    document.body.appendChild(earB); setTimeout(() => { if (earB.isConnected) earB.remove(); }, 25000); };
  setInterval(() => { if (!ac || !lineOn || ac.state !== 'running') { clockN = 0; return; } if (ac.currentTime === clockAt) { if (++clockN >= 3) { clockN = 0; freshAudio('clock stopped'); } } else clockN = 0; clockAt = ac.currentTime; }, 400);
  function checkEnd() { clearTimeout(endTimer); const left = playAt - ac.currentTime; if (left > .02) { endTimer = setTimeout(checkEnd, left * 1000 + 30); return; }
    if (lineOn) { lineOn = lineOnFlag = false; cheer = false; cues = []; loud = []; setShown(); play(); try { onEnd && onEnd(); } catch (_) {} } }

  const head = {
    kind: 'dh', film: true, away, spot: spotOf, renderer: { domElement: canvas }, tileCanvas: small, stageCanvas: big, audioCtx: null,
    poseTemplates: { side: null, hip: null, wide: null, turn: null }, poseName: 'side', morphs: [], mtAvatar: {}, opt: {},
    ready: () => readyP, shown: () => shown, perf: () => ({ fps }), mouth: () => W.map(x => +x.toFixed(2)), state: () => ({ shown, from, want, tile, lineOn, fps, dead, missing: Object.values(vids).filter(o => !o.ok).map(o => o.n), cues: cues.length }),
    cue(text) { cheer = CHEER.test(text || ''); if (cheer && lineOnFlag && !tile && want === 'auto' && vids.cheer?.ok && shown !== 'cheer' && shown !== 'hello') { talkKind = 'cheer'; setShown(); } },
    song(v) { song = v || null; want = song ? 'song' : 'auto'; setShown(true); play(); },      // Energy Groove: v = the element that plays the song; null = the dance is over
    body(k) { if (want === 'song') return; const w = ['dance', 'freeze'].includes(k) ? k : 'auto'; if (w === 'freeze') { pose = ['flamingo', 'bear', 'frog', 'star'].find(p => (window.__novaPose || '').includes(p)) || 'star'; } if (w === 'dance' && want !== 'dance') danceN++; const same = w === want; want = w; setShown(w === 'freeze' && !same); play(); },
    setTile(on) { on = !!on; if (on === tile) return; tile = on; setShown(); play(); },
    setView() {}, setMood() {}, setPoseFromTemplate() {}, playGesture() {}, stopGesture() {}, setMixerGain(v) { ctx(); gain.gain.value = v; },
    async streamStart(_o, a, b) { onStart = a; onEnd = b; ctx(); },
    streamAudio(pkt) {
      const c = ctx(), pcm = pkt && pkt.audio; if (!pcm || !pcm.length) return; const fl = new Float32Array(pcm.length); for (let i = 0; i < pcm.length; i++) fl[i] = pcm[i] / 32768;
      const b = c.createBuffer(1, fl.length, 16000); b.getChannelData(0).set(fl); const s = c.createBufferSource(); s.buffer = b; s.connect(gain);
      const t = Math.max(c.currentTime + LEAD_S, playAt); s.start(t); playAt = t + fl.length / 16000; srcs.push(s); s.onended = () => { srcs = srcs.filter(x => x !== s); };
      for (let i = 0; i < fl.length; i += 320) { let q = 0; const e = Math.min(fl.length, i + 320); for (let j = i; j < e; j++) q += fl[j] * fl[j]; loud.push([t + i / 16000, Math.sqrt(q / (e - i))]); }
      if (pkt.words && pkt.wchunk) pkt.words.forEach((x, i) => cues.push(...shapes(x, t + pkt.wchunk[i] / 1000, Math.min(1.2, pkt.wdurations[i] / 1000))));
      if (!lineOn) { lineOn = lineOnFlag = true; if (want === 'freeze' && !tile) want = 'auto'; talkKind = !helloDone && vids.hello?.ok ? 'hello' : cheer && vids.cheer?.ok ? 'cheer' : 'talk'; if (!helloDone) earShow(); helloDone = true; setTimeout(() => { if (lineOn) { setShown(); play(); } }, Math.max(0, (t - c.currentTime) * 1000 - 120)); setTimeout(() => { try { onStart && onStart(); } catch (_) {} }, Math.max(0, (t - c.currentTime) * 1000)); }
      clearTimeout(endTimer); endTimer = setTimeout(checkEnd, (playAt - c.currentTime) * 1000 + 30);
    },
    streamInterrupt() { for (const s of srcs) { try { s.stop(); } catch (_) {} } srcs = []; playAt = 0; cues = []; loud = []; if (ac) checkEnd(); },
  };
  return head;
}
