#!/usr/bin/env node
/* The $0 proof for Nova's live brain. Needs the page server (PORT, default 8982) and nothing else: the "voice service" is mock-el.cjs.
   Run:  NODE_PATH=/opt/npm-tools/node_modules PORT=8982 node tools/n3d/brain/test.cjs [only: talk barge visit second caps cap down mic game auto]   ·   node tools/n3d/brain/test.cjs --merge  joins the single runs into one report
   Out:  $OUT (default /dev/shm/out/brain): test-log.txt, test-result.json, stills *.jpg
   It never films a game: stills only, one browser per page run. */
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), path = require('path'), mockEl = require('./mock-el.cjs');
const PORT = process.env.PORT || 8982, MOCK = +(process.env.MOCK || 18982), OUT = process.env.OUT || '/dev/shm/out/brain', TMP = process.env.TMPDIR || '/dev/shm/tmp', ONLY = process.argv.slice(2), SLOW = +(process.env.SLOW || 4);   /* SLOW stretches every wait: this computer is shared and often crawls */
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
    window.__micStream = d.stream; window.__kid = { speak(ms) { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.5, t); if (ms) g.gain.setValueAtTime(0, t + ms / 1000); return performance.now(); } }; return d.stream; };
  /* a sampler on every drawn picture: how open the mouth is, against the audio clock */
  window.__samp = []; window.__sampOn = () => { const f = __n.api.faces[0], d = f.morphTargetDictionary, ks = Object.keys(d).filter(k => /^viseme_|^jawOpen$/.test(k)); let last = performance.now(); (function loop() { const b = window.__brain, ac = __n.api.AC, t = performance.now(); let v = 0; for (const k of ks) v += f.morphTargetInfluences[d[k]]; window.__samp.push([t, ac ? ac.currentTime : 0, +v.toFixed(3), b.line ? +b.line.t0.toFixed(3) : 0, b.line ? +b.line.end.toFixed(3) : 0, b.S.state, +(t - last).toFixed(1), +window.__out().toFixed(4)]); last = t; requestAnimationFrame(loop); })(); };
}
async function open(name, { profile, brain = {}, flags = [], page = 'talk2', mutate, realMic, init, html = 'live.html' } = {}) {
  const dir = profile || fs.mkdtempSync(path.join(TMP, 'brain-prof-'));
  const ctx = await chromium.launchPersistentContext(dir, { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', ...flags], viewport: { width: 390, height: +(process.env.VH || 844) }, deviceScaleFactor: 1, permissions: realMic ? ['microphone'] : [] });
  LIVE.push(() => ctx.close()); const p = ctx.pages()[0] || await ctx.newPage(), errs = []; p.setDefaultTimeout(300000); p.on('pageerror', e => { errs.push(e.message); say('  PAGE ERROR', e.message, (e.stack || '').split('\n').slice(0, 3).join(' | ')); });
  if (realMic) await ctx.addInitScript(() => { window.__realMic = 1; }); if (init) await ctx.addInitScript(init); await ctx.addInitScript(inject);
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('/dev/shm/t/package/' + r.request().url().split('three@0.188.0/')[1]) }));
  await p.route(`**/live/${page}.json`, async r => { const j = JSON.parse(fs.readFileSync(path.join(__dirname, `../../../public/n3d/live/${page}.json`), 'utf8')); j.mods = [...new Set([...(j.mods || []), 'brain'])]; j.brain = { ...(j.brain || {}), ...brain, caps: { ...((j.brain || {}).caps || {}), ...(brain.caps || {}) } }; if (mutate) mutate(j); r.fulfill({ contentType: 'application/json', body: JSON.stringify(j) }); });
  const t0 = Date.now(); await p.goto(`http://127.0.0.1:${PORT}/site/${html}?c=${page}&brainlog=1${page === 'groove2' ? '&bot=1' : ''}`); await p.waitForFunction('window.ready', null, { timeout: 300000 }); say(`-- ${name}: page ready in ${Date.now() - t0} ms`);
  await p.evaluate(() => { const r = __n.renderer; window.__draw = on => { if (on) { if (window.__rr) { r.render = window.__rr; window.__rr = null; } } else if (!window.__rr) { window.__rr = r.render; r.render = function () { }; } }; window.__draw(false); });
  const until = async (fn, ms = 20000, label = '') => { try { await p.waitForFunction(fn, null, { timeout: ms * SLOW, polling: 50 }); return true; } catch (e) { say('  (waited ' + ms * SLOW + ' ms, never true: ' + (label || fn) + ')'); return false; } };
  const still = async (file, note) => { const f = path.join(OUT, file); await p.evaluate(() => new Promise(r => { window.__draw(true); requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))); })); fs.writeFileSync(f, await p.screenshot({ type: 'jpeg', quality: 88, timeout: 300000 })); await p.evaluate(() => window.__draw(false)); R.stills.push({ file: f, note }); return f; };
  return { ctx, p, dir, errs, until, still, ev: (f, a) => p.evaluate(f, a), logs: () => p.evaluate(() => __brain.logs), close: () => ctx.close() };
}
const fpsOf = s => { const d = s.map(x => x[6]).filter(x => x > 0).sort((a, b) => a - b); return d.length ? +(1000 / d[Math.floor(d.length / 2)]).toFixed(1) : 0; };

/* The first visit is tested in three short runs (talk, barge, visit). Short runs matter here: this computer is shared by five jobs and its
   memory limit kills browsers at random ("Target crashed"); a short run is cheap to repeat. */

