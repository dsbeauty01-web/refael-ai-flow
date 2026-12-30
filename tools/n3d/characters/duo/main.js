// The page: stage picture, voices, microphone, and the wires between the minds (mind.js) and the bodies (body.js).
import * as T from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Friend } from './body.js'; import { Stage, WHO } from './mind.js'; import { dress, lamps, studio } from './look.js';
const $ = i => document.getElementById(i), phone = matchMedia('(pointer:coarse)').matches, note = t => { $('note').textContent = t || ''; $('note').hidden = !t; };
const r = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2)); r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true;
const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 40); s.environment = lamps(r); s.environmentIntensity = .62;
const room = studio(s, r);
const key = new T.DirectionalLight('#ffe9cf', 2.7); key.position.set(-1.6, 3.2, 2.8); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -1.3, right: 1.3, top: 1.7, bottom: -.4, near: .5, far: 8 }); key.shadow.normalBias = .015; key.shadow.radius = 5; s.add(key); const rim = new T.DirectionalLight('#dff2ff', 1.8); rim.position.set(1.8, 2.4, -2.6); s.add(rim);
function size() { const w = innerWidth, h = innerHeight; r.setSize(w, h, false); cam.aspect = w / h; const need = 1.36 / 2, v = Math.max(1.72 / 2, need / cam.aspect); cam.position.set(0, .98, v / Math.tan(15 * Math.PI / 180) + .25); cam.lookAt(0, .60 - (w < h ? .10 : .10), 0); cam.updateProjectionMatrix(); } addEventListener('resize', size); size();
const F = {}, gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder); let got = 0; const ALL = 5.24e6;
async function load(url) { const q = await fetch(url); if (!q.ok) throw new Error(url + ' ' + q.status); const rd = q.body.getReader(), parts = []; for (; ;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; $('go').textContent = 'Loading ' + Math.min(99, Math.round(got / ALL * 100)) + '%'; } return (await gl.parseAsync(await new Blob(parts).arrayBuffer(), '')).scene; }
let claudeApi = {}; const V = new T.Vector3(); let old = performance.now();
function frame(now) { const dt = Math.min(.05, (now - old) / 1000); old = now; for (const n in F) F[n].update(dt, cam); r.render(s, cam);
  for (const n in F) { F[n].headPos(V); const top = V.clone(); top.y += n === 'Rio' ? .30 : .37; top.project(cam); const el = $('s' + n), hw = el.offsetWidth / 2 + 6; el.style.left = Math.min(innerWidth - hw, Math.max(hw, (top.x * .5 + .5) * innerWidth)) + 'px'; el.style.top = Math.max(el.offsetHeight + 44, (-top.y * .5 + .5) * innerHeight) + 'px'; V.set(F[n].root.position.x, -.045, .25).project(cam); $('t' + n).style.left = (V.x * .5 + .5) * innerWidth + 'px'; $('t' + n).style.top = Math.min((-V.y * .5 + .5) * innerHeight, $('dock').hidden ? 1e4 : $('dock').offsetTop - 38) + 'px'; } }
