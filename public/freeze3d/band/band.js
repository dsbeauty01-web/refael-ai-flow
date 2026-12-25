/* WAKE THE BAND (2026-12-24, made in one night for Refael). Nova's three creatures are a sleeping band. The child catches
   their music with the hands (the camera sees the arms) and every one who wakes up adds his instrument to the song:
     1 Bop = drums: green beats, one at a time       2 Pip = bass: two orange bubbles, both hands
     3 Lumi = the tune: follow her star, draw shapes  4 the whole band: paint the sky, hands up, big finish -> a picture to keep.
   Nobody loses: a missed note comes back, slow players get slower notes, a creature always wakes up.
   No camera? A finger or the mouse is the hand. No voice? Nova's words are written. Original song: tools/band/song.py. */
const Q = new URLSearchParams(location.search), $ = id => document.getElementById(id);
if (Q.get('face') !== 'film') { Q.set('face', 'film'); history.replaceState(null, '', '?' + Q + location.hash); }       // the shared parts read this
const BOT = Q.get('bot') === '1', NOVOICE = Q.get('voice') === 'off', T00 = performance.now();
const log = (...a) => { const s = ((performance.now() - T00) / 1000).toFixed(1); (window.__log ||= []).push([s, ...a]); console.log('[BAND] ' + s, ...a); };
const sleep = ms => new Promise(r => setTimeout(r, ms)), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
const COL = { bop: '#4fe0a8', pip: '#ff9d3c', lumi: '#a9d4ff', gold: '#ffd54a', pink: '#ff7ac8' }, BAND = ['bop', 'pip', 'lumi'];

/* what Nova is told: who she is here, and her exact lines */
window.__novaPrompt = `# DIRECTOR NOTES COME FIRST
Some messages start with [DIRECTOR]. They come from the game, never from the child. Never read a note aloud, never mention notes, cameras, sensors or systems.
- [DIRECTOR] SAY: <words> - your very next line is exactly those words, word for word, nothing before and nothing after. Then STOP.
- [DIRECTOR] FACT: <text> - silent context. Say NOTHING because of it.
# WHO YOU ARE
You are Nova, a warm, playful dance teacher for children, like a cool older sister. English only. You live in a cosy room with your three little creatures: Bop (green, fluffy, plays the drums), Pip (orange, long ears, plays the bass) and Lumi (white, floats, sings the tune). They are your band and right now they are asleep.
# HOW YOU TALK
ONE short line a turn, ten words at most, then STOP. Never two lines in a row. Never say great job, amazing, awesome or perfect. Never say wrong or failed.
You ask for the child's name. When they say it: ONE happy line of at most six words with exactly that name, no question. If you did not hear a name, ask once more in a playful way. Never invent a name. If they say they do not want to, say "That's fine, superstar!".
After that you speak only when a SAY note gives you a line.`;

window.__novaSteps = { NAME: "\nNOW: you greeted and asked their name. GOAL: only their name. The moment they say it: ONE happy line of at most six words with exactly that name ('Rafi! Cool name!'), then STOP. No question after it. Never offer games, never name a game. If they say something else: answer in a few friendly words and ask the name again." };

/* ───────────── sound: one clock for everything ───────────── */
const BPM = 150, QT = 60 / BPM, BAR = 4 * QT, LOOP = 8 * BAR, STEMS = ['sleep', 'drums', 'bass', 'chords', 'melody', 'party'];
const CHORD = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], hz = m => 440 * 2 ** ((m - 69) / 12);
const A = { ac: null, buf: {}, g: {}, t0: 0, master: null, duck: null, on: false };
const files = Promise.all([...STEMS, 'end'].map(n => fetch(new URL(n + '.mp3', import.meta.url)).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).then(b => { A.buf[n] = b; }).catch(e => log('music file missing', String(e)))));
async function soundReady() {
  await Promise.race([files, sleep(15000)]); const ac = A.ac;
  await Promise.all(Object.keys(A.buf).map(async n => { if (A.buf[n] instanceof ArrayBuffer) try { A.buf[n] = await ac.decodeAudioData(A.buf[n]); } catch (e) { log('cannot read music', n); delete A.buf[n]; } }));
  A.duck = ac.createGain(); A.master = ac.createGain(); const c = ac.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 4; c.attack.value = .004; c.release.value = .16; A.duck.connect(A.master); A.master.connect(c); c.connect(ac.destination); A.master.gain.value = .74;
  A.fxg = ac.createGain(); A.fxg.gain.value = .9; A.fxg.connect(A.master);
}
function songStart() {      // all players run from the first second, silent until they wake: always together
  const ac = A.ac; A.t0 = ac.currentTime + .12; A.on = true;
  for (const n of STEMS) { const g = A.g[n] = ac.createGain(); g.gain.value = 0; g.connect(A.duck); if (!A.buf[n]) continue; const s = ac.createBufferSource(); s.buffer = A.buf[n]; s.loop = true; s.loopStart = LOOP / 8; s.loopEnd = LOOP * 9 / 8; s.connect(g); s.start(A.t0, LOOP / 8); g._s = s; }
}
const level = (n, v, at = 0, s = .06) => { const g = A.g[n]; if (!g) return; const t = Math.max(A.ac.currentTime, at); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, s); };
const now = () => A.ac ? A.ac.currentTime : 0, heard = () => now() - Math.min(.25, A.ac.outputLatency || 0);       // what the ear hears now (Bluetooth is late)
const beatNow = () => A.on ? (heard() - A.t0) / QT : performance.now() / 1000 / QT, nextBeat = (every = 1, ahead = .05) => { const b = Math.ceil((now() + ahead - A.t0) / QT / every) * every; return A.t0 + b * QT; };
const chordAt = t => CHORD[(((Math.floor((t - A.t0) / BAR) + 1) % 4) + 4) % 4];
function tone(f, at, d, { type = 'sine', v = .2, to = f, a = .004, pan = 0 } = {}) { const ac = A.ac, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, at + d * .5); g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(v, at + a); g.gain.exponentialRampToValueAtTime(.0001, at + d); o.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(A.fxg); } else g.connect(A.fxg); o.start(at); o.stop(at + d + .02); }
let catchN = 0;
const HIT = {        // a caught note plays the instrument it belongs to, on the next sixteenth, in the chord of the moment
  bop: at => { tone(170, at, .26, { to: 55, v: .75 }); tone(420, at, .07, { type: 'triangle', v: .2, to: 200 }); },
  pip: at => { const c = chordAt(at), f = hz(c[catchN % 3] - 12); tone(f, at, .34, { type: 'sawtooth', v: .16 }); tone(f, at, .34, { v: .4 }); tone(f * 4, at, .12, { type: 'triangle', v: .1 }); },
  lumi: at => { const c = chordAt(at), m = c[catchN % 3] + 24; tone(hz(m), at, .8, { v: .2 }); tone(hz(m) * 2, at, .35, { v: .07 }); },
  gold: at => { const c = chordAt(at); c.forEach((m, i) => tone(hz(m + 24), at + i * .04, .5, { v: .13 })); } };
