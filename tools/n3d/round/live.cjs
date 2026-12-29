#!/usr/bin/env node
/* The Wave with live voice against the free stand-in (brain/mock-el.cjs), in real time, with a pretend child in front of the page's real camera path. $0.
   The question: does every teaching line reach her and get said? And: spoken words act like the buttons, his question comes first, a lost connection is survived.
     NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/round/live.cjs [quiet noise asks owner drop ...] [max=170] [think=900]
   noise = a room that is a bit loud all the time · asks = the owner's own four sentences of 29 Dec at his own seconds · drop = the connection is cut twice */
const L = require('../test/lib.cjs'), mockEl = require('../brain/mock-el.cjs'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), O = Object.fromEntries(A.filter(x => /=/.test(x)).map(x => x.split('='))), RUN = A.filter(x => !/=/.test(x)), MAX = +(O.max || 170), sleep = ms => new Promise(r => setTimeout(r, ms));
const ASKS = { owner: [[5, 'Okay. Can you hear me?', 1200], [15, 'Okay. Side right. Right side.', 2500], [29, 'Okay, I\'m waiting. You start or me start? Who starts?', 3600], [39, 'Okay. Let me see. I don\'t see you.', 3500], [58, 'Oh, what\'s wrong?', 1000]],
  words: [[9, 'Left side!', 900], [24, 'Again!', 600], [40, 'Whose turn is it?', 1200], [55, 'Slower please.', 900], [80, 'Next!', 500]] };
function inject(o) {
  const AC0 = window.AudioContext; navigator.mediaDevices.getUserMedia = async c => { if (c && c.video) throw Object.assign(new Error('no camera in this test'), { name: 'NotFoundError' });
    const ac = new AC0(), osc = ac.createOscillator(), g = ac.createGain(), d = ac.createMediaStreamDestination(); osc.type = 'sawtooth'; osc.frequency.value = 220; g.gain.value = 0; osc.connect(g); g.connect(d); osc.start();
    if (o.noise) { const nb = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * (.35 + .65 * Math.abs(Math.sin(i / ac.sampleRate * 2.1))); const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const ng = ac.createGain(); ng.gain.value = o.noise; s.connect(ng).connect(d); s.start(); }
    window.__kid = { speak(ms) { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.5, t); g.gain.setValueAtTime(0, t + ms / 1000); } }; return d.stream; };
  try { sessionStorage.setItem('nova.live.v1', JSON.stringify({ live: true, t: Date.now(), name: 'Rafi', game: 'Wave', page: 't-wave' })); } catch (e) { }
}
async function one(kind) {
  const port = 18900 + Math.floor(Math.random() * 90), mock = mockEl.start({ port, kid: [], think: +(O.think || 900), bargeIn: true }); await mock.ready; const S = await L.serve(0);
  const ctx = await (await L.browser()).newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), errs = []; p.setDefaultTimeout(240000); p.on('pageerror', e => errs.push(e.message)); await ctx.addInitScript(inject, { noise: kind === 'noise' ? .035 : 0 });
  await p.route('**/npm/three@0.188.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync((process.env.THREE_DIR || '/dev/shm/t/package/') + r.request().url().split('three@0.188.0/')[1]) }));
  await p.goto(`http://127.0.0.1:${S.port}/site/play.html?c=t-wave&brainlog=1&brainws=${encodeURIComponent(`ws://127.0.0.1:${port}/v1/convai/conversation?agent_id=mock`)}`); await p.waitForFunction('window.ready');
  const P = { p }; await p.addScriptTag({ path: path.join(__dirname, '../test/page.js') }); await p.addScriptTag({ path: path.join(__dirname, '../test/person.js') });
  await p.evaluate(() => { __n.renderer.render = () => { }; window.__T0 = 0; window.__E = []; const t = () => +(performance.now() / 1000 - __T0).toFixed(1), a = __n.api; for (const k of ['say', 'step', 'lift', 'win', 'done', 'told', 'heard', 'voice', 'turnsign', 'intent', 'lead']) a.on(k, d => { if (k === 'heard' && !(d && d.final)) return; __E.push([t(), k, d && (d.n || d.id || d.part || d.text || d.who || d.intent || (d.on === undefined ? '' : 'on ' + d.on)) || '', d && (d.how || d.by || '')]); }); });
  await p.click('#nocam'); await p.waitForFunction(() => __n.api.started); await L.person(P, { game: 'wave', how: 'good', view: 'mid', spec: { amp: .8 } }); await p.evaluate(() => { __n.pl.src = 'cam'; __T0 = performance.now() / 1000; QA.lookEvery = 0; });
  const t0 = Date.now(), T = () => (Date.now() - t0) / 1000, asks = (ASKS[kind === 'asks' ? 'owner' : kind] || []).slice(), drops = kind === 'drop' ? [40, 75] : []; const m0 = Date.now();
  while (T() < MAX) { if (asks.length && T() > asks[0][0]) { const [, x, ms] = asks.shift(); mock.conn.kidQ.push(x); await p.evaluate(ms => __kid.speak(ms), ms); } if (drops.length && T() > drops[0]) { drops.shift(); if (mock.conn && mock.conn.open) mock.conn.drop(); } if (await p.evaluate(() => P.n === 'done')) break; await sleep(150); }
  const r = await p.evaluate(() => ({ E: __E, at: P.n, logs: __brain.logs.filter(l => /too old|kept silent|same line|cue$|line start|line end|lead|connect/.test(l[1])).map(l => [+(l[0] - __T0).toFixed(1), l[1], typeof l[3] === 'string' ? l[3] : l[3] && l[3].text || '']), lost: __brain.S.lostSay || 0, steps: window.STEPS, clock: __n.now, R: window.ROUND ? { log: ROUND.log, leads: ROUND.leads } : null, banner: QA.banners() }));
  const says = mock.find('user_message').map(e => e.text), out = { kind, end: +T().toFixed(1), at: r.at, clock: +r.clock.toFixed(1), errs, banner: r.banner, sent: says, steps: r.steps };
  fs.mkdirSync('/dev/shm/out/live', { recursive: true }); fs.writeFileSync(`/dev/shm/out/live/${kind}${O.tag || ''}.json`, JSON.stringify({ out, r, mock: mock.log.filter(e => !/pong|user_activity/.test(e.type)) }, null, 1));
  console.log(`\n== ${kind}: ${out.end} s (page clock ${out.clock}), at ${r.at}, errors ${errs.length ? errs[0] : 0}, banner ${r.banner.join('|') || 'none'}`); console.log('  steps: ' + (r.steps || []).map(s => s.join(' ')).join(' · '));
  if (r.R) console.log('  teaching lines: ' + r.R.leads.map(l => `${l.n}:${l.how}${l.wait != null ? '(' + l.wait + ')' : ''}`).join(' ')); else { const want = r.logs.filter(l => /kept silent/.test(l[1])).map(l => l[2]), dropped = r.logs.filter(l => /too old/.test(l[1])).map(l => l[2]); console.log(`  game lines ${want.length}, [SAY] sent ${says.filter(x => /^\[SAY\]/.test(x)).length}, lost ${r.lost}, too old ${dropped.length}`); console.log('  sent: ' + says.join(' / ')); console.log('  too old: ' + dropped.join(' / ')); }
  await ctx.close(); await mock.close(); await S.close();
}
(async () => { for (const k of RUN.length ? RUN : ['quiet', 'noise', 'owner']) await one(k); await L.closeBrowser(); process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