let tts = null, sample = null, speakingNow = null, stage;
const clean = o => { try { return typeof o === 'string' ? JSON.parse(o.slice(o.indexOf('{'), o.lastIndexOf('}') + 1)) : o; } catch { return { say: '' }; } };
const io = {
  async ask(prompt, signal) { const a = await sample(prompt, { signal, cache: false, modelTier: 'default' }); return clean(a.text); },
  /* the voice: the mouth follows the milliseconds that were really heard; without a voice the line stays long enough to read */
  async speak(n, text, signal) { const b = F[n], el = $('s' + n); $('s' + WHO[n].other).classList.remove('on'); el.textContent = text; el.classList.add('on'); b.say(text); speakingNow = n; let ok = true;
    try { if (tts) { try { await tts.speak(text, { voice: WHO[n].voice, rate: WHO[n].rate }); } catch (e) { if (signal.aborted) ok = false; else if (e && (e.code === 'not_granted' || e.code === 'rate_limited' || e.code === 'busy')) { note(e.code === 'not_granted' ? 'Their voices are off here. You can read them.' : 'The voice needs a short break. You can read them.'); await io.mute(b, text, signal); } else ok = false; } } else await io.mute(b, text, signal); } catch { ok = false; }
    b.hush(ok); if (speakingNow === n) speakingNow = null; setTimeout(() => { if (!b.speaking) el.classList.remove('on'); }, 700); return ok && !signal.aborted; },
  mute(b, text, signal) { return new Promise((ok, no) => { const t0 = performance.now(), d = 500 + text.length * 68, iv = setInterval(() => { const t = performance.now() - t0; if (signal.aborted) { clearInterval(iv); no(new Error('cut')); } else if (t > d) { clearInterval(iv); ok(); } else b.heard(t); }, 60); }); },
  quiet() { if (tts) try { tts.stop(); } catch { } for (const n in F) { F[n].hush(false); $('s' + n).classList.remove('on'); } },
  body(n, o) { const b = F[n]; if ('listen' in o) b.listening = o.listen; if (o.think) b.do('think'); if (o.mood) b.mood = o.mood; if (o.act && o.act !== 'none') b.do(o.act); if ('look' in o) b.look = o.look ? F[o.look] : null; },
  state(t) { note(t); setTimeout(() => note(''), 5000); }, fail
};
function fail(e) { if (e && (e.name === 'AbortError' || /abort/i.test(e.message || e.code || ''))) return; const c = e && e.code; note(c === 'not_granted' ? 'They need your yes to think. Reload the page and allow Claude.' : c === 'rate_limited' ? 'They are out of breath. Try again in a minute.' : 'Something went wrong: ' + (e && (e.message || c) || 'unknown')); console.error(e); }
const talk = t => { t = t.trim(); if (!t) return; note(''); stage.viewer(t.slice(0, 400)).catch(fail); };
$('f').onsubmit = e => { e.preventDefault(); talk($('q').value); $('q').value = ''; };
for (const c of ['Rio, teach Bobo the arm wave', 'Bobo, what do your ears hear?', 'Dance battle!', 'Tell each other a secret']) { const b = document.createElement('button'); b.textContent = c; b.onclick = () => talk(c); $('chips').append(b); }
/* the microphone: tap, they stop and listen, one sentence */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null; if (SR) { $('mic').hidden = false; $('mic').onclick = () => { if (rec) return rec.stop(); stage.stop(); for (const n in F) Object.assign(F[n], { listening: true, look: null }); rec = new SR(); rec.interimResults = true; let txt = ''; $('mic').classList.add('on'); $('mic').textContent = 'Listening'; rec.onresult = e => { txt = [...e.results].map(x => x[0].transcript).join(' '); $('q').value = txt; }; rec.onerror = e => { if (/not-allowed|service|audio/.test(e.error)) { $('mic').hidden = true; note('The microphone does not work here. Please type.'); } }; rec.onend = () => { rec = null; $('mic').classList.remove('on'); $('mic').textContent = 'Speak'; $('q').value = ''; if (txt.trim()) talk(txt); }; try { rec.start(); } catch (e) { rec = null; } }; }
try {
  const [a, b] = await Promise.all([load('./rio.wasm'), load('./bobo.wasm')]); s.add(a, b); const look = dress(b, r); F.Rio = new Friend(a, { x: -.33, turn: .24, arm: 66, s: 1, mouth: 1, palm: 0, cps: 15 }); F.Bobo = new Friend(b, { x: .34, turn: -.24, arm: 56, s: .8, mouth: 1.08, jaw: 1, palm: 50, cps: 16 }); r.setAnimationLoop(frame); document.addEventListener('visibilitychange', () => { old = performance.now(); if (document.hidden && stage) stage.stop(); });
  const use = window.claude && window.claude.use ? n => window.claude.use(n).catch(() => null) : async () => null; [sample, tts] = await Promise.all([use('sample'), use('tts')]);
  if (tts && tts.onState) tts.onState(({ state }) => { if (state === 'speaking' && speakingNow) F[speakingNow].go(); });
  if (tts) tts.onPosition(({ ms }) => { if (speakingNow) F[speakingNow].heard(ms); });
  stage = new Stage(io); await room.ready; window.duo = { F, stage, io, r, s, cam, frame, look, key, rim, T };
  if (!sample) { $('go').textContent = 'Not available here'; note('Rio and Bobo need Claude to think. Open this page on claude.ai while signed in.'); }
  else { $('go').textContent = 'Meet them'; $('go').disabled = false; $('go').onclick = () => { $('start').hidden = true; $('dock').hidden = false; stage.open().catch(fail); }; }
} catch (e) { $('go').textContent = 'Could not load'; fail(e); }