const hitSound = k => { if (!A.on) return; const s = QT / 4, at = A.t0 + Math.ceil((now() + .01 - A.t0) / s) * s; catchN++; (HIT[k] || HIT.gold)(at); };
const whoosh = (up = true, d = .5) => { const ac = A.ac, n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(up ? 400 : 4000, ac.currentTime); f.frequency.exponentialRampToValueAtTime(up ? 5000 : 500, ac.currentTime + d); g.gain.value = .35; s.connect(f); f.connect(g); g.connect(A.fxg); s.start(); };

/* ───────────── the child's body: camera -> arms -> two magic hands ───────────── */
const cam = $('cam'), B = { ok: false, at: -1e9, c: [.5, .42], sw: .16, hands: [], fps: 0, model: false, up: false, near: 0 };
const pane = () => $('camPane').getBoundingClientRect(), room = () => $('novaPane').getBoundingClientRect();
/* a camera point (pixels of the video) -> screen pixels, mirrored and cropped like the picture */
function toScreen(x, y, r) { const W = cam.videoWidth || 640, H = cam.videoHeight || 480, k = Math.max(r.width / W, r.height / H); return [r.left + r.width / 2 + (W / 2 - x) * k, r.top + r.height / 2 + (y - H / 2) * k]; }
const HANDS = [0, 1].map(i => ({ i, x: 0, y: 0, px: 0, py: 0, on: false, at: -1e9, trail: [], col: COL.gold }));
function moveHand(h, x, y, t, k = 1) { if (!h.on || t - h.at > 800) { h.x = h.px = x; h.y = h.py = y; h.trail.length = 0; } h.px = h.x; h.py = h.y; h.x = mix(h.x, x, k); h.y = mix(h.y, y, k); h.on = true; h.at = t; h.trail.push([h.x, h.y, t]); if (h.trail.length > 26) h.trail.shift(); if (paint && !still) paint.stroke(h); }
let running = true;
async function watch(det) {
  let n = 0, tF = performance.now(), last = -1;
  while (running) { const t = performance.now();
    if (cam.readyState >= 2 && cam.videoWidth && cam.currentTime !== last) { last = cam.currentTime; try { const p = (await det.estimatePoses(cam, { maxPoses: 1, flipHorizontal: false }))[0]; n++; if (p) body(p.keypoints, performance.now()); } catch (e) { log('tracker', String(e && e.message || e)); await sleep(500); } }
    if (t - tF > 2000) { B.fps = n / ((t - tF) / 1000); n = 0; tF = t; }
    await sleep(Math.max(4, 33 - (performance.now() - t))); }
}
function body(kp, t) {
  const r = pane(), P = {}; for (const q of kp) if (q.score >= (/wrist|elbow/.test(q.name) ? .2 : .3)) P[q.name] = toScreen(q.x, q.y, r); const L = P.left_shoulder, R = P.right_shoulder; if (!L || !R) return;
  const c = [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2], sw = Math.max(18, Math.hypot(L[0] - R[0], L[1] - R[1])), fresh = t - B.at > 1500, k = fresh ? 1 : .25; B.c = [mix(B.c[0], c[0], k), mix(B.c[1], c[1], k)]; B.sw = fresh ? sw : mix(B.sw, sw, .08); B.at = t; B.ok = true; B.near = sw / r.width; B.r = r;
  let up = 0; if (BOT || touchAt > t - 1200) return;
  for (const [i, s] of [[0, 'left'], [1, 'right']]) { const w = P[s + '_wrist'], e = P[s + '_elbow'], h = HANDS[i]; if (!w) { if (t - h.at > 350) h.on = false; continue; } const x = e ? w[0] + (w[0] - e[0]) * .28 : w[0], y = e ? w[1] + (w[1] - e[1]) * .28 : w[1], d = Math.hypot(x - h.x, y - h.y); moveHand(h, x, y, t, h.on ? clamp(d / (B.sw * .35), .35, 1) : 1); if (y < c[1] - B.sw * .55) up++; }      // small shakes are calmed, fast moves are not slowed
  B.up = up === 2;
}
let touchAt = -1e9; const touchEl = $('touch'), fingers = new Map();
touchEl.addEventListener('pointerdown', e => { const i = [0, 1].find(i => ![...fingers.values()].includes(i)); if (i == null) return; fingers.set(e.pointerId, i); HANDS[i].on = false; finger(e); try { touchEl.setPointerCapture(e.pointerId); } catch (_) {} });
touchEl.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !fingers.has(e.pointerId)) { touchAt = performance.now(); moveHand(HANDS[0], e.clientX, e.clientY, touchAt); return; } finger(e); });
const finger = e => { const i = fingers.get(e.pointerId); if (i == null) return; touchAt = performance.now(); moveHand(HANDS[i], e.clientX, e.clientY, touchAt); };
for (const n of ['pointerup', 'pointercancel']) touchEl.addEventListener(n, e => { const i = fingers.get(e.pointerId); fingers.delete(e.pointerId); if (i != null) HANDS[i].on = false; });
/* a place the child can reach: u = sideways, v = up/down, 1 = a stretched arm */
function reach(u, v, pad = 34) { const r = pane(), seen = B.ok && performance.now() - B.at < 4000, sw = seen ? B.sw : Math.min(r.width, r.height) * .17, c = seen ? B.c : [r.left + r.width / 2, r.top + r.height * .48], R = clamp(sw * (sw > r.width * .24 ? 1.25 : 1.55), 70, Math.min(r.width, r.height) * .4);      // sitting close to a laptop: the notes come nearer
  return [clamp(c[0] + u * R, r.left + pad, r.right - pad), clamp(c[1] + v * R, r.top + pad + 44, r.bottom - pad - 8)]; }

/* ───────────── drawing ───────────── */
const cv = $('fx'), g = cv.getContext('2d'); let W = 0, H = 0, D = 1, slow = 0, fpsNow = 60;
function size() { document.body.className = innerWidth > innerHeight * 1.05 ? 'l' : 'p'; D = Math.min(slow ? 1 : 1.6, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; if (paint) paint.fit(); }
addEventListener('resize', size);
const glow = {}; for (const k in COL) { const c = glow[k] = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), z = q.createRadialGradient(64, 64, 2, 64, 64, 64); z.addColorStop(0, '#fff'); z.addColorStop(.16, COL[k]); z.addColorStop(.45, COL[k] + '66'); z.addColorStop(1, COL[k] + '00'); q.fillStyle = z; q.fillRect(0, 0, 128, 128); }
const img = {}; const pic = (n, u) => new Promise(r => { const i = new Image(); i.onload = () => { img[n] = i; r(); }; i.onerror = () => { log('picture missing', n); r(); }; i.src = u; });
let party = null; const pics = Promise.all([...BAND.flatMap(n => [pic('sleep_' + n, new URL('sleep_' + n + '.webp', import.meta.url)), pic('party_' + n, location.origin + '/n3d/film/party_' + n + '.webp')]), fetch(location.origin + '/n3d/film/party.json').then(r => r.json()).then(j => { party = j; }).catch(() => {})]);
const parts = []; const spark = (x, y, k, n = 14, sp = 260, big = 1) => { for (let i = 0; i < n && parts.length < (slow ? 90 : 240); i++) { const a = rnd(0, TAU), s = rnd(.25, 1) * sp; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - sp * .25, k, l: rnd(.35, .85), t: 0, s: rnd(5, 15) * big, star: Math.random() < .35 }); } };
const confetti = () => { const r = pane(); for (const sx of [0, 1]) for (let i = 0; i < (slow ? 16 : 42); i++) parts.push({ x: sx ? r.right : r.left, y: r.bottom - 10, vx: (sx ? -1 : 1) * rnd(80, 480), vy: -rnd(380, 900), k: ['bop', 'pip', 'lumi', 'gold', 'pink'][i % 5], l: rnd(1.2, 2.2), t: 0, s: rnd(6, 11), paper: true, r: rnd(0, 6), vr: rnd(-9, 9) }); };
const rings = []; const ring = (x, y, k, R = 60) => rings.push({ x, y, k, R, t: 0 });
function starPath(c, x, y, r, rot = 0, q = .48) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, s = i % 2 ? r * q : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * s, y + Math.sin(a) * s); } c.closePath(); }

