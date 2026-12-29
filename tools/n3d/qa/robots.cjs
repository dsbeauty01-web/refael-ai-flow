#!/usr/bin/env node
/* ROBOT PLAYERS (n9, 28 Dec 2026): whole pretend children play a whole visit and a fixed checklist judges it. Free: no paid service is called from here.
     node tools/n3d/qa/robots.cjs                       every robot, phone (390x844, touch) and laptop (1280x720): door -> four games -> goodbye
     node tools/n3d/qa/robots.cjs good 390              only robots / sizes whose name has these words       --games wave,up   only these games
     node tools/n3d/qa/robots.cjs --video               also a film of every visit (1 picture a second + the sound, rebuilt from the page's own sound log)
     node tools/n3d/qa/robots.cjs --clip good:wave:20:55  a smooth clip (8 pictures a second) of one game from second 20 to 55
     node tools/n3d/qa/robots.cjs --shots chatty:up:150,152,171 --nodoor     stills of one game at these seconds (the robot plays that game only)
     --out <folder> (default /dev/shm/out/robots)   --noassist = Up Groove without the declared bypass: what a child sees whose shoulders and head the tracker does not see
     --direct = the true points go to the page without the tracker (only to compare)   --list
   Needs: Playwright (NODE_PATH), three.js 0.188 at /dev/shm/t/package (THREE_DIR), @mediapipe/tasks-vision 0.10.14 unpacked (MP_DIR, default /dev/shm/p/mp/package),
   robot voices for the sound of the films (VOICES, default /dev/shm/n9/voices, made by voices.py; without them the films have her voice only).
   What is real and what is not: README.md next to this file. */
