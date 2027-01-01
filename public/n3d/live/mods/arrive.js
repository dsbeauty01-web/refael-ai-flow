/* ARRIVAL, HER PART (31 Dec 2026, lane n40 MAGIC). Plan: tools/n3d/arrive/PLAN-MAGIC.md parts 3 and 4. Skill: arrival-and-comeback part 2.
   Brought in by live/arrive/boot.js on a page whose json has "arrive": {...} (a page does not list it in "mods"; if it does, nothing runs twice).
   boot.js has shown the loading room and turned real loading into magic. This file is what needs her body and her voice:
   1. THE ENTRANCE of her real 3D body, on the same clock as the light that uncovers her: (a) she steps out of the door, (b) she pops out of the ring, (c) she rises from the star's landing.
      Anticipation 0.4 s, entrance 0.7 s, settle 0.3 s, then eyes to the child and a smile (skill 2.4).
   2. HER FIRST WORDS as soon as she stands, before camera, tracker and live voice: a first visit gets the hello; a return visit gets "Hi again", ONE true thing from saved play and the KEPT PROMISE
      (a promised secret move is really danced). Said once a visit (one tab). Only then the play buttons come up.
   3. AFTER THE TAP on play, when the game needs more than 1.5 s to begin (camera, tracker, voice): "I'm almost ready. Wait till you see this!" and sparks, instead of a dead screen.
   One mouth: every line goes through API.say. No sound before the first tap (no browser allows it): the words stand in her bubble and her mouth moves.
   Measured (kept on the device, MEM stats and the Log): ms to first picture, to her first word, to play; sparks tapped; the entrance shown; promise kept. Debug: window.MAGIC. */
import { MEM } from '../memory.js';
import { best, line as factLine, factId } from '../arrive/facts.js';
let made = null;
const LURL = new URL('../arrive/lines.json', import.meta.url), LIVE = new URL('../', import.meta.url);
/* a silent stand-in: how long a voice would need for these words, and mouth shapes to go with it */
const SPEED = 15.5;   /* [CLI-FILL] letters a second; the recorded lines of this project run at 14 to 17 */
export const standIn = t => { const d = Math.max(1.1, +(t.length / SPEED + .35).toFixed(2)), m = [[0, 'X']], w = t.split(/\s+/); let at = .05; const per = (d - .4) / Math.max(1, t.replace(/\s/g, '').length);
  for (const x of w) { const n = Math.max(1, Math.round(x.length / 3)); for (let i = 0; i < n; i++) m.push([+(at + i * x.length * per / n).toFixed(2), 'BCDEF'[(x.charCodeAt(i % x.length) + i) % 5]]); at += x.length * per; m.push([+at.toFixed(2), /[.!?,]$/.test(x) ? 'X' : 'B']); at += /[.!?]$/.test(x) ? .18 : .03; } m.push([+(d - .1).toFixed(2), 'X']); return { d, m }; };
