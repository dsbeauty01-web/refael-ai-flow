/* [n7, 28 Dec 2026] REAL proof that she answers INSIDE the game: the real page address, the REAL agent, real speech recordings as the microphone.
   COSTS ElevenLabs credits: two talks (door about 20 s + game about 30 to 45 s), about 400 credits a minute -> about 350 to 450 credits a run. The agent allows 20 talks a day.
   door -> "Call me Rafi." -> "Wave." -> the Wave game opens -> in the game "Can you hear me?" -> her answer -> one game fact (a streak of 3, put in by this script and marked so) -> her reaction -> the talk is closed.

   node game-proof.cjs <out dir> <wav dir> [local=<checkout>/public] [size=390x844] [render=1] [fact=0] [max=75]
   Free dry run against the stand-in (no credits): base=http://127.0.0.1:<port>/site q='&brainws=ws://127.0.0.1:<mock port>/v1/convai/conversation?agent_id=mock'
     <wav dir> holds three speech files, mono, any rate:  name.wav ("Call me Rafi.")  wave.wav ("Wave.")  hear.wav ("Can you hear me?")
       free: python3 say.py (Kokoro; this lane added the three phrases), or any recording of a real voice.
     local=   serves THIS checkout's files under the real address, so the agent's allowlist (refael-ai-flow.lovable.app) accepts them and nothing has to be published first.
              Without it the published page is tested.
     max=     seconds after which the talk in the game is closed whatever happened (the money stop).
   How the speech gets in: the page's getUserMedia is given a sound stream made from the wav files (Web Audio). From there on everything is the page's own road: its microphone code, the 16 kHz sender,
   the real socket, the real hearing and the real model. (Chromium's own fake-microphone FILE starts again from zero on every page, so the door phrases would sound again inside the game; that is why it is not used here.)
   Writes <out>/r.json (every socket event of both pages with times, her lines, his heard lines, the page's log events, the conversation ids) and prints a short report. Holds no key. */
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), path = require('path');
const [out, wavDir, ...kv] = process.argv.slice(2), O = Object.fromEntries(kv.map(x => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
if (!out || !wavDir) { console.error('node game-proof.cjs <out dir> <wav dir> [local=<checkout>/public] [size=390x844] [render=1] [fact=0] [max=75]'); process.exit(2); }
for (const n of ['name', 'wave', 'hear']) if (!fs.existsSync(path.join(wavDir, n + '.wav'))) { console.error('missing ' + path.join(wavDir, n + '.wav')); process.exit(2); }
const [W, H] = (O.size || '390x844').split('x').map(Number), phone = W < 600, HOST = 'https://refael-ai-flow.lovable.app', BASE = (O.base || HOST + '/n3d').replace(/\/$/, ''), MAX = +(O.max || 75), sleep = ms => new Promise(r => setTimeout(r, ms));
const MIME = { '.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.png': 'image/png', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.task': 'application/octet-stream', '.wasm': 'application/wasm' };
fs.mkdirSync(out, { recursive: true }); const EV = [], T0 = Date.now(), rec = (page, k, d) => { EV.push([+((Date.now() - T0) / 1000).toFixed(2), page, k, d === undefined ? '' : d]); if (k !== 'audio' && k !== 'tx') console.log(((Date.now() - T0) / 1000).toFixed(1).padStart(6), page.padEnd(9), k, typeof d === 'string' ? d.slice(0, 260) : JSON.stringify(d === undefined ? '' : d).slice(0, 260)); };
function inject() {
  const pg = new URLSearchParams(location.search).get('c') || '?', send = (k, d) => { try { window.__rec(pg, k, d); } catch (e) { } }, W0 = window.WebSocket;
  window.WebSocket = class extends W0 { constructor(...a) { super(...a); if (!/convai/.test(a[0])) return; send('ws-new'); this.addEventListener('open', () => send('ws-open')); this.addEventListener('close', e => send('ws-close', e.code + ' ' + e.reason));
    this.addEventListener('message', e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.type === 'ping' || m.type === 'vad_score') return; if (m.type === 'audio') return send('audio', (m.audio_event.audio_base_64 || '').length);
      if (m.type === 'conversation_initiation_metadata') return send('TALK', m.conversation_initiation_metadata_event.conversation_id); if (m.type === 'user_transcript') return send('HE SAID', m.user_transcription_event.user_transcript); if (m.type === 'agent_response') return send('SHE SAID', m.agent_response_event.agent_response);
      if (m.type === 'client_tool_call') return send('tool', m.client_tool_call.tool_name + ' ' + JSON.stringify(m.client_tool_call.parameters)); send(m.type, JSON.stringify(m).slice(0, 300)); }); }
    send(x) { try { const o = JSON.parse(x); if (o.user_audio_chunk) { window.__tx = (window.__tx || 0) + 1; } else if (o.type === 'conversation_initiation_client_data') send('vars', o.dynamic_variables); else if (o.type !== 'pong' && o.type !== 'user_activity') send('PAGE SENT', x.slice(0, 300)); } catch (e) { } return super.send(x); } };
  /* the microphone = speech files, played on request */
  const AC0 = window.AudioContext || window.webkitAudioContext, gum = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); let ac = null, dest = null; const bufs = {};
  navigator.mediaDevices.getUserMedia = async c => { if (c && c.video) return gum(c); ac = ac || new AC0(); await ac.resume().catch(() => { }); dest = ac.createMediaStreamDestination(); const hum = ac.createOscillator(), g = ac.createGain(); g.gain.value = .0004; hum.connect(g); g.connect(dest); hum.start();   /* a living, quiet room */ send('mic', 'speech files as the microphone'); return dest.stream; };
  window.__speak = async n => { if (!dest) return -1; if (!bufs[n]) bufs[n] = await ac.decodeAudioData(await (await fetch(new URL('__wav/' + n + '.wav', location.href))).arrayBuffer()); const b = bufs[n], d = b.getChannelData(0); let p = 0, e = 0, k = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > p) p = v; if (v > .02) { e += v * v; k++; } }
    const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = Math.min(.9 / (p || 1), .12 / Math.sqrt(e / (k || 1) || 1e-9));   /* about -18 dB while speaking, never clipped */ s.buffer = b; s.connect(g); g.connect(dest); s.start(); send('HE SPEAKS (file)', n + '.wav ' + b.duration.toFixed(2) + ' s'); return b.duration; };
}
(async () => {
  const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, ...(phone ? { userAgent: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36' } : {}) });
  const p = await c.newPage(); p.setDefaultTimeout(180000); p.on('pageerror', e => rec('-', 'PAGE ERROR', e.message)); await p.exposeFunction('__rec', rec); await p.addInitScript(inject);
  await p.route(BASE + '/__wav/*.wav', r => r.fulfill({ body: fs.readFileSync(path.join(wavDir, path.basename(new URL(r.request().url()).pathname))), contentType: 'audio/wav' }));
  if (O.local) await p.route(u => u.href.startsWith(BASE + '/') && !u.pathname.includes('/__wav/'), r => { const f = path.join(O.local, 'n3d', decodeURIComponent(r.request().url().slice(BASE.length).split('?')[0])); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || 'application/octet-stream' }); });
  const tap = s => phone ? p.tap(s) : p.click(s), ev = (f, a) => p.evaluate(f, a), until = async (fn, ms, label, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 100 }); return true; } catch (e) { rec('-', 'NEVER', label); return false; } };
  const ready = async name => { await p.waitForFunction('window.ready && window.__n'); rec(name, 'page ready'); await ev(render => { if (!render) __n.renderer.render = function () { }; window.__told = []; window.__heard = []; __n.api.on('told', d => __told.push(d.text)); __n.api.on('heard', d => { if (d.final) __heard.push(d.text); }); __n.api.on('log', d => window.__rec(new URLSearchParams(location.search).get('c'), 'log', d)); __n.api.on('say', d => window.__rec(new URLSearchParams(location.search).get('c'), 'recorded line (silent while live)', d.n)); }, O.render === '1'); };
  const quiet = () => until('window.__brain && __brain.S.mode === "live" && !__brain.line && __brain.S.said.length > 0', 30000, 'her line ended'), stop = async why => { await ev(w => { try { if (window.__brain && __brain.end) __brain.end(w); } catch (e) { } }, why).catch(() => { }); };
  let ok = { door: false, name: false, pick: false, game: false, noAsk: false, hear: false, fact: null }, convs = [];
  try {
    /* ---------- the door ---------- */
    await p.goto(BASE + '/play.html?c=home-talk' + (O.q || ''), { waitUntil: 'domcontentloaded' }); await ready('home-talk'); await tap('#nocam');
    if (await until('document.querySelector("#bokY")', 8000, 'grown-up check (not shown = already said yes)')) await tap('#bokY');
    ok.door = await until('__brain.S.mode === "live"', 30000, 'live on the door'); if (!ok.door) throw new Error('no live voice on the door: ' + await ev(() => (document.getElementById('bx') || {}).textContent || ''));
    convs.push(await ev(() => __brain.S.conv)); await quiet(); await sleep(400); await ev(() => __speak('name')); ok.name = await until('__brain.mem.name', 20000, 'the name was taken');
    await until('__brain.S.said.length > 1 && !__brain.line', 25000, 'she offered the games'); await sleep(400); await ev(() => __speak('wave'));
    await p.waitForURL(/c=t-wave/, { timeout: 40000 }); ok.pick = true; rec('home-talk', 'the door opened the Wave game');
    /* ---------- the game ---------- */
    await ready('t-wave'); const s0 = await ev(() => ({ off: !!__brain.off, carry: !!__brain.carry, started: __n.api.started })); rec('t-wave', 'brain on the game page', s0);
    await sleep(1500); if (!(await ev(() => __n.api.started))) await tap('#nocam'); const tGame = Date.now(), left = () => MAX * 1000 - (Date.now() - tGame);
    ok.game = await until('__brain.S && __brain.S.mode === "live"', 30000, 'live in the game'); ok.noAsk = !(await ev(() => !!document.getElementById('bok')));
    if (ok.game) { convs.push(await ev(() => __brain.S.conv)); await until('!__brain.line && __brain.S.said.length > 0', Math.min(20000, left()), 'her first line in the game'); /* the game's own hello comes right after hers: speak in the quiet after it, not into it */ await until('!__brain.line && __brain.S.said.length > 1', Math.min(9000, left()), 'the game hello ended'); await sleep(700);
      const n0 = await ev(() => __told.length); await ev(() => __speak('hear')); const heard = await until('__heard.length > 0', Math.min(15000, left()), 'his words arrived');
      ok.hear = heard && await until(n => __told.length > n, Math.min(15000, left()), 'she answered him', n0); rec('t-wave', 'RESULT in the game', await ev(n => ({ he: __heard.slice(-1)[0], she: __told.slice(n) }), n0));
      /* one game fact. The game's own lines ([SAY]) go first, so the fact is put in again (3, 5, 10 in a row) until the page really sent a [GAME] note; only her line AFTER that note counts */
      if (O.fact !== '0') { const sentGame = () => EV.findIndex(e => e[2] === 'PAGE SENT' && /"\[GAME\] /.test(String(e[3]))); ok.fact = false;
        for (const n of [3, 5, 10]) { if (left() < 9000 || sentGame() >= 0) break; await until('!__brain.line', 8000, 'quiet before the fact'); await ev(n => __n.fire('streak', { n }), n); rec('t-wave', 'TEST FACT put in by this script', `streak {n: ${n}} -> the page sends "[GAME] Streak: ${n} in a row." when nobody speaks`); for (let k = 0; k < 14 && sentGame() < 0 && left() > 3000; k++) await sleep(500); }
        const at = sentGame(); if (at >= 0) { for (let k = 0; k < 30 && left() > 0 && !EV.slice(at).some(e => e[2] === 'SHE SAID'); k++) await sleep(500); const she = EV.slice(at).filter(e => e[2] === 'SHE SAID').map(e => e[3]); ok.fact = she.length > 0; rec('t-wave', 'RESULT after the [GAME] note she said', she.slice(0, 1)); } else rec('t-wave', 'NEVER', 'no [GAME] note went out in the time left (her mouth or the game lines were in the way)'); } }
  } catch (e) { rec('-', 'STOPPED', e.message.split('\n')[0]); }
  const end = await ev(() => ({ conv: window.__brain && __brain.S && __brain.S.conv, mode: window.__brain && __brain.S && __brain.S.mode, said: window.__brain && __brain.S && __brain.S.said, heard: window.__heard, logs: window.__brain && __brain.logs, tx: window.__tx, muted: window.__brain && __brain.S && __brain.S.mutedRec, banner: (document.getElementById('bx') || {}).textContent })).catch(() => ({}));
  await stop('test'); await sleep(800); await b.close();
  fs.writeFileSync(path.join(out, 'r.json'), JSON.stringify({ ok, convs, end, events: EV }, null, 1));
  console.log('\nRESULT', JSON.stringify(ok)); console.log('CONVERSATIONS', convs.join(' , ')); console.log('sockets opened:', EV.filter(e => e[2] === 'ws-new').length, '(must be 2: one on the door, one in the game)');
  { const t = (pg, k) => (EV.find(e => e[1] === pg && e[2] === k) || [])[0], d0 = t('home-talk', 'ws-open'), d1 = t('home-talk', 'the door opened the Wave game'), g0 = t('t-wave', 'ws-open'), g1 = t('t-wave', 'ws-close') || (Date.now() - T0) / 1000; console.log('seconds of talk: door about', d0 && d1 ? Math.round(d1 - d0) : '?', '· game about', g0 ? Math.round(g1 - g0) : '?'); }
  process.exit(ok.hear ? 0 : 1);
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
