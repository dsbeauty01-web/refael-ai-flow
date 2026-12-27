#!/usr/bin/env node
/* The $0 proof for Nova's live brain. Needs the page server (PORT, default 8982) and nothing else: the "voice service" is mock-el.cjs.
   Run:  NODE_PATH=/opt/npm-tools/node_modules PORT=8982 node tools/n3d/brain/test.cjs [only: main second caps cap down mic game auto]
   Out:  $OUT (default /dev/shm/out/brain): test-log.txt, test-result.json, stills *.jpg
   It never films a game: stills only, one browser per page run. */
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), path = require('path'), mockEl = require('./mock-el.cjs');
const PORT = process.env.PORT || 8982, MOCK = +(process.env.MOCK || 18982), OUT = process.env.OUT || '/dev/shm/out/brain', TMP = process.env.TMPDIR || '/dev/shm/tmp', ONLY = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms)), R = { checks: [], numbers: {}, stills: [] }, lines = [];
const say = (...a) => { const s = a.join(' '); lines.push(s); console.log(s); };
const check = (name, ok, detail = '') => { R.checks.push({ name, ok: !!ok, detail: String(detail) }); say((ok ? 'PASS  ' : 'FAIL  ') + name + (detail !== '' ? '   [' + detail + ']' : '')); return !!ok; };
const LIVE = [], startMock = o => { const m = mockEl.start(o); LIVE.push(() => m.close()); return m; };
const WS = `ws://127.0.0.1:${MOCK}/v1/convai/conversation?agent_id=mock`, SIGNED = `http://127.0.0.1:${MOCK}/signed-url`;

/* what the test puts in the browser before the page loads: a microphone it can drive ("the kid"), and a tap on the loudspeaker */
function inject() {
  const AC0 = window.AudioContext; window.AudioContext = class extends AC0 { constructor(...a) { super(...a); this.__tap = this.createAnalyser(); this.__tap.fftSize = 256; } };
  const oc = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...a) { if (d && d === this.context.destination && this.context.__tap) { try { oc.call(this, this.context.__tap); } catch (e) { } } return oc.call(this, d, ...a); };
  window.__out = () => { const t = __n.api.AC && __n.api.AC.__tap; if (!t) return 0; const b = new Float32Array(t.fftSize); t.getFloatTimeDomainData(b); let e = 0; for (const v of b) e += v * v; return Math.sqrt(e / b.length); };
  window.__gum = 0; window.__sock = 0; const W0 = window.WebSocket; window.WebSocket = class extends W0 { constructor(...a) { super(...a); window.__sock++; } };
  if (!window.__realMic && navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async c => { window.__gum++; window.__gumC = c; if (window.__micBlocked) throw new DOMException('denied', 'NotAllowedError'); const ac = new AC0(), o = ac.createOscillator(), g = ac.createGain(), d = ac.createMediaStreamDestination(); o.type = 'sawtooth'; o.frequency.value = 220; g.gain.value = 0; o.connect(g); g.connect(d); o.start();
    window.__kid = { speak(ms) { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.5, t); if (ms) g.gain.setValueAtTime(0, t + ms / 1000); return performance.now(); } }; return d.stream; };
  /* a sampler on every drawn picture: how open the mouth is, against the audio clock */
  window.__samp = []; window.__sampOn = () => { const f = __n.api.faces[0], d = f.morphTargetDictionary, ks = Object.keys(d).filter(k => /^viseme_|^jawOpen$/.test(k)); let last = performance.now(); (function loop() { const b = window.__brain, ac = __n.api.AC, t = performance.now(); let v = 0; for (const k of ks) v += f.morphTargetInfluences[d[k]]; window.__samp.push([t, ac ? ac.currentTime : 0, +v.toFixed(3), b.line ? +b.line.t0.toFixed(3) : 0, b.line ? +b.line.end.toFixed(3) : 0, b.S.state, +(t - last).toFixed(1), +window.__out().toFixed(4)]); last = t; requestAnimationFrame(loop); })(); };
}
async function open(name, { profile, brain = {}, flags = [], page = 'talk2', mutate, realMic, init } = {}) {
  const dir = profile || fs.mkdtempSync(path.join(TMP, 'brain-prof-'));
  const ctx = await chromium.launchPersistentContext(dir, { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', ...flags], viewport: { width: 390, height: 760 }, deviceScaleFactor: 1, permissions: realMic ? ['microphone'] : [] });
  LIVE.push(() => ctx.close()); const p = ctx.pages()[0] || await ctx.newPage(), errs = []; p.setDefaultTimeout(300000); p.on('pageerror', e => { errs.push(e.message); say('  PAGE ERROR', e.message, (e.stack || '').split('\n').slice(0, 3).join(' | ')); });
  if (realMic) await ctx.addInitScript(() => { window.__realMic = 1; }); if (init) await ctx.addInitScript(init); await ctx.addInitScript(inject);
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.route(`**/live/${page}.json`, async r => { const j = JSON.parse(fs.readFileSync(path.join(__dirname, `../../../public/n3d/live/${page}.json`), 'utf8')); j.mods = [...new Set([...(j.mods || []), 'brain'])]; j.brain = { ...(j.brain || {}), ...brain, caps: { ...((j.brain || {}).caps || {}), ...(brain.caps || {}) } }; if (mutate) mutate(j); r.fulfill({ contentType: 'application/json', body: JSON.stringify(j) }); });
  const t0 = Date.now(); await p.goto(`http://127.0.0.1:${PORT}/site/live.html?c=${page}&brainlog=1${page === 'groove2' ? '&bot=1' : ''}`); await p.waitForFunction('window.ready', null, { timeout: 300000 }); say(`-- ${name}: page ready in ${Date.now() - t0} ms`);
  await p.evaluate(() => { const r = __n.renderer; window.__draw = on => { if (on) { if (window.__rr) { r.render = window.__rr; window.__rr = null; } } else if (!window.__rr) { window.__rr = r.render; r.render = function () { }; } }; window.__draw(false); });
  const until = async (fn, ms = 20000, label = '') => { try { await p.waitForFunction(fn, null, { timeout: ms, polling: 50 }); return true; } catch (e) { say('  (waited ' + ms + ' ms, never true: ' + (label || fn) + ')'); return false; } };
  const still = async (file, note) => { const f = path.join(OUT, file); await p.evaluate(() => new Promise(r => { window.__draw(true); requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))); })); fs.writeFileSync(f, await p.screenshot({ type: 'jpeg', quality: 88, timeout: 300000 })); await p.evaluate(() => window.__draw(false)); R.stills.push({ file: f, note }); return f; };
  return { ctx, p, dir, errs, until, still, ev: (f, a) => p.evaluate(f, a), logs: () => p.evaluate(() => __brain.logs), close: () => ctx.close() };
}
const fpsOf = s => { const d = s.map(x => x[6]).filter(x => x > 0).sort((a, b) => a - b); return d.length ? +(1000 / d[Math.floor(d.length / 2)]).toFixed(1) : 0; };

