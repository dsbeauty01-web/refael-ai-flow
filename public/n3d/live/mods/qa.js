/* qa.js: THE OWNER'S TEST LINK (30 Dec 2026, lane n26-qa). He plays; the full log and a film of the screen send themselves. He presses nothing.
   Owner: "each game make a full report, auto log and mp4 record so you can do QA".
   LAW: without a code on this device this file is never loaded (engine.js decides), nothing is asked, nothing leaves the device. That is every child and every visitor.
   ?qa=CODE turns it on, ?qa=off turns it off (guard-boot.js reads it first thing, remembers it on this device and takes it out of the address bar).
   It works through a few hooks in log.js (window.NQA): every log line, every piece of the recorder. This file keeps the pieces in IndexedDB `nova-qa` until the box has them,
   one upload at a time, films only when the picture and the voice have room. The box is insert only: every piece has a name of its own.
   Names: {code}/{visit}/ log-p01xy-0001.txt · head-p01xy-0001.txt (the summary, the newest counts) · meta-p01xy-0001.json · vid-p01xy-RECID-0001.webm|mp4 (joined in order = one film)
   How to join them: tools/n3d/qa/README.md. Test: tools/n3d/qa/box.cjs. */
const BUILD = 'n26-qa 2026-12-30 b1', KEY = 'nova.qa.v1', STOP = 'nova.qa.stop', DBN = 'nova-qa';
const BOX = 'https://c--c4c281d1-d394-4ead-b316-54302d08fab4-prod.lovable.cloud/storage/v1/object/nova-qa/', PUB = 'sb_publishable_2X4rCC5fSg24Tuuo4aIT3w_mcvtbUsK';   /* the public key of the site (.env VITE_SUPABASE_*), public by design */
const CUT = 7e6, MAXV = 400;   /* [CLI-FILL] at most 400 film pieces (about 175 MB, half an hour) wait on the phone; then the oldest goes */
const CSS = `body.nqa #nlog{display:none!important}
#nqa{position:fixed;z-index:84;left:50%;transform:translateX(-50%);bottom:max(2px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:5px;border:0;border-radius:999px;padding:3px 9px;min-height:18px;background:#150c2cb8;color:#fff;font:600 10.5px/1.1 system-ui,sans-serif;white-space:nowrap;cursor:pointer}
#nqa::after{content:"";position:absolute;inset:-1px -4px -4px}#nqa i{width:7px;height:7px;border-radius:50%;background:#ff2d2d;flex:none}#nqa.off i{background:#9a90b5}#nqa:focus-visible{outline:3px solid #ffd23f}
#nqend{font:700 14px/1.2 system-ui,sans-serif;background:#ffffffe6;color:#34205f;border-radius:999px;padding:8px 14px;text-align:center}`;
const pad = (n, w = 4) => String(n).padStart(w, '0'), now = () => Date.now(), sleep = ms => new Promise(r => setTimeout(r, ms));
const get = (s, k) => { try { return s().getItem(k); } catch (e) { return null; } }, put = (s, k, v) => { try { v == null ? s().removeItem(k) : s().setItem(k, v); } catch (e) { } }, SS = () => sessionStorage, LS = () => localStorage;

/* what waits to be sent: 's' small texts, 'v' film pieces; both pages of a visit share it. When the device refuses the store, the pieces wait in memory */
const DB = { p: null, mem: { s: new Map(), v: new Map() }, k: 0,
  open() { return this.p || (this.p = new Promise((ok, no) => { const r = indexedDB.open(DBN, 1); r.onupgradeneeded = () => { for (const s of ['s', 'v']) r.result.createObjectStore(s, { autoIncrement: true }); }; r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => no(r.error || new Error('blocked')); })); },
  async tx(s, mode, fn) { const d = await this.open(); return new Promise((ok, no) => { const t = d.transaction(s, mode, { durability: 'relaxed' }), o = {}; t.oncomplete = () => ok(o.v); t.onerror = t.onabort = () => no(t.error || new Error('store')); fn(t.objectStore(s), o); }); },
  async add(s, it) { try { return await this.tx(s, 'readwrite', (st, o) => { st.add(it).onsuccess = e => { o.v = e.target.result; }; }); } catch (e) { const k = 'm' + ++this.k; if (this.mem[s].size > 40) this.mem[s].delete(this.mem[s].keys().next().value); this.mem[s].set(k, it); return k; } },
  async first(s) { try { const r = await this.tx(s, 'readonly', (st, o) => { st.openCursor().onsuccess = e => { const c = e.target.result; if (c) o.v = { k: c.key, it: c.value }; }; }); if (r) return r; } catch (e) { } const m = this.mem[s].entries().next().value; return m ? { k: m[0], it: m[1] } : null; },
  async del(s, k) { if (this.mem[s].delete(k)) return; try { await this.tx(s, 'readwrite', st => { st.delete(k); }); } catch (e) { } },
  async count(s) { let n = 0; try { n = await this.tx(s, 'readonly', (st, o) => { st.count().onsuccess = e => { o.v = e.target.result; }; }); } catch (e) { } return (n || 0) + this.mem[s].size; } };