/* the band: asleep in the dark room, awake they dance on the beat and may come over to the child */
const M = Object.fromEntries(BAND.map((n, i) => [n, { n, i, awake: false, fill: 0, wake: 0, stir: 0, visit: 0, z: [] }]));
function drawMate(m, t, dt) {
  const h = window.__head, q = h && h.spot && h.spot(m.n), r0 = room(); if (h && h.away && !h.away.has(m.n)) h.away.add(m.n);
  const a = q || { x: r0.left + r0.width * [.12, .88, .8][m.i], cy: r0.top + r0.height * [.78, .62, .3][m.i], s: r0.height * .26 }; if (!a.s) return;
  let x = a.x, y = a.cy, s = a.s; const b = beatNow(), bob = Math.pow(1 - (b % 1 + 1) % 1, 2); m.stir = Math.max(0, m.stir - dt * 2.4); m.wake = m.awake ? Math.min(1, m.wake + dt / .7) : 0;
  m.visit += clamp((m.go ? 1 : 0) - m.visit, -dt * 1.6, dt * 1.6);
  if (m.visit > 0) { const p = pane(), k = ease(m.visit), tx = p.left + p.width * [.13, .87, .5][m.i], ts = Math.min(p.height * .27, p.width * .3), ty = m.n === 'lumi' ? p.top + p.height * .2 + Math.sin(t * 2.2) * 9 : p.bottom - ts * .62, lx = m.n === 'lumi' ? tx + Math.sin(t * .9) * p.width * .3 : tx; x = mix(x, lx, k); y = mix(y, ty, k) - Math.sin(Math.PI * m.visit) * H * .1; s = mix(s, ts, k); }
  if (!m.awake) {      // breathing, with little z's; every catch makes him stir
    const i = img['sleep_' + m.n]; const br = Math.sin(t * 1.7 + m.i) * .022, hh = s * i?.height / (i?.height - 52 || 1), ww = i ? hh * i.width / i.height : 0, sh = Math.sin(t * 46) * m.stir * 5; if (!i) return;
    g.save(); g.translate(x + sh, y + hh / 2 - 26 * hh / i.height); g.rotate(Math.sin(t * 40) * m.stir * .05); g.scale(1 - br, 1 + br); g.filter = 'none'; g.globalAlpha = 1; g.drawImage(i, -ww / 2, -hh + 26 * hh / i.height, ww, hh); g.restore();
    if (Math.random() < dt * .9 * (1 - m.fill)) m.z.push(0);
    g.fillStyle = '#e9e2ff'; for (let j = 0; j < m.z.length; j++) { const k = m.z[j] += dt / 2.6; g.globalAlpha = Math.max(0, Math.sin(Math.PI * Math.min(1, k))) * .9; g.font = `800 ${s * (.13 + .15 * k)}px 'Baloo 2',system-ui`; g.fillText('z', x + s * (.25 + .16 * Math.sin(k * 5)), y - s * (.35 + .55 * k)); } while (m.z.length && m.z[0] > 1) m.z.shift();
    if (m.active) { g.globalAlpha = 1; g.lineWidth = Math.max(4, s * .045); g.lineCap = 'round'; g.strokeStyle = '#ffffff3d'; g.beginPath(); g.arc(x, y, s * .6, 0, TAU); g.stroke(); g.strokeStyle = COL[m.n]; g.beginPath(); g.arc(x, y, s * .6, -Math.PI / 2, -Math.PI / 2 + TAU * m.fill); g.stroke(); }
    g.globalAlpha = 1; return; }
  const p = party && party[m.n], i = img['party_' + m.n]; if (!p || !i) return; const f = Math.floor((b * 12) % p.N + p.N) % p.N, k = s / (p.h * p.fill) * (1 + .5 * Math.sin(Math.PI * m.wake) * (m.wake < 1 ? 1 : 0)) * (1 + bob * .035), ww = p.w * k, hh = p.h * k;
  g.globalAlpha = .55; g.globalCompositeOperation = 'lighter'; g.drawImage(glow[m.n], x - s * .9, y - s * .9, s * 1.8, s * 1.8); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.save(); g.translate(x, y); if (m.wake < 1) g.rotate(Math.sin(Math.PI * 2 * m.wake) * .5); g.drawImage(i, (f % p.cols) * p.w, Math.floor(f / p.cols) * p.h, p.w, p.h, -ww / 2, -hh / 2, ww, hh); g.restore();
}
/* notes: they fly from the sleeping player to the child and land on the beat; a landed note waits */
const notes = []; const R0 = () => clamp(Math.min(pane().width, pane().height) * .085, 27, 58);
function addNote(o) { notes.push({ t: 0, alive: true, r: R0() * (o.big || 1), k: 'gold', seed: Math.random() * 9, ...o }); return notes.at(-1); }
function drawNote(n, t) {
  const tb = now(), lead = n.due - n.born, k = clamp((tb - n.born) / lead, 0, 1), e = ease(k), x = n.x0 != null ? mix(n.x0, n.x, e) : n.x, y = n.y0 != null ? mix(n.y0, n.y, e) - Math.sin(Math.PI * e) * H * .06 : n.y, late = tb - n.due; n.cx = x; n.cy = y; n.ready = k > .72;
  const wob = late > 0 ? 1 + .07 * Math.sin(t * 9 + n.seed) : mix(.35, 1, k), r = n.r * wob, fade = n.out ? clamp((n.out - tb) / .35, 0, 1) : 1; g.globalAlpha = fade;
  g.globalCompositeOperation = 'lighter'; g.drawImage(glow[n.k], x - r * 2.1, y - r * 2.1, r * 4.2, r * 4.2); g.globalCompositeOperation = 'source-over';
  g.fillStyle = COL[n.k]; g.strokeStyle = '#fff'; g.lineWidth = Math.max(3, r * .12); if (n.star) { starPath(g, x, y, r * 1.15, Math.sin(t * 2 + n.seed) * .25); g.lineJoin = 'round'; } else { g.beginPath(); g.arc(x, y, r, 0, TAU); } g.fill(); g.stroke();
  if (!n.star) { g.fillStyle = '#ffffffb8'; g.beginPath(); g.ellipse(x - r * .34, y - r * .4, r * .26, r * .16, -.6, 0, TAU); g.fill(); g.fillStyle = '#1d1147'; g.font = `800 ${r * 1.15}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n.k === 'pip' ? '♫' : '♪', x, y + r * .06); g.textAlign = 'start'; g.textBaseline = 'alphabetic'; }
  if (k < 1) { g.globalAlpha = .85 * k; g.lineWidth = 3; g.beginPath(); g.arc(n.x, n.y, n.r * (1 + 1.5 * (1 - k)), 0, TAU); g.stroke(); }           // the ring closes on the beat
  g.globalAlpha = 1;
}
const segD = (h, x, y) => { const dx = h.x - h.px, dy = h.y - h.py, l = dx * dx + dy * dy, k = l ? clamp(((x - h.px) * dx + (y - h.py) * dy) / l, 0, 1) : 1; return Math.hypot(h.px + dx * k - x, h.py + dy * k - y); };
const touching = (x, y, r) => HANDS.find(h => h.on && performance.now() - h.at < 480 && segD(h, x, y) < r);
const grip = () => clamp(B.ok ? B.sw * .32 : 20, 16, 46);
function drawHands(t) {
  g.lineCap = 'round'; for (const h of HANDS) { const tn = performance.now(); while (h.trail.length && tn - h.trail[0][2] > 420) h.trail.shift(); if (!h.on || tn - h.at > 700) { h.on = h.on && tn - h.at < 700; continue; }
    const r = grip() * 1.25, q = h.trail; g.globalCompositeOperation = 'lighter'; for (let i = 1; i < q.length; i++) { const k = i / q.length; g.globalAlpha = k * .55; g.strokeStyle = COL[h.k || 'gold']; g.lineWidth = r * 1.1 * k; g.beginPath(); g.moveTo(q[i - 1][0], q[i - 1][1]); g.lineTo(q[i][0], q[i][1]); g.stroke(); }
    g.globalAlpha = 1; g.drawImage(glow[h.k || 'gold'], h.x - r * 1.9, h.y - r * 1.9, r * 3.8, r * 3.8); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; starPath(g, h.x, h.y, r * .62, t * 1.4 * (h.i ? -1 : 1)); g.fill(); }
}
/* the light painting of the finale */
let paint = null;
function makePaint() { const c = document.createElement('canvas'), q = c.getContext('2d'); const o = { c, n: 0, fit() { const r = pane(), old = c.width ? c : null, k = Math.min(2, 900 / Math.max(r.width, r.height)); let keep = null; if (old) { keep = document.createElement('canvas'); keep.width = c.width; keep.height = c.height; keep.getContext('2d').drawImage(c, 0, 0); } o.r = r; o.k = k; c.width = Math.round(r.width * k); c.height = Math.round(r.height * k); if (keep && keep.width) q.drawImage(keep, 0, 0, c.width, c.height); },
    stroke(h) { const r = o.r, k = o.k, x = (h.x - r.left) * k, y = (h.y - r.top) * k, px = (h.px - r.left) * k, py = (h.py - r.top) * k, d = Math.hypot(x - px, y - py); if (d < 1.2 || d > c.width * .6) return; o.n++; const hue = (o.n * 2.3 + h.i * 150) % 360; q.globalCompositeOperation = 'source-over'; q.lineCap = 'round'; const w = clamp(17 - d / k * .1, 6, 15) * k; for (const [m, a, l] of [[3, .05, 60], [1.7, .16, 58], [1, .95, 63], [.32, .8, 86]]) { q.strokeStyle = `hsla(${hue},96%,${l}%,${a})`; q.lineWidth = w * m; q.beginPath(); q.moveTo(px, py); q.lineTo(x, y); q.stroke(); } },
    star(x, y, k_) { const r = o.r, k = o.k, a = (x - r.left) * k, b = (y - r.top) * k, s = rnd(9, 17) * k; q.globalCompositeOperation = 'source-over'; q.globalAlpha = .4; q.drawImage(glow[k_], a - s * 2, b - s * 2, s * 4, s * 4); q.globalAlpha = 1; q.fillStyle = COL[k_]; q.strokeStyle = '#fff'; q.lineWidth = s * .22; starPath(q, a, b, s, rnd(0, 1)); q.fill(); q.stroke(); } }; o.fit(); return o; }
let lastT = performance.now(), shape = null, disco = 0, flash = 0, still = false;
function frame() {
  requestAnimationFrame(frame); const tn = performance.now(), dt = Math.min(.08, (tn - lastT) / 1000), t = tn / 1000; lastT = tn; fpsNow = mix(fpsNow, 1 / Math.max(.004, dt), .03); if (!slow && fpsNow < 24 && tn - T00 > 9000) { slow = 1; log('lighter drawing', Math.round(fpsNow)); size(); }
  g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const r0 = room(), p = pane();
  if (disco > 0) { g.save(); g.beginPath(); g.rect(r0.left, r0.top, r0.width, r0.height); g.clip(); g.globalCompositeOperation = 'lighter'; const b = beatNow(); ['pink', 'lumi', 'gold', 'bop'].forEach((k, i) => { const a = b * .35 + i * 1.7, x = r0.left + r0.width * (.5 + .5 * Math.sin(a)), y = r0.top + r0.height * (.35 + .3 * Math.cos(a * 1.3)), s = r0.height * .9; g.globalAlpha = disco * (.15 + .12 * Math.pow(1 - (b % 1 + 1) % 1, 2)); g.drawImage(glow[k], x - s / 2, y - s / 2, s, s); }); g.restore(); g.globalAlpha = 1; }
  if (paint && paint.show) { g.globalAlpha = .95; g.drawImage(paint.c, p.left, p.top, p.width, p.height); g.globalAlpha = 1; }
  for (const n of BAND) drawMate(M[n], t, dt);
  if (shape) shape.draw(t, dt); for (const n of notes) drawNote(n, t); if (!still) drawHands(t);
  for (let i = rings.length - 1; i >= 0; i--) { const q = rings[i]; q.t += dt / .45; if (q.t >= 1) { rings.splice(i, 1); continue; } g.globalAlpha = 1 - q.t; g.strokeStyle = COL[q.k]; g.lineWidth = 9 * (1 - q.t) + 1; g.beginPath(); g.arc(q.x, q.y, q.R * (.4 + 1.1 * Math.sqrt(q.t)), 0, TAU); g.stroke(); } g.globalAlpha = 1;
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; if (q.t > q.l) { parts.splice(i, 1); continue; } q.vy += (q.paper ? 620 : 420) * dt; if (q.paper) { q.vx *= 1 - .9 * dt; q.vy = Math.min(q.vy, 210); } q.x += q.vx * dt; q.y += q.vy * dt; const k = 1 - q.t / q.l; g.globalAlpha = Math.min(1, k * 2.2); g.fillStyle = COL[q.k]; if (q.paper) { g.save(); g.translate(q.x, q.y); g.rotate(q.r += q.vr * dt); g.scale(1, Math.cos(q.t * 9)); g.fillRect(-q.s / 2, -q.s * .8, q.s, q.s * 1.6); g.restore(); } else if (q.star) { starPath(g, q.x, q.y, q.s * k + 2, q.t * 5); g.fill(); } else { const s = q.s * (.5 + k) * 1.6; g.globalCompositeOperation = 'lighter'; g.drawImage(glow[q.k], q.x - s, q.y - s, s * 2, s * 2); g.globalCompositeOperation = 'source-over'; } } g.globalAlpha = 1;
  if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash})`; g.fillRect(p.left, p.top, p.width, p.height); flash = Math.max(0, flash - dt * 1.8); }
}