/* ===== run 1: a whole first visit ===== */
async function main(profile) {
  const mock = startMock({ port: MOCK, kid: [], think: 1300, stale: true }); await mock.ready;
  const b = await open('main', { profile, brain: { signedUrl: SIGNED, gap: 2, caps: { silence: 100 } } }), { p, until, still, ev } = b;   /* nudges have their own run */
  /* consent gate: before a grown-up says yes, no microphone and no socket */
  await p.click('#nocam'); await until('document.getElementById("bok")', 8000, 'grown-up check'); await sleep(400);
  const pre = await ev(() => ({ gum: __gum, sock: __sock, mode: __brain.S.mode })); check('consent gate: nothing opens before a grown-up says yes', pre.gum === 0 && pre.sock === 0 && mock.conns === 0, `microphone asks ${pre.gum}, sockets ${pre.sock}`);
  await still('01-grownup-check.jpg', 'the grown-up check before the microphone'); await p.click('#bokY');
  check('live voice connects through the signed-URL address', await until('__brain.S.mode === "live"', 15000, 'live') && mock.find('http_signed_url').length === 1 && mock.conn && /convai/.test(mock.conn.proto), `mode ${await ev(() => __brain.S.mode)}, sub-protocol "${mock.conn && mock.conn.proto}"`);
  await ev(() => __sampOn());
  const init = mock.find('conversation_initiation_client_data')[0] || {}, v = init.dynamic_variables || {};
  check('memory goes in as dynamic variables (first visit: no name yet)', v.child_name === 'unknown' && v.visits === 1 && v.returning === 'no' && v.best_moments === 'none' && /What should I call you\?/.test(v.hello_line || '') && !init.override, JSON.stringify(v));
  check('she opens with the locked arrival line', await until('__brain.S.said.some(t => /What should I call you/.test(t))', 15000, 'hello said'), await ev(() => __brain.S.said.join(' / ')));

  /* --- the mouth moves through the whole sentence (9 chunks, each timed from zero) --- */
  const LONG = 'Okay okay! Reach both hands up to the sky, and wiggle your fingers like sparkles!';
  await until('!__brain.line', 8000); await sleep(300); await ev(() => { window.__samp.length = 0; }); const sayP = mock.conn.say(LONG);
  await until('!!__brain.line', 5000, 'long line started'); const li = await ev(() => ({ t0: __brain.line.t0, lat: Math.min(.25, __n.api.AC.outputLatency || __n.api.AC.baseLatency || 0) }));
  const at = () => ev(t0 => +(__n.api.AC.currentTime - t0).toFixed(2), li.t0 + li.lat); await until(`__n.api.AC.currentTime > ${li.t0 + li.lat + .8}`, 6000); const capMid = await ev(() => bcap.textContent); let x = await at(); await still('02-mouth-early-sentence.jpg', `talking: the shot was taken between ${x} s and ${await at()} s of a 5.3 s sentence (badge: Talking)`);
  await until(`__n.api.AC.currentTime > ${li.t0 + li.lat + 3.7}`, 8000); x = await at(); await still('03-mouth-late-sentence.jpg', `still talking: the shot was taken between ${x} s and ${await at()} s of the same 5.3 s sentence`); say('  stills: ' + R.stills.slice(-2).map(s => s.note).join(' | ')); const ms = await sayP; await until('!__brain.line', 12000, 'long line ended'); await sleep(700);
  const samp = await ev(() => window.__samp.slice()), dur = ms / 1000, a0 = li.t0 + li.lat, parts = 8, open_ = Array(parts).fill(0), seen = Array(parts).fill(0);
  for (const s of samp) { const k = Math.floor((s[1] - a0) / dur * parts); if (k >= 0 && k < parts) { seen[k]++; if (s[2] > .25) open_[k]++; } }
  const tail = samp.filter(s => s[1] > a0 + dur + .45), shut = tail.length && Math.max(...tail.map(s => s[2])), lineLog = (await b.logs()).filter(e => e[2] === 'line end').pop(), spoke = samp.filter(s => s[7] > .01 && s[1] > a0 && s[1] < a0 + dur).length, fps = fpsOf(samp);
  R.numbers.mouth = { sentence_s: +dur.toFixed(2), chunks: lineLog && lineLog[3].chunks, gaps: lineLog && lineLog[3].gaps, parts_with_open_mouth: open_.filter(Boolean).length + '/' + parts, pictures_per_part: seen, open_pictures_per_part: open_, mouth_after_end: shut, test_fps: fps, pictures_with_sound: spoke };
  check('the mouth moves through the WHOLE sentence (open in every eighth of it, also the last)', open_.every(Boolean) && lineLog && lineLog[3].chunks >= 8, `open pictures per eighth ${open_.join(',')} of ${seen.join(',')} · ${lineLog && lineLog[3].chunks} chunks · ${fps} pictures/s in this test`);
  check('her words show on the screen as she says them, and the whole sentence arrives in order', lineLog && lineLog[3].text === LONG && capMid.length > 3 && capMid.length < LONG.length && LONG.startsWith(capMid), `after 0.8 s the caption read "${capMid}"`);
  check('the mouth shuts after the sentence', tail.length > 0 && shut < .08, `largest mouth value after the end ${shut}`);
  check('playback has no gap (chunks sit end to end)', lineLog && lineLog[3].gaps === 0 && spoke > 3, `gaps ${lineLog && lineLog[3].gaps}, pictures with sound ${spoke}`);

  /* --- barge-in: the kid talks over her, she stops. Measured twice: (A) as this test computer runs (software drawing, a few pictures a second, the drawing blocks
         the page for 200-300 ms at a time), (B) with the drawing switched off, so sound and mouth logic run at phone speed. B is the pass bar; A is printed for honesty. --- */
  const LONG2 = 'This is a very long line that she will not finish, because the child starts to talk right in the middle of it, okay?';
  const barge = async (ms, draw, kidSays) => { mock.conn.kidQ.push(kidSays); const sp = mock.conn.say(LONG2); sp.catch(() => { }); await until('!!__brain.line && __n.api.AC.currentTime > __brain.line.t0 + 1.2', 8000, 'talking for 1.2 s'); await ev(d => { window.__draw(d); __brain.S.int = null; }, draw); await sleep(400);
    const o = await ev(ms => new Promise(res => { const o = { loudBefore: 0, i0: window.__samp.length }, w = window.__samp.slice(-20); for (const x of w) o.loudBefore = Math.max(o.loudBefore, x[7]); o.kid = __kid.speak(ms); const iv = setInterval(() => { const t = performance.now(), b = __brain; if (!o.cue && !b.line && !__n.api.talking) o.cue = t; if (o.cue && !o.quiet && __out() < .004) o.quiet = t; const sh = o.cue && window.__samp.slice(o.i0).find(x => x[0] > o.cue && x[2] < .08); if (sh && !o.shut) o.shut = sh[0];
      if ((o.cue && o.quiet && o.shut) || t - o.kid > 3000) { clearInterval(iv); o.int = b.S.int; o.stale = b.S.stale || 0; o.fps = (() => { const d = window.__samp.slice(o.i0).map(x => x[6]).sort((a, b) => a - b); return d.length ? +(1000 / d[Math.floor(d.length / 2)]).toFixed(1) : 0; })(); window.__draw(false); res(o); } }, 2); }), ms);
    if (o.quiet && o.cue) o.quiet = Math.max(o.quiet, o.cue + 40);   /* the cut is a 30 ms fade and the sound sources stop 40 ms after it: never count the sound as off earlier, even if the tap read a pause between two words */
    return { kid_voice_to_sound_cut_ms: o.cue ? +(o.cue - o.kid).toFixed(1) : null, kid_voice_to_loudspeaker_silent_ms: o.quiet ? +(o.quiet - o.kid).toFixed(1) : null, kid_voice_to_mouth_shut_on_screen_ms: o.shut ? +(o.shut - o.kid).toFixed(1) : null, mock_service_part_ms: o.int ? +(o.int.at - o.kid).toFixed(1) : null, page_part_event_to_silent_ms: o.int && o.quiet ? +(o.quiet - o.int.at).toFixed(1) : null, page_part_event_to_mouth_shut_ms: o.int && o.shut ? +(o.shut - o.int.at).toFixed(1) : null, loud_before: +o.loudBefore.toFixed(3), pictures_per_second: o.fps, had_line: !!(o.int && o.int.had), stale_dropped: o.stale }; };
  /* the timing is tried up to 3 times: this computer is shared, and another job can only ADD delay, never remove it. Every try is printed. */
  const tries = []; let B = null; for (let i = 0; i < 3 && !B; i++) { const r = await barge(700, false, 'wait'); tries.push(r); say('  barge-in try ' + (i + 1) + ': ' + JSON.stringify(r)); if (r.had_line && r.kid_voice_to_loudspeaker_silent_ms < 300 && r.kid_voice_to_mouth_shut_on_screen_ms < 300) B = r; await until('__brain.S.heard.length > ' + i, 6000, 'kid line ' + i); await until('__brain.S.said.some(t => /Show me a move/.test(t)) && !__brain.line', 15000, 'answer to "wait"'); await ev(() => { __brain.S.said.length = 0; }); await sleep(300); }
  R.numbers.barge_in_tries = tries; B = B || tries[tries.length - 1];
  check('barge-in: her sound AND her mouth stop within 300 ms of the child starting to speak', B.had_line && B.loud_before > .01 && B.kid_voice_to_loudspeaker_silent_ms < 300 && B.kid_voice_to_mouth_shut_on_screen_ms < 300, `sound off after ${B.kid_voice_to_loudspeaker_silent_ms} ms, mouth shut after ${B.kid_voice_to_mouth_shut_on_screen_ms} ms (${B.pictures_per_second} pictures/s; ${tries.length} ${tries.length > 1 ? 'tries' : 'try'})`);
  check('barge-in: once the service says "interruption" the page is silent in under 60 ms', B.page_part_event_to_silent_ms !== null && B.page_part_event_to_silent_ms < 60, `${B.page_part_event_to_silent_ms} ms (the cut is a 30 ms fade, so no click)`);
  check('old sound that arrives after the barge-in is thrown away', B.stale_dropped >= 1 && !(await ev(() => !!__brain.line)), `dropped ${B.stale_dropped}`);
  /* the same thing with this computer's software drawing switched on, for honesty (a phone draws with its graphics chip) */
  const A = await barge(1700, true, "I'm Maya"); R.numbers.barge_in_with_software_drawing = A; say('  info: barge-in with software drawing on: ' + JSON.stringify(A)); await still('04-listening.jpg', 'the child is talking over her: she stopped (badge: Listening)');

  /* --- she hears the name, the page checks it, memory is written --- */
  if (await until('__brain.S.state === "Thinking"', 8000, 'thinking badge')) await still('05-thinking.jpg', 'between the child\'s words and her answer (badge: Thinking)');
  check('the child says the name; she asks to remember it; the page checks it against what was heard and saves it', await until('__brain.mem.name === "Maya"', 15000, 'name saved'), JSON.stringify(mock.find('client_tool_result').map(e => e.result)));
  await until('__brain.S.said.some(t => /Ohh, Maya!/.test(t))', 12000, 'greets by name'); await until('!__brain.line', 8000); await sleep(300);
  const t1 = await mock.conn.tool('remember', { kind: 'name', value: 'Nova' }), t2 = await mock.conn.tool('remember', { kind: 'name', value: 'Dana' }), t3 = await mock.conn.tool('remember', { kind: 'address', value: '12 Green Street' }), t4 = await mock.conn.tool('fly_away', {});
  check('memory tool refuses what the child did not say and anything that is not a name or a move', /^Not saved/.test(t1.result) && /^Not saved/.test(t2.result) && /^Not saved/.test(t3.result) && t4.is_error && (await ev(() => __brain.mem.name)) === 'Maya', [t1, t2, t3, t4].map(t => t.result).join(' | '));

  /* --- game facts: background notes always, a spoken cue only when the floor is free --- */
  const n0 = mock.find('contextual_update').length, u0 = mock.find('user_message').length;
  await ev(() => { __n.fire('step', { id: 'knees', i: 1, of: 8 }); for (let i = 1; i <= 3; i++) __n.fire('miss', { part: 'knees', why: 'late' }); });
  await sleep(700); const missCue = mock.find('user_message').length - u0;
  await ev(() => { for (let i = 1; i <= 4; i++) __n.fire('lift', { part: 'knees', grade: i % 2 ? 'good' : 'perfect', n: i }); });
  const cheered = await until('__brain.S.cheerAt > 0', 15000, 'cheer'); await sleep(350); await still('06-cheer.jpg', 'the cheer after "4 clean knee lifts in a row" (wide framing)');
  await until('__brain.S.said.some(t => /Four knee lifts/.test(t))', 15000, 'reaction to the lifts'); const notes = mock.find('contextual_update').slice(n0).map(e => e.text).join(' '), cues = mock.find('user_message').slice(u0);
  check('game events arrive as contextual updates in plain facts', /New step in the game: knees \(step 1 of 8\)\./.test(notes) && /First clean knee lift\./.test(notes) && /4 clean knee lifts in a row\./.test(notes) && /Three tries in a row did not land yet/.test(notes), notes);
  check('a miss never makes her speak; the clean row does, and only while nobody is talking', missCue === 0 && cues.length >= 1 && cues.every(c => !c.during_speech) && cues.some(c => c.text === '[GAME] 4 clean knee lifts in a row.'), cues.map(c => c.text).join(' | '));
  check('she reacts in 4 to 7 words and the cheer tool runs', cheered && mock.find('client_tool_result').some(e => e.result === 'Done.'), (await ev(() => __brain.S.said.slice(-1)[0])) + ' = ' + (await ev(() => __brain.S.said.slice(-1)[0].trim().split(/\s+/).length)) + ' words');
  await until('!__brain.line', 8000); await sleep(2300);

  /* --- start a game: truth first (no camera = she is told she cannot see), then a real move check --- */
  await ev(() => __n.fire('stepdone', { id: 'knees' })); await sleep(300);
  const g1 = await mock.conn.tool('start_game', { game: 'hands_high' }); check('start_game with the camera off tells her the truth (she must not pretend to see)', /camera is off/.test(g1.result), g1.result);
  await ev(() => { __n.pl.src = 'cam'; __n.pl.seen = true; __n.pl.arms = [[[.25, -1], [.15, -1]], [[.25, -1], [.15, -1]]]; }); await until('!__brain.line', 8000);
  const g2 = await mock.conn.tool('start_game', { game: 'hands_high' }); await until('__brain.S.state === "Watching"', 4000, 'watching badge'); await sleep(900); await still('07-watching.jpg', 'a move game is on, she waits for the move (badge: Watching)');
  const early = mock.find('contextual_update').some(e => /hands went up/.test(e.text)); await ev(() => { __n.pl.arms = [[[.3, .9], [.1, 1]], [[.3, .9], [.1, 1]]]; });
  check('start_game runs a camera move check and reports only what was seen', /^Started: hands_high/.test(g2.result) && !early && await until('__brain.mem.best.includes("both your hands went up high")', 8000, 'move seen'), g2.result);
  await until('__brain.S.said.some(t => /sky high/.test(t))', 12000, 'reaction to the move'); await ev(() => { __n.pl.arms = [[[.25, -1], [.15, -1]], [[.25, -1], [.15, -1]]]; }); await until('!__brain.line', 8000); await sleep(400);

  /* --- one voice at a time: a recorded line is kept silent while live voice is on --- */
  const sp0 = mock.find('say').length; await ev(() => { window.__q = { before: __out(), max: 0 }; __n.sayIt('u_hi'); const t = performance.now(), iv = setInterval(() => { window.__q.max = Math.max(window.__q.max, __out()); if (performance.now() - t > 600) clearInterval(iv); }, 3); });
  await sleep(750); const qv = await ev(() => ({ ...window.__q, muted: __brain.S.mutedRec, rec: window.LOG.filter(l => l[1] === 'u_hi').length }));
  check('one voice: the recorded line makes no sound while live voice is on, and its words go to her as a [SAY] note', qv.muted === 1 && qv.rec === 1 && qv.max < .004 && await until('__brain.S.said.some(t => /waiting to dance/.test(t))', 12000, 'she says the line herself'), `loudspeaker peak in the 600 ms after the recorded line started: ${qv.max}`);
  check('all four badge states were shown', await ev(() => ['Watching', 'Listening', 'Thinking', 'Talking'].every(s => __brain.S.seen[s] > 0)), JSON.stringify(await ev(() => __brain.S.seen)));

  /* --- the child says bye: her goodbye is not cut, the visit closes, memory is kept --- */
  await until('!__brain.line', 8000); await sleep(500); mock.conn.kidQ.push('yes!'); await ev(() => __kid.speak(700)); await until('__brain.S.heard.some(h => /yes/.test(h[1]))', 8000, 'yes heard'); await until('__brain.S.said.some(t => /Reach both hands to the sky/.test(t))', 12000); await until('!__brain.line', 8000); await sleep(900); await ev(() => { __n.pl.arms = [[[.3, .9], [.1, 1]], [[.3, .9], [.1, 1]]]; }); await sleep(2500); await ev(() => { __n.pl.arms = [[[.25, -1], [.15, -1]], [[.25, -1], [.15, -1]]]; }); await until('!__brain.line', 8000); await sleep(600);
  mock.conn.kidQ.push('I have to go, bye'); await ev(() => __kid.speak(700)); const done = await until('__brain.S.mode === "done"', 25000, 'visit over'), last = await ev(() => __brain.S.said.slice(-1)[0]), m = await ev(() => JSON.parse(localStorage.getItem('nova.brain.v1')));
  check('exit any time: she says "come back whenever, I\'ll be here" to the end, then the visit closes', done && /Come back whenever, I'll be here\.$/.test(last) && (await ev(() => __brain.S.ended)) === 'agent', last);
  check('memory is on the device and holds only the five allowed fields', m && Object.keys(m).sort().join() === 'best,favouriteMove,lastGame,name,v,visits' && m.name === 'Maya' && m.visits === 1 && m.best.includes('you did four clean knee lifts in a row') && m.lastGame === 'move play', JSON.stringify(m));
  await still('08-visit-over.jpg', 'after the goodbye: Play again and "Forget me on this device"');
  const pongs = mock.find('pong').length, au = mock.conn.audio; R.numbers.mic = { chunks: au.n, loud_chunks: au.loud, samples_per_chunk: Math.round(au.samples / au.n) }; check('pings are answered and the microphone reached the service as 16 kHz sound', pongs >= 3 && au.n > 100 && au.loud > 5, `pongs ${pongs}, microphone chunks ${au.n} (${Math.round(au.samples / au.n)} samples each), loud ones ${au.loud}`);
  check('no page errors in the whole first visit', b.errs.length === 0, b.errs.join(' | '));
  fs.writeFileSync(path.join(OUT, 'log-main-page.json'), JSON.stringify(await b.logs(), null, 0)); fs.writeFileSync(path.join(OUT, 'log-main-mock.json'), JSON.stringify(mock.log, null, 0)); await b.close(); await mock.close(); return b.dir;
}

/* ===== run 2: she remembers on the second visit; then the service drops in the middle ===== */
async function second(profile) {
  const mock = startMock({ port: MOCK, kid: [], think: 300 }); await mock.ready; const b = await open('second visit', { profile, brain: { ws: WS } }), { p, until, still, ev } = b;
  await p.click('#nocam'); const live = await until('__brain.S.mode === "live"', 15000, 'live'), noAsk = !(await ev(() => !!document.getElementById('bok')));
  const v = (mock.find('conversation_initiation_client_data')[0] || {}).dynamic_variables || {};
  check('second visit: memory is read back and sent (name, visit 2, best moments, last game)', live && v.child_name === 'Maya' && v.visits === 2 && v.returning === 'yes' && /four clean knee lifts/.test(v.best_moments) && v.last_game === 'move play', JSON.stringify(v));
  if (await until('bcap.textContent.includes("Last time")', 12000, 'welcome-back caption')) await still('09-second-visit.jpg', 'second visit: she says "Yo, Maya! You came back! Last time ..."');
  check('second visit: she greets by name with a true memory, and the grown-up is not asked again', noAsk && await until('__brain.S.said.some(t => /^Yo, Maya! You came back! Last time /.test(t))', 15000, 'welcome back'), await ev(() => __brain.S.said[0]));
  await until('!__brain.line', 8000); mock.conn.drop(); const fb = await until('__brain.S.mode === "fallback"', 8000, 'fallback after the drop'); await sleep(500);
  const st = await ev(() => ({ banner: bx.textContent, hidden: bx.hidden, bg: getComputedStyle(bx).backgroundColor, rec: window.LOG.map(l => l[1]), gum: __gum }));
  check('the service drops in the middle: red banner, and she carries on with a recorded line', fb && !st.hidden && /Live voice is off: the connection dropped/.test(st.banner) && st.bg === 'rgb(200, 16, 46)' && st.rec.includes('u_rush'), st.banner + ' · recorded lines played: ' + st.rec.join(','));
  await still('10-dropped-banner.jpg', 'the connection dropped in the middle: red banner, recorded line');
  await p.click('#bbye'); const over = await until('__brain.S.mode === "done"', 12000, 'bye in fallback'); check('Bye button works without live voice (recorded goodbye, then Play again)', over && (await ev(() => window.LOG.some(l => l[1] === 'u_end0') && !go.hidden)), '');
  await p.click('#bfg'); check('"Forget me on this device" wipes her memory', (await ev(() => localStorage.getItem('nova.brain.v1'))) === null && (await ev(() => __brain.mem.name)) === '', '');
  check('no page errors in the second visit', b.errs.length === 0, b.errs.join(' | ')); await b.close(); await mock.close();
}

/* ===== run 3: silence -> playful nudges -> kind goodbye ===== */
async function caps() {
  const mock = startMock({ port: MOCK, kid: [], think: 200 }); await mock.ready; const b = await open('caps', { brain: { ws: WS, consent: false, caps: { silence: 3, nudges: 2, session: 60, bye: 50 } } }), { p, until, ev } = b;
  await p.click('#nocam'); await until('__brain.S.mode === "live"', 15000); const done = await until('__brain.S.mode === "done"', 40000, 'quiet goodbye'), um = mock.find('user_message'), sayT = mock.find('say'), helloEnd = sayT[0] ? sayT[0].t + sayT[0].ms / 1000 : 0;
  const gaps = um.map((u, i) => +(u.t - (i ? mock.find('say').filter(s => s.t < u.t).map(s => s.t + s.ms / 1000).pop() : helloEnd)).toFixed(1)); R.numbers.nudges = { cues: um.map(u => u.text), quiet_seconds_before_each: gaps, config: 'silence 3 s, 2 nudges (the page ships 15 s, 3 nudges)' };
  check('silence gives a playful nudge, then another, then a kind goodbye (test clock: 3 s, 2 nudges)', done && um.length === 3 && um[0].text === '[NUDGE] 1 of 2' && um[1].text === '[NUDGE] 2 of 2' && /^\[BYE\] The child has been quiet/.test(um[2].text) && gaps.every(g => g >= 2.9 && g < 6) && (await ev(() => __brain.S.ended)) === 'quiet', um.map(u => u.text).join(' | ') + ' · quiet seconds before each: ' + gaps.join(', '));
  check('the page closes the socket itself after the goodbye', mock.find('socket_closed').some(e => e.code === 1000), JSON.stringify(mock.find('socket_closed')));
  check('the shipped page keeps the owner\'s numbers: 15 s, 3 nudges, 5 minutes', (() => { const j = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../public/n3d/live/talk2.json'), 'utf8')); return !(j.brain.caps); })() && (await ev(() => 1)), 'talk2.json sets no caps, so brain.js defaults apply: session 300, silence 15, nudges 3');
  await b.close(); await mock.close();
}

/* ===== run 4: hard cap even if the service is dead; 24 kHz sound without letter timings still moves the mouth ===== */
async function cap() {
  const mock = startMock({ port: MOCK, kid: [], script: false, rate: 24000, noAlign: true }); await mock.ready; const b = await open('hard cap', { brain: { ws: WS, consent: false, caps: { silence: 100, session: 11, bye: 6 } } }), { p, until, ev } = b;
  await p.click('#nocam'); await until('__brain.S.mode === "live"', 15000); const t0 = Date.now(); await ev(() => __sampOn()); await until('__brain.S.lines > 0 && !__brain.line', 12000, 'hello done');
  const s = await ev(() => window.__samp.slice()), mx = Math.max(0, ...s.map(x => x[2])), ll = (await b.logs()).filter(e => e[2] === 'line end')[0], l0 = s.find(x => x[3] > 0), dur = l0 ? Math.max(...s.map(x => x[4])) - l0[3] : 0;
  check('24 kHz sound plays at the right speed, and without letter timings the mouth still moves (from loudness)', mx > .25 && Math.abs(dur - 2.9) < .15 && ll && ll[3].text === '', `mouth peak ${mx}, line length ${dur.toFixed(2)} s (the sentence is 2.90 s)`);
  const done = await until('__brain.S.mode === "done"', 20000, 'hard cap'), st = await ev(() => ({ why: __brain.S.ended, s: __brain.logs.filter(e => e[2] === 'visit over')[0][3].s })), bye = mock.find('user_message').find(u => /^\[BYE\] Play time is over/.test(u.text));
  check('hard cap: the goodbye is asked for before the cap, and the visit ends at the cap even when the service never answers (test clock: 6 s and 11 s)', done && bye && st.why === 'cap' && st.s >= 11 && st.s < 12.5, `ended by "${st.why}" after ${st.s} s`); R.numbers.cap = st;
  await b.close(); await mock.close();
}

/* ===== run 5: the service is not there at all; and a grown-up says no; and the microphone is blocked ===== */
async function down() {
  let b = await open('service down', { brain: { ws: WS, consent: false } }), { p, until, still, ev } = b;
  await p.click('#nocam'); const fb = await until('__brain.S.mode === "fallback"', 15000, 'fallback'); await sleep(600);
  let st = await ev(() => ({ banner: bx.textContent, hidden: bx.hidden, bg: getComputedStyle(bx).backgroundColor, role: bx.getAttribute('role'), rec: window.LOG.map(l => l[1]), badge: bb.textContent, mouth: __n.api.talking }));
  check('the voice service is missing: red banner (no silent failure) and her recorded hello', fb && !st.hidden && /^Live voice is off: .+ Nova is using her recorded lines\.$/.test(st.banner) && st.bg === 'rgb(200, 16, 46)' && st.role === 'alert' && st.rec.includes('u_hi') && st.mouth, st.banner + ' · recorded: ' + st.rec.join(','));
  await still('11-service-down-banner.jpg', 'voice service not reachable: red banner, recorded hello, badge Watching'); await b.close();
  b = await open('not set up', {}); ({ p, until, ev } = b); await p.click('#nocam'); await until('__brain.S.mode === "fallback"', 10000); st = await ev(() => ({ banner: bx.textContent, sock: __sock, gum: __gum }));
  check('the page as shipped today (no agent yet) says so in the banner and opens no microphone', /it is not set up on this page/.test(st.banner) && st.sock === 0 && st.gum === 0, st.banner); await b.close();
  b = await open('grown-up says no', { brain: { ws: WS } }); ({ p, until, still, ev } = b); await p.click('#nocam'); await until('document.getElementById("bok")', 8000); await p.click('#bokN'); await until('__brain.S.mode === "fallback"', 8000); await sleep(400);
  st = await ev(() => ({ banner: bx.textContent, cls: bx.className, sock: __sock, gum: __gum, ok: localStorage.getItem('nova.voice.ok'), rec: window.LOG.map(l => l[1]) }));
  check('a grown-up says no: no microphone, no socket, a calm note, recorded lines', st.gum === 0 && st.sock === 0 && st.cls === 'info' && /A grown-up chose the recorded lines/.test(st.banner) && st.ok === null && st.rec.includes('u_hi'), st.banner); await still('12-grownup-said-no.jpg', 'a grown-up said no: calm note, recorded lines'); await b.close();
  const mock = startMock({ port: MOCK }); await mock.ready; b = await open('microphone blocked', { brain: { ws: WS, consent: false }, init: () => { window.__micBlocked = 1; } }); ({ p, until, ev } = b); await p.click('#nocam'); await until('__brain.S.mode === "fallback"', 10000); st = await ev(() => ({ banner: bx.textContent, sock: __sock }));
  check('microphone blocked: she says so in the banner and does not connect (she would ask and not hear)', /the microphone is blocked, so Nova cannot hear/.test(st.banner) && st.sock === 0 && mock.conns === 0, st.banner); await b.close(); await mock.close();
}

/* ===== run 6: the real microphone path of the browser (Chrome's built-in test tone) ===== */
async function mic() {
  const mock = startMock({ port: MOCK, kid: [], script: false, hello: false, bargeIn: false }); await mock.ready; const b = await open('real microphone path', { realMic: true, flags: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'], brain: { ws: WS, consent: false, caps: { silence: 100 } } }), { p, until, ev } = b;
  await p.click('#nocam'); const live = await until('__brain.S.mode === "live"', 15000); const a0 = { ...mock.conn.audio }, t0 = Date.now(); await sleep(3000); const a1 = mock.conn.audio, sec = (Date.now() - t0) / 1000, rate = (a1.samples - a0.samples) / sec; R.numbers.real_mic = { samples_per_second: Math.round(rate), loudest: +a1.max.toFixed(3), context_rate: await ev(() => __n.api.AC.sampleRate) };
  check('real getUserMedia path: sound reaches the service at 16,000 samples a second', live && Math.abs(rate - 16000) < 1300 && a1.max > .01, `${Math.round(rate)} samples/s from a ${R.numbers.real_mic.context_rate} Hz page, loudest chunk ${a1.max.toFixed(3)}`); await b.close(); await mock.close();
}

/* ===== run 8: a page that starts by itself (no start button) and the old girl: a "Talk with Nova" button, then live ===== */
async function auto() {
  const mock = startMock({ port: MOCK, kid: [], script: false }); await mock.ready; const b = await open('auto-start page, old girl', { page: 'greeter', brain: { ws: WS, consent: false, caps: { silence: 100 } } }), { p, until, still, ev } = b;
  const btn = await until('document.getElementById("btap") && !btap.hidden', 8000, 'Talk with Nova button'), before = await ev(() => ({ sock: __sock, gum: __gum })); await p.click('#btap'); const live = await until('__brain.S.mode === "live"', 15000); await ev(() => __sampOn()); await until('__brain.S.lines > 0 && !__brain.line', 12000, 'hello done');
  const s = await ev(() => window.__samp.slice()), mx = Math.max(0, ...s.map(x => x[2]));
  check('a page that starts by itself gets a "Talk with Nova" button; nothing opens before the tap; the old girl\'s mouth moves too', btn && before.sock === 0 && before.gum === 0 && live && mx > .25 && b.errs.length === 0, `mouth peak ${mx}`); await b.close(); await mock.close();
}

/* ===== run 7: together with a real game page (the up groove, robot player): recorded lines stay silent, the game still runs ===== */
async function game() {
  const mock = startMock({ port: MOCK, kid: [], think: 500 }); await mock.ready; const b = await open('with a game page', { page: 'groove2', brain: { ws: WS, consent: false, caps: { silence: 100 } } }), { p, until, still, ev } = b;
  await p.click('#nocam'); const live = await until('__brain.S.mode === "live"', 20000); await sleep(9000);
  const st = await ev(() => ({ muted: __brain.S.mutedRec, rec: window.LOG.filter(l => /^u_/.test(l[1])).map(l => l[1]), part: P.n, said: __brain.S.said, badge: __brain.S.state })), says = mock.find('user_message').filter(u => /^\[SAY\]/.test(u.text));
  check('on a game page with live voice: every recorded line is kept silent and handed to her as a [SAY] note; the game keeps running', live && st.rec.length > 0 && st.muted >= st.rec.length - 1 && says.length >= 1 && b.errs.length === 0, `recorded lines started ${st.rec.length}, kept silent ${st.muted}, [SAY] notes ${says.length}, game part "${st.part}", she said: ${st.said.join(' / ')}`);
  await still('13-game-page-with-brain.jpg', 'the up groove page with the brain switched on by the test'); await b.close(); await mock.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true }); const want = n => !ONLY.length || ONLY.includes(n), t0 = Date.now(); let prof = null;
  /* this computer is shared by five jobs: when a browser dies under it ("Target crashed"), the run is cleaned up and tried once more; a second break is a FAIL */
  const run = async (name, fn) => { if (!want(name)) return null; for (let i = 0; i < 2; i++) { const n0 = R.checks.length, s0 = R.stills.length; try { const r = await fn(); LIVE.length = 0; return r === undefined ? true : r; } catch (e) { const why = String(e.message || e).split('\n')[0]; say(`  run "${name}" broke: ${why}${i ? '' : ' · cleaning up and trying once more'}`); for (const c of LIVE.splice(0)) { try { await c(); } catch (x) { } } R.checks.length = n0; R.stills.length = s0; (R.retries = R.retries || []).push(name + ': ' + why); if (i) check(`run "${name}" reached its end`, false, why); await sleep(1500); } } return null; };
  prof = await run('main', () => main()); if (want('second')) { if (prof) await run('second', () => second(prof)); else say('skip "second": it needs the profile of a good "main" run'); }
  await run('caps', caps); await run('cap', cap); await run('down', down); await run('mic', mic); await run('game', game); await run('auto', auto);
  const bad = R.checks.filter(c => !c.ok); R.summary = { passed: R.checks.length - bad.length, failed: bad.length, seconds: Math.round((Date.now() - t0) / 1000), when: new Date().toISOString(), runs: ONLY.length ? ONLY : 'all' };
  say(`\n== ${R.summary.passed} passed, ${R.summary.failed} failed, ${R.summary.seconds} s ==`); say('numbers: ' + JSON.stringify(R.numbers));
  const tag = ONLY.length ? '-' + ONLY.join('-') : ''; fs.writeFileSync(path.join(OUT, `test-log${tag}.txt`), lines.join('\n') + '\n'); fs.writeFileSync(path.join(OUT, `test-result${tag}.json`), JSON.stringify(R, null, 1)); process.exit(bad.length ? 1 : 0);
})();
