/* REAL talk test: the real page address, the real agent, a real speech recording as the microphone. Costs ElevenLabs credits (about 400 a minute).
   node real.cjs <out> <wav> [size=390x844] [secs=28] [local=<public dir>] [cam=1] [js=<file run at a moment>] */
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), path = require('path');
const [out, wav, ...kv] = process.argv.slice(2), O = Object.fromEntries(kv.map(x => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
const [W, H] = (O.size || '390x844').split('x').map(Number), phone = W < 600, secs = +(O.secs || 28), HOST = 'https://refael-ai-flow.lovable.app';
const MIME = { '.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.png': 'image/png', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream' };
fs.mkdirSync(out, { recursive: true });
function inject() {
  const T0 = performance.now(), R = window.__R = { ev: [], tx: [], gum: 0 }, t = () => +((performance.now()) / 1000).toFixed(3), W0 = window.WebSocket;
  window.WebSocket = class extends W0 { constructor(...a) { super(...a); if (!/convai/.test(a[0])) return; R.ev.push([t(), 'ws-new']); this.addEventListener('open', () => R.ev.push([t(), 'ws-open'])); this.addEventListener('close', e => R.ev.push([t(), 'ws-close', e.code + ' ' + e.reason]));
    this.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.type === 'ping') return; if (m.type === 'vad_score') { const v = m.vad_score_event.vad_score; if (v > .3) R.ev.push([t(), 'vad', +v.toFixed(2)]); return; } const d = JSON.stringify(m); R.ev.push([t(), m.type, m.type === 'audio' ? d.length : d.slice(0, 400)]); }); }
    send(x) { try { const o = JSON.parse(x); if (o.user_audio_chunk) { const b = atob(o.user_audio_chunk), n = b.length >> 1; let e = 0; for (let i = 0; i < n; i++) { let v = b.charCodeAt(2 * i) | (b.charCodeAt(2 * i + 1) << 8); if (v > 32767) v -= 65536; e += v * v; } R.tx.push([t(), n, Math.round(Math.sqrt(e / n))]); } else if (o.type !== 'pong') R.ev.push([t(), 'SEND', x.slice(0, 300)]); } catch (e) { } return super.send(x); } };
  const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = async c => { const s = await g(c); R.gum++; R.ev.push([t(), 'gum', JSON.stringify(c).slice(0, 120)]); for (const k of s.getTracks()) { R.ev.push([t(), 'track', k.kind + ' muted=' + k.muted + ' ' + k.readyState]); (R.tracks = R.tracks || []).push(k); } return s; };
}
(async () => {
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' }, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-audio-capture=' + path.resolve(wav) + '%noloop'] });
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, permissions: ['microphone', 'camera'], ...(phone ? { userAgent: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36' } : {}) });
  const p = await c.newPage(); p.setDefaultTimeout(120000); p.on('pageerror', e => console.log('PAGEERR', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('CON', m.text().slice(0, 200)); });
  await p.addInitScript(inject);
  if (O.local) await p.route(HOST + '/n3d/**', r => { const f = path.join(O.local, decodeURIComponent(new URL(r.request().url()).pathname)); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || 'application/octet-stream' }); });
  if (O.mock) { const mk = require(global.__d = O.mock + '/tools/n3d/brain/mock-el.cjs').start({ port: 18982, kid: ["I'm Maya", 'yes!'], rate: 16000 }); global.__mock = mk;
await new Promise(ok => require('http').createServer((q, r) => { const f = path.join(O.mock, 'public', decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(8999, '127.0.0.1', ok)); }
  await p.goto((O.mock ? 'http://127.0.0.1:8999' : HOST) + '/n3d/play.html?c=home-talk' + (O.q || '') + (O.mock ? '&brainws=ws://127.0.0.1:18982/v1/convai/conversation?agent_id=mock' : ''), { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.ready); console.log('ready'); if (O.norender) await p.evaluate(() => { const r = __n.renderer; r.render = () => {}; });
  const btn = O.cam === '0' ? '#nocam' : '#cam'; phone ? await p.tap(btn) : await p.click(btn);
  await p.waitForSelector('#bokY'); phone ? await p.tap('#bokY') : await p.click('#bokY');
  const t0 = Date.now(), JS = O.js ? require(path.resolve(O.js)) : [];
  const jobs = JS.map(([s, name, f]) => (async () => { await p.waitForTimeout(s * 1000); try { const r = await f(p, out); console.log('JS', s, name, JSON.stringify(r) || ''); } catch (e) { console.log('JS', name, 'ERR', e.message); } })());
  for (let i = 1; Date.now() - t0 < secs * 1000; i++) { await p.waitForTimeout(2000); if (O.shots) await p.screenshot({ path: `${out}/s${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 70 }).catch(() => { }); const s = await p.evaluate(() => { const b = window.__brain, a = __n.api.AC; return { m: b.S.mode, st: b.S.state, ac: a && a.state, ct: a && +a.currentTime.toFixed(1), out: b.S.sent.audio, line: !!b.line, bx: document.getElementById('bx')?.hidden ? '' : document.getElementById('bx')?.textContent, vis: document.visibilityState, live: (document.getElementById('hw') || {}).innerText }; }).catch(() => 0); console.log(((Date.now() - t0) / 1000).toFixed(1), JSON.stringify(s)); }
  await Promise.all(jobs);
  const R = await p.evaluate(() => { const r = { ...__R, conv: __brain.S.conv, logs: __brain.logs }; delete r.tracks; return r; });
  await p.evaluate(() => __brain.end('test')).catch(() => { }); await p.waitForTimeout(600); await b.close();
  fs.writeFileSync(out + '/r.json', JSON.stringify(R)); console.log('CONV', R.conv);
  let on = 0, last = 0; for (const [t, n, r] of R.tx) { if (r > 200) { if (!on) { on = t; R.ev.push([t, '>>> HIS VOICE starts', r]); } last = t; } else if (on && t - last > .5) { R.ev.push([last, '<<< HIS VOICE ends']); on = 0; } }
  const ms = R.tx.reduce((a, x) => a + x[1], 0) / 16; console.log('sent', R.tx.length, 'chunks', (ms / 1000).toFixed(1), 's of sound');
  R.ev.sort((a, b) => a[0] - b[0]); let lv = ''; for (const e of R.ev) { if (e[1] === 'vad') { if (lv === 'vad') continue; } if (e[1] === 'audio' && lv === 'audio') continue; lv = e[1]; console.log(e.join('  ').slice(0, 330)); }
process.exit(0); })().catch(e => { console.error('FAIL', e.message); process.exit(1); });