/* ───────────── words on the screen, and Nova's voice ───────────── */
let br = null, live = false, name = '', novaBusy = false; const cap = $('cap');
const show = (t, ms = 0) => { if (t) cap.textContent = t; cap.classList.toggle('on', !!t); clearTimeout(show.t); if (ms) show.t = setTimeout(() => cap.classList.remove('on'), ms); };
const big = (t, c = '#fff') => { const e = $('big'); e.textContent = t; e.style.color = c; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };
const hud = (t, k, c) => { $('hud').classList.toggle('on', !!t); if (t) $('hudT').textContent = t; $('hudB').style.width = Math.round((k || 0) * 100) + '%'; $('hudB').parentNode.parentNode.style.setProperty('--c', c || COL.gold); $('hudB').parentNode.hidden = k == null; };
const once = (ev, ms, ok = () => true) => new Promise(r => { const f = e => { if (ok(e)) done(e); }, done = v => { removeEventListener(ev, f); clearTimeout(t); r(v); }, t = setTimeout(() => done(null), ms); addEventListener(ev, f); });
/* one exact line. Her voice when it is there; the words are always written, so the game never waits for a sound */
async function say(t, { hold = true } = {}) {
  show(t); duck(true); log('NOVA', t); const read = 900 + t.split(/\s+/).length * 270; let p = sleep(read);
  if (live) { const done = once('nova:lead-played', 9500, e => e.detail && e.detail.text === t), began = once('nova:her-start', 5200); br.leadSay(t); p = (async () => { if (!(await began)) { log('her voice did not come, the words stay'); misses++; if (misses >= 2) { live = false; try { br.endVoice('band: no sound for two lines'); } catch (_) {} } return; } misses = 0; await done; })(); }
  const end = p.then(() => { duck(false); show(''); }); if (hold) await end; return end;
}
let misses = 0; const duck = on => { if (A.duck) A.duck.gain.setTargetAtTime(on ? .42 : 1, now(), .12); };
async function voiceOpen(stream) {
  if (NOVOICE) return false; try { br.onHerAudio({ playing: () => { novaBusy = true; dispatchEvent(new Event('nova:her-start')); }, ended: () => { novaBusy = false; } });
    const at = br.attachNova({ micStream: stream && stream.getAudioTracks().length ? new MediaStream(stream.getAudioTracks()) : null }); const t = performance.now(); while (performance.now() - t < 10000) { const s = br.bridgeState(); if (s.ws && s.voice) return true; await sleep(120); } at.catch(() => {}); } catch (e) { log('voice', String(e && e.message || e)); } return false; }