/* the speaker of the arrival and the ending: looks a line up for this character, loads a reused recording when the sound is awake, says it through the one mouth */
export async function makeVoice(API, who) {
  const L = await fetch(LURL).then(r => r.json()), cues = {}, bufs = {}, MUTE = API.MUTE;
  const pick = id => { const e = L.lines[id]; return e ? e[who] || (who === 'nn' && e.nova) || e.nova : null; };
  async function ready(p) { if (p.d) return p; if (p.use) { const [dir, n] = [p.use.slice(0, p.use.lastIndexOf('/')), p.use.slice(p.use.lastIndexOf('/') + 1)]; try { cues[dir] = cues[dir] || await fetch(new URL(dir + '/lines.json', LIVE)).then(r => r.json()); const c = cues[dir][n]; if (c && c.m) { p.d = c.d; p.m = c.m; p.url = new URL(dir + '/' + n + '.mp3', LIVE).href; } } catch (e) { } }
    const rec = L.rec && (L.rec[who] || who === 'nn' && L.rec.nova); if (!p.d && rec && rec[p.id] && rec[p.id].t === p.t) { p.d = rec[p.id].d; p.m = rec[p.id].m; p.url = new URL('../arrive/voice/' + (L.rec[who] ? who : 'nova') + '/' + p.id + '.mp3', import.meta.url).href; }   /* a recording made for this line (lines.json "rec") */
    if (!p.d) Object.assign(p, standIn(p.t)); return p; }
  async function sound(p) { if (!p.url || MUTE || !API.AC) return null; if (bufs[p.url] === undefined) bufs[p.url] = fetch(p.url).then(r => r.arrayBuffer()).then(b => API.AC.decodeAudioData(b)).catch(() => null); return bufs[p.url]; }
  const live = () => { const b = window.__brain; return !!(b && b.S && b.S.mode === 'live'); };
  /* say(id or {t}) -> seconds until the line has ended (0 = not said). Parts of a line follow each other. */
  async function say(id, o) { const parts = typeof id === 'string' ? (pick(id) || []).map((p, i) => Object.assign(p, { id: id + (i ? i + 1 : '') })) : [Object.assign({ id: id.id || 'x' }, id)]; let total = 0;
    for (const p of parts) { await ready(p); const buf = await sound(p); if (live()) { bubble(p.t, p.d); total += p.d; continue; } const w = API.say('magic_' + p.id, o && o.pr || 1, { t: p.t, m: p.m, d: p.d, buf, by: 'magic', show: true }); if (!w) continue; bubble(p.t, w, w - p.d); total += w; API.fire('log', { k: 'magic.say', id: p.id, text: p.t, voice: buf ? 'recorded' : 'stand-in' }); } return total; }
  /* the engine shows a bubble only for longer lines; hers are short, and they must be readable with the sound off */
  let bT = 0, bT2 = 0; function bubble(t, d, wait = 0) { const show = () => { const s = API.$('say'); if (!s) return; s.textContent = t; s.style.opacity = 1; document.body.classList.add('arvtalk'); clearTimeout(bT2); bT2 = setTimeout(() => document.body.classList.remove('arvtalk'), (d - wait + .8) * 1000); }; clearTimeout(bT); if (wait <= .05) show(); else bT = setTimeout(show, wait * 1000 + 30); }   /* [n48 round 6] a line said at once shows at once: the second part of a two-part hello (Rio) used to cancel the first part's bubble, so his words stood 1.2 s late */   /* arvtalk: while her words stand at the top, the test builds' question about recording (log.js, #nrq) waits */
  return { say, L, pick, ready, text: id => (pick(id) || []).map(p => p.t).join(' ') };
}