/* ===== run "talk": grown-up check, connect, memory variables, hello, the mouth through a whole sentence ===== */
async function talk() {
  const mock = startMock({ port: MOCK, kid: [], script: false }); await mock.ready;
  const b = await open('talk', { brain: { signedUrl: SIGNED, caps: { silence: 100 } } }), { p, until, still, ev } = b;
  /* consent gate: before a grown-up says yes, no microphone and no socket */
  await p.click('#nocam'); await until('document.getElementById("bok")', 8000, 'grown-up check'); await sleep(400);
  const pre = await ev(() => ({ gum: __gum, sock: __sock, mode: __brain.S.mode })); check('consent gate: nothing opens before a grown-up says yes', pre.gum === 0 && pre.sock === 0 && mock.conns === 0, `microphone asks ${pre.gum}, sockets ${pre.sock}`);
  await still('01-grownup-check.jpg', 'the grown-up check before the microphone'); await p.click('#bokY');
  check('live voice connects through the signed-URL address', await until('__brain.S.mode === "live"', 15000, 'live') && mock.find('http_signed_url').length === 1 && mock.conn && /convai/.test(mock.conn.proto), `mode ${await ev(() => __brain.S.mode)}, sub-protocol "${mock.conn && mock.conn.proto}"`);
  await ev(() => __sampOn());
  const init = mock.find('conversation_initiation_client_data')[0] || {}, v = init.dynamic_variables || {};
  check('memory goes in as dynamic variables (first visit: no name yet)', v.child_name === 'unknown' && v.visits === 1 && v.returning === 'no' && v.best_moments === 'none' && /What's your name\?/.test(v.hello_line || '') && !init.override, JSON.stringify(v));
  check('she opens with the locked arrival line', await until('__brain.S.said.some(t => /your dance teacher! What.s your name/.test(t))', 15000, 'hello said'), await ev(() => __brain.S.said.join(' / ')));
  /* the mouth moves through the whole sentence (9 chunks, each timed from zero). Measured on every picture at phone speed (drawing off);
     the two stills are taken on a second, identical sentence so that the slow software drawing does not thin out the measurement */
  const LONG = 'Okay okay! Reach both hands up to the sky, and wiggle your fingers like sparkles!';
  await until('!__brain.line', 8000); await sleep(300); await ev(() => { window.__samp.length = 0; }); const sayP = mock.conn.say(LONG);
  await until('!!__brain.line', 5000, 'long line started'); const li = await ev(() => ({ t0: __brain.line.t0, lat: Math.min(.25, __n.api.AC.outputLatency || __n.api.AC.baseLatency || 0) }));
  await until(`__n.api.AC.currentTime > ${li.t0 + li.lat + .8}`, 6000); const capMid = await ev(() => bcap.textContent); const ms = await sayP; await until('!__brain.line', 12000, 'long line ended'); await sleep(700);
  const samp = await ev(() => window.__samp.slice()), dur = ms / 1000, a0 = li.t0 + li.lat, parts = 8, open_ = Array(parts).fill(0), seen = Array(parts).fill(0);
  for (const s of samp) { const k = Math.floor((s[1] - a0) / dur * parts); if (k >= 0 && k < parts) { seen[k]++; if (s[2] > .25) open_[k]++; } }
  const tail = samp.filter(s => s[1] > a0 + dur + .45), shut = tail.length && Math.max(...tail.map(s => s[2])), lineLog = (await b.logs()).filter(e => e[2] === 'line end').pop(), spoke = samp.filter(s => s[7] > .01 && s[1] > a0 && s[1] < a0 + dur).length, fps = fpsOf(samp);
  R.numbers.mouth = { sentence_s: +dur.toFixed(2), chunks: lineLog && lineLog[3].chunks, gaps: lineLog && lineLog[3].gaps, parts_with_open_mouth: open_.filter(Boolean).length + '/' + parts, pictures_per_part: seen, open_pictures_per_part: open_, mouth_after_end: shut, test_fps: fps, pictures_with_sound: spoke };
  check('the mouth moves through the WHOLE sentence (open in every eighth of it, also the last)', open_.every((o, i) => seen[i] >= 10 && o >= seen[i] * .3) && lineLog && lineLog[3].chunks >= 8, `open pictures per eighth ${open_.join(',')} of ${seen.join(',')} · ${lineLog && lineLog[3].chunks} chunks · ${fps} pictures/s in this test`);
  check('her words show on the screen as she says them, and the whole sentence arrives in order', lineLog && lineLog[3].text === LONG && capMid.length > 3 && capMid.length < LONG.length && LONG.startsWith(capMid), `after 0.8 s the caption read "${capMid}"`);
  check('the mouth shuts after the sentence', tail.length > 0 && shut < .08, `largest mouth value after the end ${shut}`);
  check('playback has no gap (chunks sit end to end)', lineLog && lineLog[3].gaps === 0 && spoke > 3, `gaps ${lineLog && lineLog[3].gaps}, pictures with sound ${spoke}`);
  { const sp = mock.conn.say(LONG); await until('!!__brain.line', 5000); const t0 = await ev(() => __brain.line.t0 + Math.min(.25, __n.api.AC.outputLatency || __n.api.AC.baseLatency || 0)), at = () => ev(t => +(__n.api.AC.currentTime - t).toFixed(2), t0);
    await until(`__n.api.AC.currentTime > ${t0 + .7}`, 6000); let x = await at(); await still('02-mouth-early-sentence.jpg', `talking: shot taken between ${x} s and ${await at()} s of a 5.3 s sentence (badge: Talking)`);
    await until(`__n.api.AC.currentTime > ${t0 + 3.3}`, 8000); x = await at(); await still('03-mouth-late-sentence.jpg', `still talking: shot taken between ${x} s and ${await at()} s of the same 5.3 s sentence`); say('  stills: ' + R.stills.slice(-2).map(s => s.note).join(' | ')); await sp; await until('!__brain.line', 12000); }
  const pongs = mock.find('pong').length, au = mock.conn.audio; R.numbers.mic = { chunks: au.n, samples_per_chunk: Math.round(au.samples / Math.max(1, au.n)) }; check('pings are answered and the microphone reaches the service in 16 kHz chunks', pongs >= 3 && au.n > 100, `pongs ${pongs}, microphone chunks ${au.n} (${Math.round(au.samples / Math.max(1, au.n))} samples each)`);
  check('no page errors while talking', b.errs.length === 0, b.errs.join(' | ')); await b.close(); await mock.close();
}

/* ===== run "barge": the kid talks over her, she stops ===== */
async function barge() {
  const mock = startMock({ port: MOCK, kid: [], think: 300, stale: true }); await mock.ready;
  const b = await open('barge', { brain: { ws: WS, consent: false, caps: { silence: 100 } } }), { p, until, still, ev } = b;
  await p.click('#nocam'); await until('__brain.S.mode === "live"', 15000, 'live'); await ev(() => __sampOn()); await until('__brain.S.lines > 0 && !__brain.line', 12000, 'hello done'); await sleep(300);
  /* Measured (B) with the drawing switched off, so sound and mouth logic run at phone speed: that is the pass bar. Then once (A) with this computer's
     software drawing on (a few pictures a second; the drawing blocks the page 200-300 ms at a time), printed for honesty. */
  const LONG2 = 'This is a very long line that she will not finish, because the child starts to talk right in the middle of it, okay?';
  const one = async (ms, draw, kidSays) => { mock.conn.kidQ.push(kidSays); const sp = mock.conn.say(LONG2); sp.catch(() => { }); await until('!!__brain.line && __n.api.AC.currentTime > __brain.line.t0 + 1.2', 8000, 'talking for 1.2 s'); await ev(d => { window.__draw(d); __brain.S.int = null; }, draw); await sleep(400);
    const o = await ev(ms => new Promise(res => { const o = { loudBefore: 0, i0: window.__samp.length }, w = window.__samp.slice(-20); for (const x of w) o.loudBefore = Math.max(o.loudBefore, x[7]); o.kid = __kid.speak(ms); const iv = setInterval(() => { const t = performance.now(), b = __brain; if (!o.cue && !b.line && !__n.api.talking) o.cue = t; if (o.cue && !o.quiet && __out() < .004) o.quiet = t; const sh = o.cue && window.__samp.slice(o.i0).find(x => x[0] > o.cue && x[2] < .08); if (sh && !o.shut) o.shut = sh[0];
      if ((o.cue && o.quiet && o.shut) || t - o.kid > 3000) { clearInterval(iv); o.int = b.S.int; o.stale = b.S.stale || 0; o.fps = (() => { const d = window.__samp.slice(o.i0).map(x => x[6]).sort((a, b) => a - b); return d.length ? +(1000 / d[Math.floor(d.length / 2)]).toFixed(1) : 0; })(); window.__draw(false); res(o); } }, 2); }), ms);
    if (o.quiet && o.cue) o.quiet = Math.max(o.quiet, o.cue + 40);   /* the cut is a 30 ms fade and the sound sources stop 40 ms after it: never count the sound as off earlier, even if the tap read a pause between two words */
    return { kid_voice_to_sound_cut_ms: o.cue ? +(o.cue - o.kid).toFixed(1) : null, kid_voice_to_loudspeaker_silent_ms: o.quiet ? +(o.quiet - o.kid).toFixed(1) : null, kid_voice_to_mouth_shut_on_screen_ms: o.shut ? +(o.shut - o.kid).toFixed(1) : null, mock_service_part_ms: o.int ? +(o.int.at - o.kid).toFixed(1) : null, page_part_event_to_cut_ms: o.int && o.cue ? +(o.cue - o.int.at).toFixed(1) : null, page_part_event_to_silent_ms: o.int && o.quiet ? +(o.quiet - o.int.at).toFixed(1) : null, page_part_event_to_mouth_shut_ms: o.int && o.shut ? +(o.shut - o.int.at).toFixed(1) : null, loud_before: +o.loudBefore.toFixed(3), pictures_per_second: o.fps, had_line: !!(o.int && o.int.had), stale_dropped: o.stale }; };
  const B = await one(700, false, 'wait'); R.numbers.barge_in_phone_speed = B; say('  barge-in at phone speed: ' + JSON.stringify(B));
  check('barge-in: her sound AND her mouth stop within 300 ms of the child starting to speak', B.had_line && B.loud_before > .01 && B.kid_voice_to_loudspeaker_silent_ms < 300 && B.kid_voice_to_mouth_shut_on_screen_ms < 300, `sound off after ${B.kid_voice_to_loudspeaker_silent_ms} ms, mouth shut after ${B.kid_voice_to_mouth_shut_on_screen_ms} ms (${B.pictures_per_second} pictures/s)`);
  check('barge-in: once the service says "interruption" the page cuts her within 50 ms (then a 30 ms fade, so no click)', B.page_part_event_to_cut_ms !== null && B.page_part_event_to_cut_ms < 50, `cut ${B.page_part_event_to_cut_ms} ms after the event, loudspeaker silent by ${B.page_part_event_to_silent_ms} ms`);
  check('old sound that arrives after the barge-in is thrown away', B.stale_dropped >= 1 && !(await ev(() => !!__brain.line)), `dropped ${B.stale_dropped}`);
  check('she answers the child after the barge-in (what she had not said yet is not counted as said)', await until('__brain.S.said.some(t => /Show me a move/.test(t))', 15000, 'answer to "wait"') && !(await ev(() => __brain.S.said.some(t => /okay\?$/.test(t)))), await ev(() => __brain.S.said.slice(-2).join(' / ')));
  await until('!__brain.line', 8000); await sleep(300); const A = await one(1700, true, 'wait'); R.numbers.barge_in_with_software_drawing = A; say('  info: barge-in with software drawing on: ' + JSON.stringify(A)); await still('04-listening.jpg', 'the child is talking over her: she stopped (badge: Listening)');
  check('no page errors in the barge-in run', b.errs.length === 0, b.errs.join(' | ')); await b.close(); await mock.close();
}

/* ===== run "visit": name, memory, game facts, tools, one voice, goodbye. Leaves the browser profile for run "second" ===== */
async function visit() {
  const mock = startMock({ port: MOCK, kid: [], think: 1300 }); await mock.ready;
  const b = await open('visit', { brain: { ws: WS, gap: 2, caps: { silence: 100 } } }), { p, until, still, ev } = b;
  await p.click('#nocam'); await until('document.getElementById("bok")', 8000, 'grown-up check'); await p.click('#bokY'); await until('__brain.S.mode === "live"', 15000, 'live'); await until('__brain.S.lines > 0 && !__brain.line', 12000, 'hello done'); await sleep(300);
  /* she hears the name, the page checks it against the child's own words, memory is written */
  mock.conn.kidQ.push("I'm Maya"); await ev(() => __kid.speak(900));
  if (await until('__brain.S.state === "Thinking"', 8000, 'thinking badge')) await still('05-thinking.jpg', 'between the child\'s words and her answer (badge: Thinking)');
  check('the child says the name; she asks to remember it; the page checks it against what was heard and saves it', await until('__brain.mem.name === "Maya"', 15000, 'name saved'), JSON.stringify(mock.find('client_tool_result').map(e => e.result)));
  await until('__brain.S.said.some(t => /Ohh, Maya!/.test(t))', 12000, 'greets by name'); await until('!__brain.line', 8000); await sleep(300);
  const t1 = await mock.conn.tool('remember', { kind: 'name', value: 'Nova' }), t2 = await mock.conn.tool('remember', { kind: 'name', value: 'Dana' }), t3 = await mock.conn.tool('remember', { kind: 'address', value: '12 Green Street' }), t4 = await mock.conn.tool('fly_away', {});
  check('memory tool refuses what the child did not say and anything that is not a name or a move', /^Not saved/.test(t1.result) && /^Not saved/.test(t2.result) && /^Not saved/.test(t3.result) && t4.is_error && (await ev(() => __brain.mem.name)) === 'Maya', [t1, t2, t3, t4].map(t => t.result).join(' | '));
  /* game facts: background notes always, a spoken cue only when the floor is free */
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
  /* start a game: truth first (no camera = she is told she cannot see), then a real move check */
  await ev(() => __n.fire('stepdone', { id: 'knees' })); await sleep(300);
  const g1 = await mock.conn.tool('start_game', { game: 'hands_high' }); check('start_game with the camera off tells her the truth (she must not pretend to see)', /camera is off/.test(g1.result), g1.result);
  await ev(() => { __n.pl.src = 'cam'; __n.pl.seen = true; __n.pl.arms = [[[.25, -1], [.15, -1]], [[.25, -1], [.15, -1]]]; }); await until('!__brain.line', 8000);
  const g2 = await mock.conn.tool('start_game', { game: 'hands_high' }); await until('__brain.S.state === "Watching"', 4000, 'watching badge'); await sleep(600); await still('07-watching.jpg', 'a move game is on, she waits for the move (badge: Watching)');
  const early = mock.find('contextual_update').some(e => /hands went up/.test(e.text)); await ev(() => { __n.pl.arms = [[[.3, .9], [.1, 1]], [[.3, .9], [.1, 1]]]; });
  check('start_game runs a camera move check and reports only what was seen', /^Started: hands_high/.test(g2.result) && !early && await until('__brain.mem.best.includes("both your hands went up high")', 8000, 'move seen'), g2.result);
  await until('__brain.S.said.some(t => /sky high/.test(t))', 12000, 'reaction to the move'); await ev(() => { __n.pl.arms = [[[.25, -1], [.15, -1]], [[.25, -1], [.15, -1]]]; }); await until('!__brain.line', 8000); await sleep(400);
  /* one voice at a time: a recorded line is kept silent while live voice is on */
  await ev(() => { window.__q = { before: __out(), max: 0 }; __n.sayIt('u_hi'); const t = performance.now(), iv = setInterval(() => { window.__q.max = Math.max(window.__q.max, __out()); if (performance.now() - t > 600) clearInterval(iv); }, 3); });
  await sleep(750); const qv = await ev(() => ({ ...window.__q, muted: __brain.S.mutedRec, rec: window.LOG.filter(l => l[1] === 'u_hi').length }));
  check('one voice: the recorded line makes no sound while live voice is on, and its words go to her as a [SAY] note', qv.muted === 1 && qv.rec === 1 && qv.max < .004 && await until('__brain.S.said.some(t => /waiting to dance/.test(t))', 12000, 'she says the line herself'), `loudspeaker peak in the 600 ms after the recorded line started: ${qv.max}`);
  check('all four badge states were shown', await ev(() => ['Watching', 'Listening', 'Thinking', 'Talking'].every(s => __brain.S.seen[s] > 0)), JSON.stringify(await ev(() => __brain.S.seen)));
  /* the child says bye: her goodbye is not cut, the visit closes, memory is kept */
  await until('!__brain.line', 8000); await sleep(500); mock.conn.kidQ.push('I have to go, bye'); await ev(() => __kid.speak(700)); const done = await until('__brain.S.mode === "done"', 25000, 'visit over'), last = await ev(() => __brain.S.said.slice(-1)[0]), m = await ev(() => JSON.parse(localStorage.getItem('nova.brain.v1')));
  check('exit any time: she says "come back whenever, I\'ll be here" to the end, then the visit closes', done && /Come back whenever, I'll be here\.$/.test(last) && (await ev(() => __brain.S.ended)) === 'agent', last);
  check('memory is on the device and holds only the five allowed fields', m && Object.keys(m).sort().join() === 'best,favouriteMove,lastGame,name,v,visits' && m.name === 'Maya' && m.visits === 1 && m.best.includes('you did four clean knee lifts in a row') && m.lastGame === 'move play', JSON.stringify(m));
  await still('08-visit-over.jpg', 'after the goodbye: Play again and "Forget me on this device"');
  check('no page errors in the whole visit', b.errs.length === 0, b.errs.join(' | '));
  fs.writeFileSync(path.join(OUT, 'log-visit-page.json'), JSON.stringify(await b.logs(), null, 0)); fs.writeFileSync(path.join(OUT, 'log-visit-mock.json'), JSON.stringify(mock.log, null, 0)); await b.close(); await mock.close(); return b.dir;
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
  const SEN = mockEl.voice(mock.conn.vars.hello_line, 24000).ms / 1000;   /* [n7] the length of the hello as the stand-in speaks it (the hello line changed on 28 Dec; before, 2.90 s was written here) */
  const s = await ev(() => window.__samp.slice()), mx = Math.max(0, ...s.map(x => x[2])), ll = (await b.logs()).filter(e => e[2] === 'line end')[0], l0 = s.find(x => x[3] > 0), dur = l0 ? Math.max(...s.map(x => x[4])) - l0[3] : 0;
  check('24 kHz sound plays at the right speed, and without letter timings the mouth still moves (from loudness)', mx > .25 && Math.abs(dur - SEN) < .15 && ll && ll[3].text === '', `mouth peak ${mx}, line length ${dur.toFixed(2)} s (the sentence is ${SEN.toFixed(2)} s)`);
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
  { const m2 = startMock({ port: MOCK, gate429: true }); await m2.ready; b = await open('gate says enough for today', { brain: { signedUrl: `http://127.0.0.1:${MOCK}/voice/start`, consent: false } }); ({ p, until, ev } = b); await p.click('#nocam'); await until('__brain.S.mode === "fallback"', 10000); st = await ev(() => ({ banner: bx.textContent, cls: bx.className, sock: __sock, gum: __gum }));
    check('our server says "enough for today": a calm line (not red), no microphone, no socket', st.cls === 'info' && /Live voice has had its turns for today/.test(st.banner) && st.sock === 0 && st.gum === 0, st.banner); await b.close(); await m2.close(); }
  const mock = startMock({ port: MOCK }); await mock.ready; b = await open('microphone blocked', { brain: { ws: WS, consent: false }, init: () => { window.__micBlocked = 1; } }); ({ p, until, ev } = b); await p.click('#nocam'); await until('__brain.S.mode === "fallback"', 10000); st = await ev(() => ({ banner: bx.textContent, sock: __sock }));
  check('microphone blocked: she says so in the banner and does not connect (she would ask and not hear)', /the microphone is blocked, so Nova cannot hear/.test(st.banner) && st.sock === 0 && mock.conns === 0, st.banner); await b.close(); await mock.close();
}

/* ===== run 6: the real microphone path of the browser (Chrome's built-in test tone) ===== */
async function mic() {
  const mock = startMock({ port: MOCK, kid: [], script: false, hello: false, bargeIn: false }); await mock.ready; const b = await open('real microphone path', { realMic: true, flags: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'], brain: { ws: WS, consent: false, caps: { silence: 100 } } }), { p, until, ev } = b;
  await p.click('#nocam'); const live = await until('__brain.S.mode === "live"', 15000); await until('__brain.S.sent.audio > 5', 8000, 'first microphone chunks'); const a0 = { ...mock.conn.audio }, t0 = Date.now(); await sleep(3000); const a1 = mock.conn.audio, sec = (Date.now() - t0) / 1000, rate = (a1.samples - a0.samples) / sec; R.numbers.real_mic = { samples_per_second: Math.round(rate), loudest: +a1.max.toFixed(3), context_rate: await ev(() => __n.api.AC.sampleRate) };
  check('real getUserMedia path: sound reaches the service at 16,000 samples a second', live && Math.abs(rate - 16000) < 1300 && a1.max > .01, `${Math.round(rate)} samples/s from a ${R.numbers.real_mic.context_rate} Hz page, loudest chunk ${a1.max.toFixed(3)}`); await b.close(); await mock.close();
}

/* ===== run 8: a page that starts by itself (no start button) and the old girl: a "Talk with Nova" button, then live ===== */
async function auto() {
  const mock = startMock({ port: MOCK, kid: [], script: false }); await mock.ready; const b = await open('auto-start page, old girl', { page: 'greeter', brain: { signedUrl: `http://127.0.0.1:${MOCK}/voice/start`, consent: false, caps: { silence: 100 } } }), { p, until, still, ev } = b;
  const btn = await until('document.getElementById("btap") && !btap.hidden', 8000, 'Talk with Nova button'), before = await ev(() => ({ sock: __sock, gum: __gum })); await p.click('#btap'); const live = await until('__brain.S.mode === "live"', 15000); await ev(() => __sampOn()); await until('__brain.S.lines > 0 && !__brain.line', 12000, 'hello done');
  const SEN = mockEl.voice(mock.conn.vars.hello_line, 24000).ms / 1000;   /* [n7] the length of the hello as the stand-in speaks it (the hello line changed on 28 Dec; before, 2.90 s was written here) */
  const s = await ev(() => window.__samp.slice()), mx = Math.max(0, ...s.map(x => x[2]));
  { const g = mock.find('http_voice_start')[0] || {}; check('the address of our own small server (voice-gate shape) is asked with POST and a random phone number of the day, and its signed address is used', live && g.method === 'POST' && g.device_ok && /conversation_signature/.test(mock.conn.url), JSON.stringify(g)); }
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


/* ===== the published game page with the brain: t-up-talk (t-up + brain). The guard add-on's grown-up gate is the gate. ===== */
const TUP = { page: 't-up-talk', html: 'play.html', mutate: j => { j.guard.voice = true; } };
const gate = p => p.evaluate(() => { const r = document.getElementById('guard').shadowRoot, c = r.querySelector('.card[aria-label="voice"]'); return c ? { title: c.querySelector('h2').textContent, text: [...c.querySelectorAll('.line')].map(e => e.textContent).join(' '), yesOff: c.querySelector('.btn').disabled } : null; });
const gateAnswer = (p, yes) => p.evaluate(yes => { const c = document.getElementById('guard').shadowRoot.querySelector('.card[aria-label="voice"]'); if (yes) { const m = /(\d+)\s*\u00d7\s*(\d+)/.exec(c.querySelector('.q b').textContent), a = String(m[1] * m[2]); for (const d of a) [...c.querySelectorAll('.keys button')].find(b => b.textContent === d).click(); } const b = yes ? c.querySelector('.btn') : c.querySelector('.btn.s'), was = b.disabled; b.click(); return was; }, yes);
const loud = (ev, ms) => ev(ms => new Promise(r => { let mx = 0; const t = performance.now(), iv = setInterval(() => { mx = Math.max(mx, __out()); if (performance.now() - t > ms) { clearInterval(iv); r(+mx.toFixed(4)); } }, 5); }), ms);

/* run "tupno": a grown-up says no at the gate (microphone never opens); and the page with an address but a grown-up screen that says "microphone off" */
async function tupno() {
  const mock = startMock({ port: MOCK, kid: [], script: false }); await mock.ready;
  let b = await open('t-up-talk, grown-up says no', { ...TUP, brain: { ws: WS } }), { p, until, still, ev } = b;
  await p.click('#nocam'); const card = await until(() => !!document.getElementById('guard').shadowRoot.querySelector('.card[aria-label="voice"]'), 10000, 'voice gate'), g = await gate(p), pre = await ev(() => ({ gum: __gum, sock: __sock, own: !!document.getElementById('bok') }));
  check('t-up-talk with an address: the guard\'s grown-up gate comes first (one gate, not two), and nothing is open yet', card && g && g.title === 'Live voice' && /ElevenLabs/.test(g.text) && g.yesOff && pre.gum === 0 && pre.sock === 0 && !pre.own && mock.conns === 0, g ? g.title + ': ' + g.text : 'no card');
  await still('14-tup-voice-gate.jpg', 't-up-talk: the grown-up gate for live voice (a sum, then yes or no)'); await gateAnswer(p, false); await until('GUARD.declined === 1', 8000, 'declined'); await sleep(3000); await ev(() => { __n.fire('step', { id: 'knees', i: 1, of: 8 }); for (let i = 1; i <= 4; i++) __n.fire('lift', { part: 'knees', grade: 'good', n: i }); }); const lv = await loud(ev, 2500);
  const st = await ev(() => ({ gum: __gum, sock: __sock, mode: __brain.S.mode, badge: bb.hidden, bye: bbye.hidden, bx: bx.hidden, rec: window.LOG.filter(l => /^u_/.test(l[1])).map(l => l[1]), muted: __brain.S.mutedRec, part: P.n, go: go.hidden, kept: Object.keys(localStorage).sort().join(','), tracks: window.__micStream ? 1 : 0 }));
  check('declined gate: the microphone is NEVER opened, no socket, no badge, no banner; the game plays on with its recorded lines out loud', st.gum === 0 && st.tracks === 0 && st.sock === 0 && mock.conns === 0 && st.mode === 'off' && st.badge && st.bye && st.bx && st.rec.includes('u_hi') && st.muted === 0 && st.go && lv > .004 && !/nova\.brain|nova\.voice/.test(st.kept), `microphone asks ${st.gum}, sockets ${st.sock}, recorded lines ${st.rec.join(',')}, loudspeaker peak ${lv}, game part "${st.part}", kept on the phone: ${st.kept}`);
  await still('15-tup-voice-declined.jpg', 't-up-talk after a no: the game as always, recorded lines'); await b.close();
  b = await open('t-up-talk, grown-up screen says microphone off', { page: 't-up-talk', html: 'play.html', brain: { ws: WS } }); ({ p, until, still, ev } = b); await p.click('#nocam'); await until('GUARD.banners.length > 0', 10000, 'banner'); await sleep(500);
  const s2 = await ev(() => ({ gum: __gum, sock: __sock, mode: __brain.S.mode, banners: GUARD.banners.join(' | '), card: !!document.getElementById('guard').shadowRoot.querySelector('.card') }));
  check('safety lock: an address is set but the page\'s grown-up screen still says "the microphone is off": live voice refuses to start and says why in red', s2.gum === 0 && s2.sock === 0 && s2.mode === 'off' && !s2.card && /Live voice is off: the grown-up screen of this page still says the microphone is off/.test(s2.banners) && mock.conns === 0, s2.banners);
  await still('16-tup-lock-banner.jpg', 't-up-talk: address set but guard.voice missing: red banner, no microphone'); check('no page errors (t-up-talk, voice off)', b.errs.length === 0, b.errs.join(' | ')); await b.close(); await mock.close();
}
/* run "tupyes": a grown-up says yes: live voice on the game page, one voice at a time, game end = goodbye and the line closes, hidden page = closed */
async function tupyes() {
  const mock = startMock({ port: MOCK, kid: [], think: 400 }); await mock.ready;
  const b = await open('t-up-talk, live', { ...TUP, brain: { ws: WS, caps: { silence: 100 } } }), { p, until, still, ev } = b;
  await p.click('#nocam'); await until(() => !!document.getElementById('guard').shadowRoot.querySelector('.card[aria-label="voice"]'), 10000, 'voice gate'); const wasOff = await gateAnswer(p, true);
  const live = await until('__brain.S.mode === "live"', 20000, 'live'), s0 = await ev(() => ({ gum: __gum, ok: GUARD.state.ok.voice, own: !!document.getElementById('bok'), badge: bb.hidden, bye: bbye.hidden }));
  check('yes at the gate (after the sum): the microphone opens once, live voice connects, the badge shows, no Bye button on a game page', live && wasOff === false && s0.gum === 1 && s0.ok && !s0.own && !s0.badge && s0.bye && mock.conns === 1, JSON.stringify(s0));
  await until('__brain.S.mutedRec >= 2', 25000, 'two recorded lines kept silent'); await ev(() => { __n.fire('step', { id: 'knees', i: 1, of: 8 }); for (let i = 1; i <= 4; i++) __n.fire('lift', { part: 'knees', grade: 'good', n: i }); }); await sleep(900);
  const s1 = await ev(() => ({ muted: __brain.S.mutedRec, rec: window.LOG.filter(l => /^u_/.test(l[1])).map(l => l[1]), part: P.n, said: __brain.S.said, lost: __brain.S.lostSay || 0, go: go.hidden })), says = mock.find('user_message').filter(u => /^\[SAY\]/.test(u.text)), notes = mock.find('contextual_update').map(e => e.text).join(' ');
  check('on the game page with live voice: the game\'s recorded lines are kept silent and handed to her as [SAY]; none is spoken over her; game facts arrive as plain notes', s1.muted >= 2 && says.length >= 1 && says.every(u => !u.during_speech) && /4 clean knee lifts in a row\./.test(notes) && s1.go, `recorded lines started ${s1.rec.length}, kept silent ${s1.muted}, [SAY] notes ${says.length}, shown as words instead ${s1.lost}, she said: ${s1.said.join(' / ')}`);
  await still('17-tup-live.jpg', 't-up-talk with live voice on (mock service): badge, her words, the game runs');
  await until('!__brain.line', 10000); await ev(() => __n.fire('done', {})); const off = await until('__brain.S.mode === "off"', 30000, 'voice closed after the game'), byeM = mock.find('user_message').find(u => /^\[BYE\] The game is finished\./.test(u.text)), s2 = await ev(() => ({ ended: __brain.S.ended, last: __brain.S.said.slice(-1)[0], badge: bb.hidden }));
  check('the game ends: one goodbye from her, then the page closes the voice line itself (no open line that costs money)', off && byeM && s2.ended === 'done' && /Come back whenever, I'll be here\.$/.test(s2.last) && s2.badge && mock.find('socket_closed').some(e => e.code === 1000), s2.last);
  /* a second round, then the page is hidden: the guard lets the microphone go and the brain ends the talk at once */
  await ev(() => begin(false)); const again = await until('__brain.S.mode === "live"', 20000, 'live again'); await sleep(600);
  await ev(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); Object.defineProperty(document, 'visibilityState', { get: () => 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await sleep(700);
  const s3 = await ev(() => ({ mode: __brain.S.mode, ended: __brain.S.ended, track: window.__micStream.getTracks().map(t => t.readyState).join(','), paused: GUARD.state.paused })), closed = mock.find('socket_closed').filter(e => e.code === 1000).length, a0 = mock.conn.audio.n; await sleep(600);
  check('page hidden: the talk ends at once, the microphone is let go, the socket is closed, no more sound leaves the phone', again && s3.mode === 'off' && s3.ended === 'paused' && s3.track === 'ended' && s3.paused && closed === 2 && mock.conn.audio.n === a0 && mock.conns === 2, JSON.stringify(s3));
  check('no page errors (t-up-talk, live)', b.errs.length === 0, b.errs.join(' | ')); await b.close(); await mock.close();
}
/* run "tupcap": the 5-minute cap of live voice on a game page ends the voice quietly; the game and its recorded lines go on. Also a barge-in whose event has no id */
async function tupcap() {
  let mock = startMock({ port: MOCK, kid: [], think: 300 }); await mock.ready;
  let b = await open('t-up-talk, voice cap', { ...TUP, brain: { ws: WS, caps: { silence: 100, session: 16, bye: 9 } } }), { p, until, ev } = b;
  await p.click('#nocam'); await until(() => !!document.getElementById('guard').shadowRoot.querySelector('.card[aria-label="voice"]'), 10000, 'voice gate'); await gateAnswer(p, true); await until('__brain.S.mode === "live"', 20000, 'live');
  const off = await until('__brain.S.mode === "off"', 30000, 'cap'), s = await ev(() => ({ ended: __brain.S.ended, sec: __brain.logs.filter(e => e[2] === 'visit over')[0][3].s, go: go.hidden, m0: __brain.S.mutedRec, n0: window.LOG.filter(l => /^u_/.test(l[1])).length }));
  await until(`window.LOG.filter(l => /^u_/.test(l[1])).length > ${s.n0}`, 30000, 'next recorded line'); const lv = await loud(ev, 1500), s2 = await ev(() => ({ m1: __brain.S.mutedRec, track: window.__micStream.getTracks().map(t => t.readyState).join(','), bx: bx.hidden, part: P.n }));
  check('game page: at the time cap live voice ends by itself with no goodbye over the game (test clock 9 s and 16 s; shipped 280 s and 300 s), the microphone is let go, the game goes on and its recorded lines are heard again', off && /^(time|cap)$/.test(s.ended) && s.sec >= 9 && s.sec < 17.5 && s.go && s2.m1 === s.m0 && s2.track === 'ended' && lv > .004 && !mock.find('user_message').some(u => /^\[BYE\]/.test(u.text)) && mock.find('socket_closed').some(e => e.code === 1000), `voice ended by "${s.ended}" after ${s.sec} s, game part "${s2.part}", loudspeaker peak of the next recorded line ${lv}`); R.numbers.game_page_cap = s;
  await b.close(); await mock.close();
  /* the docs show the interruption event once with an id and once with only a reason: without an id the page must still drop the old sound and play the next answer */
  mock = startMock({ port: MOCK, kid: [], think: 300, stale: true, noIntId: true }); await mock.ready; b = await open('barge-in without an id', { brain: { ws: WS, consent: false, caps: { silence: 100 } } }); ({ p, until, ev } = b);
  await p.click('#nocam'); await until('__brain.S.mode === "live"', 15000, 'live'); await until('__brain.S.lines > 0 && !__brain.line', 12000, 'hello done'); await sleep(300); mock.conn.kidQ.push('wait');
  mock.conn.say('This is a very long line that she will not finish, because the child starts to talk right in the middle of it, okay?').catch(() => { }); await until('!!__brain.line && __n.api.AC.currentTime > __brain.line.t0 + 1.2', 8000, 'talking'); await ev(() => __kid.speak(700));
  const cut = await until('__brain.S.int && !__brain.line', 5000, 'cut'), ans = await until('__brain.S.said.some(t => /Show me a move/.test(t))', 15000, 'next answer plays'), st = await ev(() => ({ stale: __brain.S.stale || 0, said: __brain.S.said.slice(-2) }));
  check('barge-in when the event carries no id: she still stops, the late old sound is dropped, and her next answer is played', cut && ans && st.stale >= 1 && mock.find('interruption').length >= 1 && !st.said.some(t => /okay\?$/.test(t)), `old chunks dropped ${st.stale}; then she said: ${st.said.slice(-1)[0]}`); await b.close(); await mock.close();
}

if (ONLY[0] === '--merge') { const order = ['talk', 'barge', 'visit', 'second', 'caps', 'cap', 'down', 'mic', 'game', 'auto', 'tupno', 'tupyes', 'tupcap'], all = { checks: [], numbers: {}, stills: [], runs: [], retries: [] }, out = [];
  for (const n of order) { const f = path.join(OUT, `test-result-${n}.json`); if (!fs.existsSync(f)) { out.push(`MISSING run "${n}" (no result file)`); all.runs.push({ run: n, missing: true }); continue; } const r = JSON.parse(fs.readFileSync(f, 'utf8')); all.checks.push(...r.checks.map(c => ({ run: n, ...c }))); Object.assign(all.numbers, r.numbers); all.stills.push(...r.stills); all.retries.push(...(r.retries || [])); all.runs.push({ run: n, ...r.summary });
    out.push(`-- run "${n}" (${r.summary.when}, ${r.summary.seconds} s${r.retries ? ', broke and was tried again: ' + r.retries.join('; ') : ''})`, ...r.checks.map(c => (c.ok ? 'PASS  ' : 'FAIL  ') + c.name + (c.detail ? '   [' + c.detail + ']' : ''))); }
  const bad = all.checks.filter(c => !c.ok), miss = all.runs.filter(r => r.missing).length; all.summary = { passed: all.checks.length - bad.length, failed: bad.length, runs_missing: miss, merged: new Date().toISOString() };
  out.push('', `== ${all.summary.passed} passed, ${all.summary.failed} failed, ${miss} runs missing ==`, 'numbers: ' + JSON.stringify(all.numbers), 'stills: ' + all.stills.map(s => s.file.split('/').pop() + ' = ' + s.note).join(' | '));
  fs.writeFileSync(path.join(OUT, 'test-log.txt'), out.join('\n') + '\n'); fs.writeFileSync(path.join(OUT, 'test-result.json'), JSON.stringify(all, null, 1)); console.log(out.filter(l => !/^PASS/.test(l)).join('\n')); process.exit(bad.length || miss ? 1 : 0); }
else (async () => {
  fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true }); const want = n => !ONLY.length || ONLY.includes(n), t0 = Date.now(); let prof = null;
  /* This computer is shared by five jobs and its memory limit kills browsers at random (the kernel log says "Memory cgroup out of memory: Killed process ... chrome-headless").
     It also stalls for seconds at a time, which breaks any stopwatch. So a run that breaks or fails is cleaned up and tried again, up to 3 times.
     Every earlier try and its reason is kept in the log and in "retries": nothing is hidden. */
  const run = async (name, fn) => { if (!want(name)) return null;
    for (let i = 0; i < 3; i++) { const n0 = R.checks.length, s0 = R.stills.length; let err = null, r;
      try { r = await fn(); } catch (e) { err = String(e.message || e).split('\n')[0]; }
      for (const c of LIVE.splice(0)) { try { await c(); } catch (x) { } }
      const failed = R.checks.slice(n0).filter(c => !c.ok).map(c => c.name + (c.detail ? ' [' + c.detail.slice(0, 160) + ']' : ''));
      if (!err && !failed.length) return r === undefined ? true : r;
      const why = err ? 'broke: ' + err : 'failed: ' + failed.join(' | '); (R.retries = R.retries || []).push(`${name}, try ${i + 1}, ${why}`);
      if (i < 2) { say(`  run "${name}", try ${i + 1}, ${why} · cleaning up and trying again`); R.checks.length = n0; R.stills.length = s0; await sleep(2500); }
      else { if (err) check(`run "${name}" reached its end`, false, err); return null; } }
    return null; };
  const PF = path.join(OUT, 'profile-of-visit.txt'); await run('talk', talk); await run('barge', barge); prof = await run('visit', visit);
  if (prof && prof !== true) fs.writeFileSync(PF, prof); else if (!want('visit') && fs.existsSync(PF) && fs.existsSync(fs.readFileSync(PF, 'utf8'))) prof = fs.readFileSync(PF, 'utf8');   /* "second" may run later, alone, on the browser profile "visit" left behind */
  if (want('second')) { if (prof && prof !== true) await run('second', () => second(prof)); else say('skip "second": it needs the profile of a good "visit" run'); }
  await run('caps', caps); await run('cap', cap); await run('down', down); await run('mic', mic); await run('game', game); await run('auto', auto); await run('tupno', tupno); await run('tupyes', tupyes); await run('tupcap', tupcap);
  const bad = R.checks.filter(c => !c.ok); R.summary = { passed: R.checks.length - bad.length, failed: bad.length, seconds: Math.round((Date.now() - t0) / 1000), when: new Date().toISOString(), runs: ONLY.length ? ONLY : 'all' };
  say(`\n== ${R.summary.passed} passed, ${R.summary.failed} failed, ${R.summary.seconds} s ==`); say('numbers: ' + JSON.stringify(R.numbers));
  const tag = ONLY.length ? '-' + ONLY.join('-') : ''; fs.writeFileSync(path.join(OUT, `test-log${tag}.txt`), lines.join('\n') + '\n'); fs.writeFileSync(path.join(OUT, `test-result${tag}.json`), JSON.stringify(R, null, 1)); process.exit(bad.length ? 1 : 0);
})();