async function askName() {
  const { catchName } = await import('../dp/beta/lib/name-catch.js').catch(() => ({})); let got = '', typed = false; const heardIt = e => { const t = String(e.detail || ''); log('CHILD', t); if (!catchName || got) return; const n = catchName(t, { asked: true }); const s = n && (typeof n === 'string' ? n : n.name); if (s) got = s; };
  addEventListener('nova:kid', heardIt); const f = $('ask'), sub = e => { e.preventDefault(); const v = $('askI').value.trim().slice(0, 18); $('askI').blur(); if (!v) { typed = true; return; } got = v[0].toUpperCase() + v.slice(1); typed = true; if (live) br.kidType(got); }; f.addEventListener('submit', sub);
  if (live) br.releaseMicHold(); await say("Hi! I'm Nova! What's your name?"); f.classList.add('on'); if (BOT) setTimeout(() => { $('askI').value = 'Elena'; f.requestSubmit(); }, 900);
  const wait = async ms => { const t = performance.now(); while (!got && !typed && performance.now() - t < ms) await sleep(100); };
  await wait(live ? 11000 : 14000); if (!got && !typed && live) { br.leadNote({ fact: 'The child is quiet. Ask for the name once more, short and playful.', say: true }); await wait(9000); }
  f.classList.remove('on'); removeEventListener('nova:kid', heardIt); f.removeEventListener('submit', sub); name = got; log('name', got || '-');
  if (got) { if (live) { await Promise.race([once('nova:said', 6000), sleep(6000)]); } else await say(`Hi ${got}!`); }
  if (live) { window.__novaQuiet = true; br.holdMicFor(1e9); br.leadNote({ fact: 'The game starts now. Say nothing by yourself until the end, only SAY lines.' }); }
}