const L = require('../test/lib.cjs'), { P: PERSONAS, GAMES } = require('./personas.cjs'), { judgeGame, judgeDoor, CHECKS } = require('./judge.cjs'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const argv = process.argv.slice(2), flag = n => { const i = argv.indexOf('--' + n); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; }, has = n => { const i = argv.indexOf('--' + n); if (i < 0) return false; argv.splice(i, 1); return true; };
const OUT = flag('out') || '/dev/shm/out/robots', ONLYG = (flag('games') || '').split(',').filter(Boolean), CLIP = flag('clip'), SHOTS = flag('shots'), VIDEO = has('video'), DIRECT = has('direct'), LIST = has('list'), NODOOR = has('nodoor'), NOASSIST = has('noassist'), WORDS = argv;
const has0 = n => process.argv.includes('--' + n);
const MP = process.env.MP_DIR || '/dev/shm/p/mp/package', VOICES = process.env.VOICES || '/dev/shm/n9/voices', SIZES = ['390x844', '1280x720'], CAP = +(process.env.CAP || 460);
const VIDX = fs.existsSync(VOICES + '/index.json') ? JSON.parse(fs.readFileSync(VOICES + '/index.json')) : {}, LINES = JSON.parse(fs.readFileSync(path.join(__dirname, 'lines.json'))).lines;
const line = (pers, name) => { const k = (pers.voice || 'kid') + '-' + name, v = VIDX[k]; return { text: LINES[name] || name, sec: v ? v.sec : Math.max(.6, (LINES[name] || name).split(' ').length * .38), wav: v ? k : null }; };
const say = s => String(s).replace(/[.!?,]/g, '').toLowerCase();
const mpRoute = async p => { await p.route('**/mp/**', r => { const f = path.join(MP, r.request().url().split('/mp/')[1].split('?')[0]); fs.existsSync(f) ? r.fulfill({ contentType: f.endsWith('.wasm') ? 'application/wasm' : 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' }); });
  await p.addInitScript({ path: path.join(__dirname, '../listen/fake.js') }); await p.addInitScript(() => { window.CUE = {}; }); };

/* one tab for the whole visit: the name, the microphone choice and the last game stay in it like on a real phone */
async function openTab(pers, size, port) {
  const phone = +size.split('x')[0] < 600, P = await L.open({ c: 'home', size, port, bot: false, film: true, voice: '', wb: pers.wb, route: mpRoute, noReady: true, timeout: 180000 }); P.phone = phone; P.pers = pers; P.port = port; return P;
}
/* the page has loaded (first time or after a link): wait for her, put the test's eyes and the robot in */
async function attach(P) { const p = P.p; await p.waitForFunction('window.ready === true', null, { timeout: 180000 }); await L.hooks(p); for (const f of ['../games/bench_page.js', './doll.js', './body.js']) await p.addScriptTag({ path: path.join(__dirname, f) });
  P.c = new URL(p.url()).searchParams.get('c'); return P.c; }
const films = view => { const dir = path.join(__dirname, '../games/lm'), o = {}; for (const f of fs.readdirSync(dir)) if (f.endsWith('-' + view + '.json')) o[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(dir, f))); return o; };
async function body(P, game, extra = {}) { const pers = P.pers, wide = !P.phone, b = { ...(pers.body[game] || {}), ...(wide && pers.wide && pers.wide[game] || {}), ...extra }; if (pers.nocam) return null;
  const view = b.view || 'mid', spec = { game, wide, view, direct: DIRECT, ...(NOASSIST && game === 'up' ? { assist: false } : {}), ...b }; if (!DIRECT) await P.p.evaluate(() => ROBOT.tracker()); await P.p.evaluate(([s, f]) => ROBOT.body(s, f), [spec, game === 'up' ? {} : films(view)]); return spec; }

/* ---- pictures and sound of a run ---- */
function Film(dir, fps) { fs.mkdirSync(dir, { recursive: true }); return { dir, fps, n: 0, t0: null, marks: [] }; }
async function frame(P, F) { const f = `${F.dir}/f${String(F.n++).padStart(5, '0')}.jpg`; await P.p.evaluate('QA.draw()'); await P.p.screenshot({ path: f, type: 'jpeg', quality: 72 }); }

/* ---- one game, from the start screen to the end ---- */
async function playGame(P, game, o = {}) {
  const p = P.p, pers = P.pers, c = P.c, res = { game, page: c, size: P.size, persona: pers.title }; const spec = await body(P, game); res.body = spec ? { view: spec.view, amp: spec.amp, spec: spec.spec, holds: spec.holds, room: (spec.room || []).map(r => [r[0], r[1], Object.keys(r[2]).join('+')]), rests: spec.rests, tracker: DIRECT ? 'BYPASSED (true points given to the page)' : 'real MediaPipe on the drawn dummy' + (game === 'up' && spec.assist !== false ? '; shoulders and head: the small lift is added to the tracker\'s points (declared bypass)' : '') } : { camera: 'none (finger)' };
  await p.evaluate(() => ROBOT.hook()); await L.begin(P, !pers.nocam); await p.waitForFunction('__n.api.started', null, { timeout: 60000 });
  res.src = await p.evaluate('__n.pl.src');
  /* the microphone button of the free hearing layer: a child who talks taps it once per visit (the page keeps the choice for the tab) */
  if (pers.voice) { await p.evaluate('QA.run(.6)'); res.mic = await p.evaluate(() => { const b = document.getElementById('lmic'); if (!b) return 'no mic button on this page'; if (window.LISTEN && !LISTEN.on) b.click(); return 'tapped'; }); await p.evaluate('QA.run(.3)'); res.micOn = await p.evaluate('!!(window.LISTEN && LISTEN.on)'); }
  /* what it says and taps */
  const talk = (pers.talk || {})[game] || (pers.talk || {}).any || []; for (const [at, name, after] of talk) { const l = line(pers, name); if (at === 'talking') await p.evaluate(([l, after]) => { const t0 = QA.tick; let done = false; QA.tick = dt => { if (!done && __n.now > after && __n.api.talking) { done = true; ROBOT.speak(l.text, l.sec, __n.now + .25, l.wav, true); } return t0(dt); }; }, [l, after]); else await p.evaluate(([l, at]) => ROBOT.speak(l.text, l.sec, at, l.wav), [l, at]); }
  for (const [at, what] of pers.taps || []) { const [k, v] = what.split(':'); if (k === 'chat') await p.evaluate(([at, v]) => { ROBOT.tap(() => { const o = document.getElementById('copen'); if (o && !(window.CHAT && CHAT.open)) o.click(); return null; }, at - .6, 'open chat'); ROBOT.tap(`#cq button[data-i=${v}]`, at, 'chat button ' + v); ROBOT.tap(() => (window.CHAT && CHAT.open ? document.getElementById('cx') : null), at + 4, 'close chat'); }, [at, v]); }
  if (pers.nocam) await p.evaluate(() => { const [w, h] = [innerWidth, innerHeight], fire = (x, y) => dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, bubbles: true })), t0 = QA.tick; QA.tick = dt => { const t = __n.now, hold = P.n === 'hold'; const wb = document.querySelector('#wb:not([hidden]) button'); if (wb && P.t > 2.5) wb.click(); if (!hold) fire(w * (.5 + .4 * Math.sin(t * 5)), h * (.3 + .12 * Math.sin(t * 3.1))); return t0(dt); }; });
  /* play to the end, in slices; pictures when asked; the cost of a picture three times */
  const F = o.film, slice = F ? 1 / F.fps : 4, t00 = Date.now(), shots = (o.shots || []).slice().sort((a, b) => a - b); let costAt = [12, 40, 80], guard = 0, clipOn = false;
  if (F) { F.marks.push({ game, at: F.n / F.fps }); }
  for (;;) { const st = await p.evaluate(([s, cap, nextShot]) => { const stop = QA.until(() => P.n === 'done' || QA.t >= cap || QA.t >= nextShot, s); return [P.n, +QA.t.toFixed(2)]; }, [slice, CAP, shots.length ? shots[0] : 1e9]); if (shots.length && st[1] >= shots[0]) { const t = shots.shift(), f = `${o.shotDir}/${pers.n}-${game}-${P.size}-${String(t).replace('.', '_')}s.jpg`; await p.evaluate('QA.draw()'); await p.screenshot({ path: f, type: 'jpeg', quality: 86 }); console.log('   still ' + f); if (!shots.length && o.shotsOnly) break; } if (F && (!o.clip || (st[1] >= o.clip[0] && st[1] <= o.clip[1]))) await frame(P, F); if (o.clip && st[1] > o.clip[1]) break;
    if (costAt.length && st[1] >= costAt[0]) { costAt.shift(); await p.evaluate('ROBOT.cost(6)'); } if (st[0] === 'done' || st[1] >= CAP || ++guard > 20000) break; }
  await p.evaluate('QA.run(2.5)'); if (F && !o.clip) for (let i = 0; i < Math.max(1, F.fps * 2); i++) { await p.evaluate(s => QA.run(s), 1 / F.fps); await frame(P, F); }
  Object.assign(res, await p.evaluate(() => ({ end: +QA.t.toFixed(1), at: P.n, win: QA.count('win'), say: QA.say, big: QA.big, ev: QA.ev.map(e => [e[0], e[1], JSON.stringify(e[2]).slice(0, 90)]), overlaps: QA.overlaps(), quiets: QA.quiets(12), quiet: QA.quiet(), cov: QA.cov, banners: QA.banners(), cuts: QA.cuts, parts: QA.parts, mouth: QA.mouth,
    sound: (window.LOG || []).filter(x => typeof x[1] === 'string').map(x => [x[0], x[1], x[2]]), voice: __n.CFG.voice, song: __n.CFG.song && __n.CFG.song.file, chatLines: window.CHAT ? CHAT.lines.slice(-40) : [], listen: window.LISTEN ? { on: LISTEN.on, acts: (LISTEN.acts || []).slice(-30), dropped: LISTEN.dropped, log: (LISTEN.log || []).slice(-30) } : null,
    UP: window.UP, WAVE: window.WAVE, FRZ: window.FRZ, ENERGY: window.ENERGY && ENERGY.result, endScreen: [...document.querySelectorAll('#go button')].filter(b => b.offsetParent !== null).map(b => b.textContent.trim()), half: document.body.classList.contains('split'), robot: ROBOT.result(), out: window.__out })));
  res.wall = +((Date.now() - t00) / 1000).toFixed(0); res.errors = P.log.errors.splice(0).filter(e => !/XNNPACK|TensorFlow Lite|Graph successfully|gl_context|GL version/i.test(e)); res.bad = P.log.bad.splice(0); res.warns = P.log.warns.splice(0).slice(0, 12);
  res.checks = judgeGame(res, pers); return res;
}

/* ---- the door (recorded voice + the free hearing layer; the live-voice door is tools/n3d/qa/talk.cjs) ---- */
async function door(P, next, o = {}) {
  const p = P.p, pers = P.pers, d = pers.door, res = { page: P.c, size: P.size, persona: pers.title, next, steps: [], heard: [] }, D = () => p.evaluate(() => ({ step: DOOR.step, panel: DOOR.panel, last: DOOR.last, going: DOOR.going, name: DOOR.mem.name, t: +QA.t.toFixed(1), talking: __n.api.talking, mic: !!(window.LISTEN && LISTEN.on) }));
  const run = s => p.evaluate(s => QA.run(s), s), F = o.film, runF = async s => { if (!F) return run(s); for (let i = 0; i < Math.ceil(s * F.fps); i++) { await run(1 / F.fps); await frame(P, F); } };
  const note = async (what) => { const s = await D(); res.steps.push({ what, ...s }); if (process.env.DEBUG) console.log('     door:', what, JSON.stringify(s)); return s; };
  /* a spoken line: wait until she is silent (a child answers a question), speak, wait for her answer */
  const url0 = p.url(), gone = () => p.url() !== url0;
  const speak = async (name, wait = 7) => { const l = line(pers, name); try { for (let i = 0; i < 60 && (await p.evaluate('__n.api.talking')); i++) await runF(.25); await runF(.5); await doorResult(P, res); await p.evaluate(([l]) => { ROBOT.speak(l.text, l.sec, __n.now, l.wav); }, [l]); await runF(l.sec + .3); let hd = await p.evaluate('ROBOT.heard[ROBOT.heard.length - 1]'); const k = res.heard.push(hd) - 1; for (let i = 0; i < wait * 4; i++) { await runF(.25); hd = await p.evaluate('ROBOT.heard[ROBOT.heard.length - 1]'); res.heard[k] = hd; if (await p.evaluate('DOOR.step === "picked" || !!DOOR.going')) { await doorResult(P, res); res.heard[k] = await p.evaluate('ROBOT.heard[ROBOT.heard.length - 1]'); } } return hd; } catch (e) { if (!gone() && !/destroyed|navigation|closed/i.test(String(e))) throw e; return res.heard[res.heard.length - 1] || null; } };
  if (F) F.marks.push({ game: 'door', at: F.n / F.fps });
  await body(P, 'door', { room: d.room || [], messy: pers.body.up && pers.body.up.messy }); await p.evaluate(() => ROBOT.hook()); await L.begin(P, !pers.nocam); await runF(5); let s = await note('she said hello');
  if (pers.voice && !s.mic) { res.mic = await p.evaluate(() => { const b = document.getElementById('lmic'); if (!b) return 'no mic button'; b.click(); return 'tapped'; }); await runF(.4); }
  if (s.step === 'askName') {
    if (d.silence) { await runF(d.silence); await note(`silent for ${d.silence} s at the name question`); }
    if (d.hi3) { for (let i = 0; i < 3; i++) await speak('hi', 3.5); await note('said "hi" three times'); }
    if (d.skipName) { await p.evaluate(() => document.getElementById('dskip').click()); await runF(6); } else { await speak(d.name[0], 8); }
    s = await note('after the name'); res.nameOk = d.skipName ? s.step !== 'askName' : s.name === d.name[1]; if (!res.nameOk && !d.skipName) { /* a child whose name was not understood types it (what the page offers) */ await p.evaluate(n => { const i = document.getElementById('din'); i.value = n; i.dispatchEvent(new Event('input', { bubbles: true })); document.getElementById('dok').click(); }, d.name[1]); await runF(8); res.nameTyped = true; s = await note('typed the name after the voice did not work'); }
  } else res.nameOk = true;
  for (let i = 0; i < 40 && (await D()).step !== 'askGame'; i++) await runF(.5); s = await note('games offered'); res.offered = s.step === 'askGame' && s.panel === 'games';
  if (d.pickSilence) { await runF(d.pickSilence); s = await note(`silent for ${d.pickSilence} s at the games`); res.silentPick = s.going || s.step !== 'askGame' ? 'SHE PICKED FOR THE CHILD' : 'waited'; }
  for (const q of (o.first ? d.ask || [] : [])) { if (gone()) break; await speak(q, 6); for (let i = 0; i < 30 && !gone(); i++) { const g = await p.evaluate('DOOR.step === "picked" || !!DOOR.going').catch(() => true); if (!g) break; await run(.25).catch(() => { }); await new Promise(r => setTimeout(r, 30)); } if (gone() || await p.evaluate('DOOR.step === "picked"').catch(() => true)) { res.tookQuestionAsPick = LINES[q]; break; } await note('asked: ' + LINES[q]); }
  if (o.first && d.wrong) { /* the adult: says a game, then "I didn't say freeze": does the door listen after a pick? */ }
  /* the pick. The door's own record is read the moment the pick is taken, before her short line ends and the game page opens (the old page is gone after that) */
  const picked = async () => { for (let i = 0; i < 40; i++) { const st = await p.evaluate(() => { QA.run(.2); return DOOR.step === 'picked' || !!DOOR.going; }).catch(() => true); if (F) await frame(P, F).catch(() => { }); if (st) return true; } return false; };
  if (res.tookQuestionAsPick) { res.pickBy = 'A QUESTION WAS TAKEN AS THE PICK'; }
  else if (d.tap || pers.nocam) { await p.evaluate(g => document.querySelector(`#dgames button[data-g=${g}]`).click(), next); res.pickBy = 'tap'; await picked(); }
  else { const nm = o.first && d.change && next === 'wave' ? d.change[0] : d.pick[next], l = line(pers, nm); for (let i = 0; i < 60 && (await p.evaluate('__n.api.talking')); i++) await runF(.25); await runF(.5); await p.evaluate(([l]) => ROBOT.speak(l.text, l.sec, __n.now, l.wav), [l]); await runF(l.sec); res.pickBy = 'voice';
    if (!(await picked())) { await note('said the game, nothing happened: ' + LINES[nm]); await p.evaluate(g => document.querySelector(`#dgames button[data-g=${g}]`).click(), next); res.pickBy = 'tap, after the voice did not work'; await picked(); }
    const hd = await p.evaluate('ROBOT.heard[ROBOT.heard.length - 1]').catch(() => null); if (hd) res.heard.push(hd); }
  if (!gone()) { await doorResult(P, res).catch(() => { }); const nav = p.waitForNavigation({ timeout: 60000 }).catch(() => null); for (let i = 0; i < 80 && !gone(); i++) { await run(.25).catch(() => { }); } await nav; } await p.waitForLoadState('domcontentloaded').catch(() => { });
  res.opened = new URL(p.url()).searchParams.get('c'); res.rightGame = res.opened === GAMES[next];
  return res;
}
/* the end of a door leg is read before the page goes away: the door's own log lives in the page */
async function doorResult(P, res) { const r = await P.p.evaluate(() => ({ say: QA.say, overlaps: QA.overlaps(), quiets: QA.quiets(25), cov: QA.cov, banners: QA.banners(), doorLog: DOOR.log.slice(-60), listen: window.LISTEN ? { on: LISTEN.on, acts: (LISTEN.acts || []).slice(-20), log: (LISTEN.log || []).slice(-20) } : null, robot: ROBOT.result(), sound: (window.LOG || []).filter(x => typeof x[1] === 'string').map(x => [x[0], x[1], x[2]]), voice: __n.CFG.voice, end: +QA.t.toFixed(1) })).catch(e => null); if (r) Object.assign(res, r); }

/* ---- the sound of a film, rebuilt from the page's own sound log (which line or sound started when) and the robot's own voice files ---- */
function soundtrack(legs, file, total) {
  const live = path.join(L.SITE, 'live'), find = (n, folder) => { for (const d of [folder, './voice-chat/', './voice-door/', './voice-up/', './voice-wave/', './voice/']) { if (!d) continue; const f = path.join(live, d, n + '.mp3'); if (fs.existsSync(f)) return f; } return null; };
  /* a sound that began before the film's first picture (a clip from the middle of a game) is cut at the front, so the music and her line go on where they were */
  const ins = [], add = (f, at, vol = 1, dur) => { let ss = 0; if (at < 0) { ss = -at; at = 0; if (dur != null) { dur -= ss; if (dur <= .05) return; } } if (at > total) return; ins.push({ f, at, vol, dur, ss }); };
  for (const g of legs) { const off = g.filmAt || 0; for (const [t, n, gain] of g.sound || []) { if (/^song2?[+-]?$/.test(n)) { if (/-$/.test(n)) { const m = ins.filter(x => x.music).pop(); if (m && m.dur == null) m.dur = Math.max(.1, off + t - m.at + (m.ss || 0)) - (m.ss || 0); continue; } const f = /^song2/.test(n) ? null : g.song ? path.join(live, g.song) : path.join(L.SITE, 'puppet/song.mp3'); if (f && fs.existsSync(f)) { add(f, off + t, .35); const m = ins[ins.length - 1]; if (m && m.f === f) m.music = true; } continue; } const f = find(n, g.voice); if (f) { const cut = (g.cuts || []).find(c => c[1] === n && c[0] >= t); add(f, off + t, 1, cut ? cut[0] - t + .1 : undefined); } }
    for (const h of ((g.robot || {}).heard || []).concat(g.heardDoor || [])) if (h && h.wav && fs.existsSync(`${VOICES}/${h.wav}.wav`)) add(`${VOICES}/${h.wav}.wav`, off + h.t0, .9); }
  if (!ins.length) return false; const a = ['-v', 'error', '-y'], fl = []; ins.slice(0, 180).forEach((x, i) => { a.push('-i', x.f); fl.push(`[${i}:a]${x.ss || x.dur ? `atrim=${(x.ss || 0).toFixed(2)}${x.dur ? ':' + ((x.ss || 0) + x.dur).toFixed(2) : ''},asetpts=PTS-STARTPTS,` : ''}aresample=44100,volume=${x.vol},adelay=${Math.round(x.at * 1000)}:all=1[a${i}]`); });
  const n = Math.min(ins.length, 180); fl.push(ins.slice(0, n).map((_, i) => `[a${i}]`).join('') + `amix=inputs=${n}:normalize=0,alimiter=limit=0.9,apad=whole_dur=${total.toFixed(1)}[o]`); a.push('-filter_complex', fl.join(';'), '-map', '[o]', '-t', total.toFixed(1), '-ac', '1', '-c:a', 'aac', '-b:a', '64k', file);
  const r = spawnSync('ffmpeg', a, { encoding: 'utf8' }); if (r.status) console.log('   (sound not built: ' + (r.stderr || '').slice(-200) + ')'); return !r.status;
}
function mux(F, legs, file) { const total = F.n / F.fps, snd = file.replace(/\.mp4$/, '.m4a'), ok = soundtrack(legs, snd, total), w = legs[0] && +legs[0].size.split('x')[0] < 600 ? 360 : 854;
  const a = ['-v', 'error', '-y', '-framerate', String(F.fps), '-i', `${F.dir}/f%05d.jpg`]; if (ok) a.push('-i', snd); a.push('-vf', `scale=${w}:-2`, '-r', String(Math.max(F.fps, 8)), '-c:v', 'libx264', '-crf', '30', '-preset', 'veryfast', '-pix_fmt', 'yuv420p'); if (ok) a.push('-c:a', 'copy', '-shortest'); a.push(file);
  const r = spawnSync('ffmpeg', a, { encoding: 'utf8' }); if (r.status) console.log('   (film not built: ' + (r.stderr || '').slice(-300) + ')'); else { fs.rmSync(F.dir, { recursive: true, force: true }); if (ok) fs.rmSync(snd, { force: true }); } return !r.status; }

/* ---- a whole visit ---- */
async function visit(key, size, port) {
  const pers = PERSONAS[key], dir = `${OUT}/${key}-${size}`; fs.mkdirSync(dir, { recursive: true }); const V = { persona: key, title: pers.title, who: pers.who, size, legs: [], t0: new Date().toISOString() }, order = pers.order.filter(g => !ONLYG.length || ONLYG.includes(g));
  const P = await openTab(pers, size, port), F = VIDEO ? Film(dir + '/frames', 1) : null, log = []; P.p.on('console', m => log.push(`[${m.type()}] ${m.text().slice(0, 300)}`)); P.p.on('pageerror', e => log.push('[PAGE ERROR] ' + e.message.slice(0, 300)));
  try {
    if (NODOOR) { await P.p.goto(P.url.replace('c=home', 'c=' + GAMES[order[0]])); }
    const left = order.slice(); for (let i = 0; left.length; i++) { let g = left[0];
      if (!(NODOOR && i === 0)) { await attach(P); if (P.c !== 'home') { V.legs.push({ kind: 'door', error: `expected the door, the page is ${P.c}` }); break; } const at = F ? F.n / F.fps : 0, d = await door(P, g, { first: i === 0, film: F }); d.kind = 'door'; d.filmAt = at; d.heardDoor = d.heard; d.checks = judgeDoor(d, pers, i === 0); V.legs.push(d); console.log(`   door ${i + 1}: ${d.checks.filter(c => c.pass === false).map(c => c.id + ' (' + c.why.slice(0, 160) + ')').join('; ') || 'ok'} -> ${d.opened}`);
        const got = Object.keys(GAMES).find(k => GAMES[k] === d.opened); if (!got) break; g = got; /* the robot plays the game that really opened */ }
      left.splice(left.indexOf(g) >= 0 ? left.indexOf(g) : 0, 1);
      await attach(P); const at = F ? F.n / F.fps : 0, clip = CLIP && CLIP.split(':')[0] === key && CLIP.split(':')[1] === g ? CLIP.split(':').slice(2).map(Number) : null, CF = clip ? Film(dir + '/clipframes', 8) : null;
      const shots = SHOTS && SHOTS.split(':')[0] === key && SHOTS.split(':')[1] === g ? SHOTS.split(':')[2].split(',').map(Number) : null;
      const r = await playGame(P, g, { film: CF || F, clip, shots, shotDir: dir, shotsOnly: !!shots && has0('stop') }); r.kind = 'game'; r.filmAt = clip ? -clip[0] : at; V.legs.push(r); const bad = r.checks.filter(c => c.pass === false);
      console.log(`   ${g}: ends ${r.end} s (${r.at}), win ${r.win}, ${bad.length ? 'FAIL ' + bad.map(c => c.id).join(', ') : 'all pass'}  [${r.wall} s]`);
      if (CF) { const f = `${dir}/clip-${g}-${clip[0]}-${clip[1]}.mp4`; if (mux(CF, [r], f)) console.log('   clip ' + f); }
      /* goodbye after the last game; otherwise back to the door */
      /* the page's own log (mods/log.js, lane n7): one text over the whole visit, door and games */
      if (!left.length) { const nl = await P.p.evaluate(() => window.NLOG && NLOG.text ? NLOG.text() : null).catch(() => null); if (nl) { fs.writeFileSync(`${dir}/nova-log.txt`, nl); V.novaLog = { file: `${dir}/nova-log.txt`, lines: nl.split('\n').length, head: nl.split('\n').slice(0, 14) }; } }
      if (!left.length) { V.bye = await P.p.evaluate(() => ({ end: [...document.querySelectorAll('#go button')].filter(b => b.offsetParent !== null).map(b => b.textContent.trim()), last: (QA.say[QA.say.length - 1] || [])[1], lastText: (QA.say[QA.say.length - 1] || [])[3] })); await L.still(P, `${dir}/end.jpg`); }
      else { const nav = P.p.waitForNavigation({ timeout: 90000 }).catch(() => null), ok = await P.p.evaluate(() => { const b = [...document.querySelectorAll('#go button')].find(b => /another game|All games/.test(b.textContent)); if (b) b.click(); return !!b; }); if (!ok) { V.legs.push({ kind: 'door', error: 'no way back to the door on the end screen' }); break; } await nav; }
    }
  } catch (e) { V.crash = String(e && e.stack || e).slice(0, 600); console.log('   ROBOT CRASH ' + V.crash.slice(0, 300)); }
  if (F && F.n) { for (const l of V.legs) if (l.kind === 'door') l.sound = l.sound || []; if (mux(F, V.legs, `${dir}/visit.mp4`)) V.film = `${dir}/visit.mp4`; }
  await P.close(); fs.writeFileSync(`${dir}/page-log.txt`, log.join('\n')); fs.writeFileSync(`${dir}/result.json`, JSON.stringify(V)); return V;
}

if (require.main === module) (async () => {
  const todo = []; for (const k of Object.keys(PERSONAS)) for (const s of SIZES) { const name = `${k} ${PERSONAS[k].title} ${s}`; if (WORDS.every(w => name.toLowerCase().includes(w.toLowerCase()))) todo.push([k, s]); }
  if (LIST) { todo.forEach(t => console.log(t.join(' '))); return; } fs.mkdirSync(OUT, { recursive: true }); const S = await L.serve(0), all = []; console.log(`ROBOT PLAYERS: ${todo.length} visits -> ${OUT}`);
  for (const [k, s] of todo) { console.log(`${PERSONAS[k].title} · ${s}`); let v; for (let tryN = 0; tryN < 2; tryN++) { v = await visit(k, s, S.port); if (!v.crash) break; await L.closeBrowser(); } all.push(v); }
  await L.closeBrowser(); await S.close(); const { table } = require('./report.cjs'); const t = table(all); fs.writeFileSync(`${OUT}/table.md`, t.md); console.log('\n' + t.md); process.exit(t.fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

/* ---- three cheap cases for tools/n3d/test/all.cjs (about 2 minutes together). Each gives [list of reasons it fails, note]. ----
   They need the tracker package on this machine; when it is missing it is fetched once with npm (free). No package and no npm = the case says SKIPPED and passes, so another lane's run is not blocked by this one. */
function haveMP() { if (fs.existsSync(path.join(MP, 'vision_bundle.mjs'))) return true; try { const dir = path.dirname(MP); fs.mkdirSync(dir, { recursive: true }); const r = spawnSync('npm', ['pack', '@mediapipe/tasks-vision@0.10.14'], { cwd: dir, encoding: 'utf8', timeout: 120000 }); if (r.status) return false; spawnSync('tar', ['xzf', 'mediapipe-tasks-vision-0.10.14.tgz'], { cwd: dir }); fs.rmSync(path.join(dir, 'mediapipe-tasks-vision-0.10.14.tgz'), { force: true }); return fs.existsSync(path.join(MP, 'vision_bundle.mjs')); } catch (e) { return false; } }
async function oneGame(key, game, size, port) { const pers = PERSONAS[key], P = await openTab(pers, size, port); try { await P.p.goto(P.url.replace('c=home', 'c=' + GAMES[game])); await attach(P); return await playGame(P, game); } finally { await P.close(); } }
const failed = (r, ids) => r.checks.filter(c => ids.includes(c.id) && c.pass === false).map(c => c.id + ': ' + c.why.slice(0, 220));
const cheap = [
  ['robot players · statue stands still in front of the REAL tracker · Energy: nothing praised, nothing counted, no win, the game ends', async port => { if (!haveMP()) return [[], 'SKIPPED: the tracker package (@mediapipe/tasks-vision 0.10.14) is not on this machine']; const r = await oneGame('statue', 'energy', '390x844', port), bad = failed(r, ['truth', 'detect', 'end', 'clean', 'mouth']); if (r.win) bad.push('WON without moving'); if (!r.robot.track.n || r.robot.track.found < r.robot.track.n * .9) bad.push(`test problem: the tracker saw the dummy in ${r.robot.track.found} of ${r.robot.track.n} pictures`); return [bad, `ends ${r.end} s, no win, tracker found the dummy in ${r.robot.track.found} of ${r.robot.track.n} pictures`]; }],
  ['robot players · good kid in front of the REAL tracker · Freeze: the real holds are counted, win, one mouth, no words on a face', async port => { if (!haveMP()) return [[], 'SKIPPED: the tracker package is not on this machine']; const r = await oneGame('good', 'freeze', '390x844', port), bad = failed(r, ['truth', 'detect', 'end', 'clean', 'mouth', 'cover', 'bye']); if (!r.win) bad.push('held both times but no win'); return [bad, `ends ${r.end} s, win, ` + (r.checks.find(c => c.id === 'detect') || {}).why]; }],
  ['robot players · the door by voice: a QUESTION about a game and "I didn\'t say freeze" are not a pick; the last game named wins', async port => { const pers = PERSONAS.chatty, P = await openTab(pers, '390x844', port); try { await attach(P); await P.p.evaluate(() => ROBOT.hook()); await L.begin(P, false); await P.p.evaluate('QA.run(5)'); await P.p.evaluate(() => { const b = document.getElementById('lmic'); if (b && !(window.LISTEN && LISTEN.on)) b.click(); QA.run(.4); });
      const sayIt = async (t, sec = 4) => { await P.p.evaluate(([t, sec]) => { for (let i = 0; i < 80 && __n.api.talking; i++) QA.run(.25); QA.run(.5); FAKE.phrase(t, .92); QA.run(sec); }, [t, sec]).catch(() => { }); return P.p.evaluate(() => ({ step: DOOR.step, going: DOOR.going, pick: DOOR.pick, name: DOOR.mem.name })).catch(() => ({ gone: true })); };
      const bad = []; let s = await sayIt("I'm Leo", 9); if (s.name !== 'Leo') bad.push('test problem: the spoken name was not taken'); for (let i = 0; i < 30 && s.step !== 'askGame' && !s.gone; i++) { await P.p.evaluate('QA.run(.5)'); s = await P.p.evaluate(() => ({ step: DOOR.step, going: DOOR.going, pick: DOOR.pick })); }
      for (const q of ['What is the freeze game', "I didn't say freeze", 'how does the wave work', 'is energy hard']) { s = await sayIt(q); if (s.gone || s.step === 'picked' || s.going) { bad.push(`"${q}" was taken as a pick (${s.pick || 'page left'})`); break; } }
      if (!bad.length) { const n0 = await P.p.evaluate('QA.say.length'); await P.p.evaluate('QA.run(8)'); s = await sayIt('can you hear me', 3); const got = await P.p.evaluate(n => QA.say.slice(n).map(x => x[1]), n0); if (!got.includes('k_hi')) bad.push('"Can you hear me" got no "Hey! I\'m right here." (she said: ' + (got.join(' ') || 'nothing') + ')'); }
      if (!bad.length) { s = await sayIt('the wave no wait up groove', 1.2);   /* 6 words: the hearing layer acts only on phrases of 8 words or fewer */ if (s.gone) { const c = new URL(P.p.url()).searchParams.get('c'); if (c !== 't-up') bad.push(`"the wave, no wait, up groove" opened ${c}`); } else if (s.pick !== 'up') bad.push(`"the wave, no wait, up groove" picked ${s.pick || 'nothing'}`); }
      return [bad, bad.length ? '' : 'four questions and denials left the door open; "can you hear me" got her hello; the changed mind opened Up Groove']; } finally { await P.close(); } }]];
module.exports = { visit, playGame, door, openTab, attach, body, CHECKS, cheap, oneGame, soundtrack };