export async function make(API) {
  if (made) return null; made = {};
  const A = window.ARRIVE; if (!A) return {};   /* the page lists the add-on but boot.js is not in it: nothing to do */
  const CFG_AUTO = API.CFG.start === 'auto', O = A.cfg || {}, who = A.who, R = API.root, s0 = R.scale.clone(), $ = API.$, Q = API.Q, T = API.T, body = document.body;
  const V = await makeVoice(API, who).catch(e => { A.banner('Arrival lines did not load: live/arrive/lines.json'); return null; });
  A.voice = V;
  /* ---------- 1. her body comes in ---------- */
  const back = k => { const c = 1.70158 * 1.25; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }, out = k => 1 - Math.pow(1 - k, 3), io = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  let ent = A.visual && A.state !== 'here' ? { ph: 'hide', k: 0 } : null, leaving = null;
  /* [n48 INTRO] the longer entrances of live/arrive/intro.js: it gives the numbers (INTRO.body), this puts them on her real body */
  const r0 = R.rotation.clone(); let iMove = '', iLaugh = 0;
  const intro = () => A.introOn && !A.calm && !A.simple && window.INTRO && INTRO.body;
  function placeIntro(e) { const o = INTRO.body(e.ph, e.k); R.scale.set(s0.x * o.s, s0.y * o.sy, s0.z * o.s); R.position.x += o.x; R.position.y += o.y; R.position.z += o.z; R.rotation.y = r0.y + o.ry; R.rotation.z = r0.z + o.rz;
    if (o.move && o.move !== iMove) { iMove = o.move; for (const n of o.move.split('|')) { try { const f = API.mover(n); f(); API.go(f, .16); break; } catch (err) { } } if (o.move === 'idle') API.smile = 1; }   /* 'step|groove' = the first move this character really has */
    if (o.laugh && !iLaugh) { iLaugh = 1; try { API.smile = 1; API.setMouth([[0, 'D'], [.09, 'C'], [.18, 'D'], [.27, 'C'], [.36, 'D'], [.45, 'X']], .5); } catch (err) { } } }
  function place() { const e = leaving || ent; if (!e) return; if (!leaving && intro()) return placeIntro(e); const w = leaving ? leaving.way : A.way, k = e.k; let s = 1, sy = 1, y = 0, z = 0;
    if (e.ph === 'hide' || e.ph === 'ant') s = sy = .0001;
    else if (e.ph === 'in') { if (A.simple || A.calm) { s = sy = 1; } else if (w === 'b') { s = sy = Math.max(.0001, back(k)); z = (1 - out(k)) * -.8; y = (1 - Math.min(1, s)) * 1.0; /* she grows around her chest, which is where the ring's middle is: out of the ring, not up from the floor */ } else if (w === 'a') { s = sy = k < .04 ? .0001 : 1; z = (1 - io(k)) * -2.3; y = Math.abs(Math.sin(k * Math.PI * 2)) * .045 * (1 - k); } else { s = .45 + .55 * out(k); sy = Math.max(.0001, back(k)); } }
    R.scale.set(s0.x * s, s0.y * sy, s0.z * s); R.position.y += y; R.position.z += z; }
  const leave = (way, dur = .9) => new Promise(ok => { if (A.calm || A.simple) { leaving = null; return ok(); } leaving = { way, ph: 'in', k: 1, t: 0, dur, ok }; });
  A.bodyLeave = leave; A.bodyHide = () => { leaving = { way: A.way, ph: 'hide', k: 0 }; }; A.bodyBack = () => { leaving = null; R.scale.copy(s0); };
  A.cv = API.renderer.domElement;   /* [n48 round 6] the landing's small camera move is a CSS move of this picture */
  A.at3 = () => { const v = new T.Vector3(); (API.B.Spine2 || API.B.Spine || API.B.Hips).getWorldPosition(v); v.project(API.cam); const c = API.renderer.domElement.getBoundingClientRect(); return [c.left + (v.x * .5 + .5) * c.width, c.top + (-v.y * .5 + .5) * c.height]; };

  /* ---------- 2. her words ---------- */
  const SEEN = 'nova.arrive.greeted', greeted = () => { try { return sessionStorage.getItem(SEEN) === '1'; } catch (e) { return false; } };
  const days = MEM.daysAway(), kind = A.visits === 0 || days === null ? 'first' : days >= 8 ? 'long' : 'back', last = MEM.last(), prom = MEM.promise();
  const MOVES = (O.moves || Object.keys(V && V.L.moves || {})).filter(m => API.MV[m]);
  const M = window.MAGIC = Object.assign(window.MAGIC || {}, { A, MEM, kind, times: A.t, report() { const t = A.t, b = t.boot || 0; return { 'first picture ms': (t.css || 0), 'room picture ms': t.pic || null, 'her first word ms': t.word || null, 'play ms': t.play || null, 'entrance': A.way, 'sparks tapped': A.taps, kind, stats: MEM.stats(), promise: MEM.promise(), stickers: MEM.stickers() }; } });
  const wait = s => new Promise(r => { const t0 = API.clock; const f = () => API.clock - t0 >= s ? r() : setTimeout(f, 40); f(); });   /* her own clock: stands still when the page is hidden */
  let talk = 0;   /* a number per run, so a tap on Play ends the arrival talk */
  let busy = A.visual || A.demo;   /* the demo's show waits for her entrance and her words (show step {"mod": "arrive"}) */
  async function words() { try { await words_(); } finally { busy = false; } }
  async function words_() { const me = ++talk, on = () => me === talk && (!API.started || CFG_AUTO); if (!V || O.say === false || greeted() && !A.demo) return; try { sessionStorage.setItem(SEEN, '1'); } catch (e) { }
    API.smile = 1; A.t.word = Math.round(performance.now());
    if (kind === 'first') { await wait(await V.say('a_first')); return; }
    await wait(await V.say('a_back') + .15); if (!on()) return;
    if (kind === 'long') await wait(await V.say('a_long') + .15); else if (last) { const b = best(last); await wait(await V.say({ id: 'a_last_' + factId(b), t: factLine(V.L.facts, b, 'last') }) + .15); } if (!on()) return;
    if (prom && prom.kind === 'move' && MOVES.includes(prom.id)) { await wait(await V.say('a_kept_move')); if (!on()) return; API.big(V.L.moves[prom.id] || 'MY SECRET MOVE', '#ffd23f', 2.4); A.chord && A.chord(true); API.go(API.mover(prom.id), .3); await wait(2.6); if (!API.started || CFG_AUTO) API.go(API.mover('idle'), .5);
      MEM.keep(); MEM.set('moves', [...new Set([...(MEM.get('moves', [])), prom.id])]); MEM.stick('move'); MEM.stat('promiseKept'); API.fire('log', { k: 'magic.kept', text: 'secret move ' + prom.id }); }
    else if (prom && prom.kind === 'spot') { await wait(await V.say('a_kept_spot')); MEM.keep(); MEM.stat('promiseKept'); }
    else if (prom) MEM.keep(); }
  function here() { if (!intro()) { ent = null; R.scale.copy(s0); } API.smile = 1; setTimeout(() => body.classList.add('arvgo'), 600);   /* buttons 2.0 s after "ready": .4 + .7 + .3 + .6 (plan 3.1) */ words(); MEM.stat('arrive.' + A.way); }
  if (A.visual) { const go = () => { if (A.state === 'ready') A.enter((ph, k) => { if (!ent) return; if (intro()) { ent.ph = ph; ent.k = k; if (ph === 'settle' && k >= 1) { ent = null; R.scale.copy(s0); R.rotation.copy(r0); } return; } ent.ph = ph === 'settle' ? 'in' : ph; ent.k = ph === 'settle' ? 1 : k; }); }; A.on('ready', go); go(); A.on('here', here); if (A.state === 'here') here(); }
  else if (A.demo) words();

  /* the first tap anywhere wakes the engine's sound too, so her hello can be heard before the play button */
  const wakeSound = () => { if (!API.MUTE && !API.AC) Promise.resolve(API.sound()).catch(() => { }); }; A.on('tap1', wakeSound); if (A.tapped) wakeSound();

  /* ---------- 3. after the tap on play: never a dead screen ---------- */
  let almost = 0, waitT = 0; const B = window.BOOT || {};
  API.on('start', () => { talk++; A.t.play = Math.round(performance.now()); body.classList.remove('arv', 'arvgo'); A.fxOff && A.fxOff(); const t = A.t; MEM.set('times', { at: Date.now(), page: Q.get('c') || '', picture: t.css || null, room: t.pic || null, word: t.word || null, play: t.play, way: A.way, taps: A.taps, kind }); if (A.taps) MEM.stat('sparkTaps', A.taps);
    API.fire('log', { k: 'magic.times', text: `first picture ${t.css || '?'} ms · her first word ${t.word || '?'} ms · play ${t.play} ms · entrance ${A.way} · ${kind} visit · sparks tapped ${A.taps}` }); });
  return {
    name: 'arrive', *step() { let t = 0; while (busy && t < 30) { t += .1; yield .1; } },
    before(dt) { if (leaving) { leaving.t += dt; leaving.k = Math.max(0, 1 - leaving.t / leaving.dur); if (leaving.k <= 0) { const l = leaving; leaving = { way: l.way, ph: 'hide', k: 0 }; l.ok(); } }
      if (!API.started && !CFG_AUTO && B.begin !== undefined && !almost && A.visual) { waitT += dt; if (waitT > 1.5) { almost = 1; talk++; if (V) V.say('a_almost'); A.fxLayer(); A.sparks(8, 'up'); } } },   /* 1.5 s [CLI-FILL]: longer than a camera that is already allowed needs */
    after() { place(); }
  };
}