/* ───────────── the stages ───────────── */
const spotOf = n => { const h = window.__head, q = h && h.spot && h.spot(n), r = room(); return q ? [q.x, q.cy] : [r.left + r.width / 2, r.top + r.height / 2]; };
let total = 0, stageKind = 'gold'; const tint = k => { stageKind = k; for (const h of HANDS) h.k = k; };
const dance = on => { try { br.bodyMove(on ? 'dance' : 'auto'); } catch (_) {} };
function caught(n, x = n.cx, y = n.cy) { n.alive = false; const i = notes.indexOf(n); if (i >= 0) notes.splice(i, 1); total++; spark(x, y, n.k, 16, 300); ring(x, y, n.k, n.r * 2); hitSound(n.k); if (navigator.vibrate) try { navigator.vibrate(18); } catch (_) {} if (paint) paint.star(x, y, n.k); }
function progress(m, k) { m.fill = clamp(k, 0, 1); m.stir = 1; }
async function wake(m, stem) {
  m.fill = 1; const at = nextBeat(4, .12); await sleep((at - now()) * 1000 - 40); m.awake = true; m.active = false; const [x, y] = spotOf(m.n); level(stem, 1, at, .02); ring(x, y, m.n, 150); spark(x, y, m.n, 34, 420, 1.3); whoosh(); big(m.n[0].toUpperCase() + m.n.slice(1) + '!', COL[m.n]); log('awake', m.n, 'caught so far', total);
  m.go = true; confetti(); setTimeout(() => { m.go = false; }, 4200); $('night').style.opacity = [.62, .4, .16][m.i]; hud('');
}
/* 1 and 2: catch. One note (Bop) or two together (Pip). Fast hands get quicker notes, slow hands get time */
const SPOTS1 = [[-.85, -.1], [.85, -.1], [-.7, -.75], [.7, -.75], [-.95, .35], [.95, .35], [0, -1.05], [-.8, -.45], [.8, -.45], [0, -1.1]], SPOTS2 = [[[-.8, -.8], [.8, -.8]], [[-1, 0], [1, 0]], [[-.35, -1.1], [.35, -1.1]], [[-.9, .5], [.9, -.7]], [[-.9, -.7], [.9, .5]], [[-.75, -.95], [.75, -.95]]];
async function catching(m, want, two, text) {
  tint(m.n); m.active = true; m.fill = 0; let done = 0, i = 0, pace = two ? 6 : 4, quick = 0; const t0 = now(); hud(text, 0, COL[m.n]);
  while (done < want) { const spots = two ? SPOTS2[i % SPOTS2.length] : [SPOTS1[i % SPOTS1.length]], due = nextBeat(two ? 2 : 1, QT * (pace - 1.6)), [sx, sy] = spotOf(m.n), set = spots.map(([u, v]) => { const [x, y] = reach(u, v); return addNote({ k: m.n, x, y, x0: sx, y0: sy, born: now(), due, big: two ? 1.05 : 1 }); }); i++; whoosh(true, .28);
    const limit = due + (two ? 3 : 2.2) + (quick < 0 ? .6 : 0); let first = 0; while (set.some(n => n.alive) && now() < limit) { await sleep(16); for (const n of set) if (n.alive && n.ready && touching(n.cx, n.cy, n.r * 1.35 + grip() * 1.2)) { if (!first) first = now(); caught(n); } }
    const all = set.every(n => !n.alive), some = set.some(n => !n.alive); for (const n of set) if (n.alive) { n.out = now() + .35; const q = n; q.alive = false; setTimeout(() => { const j = notes.indexOf(q); if (j >= 0) notes.splice(j, 1); }, 360); }
    done += all ? 1 : some ? .75 : .5; if (!all) missed++; quick = clamp(quick + (all ? (now() - due < .9 ? 1 : 0) : -1), -2, 4); pace = (two ? 5 : 3.2) - clamp(quick, 0, 4) * (two ? .35 : .3) + (quick < 0 ? 1 : 0);
    if (all && two && now() - first < .45) big('TOGETHER!', COL[m.n]); progress(m, done / want); hud(text, done / want, COL[m.n]); if (!all && i % 3 === 0) hint(); if (now() - t0 > 32) break; }
  tell(m.n, now() - t0);
}
let missed = 0;      // one short technical line per part, so a real play can be read afterwards
const tell = (n, s) => { const x = `band: ${n} ${Math.round(s)} s, caught ${total}, missed ${missed}, body ${B.ok ? 'seen' : 'NOT seen'} near ${B.near.toFixed(2)}, tracker ${B.fps.toFixed(0)} a second, picture ${Math.round(fpsNow)}`; log(x); missed = 0; try { br.pageReport && br.pageReport(x); } catch (_) {} };
const hint = () => { if (!B.ok || performance.now() - B.at > 3000) show(camOn ? 'Step back so I can see your arms!' : 'Touch the notes with your finger!', 2600); else if (B.near > .42) show('One step back, then reach!', 2400); };
/* 3: follow Lumi's star along a shape. It only moves while a hand is with it, so everybody finishes */
const SHAPES = { rainbow: k => [-1 + 2 * k, -.15 - .85 * Math.sin(Math.PI * k)], wave: k => [1 - 2 * k, -.35 + .5 * Math.sin(TAU * k)], circle: k => [.8 * Math.sin(TAU * k), -.35 - .7 * Math.cos(TAU * k)], heart: k => { const a = TAU * k; return [.055 * 16 * Math.sin(a) ** 3, -.32 - .055 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; } };
async function follow(m, list) {
  tint('lumi'); m.active = true; m.fill = 0; let n = 0; hud('Follow the star', 0, COL.lumi);
  for (const nm of list) { const F = SHAPES[nm], pts = Array.from({ length: 41 }, (_, i) => reach(...F(i / 40), 30)); let k = 0, bell = 0, held = 0, hinted = 0; const t0 = performance.now(), [sx, sy] = spotOf('lumi'); let arrive = 0;
    const at = q => { const f = clamp(q, 0, 1) * 40, i = Math.min(39, Math.floor(f)); return [mix(pts[i][0], pts[i + 1][0], f - i), mix(pts[i][1], pts[i + 1][1], f - i)]; };
    shape = { draw(t, dt) { arrive = Math.min(1, arrive + dt / .8); const r = R0() * .95, [x, y] = at(k), X = mix(sx, x, ease(arrive)), Y = mix(sy, y, ease(arrive)); shape.x = X; shape.y = Y; g.lineCap = 'round'; g.lineJoin = 'round';
        g.globalAlpha = .75 * arrive; g.fillStyle = '#fff'; for (let i = 0; i <= 40; i++) if (i / 40 > k) { g.beginPath(); g.arc(pts[i][0], pts[i][1], 3.4 + (i / 40 - k < .12 ? 2 * Math.sin(t * 8 + i) + 1.5 : 0), 0, TAU); g.fill(); }
        g.globalCompositeOperation = 'lighter'; for (const [w, a] of [[r * .95, .28], [r * .42, .85]]) { g.globalAlpha = a; g.lineWidth = w; for (let i = 0; i < 40 && i / 40 < k; i++) { const [a1, b1] = pts[i], [a2, b2] = at(Math.min(k, (i + 1) / 40)); g.strokeStyle = `hsl(${i * 8 + 180},95%,70%)`; g.beginPath(); g.moveTo(a1, b1); g.lineTo(a2, b2); g.stroke(); } } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        const s = r * (1 + .12 * Math.sin(t * 7)) * (held ? 1.18 : 1); g.globalCompositeOperation = 'lighter'; g.drawImage(glow.lumi, X - s * 2.4, Y - s * 2.4, s * 4.8, s * 4.8); g.globalCompositeOperation = 'source-over'; g.fillStyle = COL.gold; g.strokeStyle = '#fff'; g.lineWidth = 4; starPath(g, X, Y, s * 1.2, t * (held ? 2.4 : .6)); g.fill(); g.stroke(); } };
    let last = performance.now(); while (k < 1) { await sleep(16); const t = performance.now(), dt = Math.min(.3, (t - last) / 1000); last = t; const h = arrive >= 1 && touching(shape.x, shape.y, R0() * 1.7 + grip() * 1.5); held = h ? 1 : 0;
      if (h) { k = Math.min(1, k + dt / 2.3); if (k > (bell + 1) / 10) { bell++; const c = chordAt(now()), s = QT / 4, at2 = A.t0 + Math.ceil((now() + .01 - A.t0) / s) * s, mm = c[bell % 3] + 12 * (1 + Math.floor(bell / 3)); tone(hz(mm), at2, .7, { v: .2 }); tone(hz(mm) * 2, at2, .3, { v: .06 }); spark(shape.x, shape.y, 'lumi', 4, 150); } } else if (t - t0 > 3500) k = Math.min(1, k + dt / 8);      // she helps a little
      m.fill = (n + k) / list.length; hud('Follow the star', m.fill, COL.lumi); if (!h && t - t0 > 6000 && !hinted) { hinted = 1; show('Put your hand on the star!', 2600); if (!B.ok) hint(); } }
    n++; total += 3; m.stir = 1; const [ex, ey] = at(1); spark(ex, ey, 'gold', 26, 380, 1.2); ring(ex, ey, 'gold', 110); hitSound('gold'); big(nm === 'heart' ? '♥' : 'Yes!', nm === 'heart' ? COL.pink : COL.gold); if (paint) for (const q of pts) paint.star(q[0], q[1], 'lumi'); await sleep(520); shape = null; }
}
/* 4: everybody plays, the hands paint light, twice "hands up", and all stop together */
async function finale() {
  tint('gold'); paint = makePaint(); paint.show = true; disco = 1; $('night').style.opacity = .05; cam.style.filter = 'brightness(.5) saturate(1.1)'; const at = nextBeat(4, .1); level('party', 1, at, .02); level('chords', 1, at, .02); for (const n of BAND) M[n].go = true; await sleep((at - now()) * 1000); big('PARTY!', COL.gold); confetti(); hud('Paint with your hands!', null);
  const t0 = at, end = t0 + 20 * BAR, ups = [t0 + 7 * BAR, t0 + 15 * BAR]; let next = t0 + 2 * QT, up = 0, upTill = 0, upOk = false, i = 0;
  while (now() < end - .02) { await sleep(16); const t = now(), r = pane();
    if (t > next - QT * 3 && t < end - 2.4) { const k = BAND[i % 3], [x, y] = reach(rnd(-1, 1), rnd(-1.05, .35)); addNote({ k: i % 5 === 4 ? 'gold' : k, star: true, x, y, x0: clamp(x + rnd(-60, 60), r.left, r.right), y0: r.top - 40, born: t, due: next, big: i % 5 === 4 ? 1.15 : .82, die: next + 2.4 }); i++; next += QT * (fpsNow < 20 ? 3 : 2); }
    for (const n of [...notes]) { if (n.alive && n.ready && touching(n.cx, n.cy, n.r * 1.2 + grip())) caught(n); else if (n.alive && t > n.die) { n.alive = false; n.out = t + .35; } else if (!n.alive && t > n.out) notes.splice(notes.indexOf(n), 1); }
    if (up < 2 && t > ups[up]) { up++; upTill = t + 3.4; upOk = false; hud('Hands UP!', null); big('HANDS UP!', COL.pink); whoosh(true, .9); }
    if (upTill) { const hs = HANDS.filter(h => h.on), high = B.up || BOT || (touchAt > performance.now() - 900 && hs.some(h => h.y < r.top + r.height * .35)); if (!upOk && high && t > upTill - 2.7) { upOk = true; total += 5; confetti(); ring(r.left + r.width / 2, r.top + r.height * .3, 'pink', r.width * .5); hitSound('gold'); big('YEAH!', COL.gold); } if (t > upTill) { upTill = 0; hud('Paint with your hands!', null); } }
    const left = Math.ceil((end - t) / QT / 2); if (left <= 3 && left > 0 && finale.c !== left) { finale.c = left; hud('Strike a pose!', null); big(String(left), '#fff'); } }
  for (const n of STEMS) level(n, 0, end, .008); if (A.buf.end) { const s = A.ac.createBufferSource(); s.buffer = A.buf.end; s.connect(A.master); s.start(Math.max(now(), end)); }
  notes.length = 0; hud(''); flash = .9; confetti(); still = true; for (const h of HANDS) h.trail.length = 0; await sleep(120);
}
/* the picture to keep: only the lights he painted and the band, never his camera picture */
async function poster() {
  const w = 1080, h = 1350, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); try { await document.fonts.load("800 90px 'Baloo 2'"); } catch (_) {}
  let z = q.createLinearGradient(0, 0, 0, h); z.addColorStop(0, '#0d0628'); z.addColorStop(.6, '#2a1466'); z.addColorStop(1, '#5a2a9a'); q.fillStyle = z; q.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { q.globalAlpha = rnd(.2, .9); q.fillStyle = '#fff'; q.beginPath(); q.arc(rnd(0, w), rnd(0, h * .85), rnd(.8, 3), 0, TAU); q.fill(); } q.globalAlpha = 1;
  /* the heart he drew with Lumi's star stands behind his painting */
  q.lineCap = 'round'; for (const [lw, a, l] of [[74, .10, 60], [40, .22, 60], [17, .95, 68], [5, .9, 92]]) for (let i = 0; i < 90; i++) { const P = f => { const [u, v] = SHAPES.heart(f); return [w / 2 + u * 400, 600 + (v + .32) * 400]; }, [x1, y1] = P(i / 90), [x2, y2] = P((i + 1) / 90); q.strokeStyle = `hsla(${i * 4 + 300},96%,${l}%,${a})`; q.lineWidth = lw; q.beginPath(); q.moveTo(x1, y1); q.lineTo(x2, y2); q.stroke(); }
  /* his painting, as large as it fits */
  const pc = paint.c, sm = document.createElement('canvas'), mw = sm.width = 90, mh = sm.height = Math.max(1, Math.round(90 * pc.height / pc.width)), mq = sm.getContext('2d', { willReadFrequently: true }); mq.drawImage(pc, 0, 0, mw, mh); const d = mq.getImageData(0, 0, mw, mh).data; let x0 = mw, y0 = mh, x1 = 0, y1 = 0; for (let i = 0; i < mw * mh; i++) if (d[i * 4 + 3] > 20) { const x = i % mw, y = (i / mw) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  if (x1 > x0) { const f = pc.width / mw, sw = (x1 - x0) * f, sh = (y1 - y0) * f, k = Math.min(980 / sw, 800 / sh, 1.3 * w / pc.width); q.drawImage(pc, x0 * f, y0 * f, sw, sh, w / 2 - sw * k / 2, 625 - sh * k / 2, sw * k, sh * k); }
  z = q.createRadialGradient(w / 2, h + 260, 100, w / 2, h + 260, 700); z.addColorStop(0, '#ffd54a'); z.addColorStop(.55, '#ff7ac8aa'); z.addColorStop(1, '#ff7ac800'); q.fillStyle = z; q.fillRect(0, h - 460, w, 460);
  if (party) BAND.forEach((n, i) => { const p = party[n], im = img['party_' + n]; if (!im) return; const f = [3, 4, 2][i], s = [330, 330, 270][i] / (p.h * p.fill), x = w * [.2, .8, .5][i], y = [h - 200, h - 195, h - 235][i]; q.drawImage(im, (f % p.cols) * p.w, Math.floor(f / p.cols) * p.h, p.w, p.h, x - p.w * s / 2, y - p.h * s / 2, p.w * s, p.h * s); });
  q.textAlign = 'center'; q.lineJoin = 'round'; const line = (t, y, s, col) => { do { q.font = `800 ${s}px 'Baloo 2',Nunito,ui-rounded,system-ui,sans-serif`; s -= 4; } while (q.measureText(t).width > w - 90 && s > 30); q.lineWidth = s * .16; q.strokeStyle = '#1d0f4a'; q.strokeText(t, w / 2, y); q.fillStyle = col; q.fillText(t, w / 2, y); };
  line((name ? name + "'s" : 'My') + ' Star Band', 135, 124, '#fff'); line(total + ' notes caught', 200, 54, COL.gold); q.font = "600 24px 'Baloo 2',system-ui"; q.fillStyle = '#fffc'; q.fillText('Wake the Band · dance with Nova', w / 2, h - 22); return c;
}
async function ending() {
  const c = await poster(), blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92)), url = URL.createObjectURL(blob), e = $('end'); window.__poster = c; e.innerHTML = '<img alt="The light picture you painted"><div class="row"><button class="btn" id="save">Keep my picture</button><button class="btn two" id="again">Play again</button></div>'; e.querySelector('img').src = url; e.hidden = false; void e.offsetWidth; e.classList.add('on');
  $('again').onclick = () => location.reload(); $('save').onclick = async () => { const f = new File([blob], 'my-star-band.jpg', { type: 'image/jpeg' }); try { if (navigator.canShare && navigator.canShare({ files: [f] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) { await navigator.share({ files: [f] }); return; } } catch (x) { if (x && x.name === 'AbortError') return; } const a = document.createElement('a'); a.href = url; a.download = 'my-star-band.jpg'; a.click(); };
}

/* ───────────── a robot child, for tests and for the demo film (?bot=1) ───────────── */
if (BOT) { const lazy = +Q.get('lazy') || 0; setInterval(() => { const t = performance.now(), r = pane(); HANDS.forEach((h, i) => { let tx, ty; if (paint && paint.show && !notes.length || lazy && Math.random() < .3) { tx = r.left + r.width * (.5 + (i ? .3 : -.3) + .17 * Math.sin(t / 420 + i * 2.2)); ty = r.top + r.height * (.45 + .28 * Math.cos(t / 610 + i)); } else if (shape) { if (i) return; tx = shape.x; ty = shape.y; } else { const mine = notes.filter(n => n.alive).sort((a, b) => a.due - b.due), n = mine.find(q => (q.x < r.left + r.width / 2) === !i) || (mine.length === 1 ? null : mine[i]); if (n && !(lazy && n.seed < lazy * 9)) { tx = n.x; ty = n.y; } else { tx = r.left + r.width * (.5 + (i ? .2 : -.2)); ty = r.top + r.height * .7; } } moveHand(h, mix(h.x || tx, tx, .22), mix(h.y || ty, ty, .22), t); }); }, 33); }

/* ───────────── start ───────────── */
let camOn = false;
async function camera() {
  const ask = c => navigator.mediaDevices.getUserMedia(c), v = { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, au = { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }; let s = null;
  try { s = await ask({ video: v, audio: NOVOICE ? false : au }); } catch (e) { log('camera and mic', e.name); try { s = await ask({ video: v }); } catch (e2) { log('camera', e2.name); try { if (!NOVOICE) s = await ask({ audio: au }); } catch (_) {} } }
  if (s && s.getVideoTracks().length) { cam.srcObject = new MediaStream(s.getVideoTracks()); cam.play().catch(() => {}); camOn = true; (async () => { for (let i = 0; i < 3; i++) try { const T = await import('../dp/shared/tracker-files.js'); await T.loadTrackerCode(); const d = await T.createTracker(); B.model = true; log('body tracker ready'); watch(d); return; } catch (e) { log('tracker try', i + 1, String(e && e.message || e)); await sleep(1500); } })(); }
  return s; }
async function begin() {
  $('start').hidden = true; const AC = window.AudioContext || window.webkitAudioContext; try { br.primeAudio(); } catch (_) {} A.ac = window.__novaCtx || new AC(); if (A.ac.state !== 'running') A.ac.resume().catch(() => {});
  show('Allow the camera, so Nova can see you dance'); const ready = soundReady(), st = await camera(); show('Nova is coming…'); await ready; songStart(); level('sleep', .8, 0, .6);
  const wake_ = addEventListener('pointerdown', () => { if (A.ac.state !== 'running') A.ac.resume().catch(() => {}); }); void wake_;
  live = await voiceOpen(st); log('voice', live ? 'live' : 'off', 'camera', camOn, 'fps', Math.round(fpsNow)); if (window.__head) await Promise.race([window.__head.ready(), sleep(12000)]); try { br.routeVoice('engine'); br.leadStep('NAME'); } catch (_) {} show('');
  if (Q.get('at')) { for (const n of BAND.slice(0, +Q.get('at'))) { M[n].awake = true; M[n].wake = 1; } name = 'Elena'; ['drums', 'bass', 'melody'].slice(0, +Q.get('at')).forEach(n => level(n, 1)); } else { await askName(); await say(`Shh${name ? ', ' + name : ''}! My band fell asleep. Let's wake them up!`); }
  const from = +Q.get('at') || 0;
  if (from < 1) { dance(true); say('Bop first! Catch his green beats!', { hold: false }); level('sleep', .35, 0, .5); await catching(M.bop, 6, false, 'Catch the beats'); await wake(M.bop, 'drums'); level('sleep', 0, 0, .3); level('chords', .55, 0, .4); await sleep(1500); }
  if (from < 2) { dance(false); await say("Bop is up! Now Pip. Use both hands!"); dance(true); await catching(M.pip, 4, true, 'Two hands!'); await wake(M.pip, 'bass'); await sleep(1500); }
  if (from < 3) { dance(false); await say('Now Lumi! Put your hand on her star and follow it!'); dance(true); const tL = now(); await follow(M.lumi, ['rainbow', 'heart']); tell('lumi', now() - tL); await wake(M.lumi, 'melody'); await sleep(1700); }
  dance(false); await say("You woke the whole band! Now paint the sky!"); dance(true); await finale(); dance(false); await sleep(1500);
  await say(`${name ? name + ', you' : 'You'} made this song! And look what you painted!`, { hold: false }); await sleep(900); await ending(); window.__done = true; log('end', total, 'fps', Math.round(fpsNow), 'tracker', Math.round(B.fps)); await sleep(9000); running = false; try { br.endVoice('band over: ' + total + ' caught, fps ' + Math.round(fpsNow) + ', tracker ' + Math.round(B.fps)); } catch (_) {} cam.srcObject && cam.srcObject.getTracks().forEach(t => t.stop());
}
window.__band = { A, B, M, notes, HANDS, shape: () => shape }; size(); requestAnimationFrame(frame); addEventListener('error', e => log('ERROR', e.message)); addEventListener('unhandledrejection', e => log('ERROR', String(e.reason && e.reason.message || e.reason)));
(async () => { try { br = await import('../dp/shared/nova-bridge-3d.js'); br.preloadNova().catch(() => {}); } catch (e) { log('bridge', String(e)); br = { leadSay() {}, bodyMove() {}, primeAudio() {}, bridgeState: () => ({}), endVoice() {}, routeVoice() {}, leadStep() {}, onHerAudio() {}, attachNova: async () => {}, leadNote() {}, holdMicFor() {}, releaseMicHold() {}, kidType() {} }; }
  await Promise.race([Promise.all([pics, (async () => { for (let i = 0; i < 120 && !window.__head; i++) await sleep(100); if (window.__head) await window.__head.ready(); })()]), sleep(20000)]); $('go').disabled = false; log('ready to play'); $('go').onclick = () => { $('go').disabled = true; begin().catch(e => { log('ERROR', String(e && e.stack || e)); $('msg').innerHTML = '<div>Something stopped the game.</div><button class="btn" onclick="location.reload()">Try again</button>'; $('msg').classList.add('on'); }); }; })();