export async function make(API) {
  const CODE = get(LS, KEY) || window.__qa || ''; if (!/^[a-z0-9]{10,40}$/.test(CODE)) return {};
  const clean = s => String(s).split(CODE).join('…');
  const S = { sent: 0, bytes: 0, left: 0, bad: 0, everOk: false, refused: false, stopped: get(SS, STOP) === '1', wait: 0, tries: 0, note: '', done: false, slowTill: 0, slowFrom: 0, paused: 0, log: [] };
  let visit = '', pid = '', pageNo = 0, N = null, lines = [], nLog = 0, nHead = 0, nMeta = 0, metaDirty = false; const t0 = now(), recs = [];
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const pill = document.createElement('button'); pill.id = 'nqa'; pill.type = 'button'; pill.innerHTML = '<i></i><span></span>'; document.body.appendChild(pill); document.body.classList.add('nqa');
  const say = () => { const off = S.stopped || S.refused; pill.classList.toggle('off', off); const t = S.refused ? 'Test link not accepted. Nothing is sent' : S.stopped ? 'Test film is off. Tap to start it' : 'Test: film and log go to Refael.ai'; if (pill.lastChild.textContent !== t) { pill.lastChild.textContent = t; pill.setAttribute('aria-label', off ? t : t + '. Tap to stop'); } };
  pill.onclick = () => { if (S.refused) return; if (!S.stopped) { N && N.add('qa', 'stopped by the player'); cutLog(); S.stopped = true; put(SS, STOP, '1'); if (N) N.recStop('player'); } else { S.stopped = false; put(SS, STOP, null); if (N) { N.add('qa', 'on again'); if (API.started) N.recStart('again'); } } say(); };
  say();

  /* ---------- pieces ---------- */
  const queue = (s, name, blob, type) => { const it = { visit, name, type, blob, t: now() }; return DB.add(s, it).then(k => { it.k = k; if (s === 'v') DB.count('v').then(n => { if (n > MAXV) DB.first('v').then(f => f && DB.del('v', f.k)); }); return it; }); };
  const text = (kind, n, body, type = 'text/plain', ext = 'txt', now_ = false) => { if (!visit) return; const name = `${kind}-${pid}-${pad(n)}.${ext}`, blob = new Blob([clean(body)], { type }), p = queue('s', name, blob, type); if (now_ && blob.size < 30000) quick({ visit, name, type, blob }, p); };
  function cutLog(now_) { if (!lines.length || !visit) return; const L = lines; lines = []; let b = []; let size = 0; const out = () => { if (b.length) text('log', ++nLog, b.join('\n') + '\n', 'text/plain', 'txt', now_); b = []; size = 0; }; for (const l of L) { b.push(l); size += l.length; if (size > 25000) out(); } out(); }
  const head = now_ => { if (N && !S.stopped) text('head', ++nHead, N.header() + '\n', 'text/plain', 'txt', now_); };
  const meta = now_ => { if (!visit || S.stopped && !metaDirty) return; metaDirty = false; text('meta', ++nMeta, JSON.stringify({ visit, page: API.Q.get('c') || '', pageNo, pid, build: BUILD, logBuild: N && N.BUILD, device: navigator.userAgent, screen: innerWidth + 'x' + innerHeight + ' @' + (devicePixelRatio || 1), startUTC: new Date(t0).toISOString(), startMs: t0, visitMs: N && N.V.t0, sentUTC: new Date().toISOString(), films: recs.map(r => ({ id: r.id, mime: r.mime, w: r.w, h: r.h, startMs: r.t, startUTC: new Date(r.t).toISOString(), endMs: r.end || 0, why: r.why || '', pieces: r.qa.names })), box: { sent: S.sent, bytes: S.bytes, left: S.left } }), 'application/json', 'json', now_); };

  /* ---------- the box ---------- */
  const post = (it, o = {}) => fetch(BOX + CODE + '/' + it.visit + '/' + it.name, { method: 'POST', headers: { apikey: PUB, 'content-type': it.type }, body: it.blob, credentials: 'omit', referrerPolicy: 'no-referrer', ...o });
  /* true = the box has it. 409 = it had it already (the answer of the first try got lost) */
  const judge = async r => { if (r.ok) return 'ok'; let j = {}; try { j = await r.json(); } catch (e) { } const c = +j.statusCode || r.status; return c === 409 ? 'ok' : c === 400 || c === 401 || c === 403 ? 'no' : 'later'; };
  /* the page is going away: the last lines go at once, the copy in the store waits for the next page in case they did not arrive */
  function quick(it, p) { try { post(it, { keepalive: true }).then(judge).then(async a => { if (a === 'ok') { S.sent++; S.everOk = true; const q = await p; DB.del('s', q.k); } }).catch(() => { }); } catch (e) { } }
  const roomForFilm = () => { if (S.done || document.hidden) return true; if (now() < S.slowTill) { if (!S.slowFrom) S.slowFrom = now(); if (now() - S.slowFrom < 10000) { S.paused++; return false; } S.slowFrom = now(); return true; /* never longer than 10 s, or the film of a slow phone would never leave */ } S.slowFrom = 0; return true; };
  let busy = false;
  async function pump() { if (busy || S.refused || !window.ready || now() < S.wait || navigator.onLine === false) return; busy = true;   /* window.ready: while the page loads the line belongs to the game */
    const run = async () => { for (let i = 0; i < 50 && !S.refused; i++) { let s = 's', f = await DB.first('s'); if (!f) { if (!roomForFilm()) break; s = 'v'; f = await DB.first('v'); } if (!f) break;
      let a = 'later'; const c = new AbortController(), to = setTimeout(() => c.abort(), 60000), b = now(); try { a = await judge(await post(f.it, { signal: c.signal, priority: 'low' })); } catch (e) { a = 'later'; } clearTimeout(to);
      if (a === 'ok') { await DB.del(s, f.k); S.sent++; S.bytes += f.it.blob.size; S.bad = S.tries = 0; S.everOk = true; S.log.push([f.it.name, f.it.blob.size, now() - b]); if (S.log.length > 400) S.log.shift(); if (s === 'v') await sleep(250); }
      else if (a === 'no') { S.bad++; if (S.everOk) { /* the code is good, this one piece is not: let it go */ if (S.bad >= 3) { await DB.del(s, f.k); S.bad = 0; } } else if (S.bad >= 5) { refuse(); break; } S.wait = now() + 2500 * Math.max(1, S.bad); break; }
      else { S.tries++; S.wait = now() + Math.min(20000, 1500 * 2 ** Math.min(4, S.tries - 1)); break; } } };
    try { if (navigator.locks) await navigator.locks.request('nova-qa', { ifAvailable: true }, l => l ? run() : null); else await run(); } catch (e) { } busy = false; }
  function refuse() { S.refused = true; say(); document.body.classList.remove('nqa');   /* the old Log button comes back */ DB.open().then(d => { for (const s of ['s', 'v']) d.transaction(s, 'readwrite').objectStore(s).clear(); }).catch(() => { }); lines = []; if (N) { N.add('qa', 'the box does not know this test link: nothing is sent, the film stops'); N.recStop('refused'); } }
  addEventListener('online', () => { S.wait = 0; S.tries = 0; });

  /* ---------- the hooks of log.js ---------- */
  const badMime = new Set(); let watch = 0;
  const X = window.NQA = { S, DB, BUILD, clean, pump,
    get on() { return !S.stopped && !S.refused; }, noSound: false, badMime, rec: { w: 544, /* 16 x 34: the picture chips of phones like it */ fps: 18, kbit: 700, ...(API.CFG.sharp && API.CFG.sharp.rec) /* [n32] a page that shows her sharp records fewer pictures */ },
    start(V, seq) { const d = new Date(V.t0), p = n => pad(n, 2); pageNo = seq + 1; pid = 'p' + p(pageNo) + [...crypto.getRandomValues(new Uint8Array(2))].map(b => (b % 36).toString(36)).join(''); visit = `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}-${p(d.getUTCHours())}${p(d.getUTCMinutes())}-${V.id}`; X.visit = visit; X.pid = pid; },
    line(l) { if (X.on) { lines.push(l); if (lines.length > 4000) cutLog(); } },
    ready(n) { N = n; n.add('qa', { box: BUILD, visit, page: pid }); meta(); },
    /* pictures a second of the film: fewer when the game itself is slow */
    fps(f) { return S.fps && S.fps < 22 ? Math.min(f, 10) : S.fps && S.fps < 40 || API.level >= 1 ? Math.min(f, 15) : f; },
    recBegin(m) { m.qa = undefined; const r = Object.assign({}, m, { qa: { names: [], n: 0 } }); recs.push(r); X.cur = r; clearTimeout(watch); metaDirty = true; meta();
      /* a recorder that gives nothing (a format this phone only says it can write, or a sleeping sound clock): begin again another way */
      watch = setTimeout(() => { if (X.cur !== r || r.qa.n || !X.on || document.hidden || !N || !N.R.on) return; const asleep = API.AC && API.AC.state !== 'running'; if (asleep && !X.noSound) X.noSound = true; else badMime.add(X.picked); N.add('qa', 'the recorder gave nothing in 14 s (' + m.mime + ', sound clock ' + (API.AC ? API.AC.state : 'none') + '): begins again'); N.recStart('retry'); }, 14000); },
    fail(m) { if (!X.cur || X.cur.id !== m.id || !X.on || (X.fails = (X.fails || 0) + 1) > 4) return; badMime.add(X.picked); setTimeout(() => N && N.recStart('after an error'), 500); },
    piece(m, blob) { const r = recs.find(q => q.id === m.id); if (!r || S.refused) return; const ext = /mp4/.test(m.mime) ? 'mp4' : 'webm', type = 'video/' + ext, n = ++r.qa.n, parts = Math.ceil(blob.size / CUT); for (let i = 0; i < parts; i++) { const name = `vid-${pid}-${m.id}-${pad(n)}${parts > 1 ? String.fromCharCode(97 + i) : ''}.${ext}`; r.qa.names.push([name, +((now() - m.t) / 1000).toFixed(1)]); queue('v', name, parts > 1 ? blob.slice(i * CUT, (i + 1) * CUT) : blob, type); } metaDirty = true; },
    recEnd(m, why) { const r = recs.find(q => q.id === m.id); if (r) { r.end = now(); r.why = why; } metaDirty = true; if (X.cur === r) { X.cur = null; clearTimeout(watch); } meta(); },
    leave() { cutLog(true); head(true); meta(true); },
    end() { S.done = true; showEnd(); } };
  API.on('start', () => { S.done = false; if (endE) endE.hidden = true; });

  /* ---------- the end card ---------- */
  let endE = null; const endText = () => S.refused || S.stopped ? '' : S.left > 1 ? `Sending… ${S.left} pieces left` : 'Sent. Thank you!';
  function showEnd() { if (!endE) { const go = API.$('go'); if (!go) return; endE = document.createElement('div'); endE.id = 'nqend'; endE.setAttribute('role', 'status'); go.insertBefore(endE, go.firstChild); } const t = endText(); endE.hidden = !t; endE.textContent = t; }

  /* ---------- the clock ---------- */
  let sec = 0; 
  setInterval(async () => { sec++; if (X.on) { if (sec % 10 === 0) cutLog(); if (sec % 60 === 30) head(); if (sec % 30 === 5 && metaDirty) meta(); } S.left = await DB.count('s') + await DB.count('v'); if (S.done && API.$('go') && !API.$('go').hidden) showEnd(); pump(); }, 1000);
  /* the picture and the voice come first: when the frame rate falls below 70% of what this phone does, or his microphone has gaps, or his words stand in the queue behind a film piece (buf), the next film piece waits */
  let dts = [], last = 0, hist = [], at = 0;
  return { draw() { const t = performance.now(); if (last) dts.push(t - last); last = t; if (t - at < 2000) return; at = t; if (dts.length < 4 || !API.started) { dts = []; return; } const f = 1000 / dts.sort((a, b) => a - b)[dts.length >> 1]; dts = []; S.fps = Math.round(f); hist.push(f); if (hist.length > 30) hist.shift(); const m = hist.slice().sort((a, b) => a - b)[hist.length >> 1], ln = window.__brain && window.__brain.S && window.__brain.S.lineSt || {}; if (f < m * .7 || ln.gap > 500 || ln.buf > 20000) S.slowTill = now() + 4000; } };
}
